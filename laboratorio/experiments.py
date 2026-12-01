"""Experimentos BDII. Solo usa bases de datos de laboratorio, nunca geodatos."""
import os, time, random, bisect, statistics, json, platform
from collections import Counter
from contextlib import ExitStack
from datetime import datetime, timezone
from pathlib import Path

NODES = ('A', 'B', 'C')
SIZES = (100000, 500000, 1000000)
DATASETS = ('D1', 'D2', 'D3')
METHODS = ('sin_indice', 'btree', 'isam')
SEED = 20261201
LATENCY = {('A','B'):20, ('A','C'):40, ('B','C'):25}
RESULTS = Path(os.getenv('RESULTS_DIR', 'resultados'))

def connect(node='A'):
    import psycopg
    if node not in NODES: raise ValueError('Nodo inválido')
    return psycopg.connect(host=os.getenv('NODE_'+node, 'lab_'+node.lower()),
        port=int(os.getenv('NODE_PORT_'+node,'5432')), dbname='smartbus_lab',
        user=os.getenv('LAB_USER','smartbus'), password=os.getenv('LAB_PASSWORD','lab_local_123'),
        autocommit=True, connect_timeout=3, application_name='smartbus_lab')

def timed(fn):
    t = time.perf_counter_ns(); value = fn(); return (time.perf_counter_ns()-t)/1e6, value

def key_at(g, dataset):
    return g if dataset == 'D1' else (g * 48271) % 2147483647

