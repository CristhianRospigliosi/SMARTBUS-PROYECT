# SMARTBUS — Proyecto final BDII

La aplicación original React/Spring Boot, MariaDB y PostgreSQL con ISAM se conserva. El laboratorio de la segunda etapa se añade como servicio Python independiente, accesible desde el menú de SMARTBUS o directamente en el navegador. **No se han generado resultados de rendimiento ficticios.**

## 1. Arranque recomendado (Windows, Linux o macOS)

Requisitos: Docker Desktop / Docker Engine con Compose v2, conexión a Internet para descargar imágenes y espacio suficiente. Abrir PowerShell o terminal en esta carpeta (la que contiene `docker-compose.yml`).

```bash
docker compose up -d --build
```

Cuando los contenedores estén activos, abrir **http://localhost:8090/**. Esta es la interfaz del laboratorio y no requiere Java, Node ni Python instalados en el equipo. Los tres nodos de experimentación son `lab_a`, `lab_b`, `lab_c`; los servicios originales `db` y `postgres_isam` conservan sus propios volúmenes.

Si solo quieren probar el laboratorio sin las bases originales:

```bash
docker compose up -d --build laboratorio
```

Para iniciar también la aplicación original (React, Spring Boot) en contenedores:

```bash
docker compose --profile web up -d --build
```

Abrir **http://localhost:3000/smartroad/**, desplegar el menú y seleccionar **Benchmark BDII** o **Distribución BDII**. Acceso directo: http://localhost:3000/smartroad/laboratorio/benchmark y http://localhost:3000/smartroad/laboratorio/distribucion. El panel embebido usa el servicio 8090. Alternativamente, pueden seguir iniciando su frontend y backend como antes: `npm ci --legacy-peer-deps` y `npm start` en `frontend`, `mvnw.cmd spring-boot:run` (Windows) o `./mvnw spring-boot:run` (Linux/macOS) en `backend/smt`. Las configuraciones Docker del perfil web conservan los puertos locales 8080, 3309 y 5434 usados por la aplicación. El proyecto original contiene llamadas antiguas a API PHP en el puerto 80 y servicios de mapas externos: esas funcionalidades preexistentes no se han migrado ni validado; no impiden usar el laboratorio directamente.

**Primera prueba**: en el laboratorio, pulsar **Demo rápida**, revisar resultados, planes y overflow. En Distribución, comprobar los tres nodos y ejecutar Demo. Si aparece error, consultar:

```bash
docker compose ps
docker compose logs --tail=100 laboratorio lab_a lab_b lab_c
docker compose logs --tail=100 postgres_isam
```

Si `postgres:18.6` o los paquetes de compilación no están disponibles, no cambiar silenciosamente de versión: comunicar el error y acordar la versión con la docente. El Dockerfile original fija 18.6 según la rúbrica. Para el perfil web, `docker compose --profile web logs --tail=100 frontend backend`.

## 2. Benchmark de índices (rúbrica 6.2 y 7)

Seleccionar D1, D2 o D3 y 100 000, 500 000 o 1 000 000 filas. **Ejecutar selección** corre una combinación completa; **Matriz completa** corre las nueve combinaciones. Cada combinación tiene cinco repeticiones independientes de cada método. En modo demo hay 10 000 filas, una repetición y 50 búsquedas; no es oficial. Los experimentos oficiales, especialmente sin índice, pueden ser largos. Es válido ejecutar por combinación, descargar cada resultado y conservarlo; los archivos de historial permanecen en el volumen de resultados. No ejecutar simultáneamente con otros experimentos ni cerrar Docker. La interfaz consulta el progreso y se puede recargar mientras el servicio sigue ejecutándose.

