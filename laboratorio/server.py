"""Servidor local de laboratorio, una ejecución a la vez, resultados persistentes."""
import argparse, csv, io, json, threading, traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from experiments import benchmark, distributed, save, RESULTS, NODES, connect

RUNNERS={'benchmark':benchmark,'distributed':distributed}
LOCK=threading.Lock()
STATE={'status':'idle','done':0,'total':0,'message':'Sin ejecución activa'}

def update(done,total,message):
    with LOCK: STATE.update(done=done,total=total,message=message)

def run_job(kind,opts):
    try:
        result=RUNNERS[kind](opts,update); path=save(result)
        with LOCK: STATE.update(status='done',message='Pruebas guardadas y verificadas',file=path.name)
    except Exception as e:
        traceback.print_exc()
        with LOCK: STATE.update(status='error',message=str(e))

class Handler(BaseHTTPRequestHandler):
    def respond(self,code,data,content_type='application/json; charset=utf-8',filename=None):
        if isinstance(data,(dict,list)): data=json.dumps(data,ensure_ascii=False).encode()
        if isinstance(data,str): data=data.encode()
        self.send_response(code); self.send_header('Content-Type',content_type); self.send_header('Content-Length',str(len(data))); self.send_header('Cache-Control','no-store')
        if filename: self.send_header('Content-Disposition',f'attachment; filename="{filename}"')
        self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        path=urlparse(self.path).path
        if path in ('/','/benchmark','/distributed'):
            return self.respond(200,Path(__file__).with_name('static').joinpath('index.html').read_bytes(),'text/html; charset=utf-8')
        if path=='/api/status':
            with LOCK: state=dict(STATE)
            return self.respond(200,state)
        if path=='/api/nodes':
            status={}
            for node in NODES:
                try:
                    with connect(node) as c: version=c.execute('SHOW server_version').fetchone()[0]
                    status[node]={'available':True,'version':version}
                except Exception: status[node]={'available':False}
            return self.respond(200,status)
        if path.startswith('/api/results/'):
            name=path.rsplit('/',1)[-1]; allowed=[k+s for k in RUNNERS for s in ('','_demo')]
            stem,sep,ext=name.partition('.')
            if stem not in allowed or ext not in ('json','csv','detail.csv'): return self.respond(404,{'error':'Resultado desconocido'})
            file=RESULTS/(stem+'.json')
            if not file.exists(): return self.respond(404,{'error':'Todavía no hay resultados para esta modalidad'})
            if ext=='json': return self.respond(200,file.read_bytes(),filename=name)
            result=json.loads(file.read_text()); rows=result['summary' if ext=='csv' else 'rows']; out=io.StringIO(); cols=list(rows[0]) if rows else []
            writer=csv.DictWriter(out,fieldnames=cols); writer.writeheader(); writer.writerows({k:json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else v for k,v in row.items()} for row in rows)
            return self.respond(200,out.getvalue(),'text/csv; charset=utf-8',name)
        return self.respond(404,{'error':'No encontrado'})
    def do_POST(self):
        if self.path!='/api/run': return self.respond(404,{'error':'No encontrado'})
        try:
            length=int(self.headers.get('Content-Length','0'))
            if length>8192: raise ValueError('Solicitud demasiado grande')
            opts=json.loads(self.rfile.read(length)); kind=opts['kind']
            if kind not in RUNNERS: raise ValueError('Tipo inválido')
        except Exception: return self.respond(400,{'error':'Parámetros inválidos'})
        with LOCK:
            if STATE['status']=='running': return self.respond(409,{'error':'Ya se está ejecutando una prueba'})
            STATE.clear(); STATE.update(status='running',kind=kind,preview=bool(opts.get('preview')),done=0,total=0,message='Preparando')
        threading.Thread(target=run_job,args=(kind,opts),daemon=True).start()
        return self.respond(202,{'status':'running'})

if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('kind',nargs='?',choices=RUNNERS); p.add_argument('--demo',action='store_true'); p.add_argument('--all',action='store_true'); p.add_argument('--size',type=int,default=100000); p.add_argument('--dataset',default='D2'); p.add_argument('--index',choices=['btree','isam']); args=p.parse_args()
    if args.kind:
        opts=dict(preview=args.demo,all=args.all,size=args.size,dataset=args.dataset,both=args.index is None,index=args.index)
        print(save(RUNNERS[args.kind](opts,lambda a,b,m:print(f'[{a}/{b}] {m}',flush=True))))
    else: ThreadingHTTPServer(('0.0.0.0',8090),Handler).serve_forever()