def workloads(n, dataset, q, r):
    rng = random.Random(SEED)
    # Pareto truncada por rechazo; concentración en rangos pequeños de frecuencia.
    def hot():
        while True:
            x = int(rng.paretovariate(1.15))
            if x <= n: return x
    ids = [key_at(hot() if dataset=='D3' else rng.randint(1,n),dataset) for _ in range(q)]
    misses = [-i for i in range(1,q+1)]
    sorted_keys = sorted(key_at(i,dataset) for i in range(1,n+1))
    # Rangos de 100 claves existentes (o menos al final). Misma cardinalidad por método.
    starts = [rng.randrange(n) for _ in range(r)]
    lows = [sorted_keys[i] for i in starts]
    highs = [sorted_keys[min(i+99,n-1)] for i in starts]
    tail = [key_at(n+rng.randint(1,max(1,n//10)),dataset) for _ in range(q)]
    return ids, misses, lows, highs, tail

# Una llamada al servidor por carga; bucle PL/pgSQL ejecuta N consultas individuales.
# count/sum se usan para validar cardinalidad y claves (sin devolver miles de filas).
WORKLOAD_SQL = '''CREATE OR REPLACE FUNCTION bench.run_queries(lows integer[], highs integer[])
RETURNS bigint[] LANGUAGE plpgsql AS $$
DECLARE i integer; c bigint; s bigint; total bigint := 0; checksum bigint := 0;
BEGIN
 FOR i IN 1..cardinality(lows) LOOP
  IF highs IS NULL THEN
   SELECT count(*), coalesce(sum(id),0) INTO c,s FROM bench.data WHERE id=lows[i];
  ELSE
   SELECT count(*), coalesce(sum(id),0) INTO c,s FROM bench.data WHERE id BETWEEN lows[i] AND highs[i];
  END IF;
  total := total+c; checksum := checksum+s;
 END LOOP;
 RETURN ARRAY[total,checksum];
END $$'''

def config(c):
    c.execute("CREATE EXTENSION IF NOT EXISTS isam")
    c.execute("LOAD 'isam'")
    c.execute("SET isam.fill_factor=70")
    for setting in ('jit','enable_bitmapscan','enable_indexonlyscan'):
        c.execute('SET '+setting+'=off')
    c.execute('SET max_parallel_workers_per_gather=0')
    c.execute('SET max_parallel_maintenance_workers=0')
    c.execute('SET plan_cache_mode=force_custom_plan')
    return {k:c.execute('SELECT current_setting(%s)',(k,)).fetchone()[0] for k in
            ('server_version','shared_buffers','work_mem','maintenance_work_mem','isam.fill_factor',
             'synchronous_commit','fsync','jit','max_parallel_workers_per_gather','plan_cache_mode')}

def plan(c, lo, hi=None, method='btree'):
    q='SELECT count(*), coalesce(sum(id),0) FROM bench.data WHERE id = %s' if hi is None else 'SELECT count(*), coalesce(sum(id),0) FROM bench.data WHERE id BETWEEN %s AND %s'
    params=(lo,) if hi is None else (lo,hi)
    p='\n'.join(x[0] for x in c.execute('EXPLAIN (ANALYZE, BUFFERS) '+q,params).fetchall())
    required='Seq Scan' if method=='sin_indice' else 'Index Scan using data_idx'
    if required not in p: raise RuntimeError('Plan inesperado para '+method+': '+p)
    return p

def index_stats(c,method):
    if method=='sin_indice': return 0,''
    if method=='btree': return c.execute("SELECT pg_relation_size('bench.data_idx')").fetchone()[0],''
    import re
    info=c.execute("SELECT isam_info('bench.data_idx')").fetchone()[0]
    match=re.search(r'tamano_bytes=(\d+)',info)
    if not match: raise RuntimeError('isam_info no contiene tamaño: '+info)
    return int(match.group(1)),info

def check(actual, expected, label):
    if list(actual)!=list(expected): raise RuntimeError(f'{label}: resultado {actual}, esperado {expected}')

def benchmark(opts, progress=lambda *_:None):
    preview=bool(opts.get('preview',False)); sizes=[10000] if preview else (list(SIZES) if opts.get('all') else [int(opts.get('size',100000))])
    ds=list(DATASETS) if opts.get('all') and not preview else [opts.get('dataset','D2')]
    if any(d not in DATASETS for d in ds) or (not preview and any(n not in SIZES for n in sizes)): raise ValueError('Dataset o tamaño inválido')
    reps=1 if preview else 5; q=50 if preview else 10000; r=10 if preview else 1000
    rows=[]; total=len(ds)*len(sizes)*reps*3
    with connect() as c:
        settings=config(c)
        c.execute('CREATE SCHEMA IF NOT EXISTS bench')
        c.execute('DROP TABLE IF EXISTS bench.data')
        c.execute('CREATE TABLE bench.data(id integer NOT NULL, payload text NOT NULL) WITH (autovacuum_enabled=false)')
        c.execute(WORKLOAD_SQL)
        for dataset in ds:
          for n in sizes:
            ids,misses,lows,highs,tail=workloads(n,dataset,q,r)
            sk=sorted(key_at(i,dataset) for i in range(1,n+1)); pref=[0]
            for x in sk: pref.append(pref[-1]+x)
            range_expected=[0,0]
            for lo,hi in zip(lows,highs):
                a,b=bisect.bisect_left(sk,lo),bisect.bisect_right(sk,hi)
                range_expected[0]+=b-a; range_expected[1]+=pref[b]-pref[a]
            del sk,pref
            formula='g' if dataset=='D1' else '((g::bigint*48271)%2147483647)::integer'
            insert=f"INSERT INTO bench.data SELECT {formula}, 'x'||g FROM generate_series(%s,%s) g"
            for rep in range(1,reps+1):
              # Rotar orden para reducir sesgo por caché/calor del equipo.
              offset=(rep-1)%3
              for method in METHODS[offset:]+METHODS[:offset]:
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / repetición {rep}: preparando')
                c.execute('DROP INDEX IF EXISTS bench.data_idx')
                c.execute('TRUNCATE bench.data')
                c.execute('SET enable_seqscan=on'); c.execute('SET enable_indexscan=on')
                c.execute(insert,(1,n))
                build=None
                if method!='sin_indice': build,_=timed(lambda:c.execute(f'CREATE INDEX data_idx ON bench.data USING {method}(id)'))
                c.execute('ANALYZE bench.data')
                c.execute('SET enable_seqscan='+('on' if method=='sin_indice' else 'off'))
                c.execute('SET enable_indexscan='+('off' if method=='sin_indice' else 'on'))
                before,info_before=index_stats(c,method)
                pe=plan(c,ids[0],method=method); pr=plan(c,lows[0],highs[0],method)
                def run(a,b=None):
                    return timed(lambda:c.execute('SELECT bench.run_queries(%s::integer[],%s::integer[])',(a,b)).fetchone()[0])
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / rep {rep}: W1 (existentes)')
                w1,v=run(ids); check(v,[q,sum(ids)],'W1')
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / rep {rep}: W2 (ausentes)')
                w2,v=run(misses); check(v,[0,0],'W2')
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / rep {rep}: W4 (rangos)')
                w4,v=run(lows,highs); check(v,range_expected,'W4')
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / rep {rep}: W3 (inserciones)')
                w3,_=timed(lambda:c.execute(insert,(n+1,n+n//10)))
                c.execute('ANALYZE bench.data')
                after,info_after=index_stats(c,method)
                progress(len(rows),total,f'{dataset} / {n:,} / {method} / rep {rep}: búsqueda posterior')
                # Muestreo adicional: 1000 búsquedas de las nuevas claves (50 en demo).
                post=tail[:min(1000,q)]; post_ms,v=run(post); check(v,[len(post),sum(post)],'W1 posterior')
                c.execute('SET enable_seqscan=on')
                check(c.execute('SELECT count(*) FROM bench.data').fetchone(),[n+n//10],'Filas finales')
                rows.append(dict(dataset=dataset,n=n,method=method,rep=rep,build_ms=build,w1_ms=w1,w2_ms=w2,w3_ms=w3,w4_ms=w4,post_ms=post_ms,bytes_before=before,bytes_after=after,info_before=info_before,info_after=info_after,plan_eq=pe,plan_range=pr,verified=True))
                progress(len(rows),total,'Medición validada')
    metrics=('build_ms','w1_ms','w2_ms','w3_ms','w4_ms','post_ms','bytes_before','bytes_after')
    summary=[]
    for dataset in ds:
      for n in sizes:
       for method in METHODS:
        group=[x for x in rows if (x['dataset'],x['n'],x['method'])==(dataset,n,method)]
        summary.append(dict(dataset=dataset,n=n,method=method,**{m:statistics.median([x[m] for x in group if x[m] is not None]) if any(x[m] is not None for x in group) else None for m in metrics}))
    return dict(kind='benchmark',preview=preview,settings=settings,seed=SEED,repetitions=reps,operations={'W1':q,'W2':q,'W4':r,'W3':'10%','posterior':min(q,1000)},summary=summary,rows=rows,notes='Mediana de tiempos totales en ms. Caché no vaciada; scans controlados; una transacción por inserción masiva. D1 concentra nuevas claves al extremo derecho; D3 usa Pareto discreta (1.15).')

# El esquema de laboratorio reproduce relaciones de SMARTBUS; sin datos personales.
SCHEMA_SQL = '''
DROP SCHEMA IF EXISTS dist CASCADE;
CREATE SCHEMA dist;
CREATE TABLE dist.empresa(id integer PRIMARY KEY,nombre text NOT NULL);
CREATE TABLE dist.ruta(id integer PRIMARY KEY,empresa_id integer NOT NULL REFERENCES dist.empresa(id),nombre text NOT NULL);
CREATE TABLE dist.paradero(id integer PRIMARY KEY,nombre text NOT NULL);
CREATE TABLE dist.coordenadas(id integer PRIMARY KEY,ruta_id integer NOT NULL REFERENCES dist.ruta(id),paradero_id integer NOT NULL REFERENCES dist.paradero(id),lat double precision NOT NULL,lon double precision NOT NULL);
INSERT INTO dist.empresa SELECT g,'Empresa '||g FROM generate_series(1,10) g;
INSERT INTO dist.ruta SELECT g,1+(g-1)%10,'Ruta '||g FROM generate_series(1,300) g;
INSERT INTO dist.paradero SELECT g,'Paradero '||g FROM generate_series(1,1000) g;
'''

def route_of(i): return 1+((i-1)//1000)%300

def owner(strategy, i, route): return NODES[((route if strategy=='ruta' else i)-1)%3]

def delay(origin,dest):
    if origin==dest: return 0
    ms=LATENCY[tuple(sorted((origin,dest)))]; time.sleep(ms/1000); return ms

def prepare_dist(conns,strategy,n,index):
    part='(ruta_id-1)%3' if strategy=='ruta' else '(id-1)%3'
    for j,(node,c) in enumerate(conns.items()):
        config(c); c.execute('SET enable_seqscan=on'); c.execute(SCHEMA_SQL)
        c.execute(f'''INSERT INTO dist.coordenadas SELECT id,ruta_id,1+(id-1)%1000,-16.4+(id%10000)*0.000001,-71.5-(id%10000)*0.000001
         FROM (SELECT g AS id,1+((g-1)/1000)%300 AS ruta_id FROM generate_series(1,%s) g) d WHERE {part}=%s''',(n,j))
        c.execute(f'CREATE INDEX ruta_idx ON dist.coordenadas USING {index}(ruta_id)')
        c.execute('ANALYZE dist.coordenadas')
    counts={node:c.execute('SELECT count(*) FROM dist.coordenadas').fetchone()[0] for node,c in conns.items()}
    if sum(counts.values())!=n: raise RuntimeError('Fragmentación incorrecta')
    replicas={node:[c.execute('SELECT count(*) FROM dist.'+t).fetchone()[0] for t in ('empresa','ruta','paradero')] for node,c in conns.items()}
    if any(v!=[10,300,1000] for v in replicas.values()): raise RuntimeError('Réplicas incorrectas')
    return counts,replicas

def dist_workload(n, operations, mode, phase):
    rng=random.Random(SEED+phase); kinds=['punto']*(operations*35//100)+['ruta']*(operations*70//100-operations*35//100)+['insert']*(operations-operations*70//100)
    rng.shuffle(kinds); nextid=n+phase*operations
    for kind in kinds:
        i=rng.randint(1,n)
        if mode=='sesgada' and rng.random()<.8: i=rng.randint(1,min(n,1000))
        origin='A' if mode=='sesgada' and rng.random()<.8 else rng.choice(NODES)
        if kind=='insert': nextid+=1; i=nextid
        yield kind,i,route_of(i),origin

def distributed(opts,progress=lambda *_:None):
    preview=bool(opts.get('preview',False)); n=30000 if preview else 1000000; ops=20 if preview else 100; reps=1 if preview else 5
    indexes=['btree','isam'] if opts.get('both',True) else [opts.get('index','btree')]
    if any(i not in ('btree','isam') for i in indexes): raise ValueError('Índice inválido')
    modes=('normal','sesgada','caida_B'); rows=[]; total=2*len(indexes)*reps*len(modes); layouts=[]
    for index in indexes:
      for rep in range(1,reps+1):
       for strategy in (('ruta','coordenada') if rep%2 else ('coordenada','ruta')):
        progress(len(rows),total,f'{strategy} / {index} / repetición {rep}: creando fragmentos')
        with ExitStack() as stack:
         conns={node:stack.enter_context(connect(node)) for node in NODES}
         settings={node:config(c) for node,c in conns.items()}
         counts,replicas=prepare_dist(conns,strategy,n,index)
         layouts.append(dict(strategy=strategy,index=index,rep=rep,counts=counts,replicas=replicas))
         # Evidencia de ruta: index scan de la columna ruta_id; PK B-tree para id.
         for c in conns.values(): c.execute('SET enable_seqscan=off')
         plans={node:'\n'.join(x[0] for x in c.execute('EXPLAIN (ANALYZE, BUFFERS) SELECT id,lat,lon FROM dist.coordenadas WHERE ruta_id=1').fetchall()) for node,c in conns.items()}
         if any('Index Scan using ruta_idx' not in p for p in plans.values()): raise RuntimeError('Plan distribuido no usa ruta_idx')
         successful_inserts=Counter(); base=Counter(route_of(i) for i in range(1,n+1))
         for phase,mode in enumerate(modes,1):
            progress(len(rows),total,f'{strategy} / {index} / rep {rep}: {mode}')
            elapsed=[]; failures=partial=local=multi=remote_requests=bytes_remote=latency_ms=read_ok=write_ok=0; errors=[]; operations_detail=[]
            for kind,i,route,origin in dist_workload(n,ops,mode,phase):
                targets=list(NODES) if kind=='ruta' and strategy=='coordenada' else [owner(strategy,i,route)]
                if len(targets)>1: multi+=1
                elif targets[0]==origin: local+=1
                start=time.perf_counter_ns(); found=[]; missing=[]; request_bytes=0; added_delay=0; requests=0
                for node in targets:
                    if node!=origin:
                        requests+=1; added_delay+=delay(origin,node)
                    if mode=='caida_B' and node=='B': missing.append(node); continue
                    try:
                        c=conns[node]
                        if kind=='punto': data=c.execute('SELECT id,ruta_id,lat,lon FROM dist.coordenadas WHERE id=%s',(i,)).fetchall()
                        elif kind=='ruta': data=c.execute('SELECT id,ruta_id,lat,lon FROM dist.coordenadas WHERE ruta_id=%s',(route,)).fetchall()
                        else:
                            data=c.execute('INSERT INTO dist.coordenadas VALUES (%s,%s,%s,-16.4,-71.5) RETURNING id',(i,route,1+(i-1)%1000)).fetchall()
                        found.extend(data)
                        if node!=origin: request_bytes+=len(json.dumps({'kind':kind,'id':i,'route':route,'response':data},separators=(',',':')).encode())
                    except Exception as exc:
                        raise RuntimeError(f'Error real en nodo {node}, operación {kind}: {exc}') from exc
                if kind=='ruta': found.sort(key=lambda row:row[0])
                ms=(time.perf_counter_ns()-start)/1e6; elapsed.append(ms); latency_ms+=added_delay; bytes_remote+=request_bytes; remote_requests+=requests
                if missing:
                    failures+=1
                    if found: partial+=1
                else:
                    expected=(base[route]+successful_inserts[route]) if kind=='ruta' else 1
                    if len(found)!=expected or (kind=='punto' and found[0][0]!=i): raise RuntimeError(f'Resultado distribuido incorrecto: {kind} {i}: {len(found)} vs {expected}')
                    if kind=='insert': successful_inserts[route]+=1; write_ok+=1
                    else: read_ok+=1
                operations_detail.append(dict(kind=kind,id=i,route=route,origin=origin,targets=targets,missing=missing,rows=len(found),ms=ms,bytes_remote=request_bytes,latency_ms=added_delay))
            rows.append(dict(strategy=strategy,index=index,rep=rep,mode=mode,n=n,ops=ops,reads=ops*70//100,writes=ops-ops*70//100,read_ok=read_ok,write_ok=write_ok,failed=failures,partial=partial,local=local,multinode=multi,remote_requests=remote_requests,bytes_remote=bytes_remote,latency_ms=latency_ms,total_ms=sum(elapsed),median_ms=statistics.median(elapsed),errors=errors,plans=plans,operations=operations_detail))
            progress(len(rows),total,'Carga completada')
    metrics=('read_ok','write_ok','failed','partial','local','multinode','remote_requests','bytes_remote','latency_ms','total_ms','median_ms')
    summary=[]
    for strategy in ('ruta','coordenada'):
     for index in indexes:
      for mode in modes:
       group=[x for x in rows if (x['strategy'],x['index'],x['mode'])==(strategy,index,mode)]
       summary.append(dict(strategy=strategy,index=index,mode=mode,**{m:statistics.median(x[m] for x in group) for m in metrics}))
    return dict(kind='distributed',preview=preview,seed=SEED,n=n,repetitions=reps,settings=settings,latencies={'A-B':20,'A-C':40,'B-C':25},layouts=layouts,summary=summary,rows=rows,notes='Escrituras INSERT solo en coordenadas; catálogos replicados de solo lectura durante las pruebas. Caída B simulada por el coordinador, no se apaga Docker. Latencia por solicitud remota secuencial. Bytes JSON aproximados, no tráfico TCP. Las fases se ejecutan en orden normal, sesgada, caída; cada repetición reconstruye desde cero.')

def save(result):
    RESULTS.mkdir(parents=True,exist_ok=True)
    result['finished_at']=datetime.now(timezone.utc).isoformat()
    result['runtime']={'python':platform.python_version(),'platform':platform.platform(),'cpu_logical':os.cpu_count()}
    name=result['kind']+('_demo' if result['preview'] else '')+'.json'
    path=RESULTS/name; tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8'); tmp.replace(path)
    # Historial inmutable por ejecución además del último resultado.
    history=RESULTS/(path.stem+'_'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%f')+'.json')
    history.write_text(path.read_text(encoding='utf-8'),encoding='utf-8')
    return path
