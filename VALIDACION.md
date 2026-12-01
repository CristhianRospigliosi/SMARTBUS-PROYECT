# Validación de entrega

Pruebas ejecutadas en el entorno de edición:

- Núcleo C: `cc -O2 -Wall -Wextra -o /tmp/smartbus-test isam/test/test_core.c isam/src/isam_core.c && /tmp/smartbus-test`. Los cuatro escenarios originales pasaron (70%, overflow, duplicados, tabla inicialmente vacía).
- Python: `cd laboratorio && python -m unittest discover -s tests -v`: 5 pruebas aprobadas, de unicidad, generación reproducible, sesgo, partición de 1 millón y carga 70/30.
- `python -m py_compile laboratorio/*.py` y `node --check` del JavaScript embebido: correctos.
- YAML: carga y estructura de servicios/volúmenes comprobadas con PyYAML; no sustituye `docker compose config`.
- Imports locales alcanzables desde `frontend/src/App.js`: revisión estática, sin faltantes detectados. Se corrigió un nombre Unicode codificado en el ZIP original.
- HTTP local sin PostgreSQL: GET `/api/status` y `/benchmark` respondieron 200.
- Chromium: carga de la interfaz HTML, cambio de pestaña y representación de disponibilidad mediante respuestas simuladas; sin errores JavaScript detectados. El navegador del entorno bloqueó la navegación directa por política, por lo que se probó el HTML con `set_content` y `fetch` simulado. No equivale a prueba de extremo a extremo.

**Pendiente de verificación en Docker:** construcción y arranque de imágenes, integración de Psycopg con PostgreSQL 18.6, ejecución de benchmarks y consultas distribuidas reales, compilación de la aplicación original React/Spring Boot. No se dispone de Docker, PostgreSQL ni dependencias Maven/Node instaladas para estas pruebas en el entorno de edición. Las pruebas de código no demuestran que el conjunto compile sin ajustes. No se incluyeron resultados de rendimiento simulados.

El primer arranque recomendado es `docker compose up -d --build laboratorio`; después probar ambas demos en http://localhost:8090/ y revisar los logs si aparece algún error. Si pasan, ejecutar las mediciones oficiales. El perfil web añade la aplicación original. Conservar el ZIP original y los volúmenes de datos.