- D1: claves 1..N; W3 añade N+1..N+N/10 (concentración al final del ISAM).
- D2: claves únicas, `g*48271 mod 2147483647`, para g=1..N; W3 sigue la secuencia modular.
- D3: mismos datos de D2; búsquedas W1 seleccionadas mediante distribución Pareto discreta truncada (alfa 1.15), equivalente a acceso sesgado. Semilla Python 20261201. W2 negativas; W4 rangos de hasta 100 claves existentes; W3 10% de nuevas claves. Se mide W1 adicional tras insertar, sobre las claves nuevas.
- Tabla `bench.data` sin PK ni índice implícito; `CREATE INDEX data_idx ... USING btree(id)` o `USING isam(id)`. Se elimina el índice anterior y se trunca/carga de nuevo antes de cada repetición. Se verifica con `EXPLAIN (ANALYZE, BUFFERS)` que el plan de igualdad y rango use el índice correspondiente o Seq Scan. `enable_seqscan=off` en métodos indexados; se desactivan bitmap, index-only scans, JIT y paralelismo para aislar el acceso y comparar el mismo trabajo. No es una comparación de decisiones libres del optimizador.
- Tiempos de pared del cliente (ms, una solicitud por workload), incluyendo llamada al servidor, planificación y retorno del agregado; W3 incluye confirmación de la transacción masiva. W1/W2/W4 ejecutan consultas individuales dentro de PL/pgSQL, no un JOIN masivo. Se comprueban cardinalidades y suma de claves contra los resultados esperados, y conteo final. Carga de tabla y ANALYZE quedan fuera del tiempo de construcción. Se informa mediana (robusta frente a valores atípicos), detalle por repetición y planes. No se fuerza caché fría; se rota el orden de métodos. El tamaño inicial/final de B-tree proviene de `pg_relation_size`; ISAM de `isam_info` (archivos externos). Sin índice: cero bytes, construcción no aplicable.
- W1: 10 000; W2: 10 000; W4: 1 000; W3: 10% (10 000 / 50 000 / 100 000). Las mismas claves/intervalos se reutilizan en los tres métodos. No se promete que ISAM gane.

## 3. Distribución (rúbrica 6.3)

A, B, C: PostgreSQL 18.6 en contenedores independientes con la misma extensión ISAM. Cuatro relaciones vinculadas: `dist.empresa`, `dist.ruta`, `dist.paradero`, `dist.coordenadas`. Las tres primeras son catálogos replicados completos de solo lectura durante las cargas; la última tiene 1 000 000 de filas sintéticas en total, con FK a ruta y paradero y ruta vinculada a empresa. No se escribe sobre datos originales. Dos alternativas:

1. Por ruta: `(ruta_id-1)%3`; todas las coordenadas de la ruta viven juntas.
2. Por coordenada: `(id-1)%3`; reparte los registros, pero una consulta de ruta visita los tres nodos.

El coordinador Python enruta las operaciones y combina las filas ordenadas por ID. Se usan índices B-tree (PK en `id`) e ISAM o B-tree alternativos en `ruta_id`; se registra `EXPLAIN` para comprobar el plan. En cada prueba se generan 35 consultas por ID, 35 por ruta y 30 inserciones (100 operaciones, 70/30). La carga normal tiene orígenes uniformes; la sesgada concentra accesos al grupo de coordenadas de ruta 1 y orígenes en A con probabilidad 0.8; la fase caída_B simula que B no responde. Cinco repeticiones, reconstrucción de esquema en cada estrategia/índice/repetición, fases en orden normal/sesgada/caída. Las inserciones exitosas de fases anteriores permanecen dentro de esa repetición; cada método inicia con idéntico estado y carga. En la caída, respuestas parciales se cuentan como fallos, nunca como éxito completo. La demo usa 30 000 filas y 20 operaciones con una repetición.

La latencia simulada se añade con `sleep` a cada solicitud remota desde un origen lógico A, B o C: A-B 20 ms, A-C 40 ms, B-C 25 ms. Consultas multinodo se ejecutan secuencialmente. Se mide tiempo total, mediana por operación, locales, multinodo, solicitudes remotas, bytes aproximados mediante JSON de solicitud/respuesta, latencia añadida, escrituras/lecturas completas y fallos. No es una medición de tráfico TCP ni una implementación de red distribuida física. La caída B oficial es simulada por el coordinador. Para comprobar además una indisponibilidad real sin ejecutar un experimento:

```bash
docker compose stop lab_b
# En el panel Distribución, pulsar Comprobar disponibilidad real.
docker compose start lab_b
```

Restaurar B antes de iniciar pruebas oficiales. No se replica la tabla principal, por lo que los fragmentos de B no están disponibles cuando falla B; no hay conmutación automática ni protocolo de consenso. Los catálogos son estáticos en la carga; su replicación consiste en insertar las mismas filas reproducibles en cada nodo. Si se amplía a modificaciones de catálogos, deberá añadirse sincronización/consistencia de réplicas. No se promete recuperación ISAM tras una caída abrupta.

## 4. Resultados y exportación

En el panel: seleccionar modalidad oficial/demo, cargar resultados y descargar CSV de medianas, CSV de detalle o JSON completo (incluye planes, versión/configuración PostgreSQL, semilla y mediciones individuales). Se guardan en el volumen `lab_results`. El último resultado por modalidad se muestra en la interfaz; cada ejecución exitosa conserva además un historial con fecha. Para copiar todos los resultados a una carpeta local:

```bash
docker compose cp laboratorio:/resultados ./resultados
```

Alternativa CLI (no ejecutar mientras la interfaz procesa una prueba):

```bash
docker compose exec laboratorio python server.py benchmark --demo
docker compose exec laboratorio python server.py benchmark --dataset D2 --size 100000
docker compose exec laboratorio python server.py benchmark --all
docker compose exec laboratorio python server.py distributed --demo
docker compose exec laboratorio python server.py distributed
```

Los experimentos se deben ejecutar en el mismo equipo y condiciones. Documentar CPU, RAM asignada a Docker, otros procesos, versión, carga y condiciones térmicas si son relevantes. El informe debe interpretar las mediciones reales, no asumir valores ni inventar una conclusión. `docker compose down` conserva los volúmenes. **No utilizar `docker compose down -v` si desean conservar sus datos originales.** El ISAM original deja directorios huérfanos al borrar/recrear índices; vigilar espacio, y si fuera necesario reiniciar exclusivamente los volúmenes de laboratorio después de exportar resultados (nunca borrar volúmenes de la aplicación). No se implementó limpieza automática de archivos internos.

## 5. Pruebas y defensa

```bash
docker compose exec laboratorio python -m unittest discover -s tests -v
docker compose exec postgres_isam psql -U smartbus -d geodatos -f /scripts/test_pg.sql
```

La segunda prueba utiliza el servicio de geodatos y el script original; revisar el script antes de ejecutarlo en una base con datos importantes. El núcleo C se prueba también durante la construcción de la imagen Docker. Para el examen mostrar los planes y explicar: ISAM usa índice disperso y páginas ordenadas con overflow; B-tree es dinámico y divide páginas; Seq Scan revisa las filas. ISAM no tiene WAL propio ni la misma gestión de buffers, por lo que no equivale a comparar idénticas garantías de durabilidad. Los archivos ISAM externos no se cuentan en los buffers de PostgreSQL.

## 6. Cambios, validación y autoría

- Nuevo `laboratorio/`: motor, API HTTP, interfaz HTML, inicialización y pruebas.
- `docker-compose.yml`: tres nodos y servicio laboratorio, perfil web opcional y puertos restringidos a localhost.
- `frontend/src/App.js` y `components/Laboratorio.js`: menú y rutas del panel; se corrigió nombre Unicode de `ReseñasSection.js` en el ZIP.
- Nuevos Dockerfile de React y Spring Boot. `isam/README.md` actualizado; `isam/scripts/comparacion.sql` se conserva como prueba preliminar original, no es el benchmark final. No se reescribió el ISAM en C.
- Pruebas locales efectivamente realizadas: compilación C y cuatro escenarios, cinco pruebas unitarias de diseño Python, sintaxis Python y JavaScript, análisis de YAML y revisión de imports alcanzables de React. Ver `VALIDACION.md` para el alcance final. No se ejecutó Docker ni PostgreSQL en el entorno de edición; el primer arranque real y los resultados oficiales quedan pendientes de verificar en el equipo del grupo.
- El código base corresponde a SMARTBUS (grupo) y conserva las declaraciones originales de uso de IA/recursos de `isam/README.md`. Los componentes de la Etapa II y documentación fueron preparados con asistencia de ChatGPT (OpenAI), a solicitud del grupo. Revisar y declarar esta asistencia conforme a la rúbrica; todos deben comprender y poder explicar el código. Referencias técnicas: documentación PostgreSQL 18 (index access method, B-tree, EXPLAIN), Docker Compose y Psycopg 3. Credenciales de desarrollo originales y del laboratorio son solo locales, no usar en producción.
