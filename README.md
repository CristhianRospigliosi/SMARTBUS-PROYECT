
# 🚌 SMARTBUS

### Sistema de transporte público y laboratorio de indexación y distribución de datos

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6DB33F?logo=springboot)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql)
![MariaDB](https://img.shields.io/badge/MariaDB-11-003545?logo=mariadb)
![C](https://img.shields.io/badge/C-ISAM-A8B9CC?logo=c)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)

---

## 📌 1. Descripción del proyecto

**SMARTBUS** es una aplicación web desarrollada como proyecto final del curso de **Base de Datos II**, orientada a facilitar la consulta y planificación de rutas de transporte público en la ciudad de Arequipa.

El proyecto integra una aplicación funcional de transporte con un laboratorio experimental de bases de datos, permitiendo estudiar el rendimiento de diferentes métodos de indexación y estrategias de distribución de información.

Uno de los principales componentes del proyecto es la implementación de un índice **ISAM (Indexed Sequential Access Method)** desarrollado en C e integrado directamente en PostgreSQL.

## 🎯 2. Objetivos

- Desarrollar una aplicación web para consultar rutas de transporte público.
- Implementar un índice ISAM propio utilizando el lenguaje C.
- Integrar ISAM como método de acceso en PostgreSQL.
- Comparar el rendimiento de ISAM, B-tree y búsquedas sin índice.
- Evaluar el comportamiento de diferentes volúmenes de datos.
- Implementar estrategias de fragmentación y replicación.
- Analizar el comportamiento de una base de datos distribuida ante latencia, carga sesgada y fallos de nodos.
- Proporcionar interfaces gráficas para ejecutar y visualizar los experimentos.

---

## 🚀 3. Funcionalidades

### Aplicación SMARTBUS

- Registro e inicio de sesión de usuarios.
- Consulta de empresas de transporte.
- Consulta de líneas, rutas y paraderos.
- Búsqueda de direcciones mediante autocompletado.
- Selección de origen y destino.
- Recomendación de rutas directas.
- Visualización de recorridos mediante mapas interactivos.
- Identificación del sentido de circulación de las rutas.

### Laboratorio de indexación

- Comparación entre búsquedas sin índice, B-tree e ISAM.
- Generación de datasets reproducibles.
- Ejecución de diferentes cargas de trabajo.
- Medición de tiempos de construcción de índices.
- Medición de búsquedas, inserciones y consultas por rango.
- Comparación del espacio ocupado por los índices.
- Almacenamiento del historial de experimentos.
- Exportación de resultados en CSV y JSON.

### Laboratorio de distribución

- Implementación de tres nodos PostgreSQL.
- Fragmentación horizontal de información.
- Replicación de catálogos.
- Simulación de latencia entre nodos.
- Ejecución de consultas locales y multinodo.
- Simulación de carga normal y sesgada.
- Evaluación de indisponibilidad de nodos.

---

## 🛠️ 4. Tecnologías utilizadas

| Tecnología | Función dentro del proyecto |
|---|---|
| React | Desarrollo de la interfaz gráfica |
| JavaScript | Lógica del frontend |
| CSS | Diseño visual de la aplicación |
| React Router | Navegación entre interfaces |
| Leaflet | Visualización de mapas interactivos |
| Geoapify | Autocompletado y búsqueda de ubicaciones |
| Java 17 | Desarrollo del backend |
| Spring Boot | Implementación de la API REST |
| Spring Data JPA | Acceso a datos relacionales |
| Maven | Gestión de dependencias Java |
| MariaDB 11 | Almacenamiento de información de transporte y usuarios |
| PostgreSQL 18 | Almacenamiento de coordenadas e indexación |
| C | Implementación del índice ISAM |
| Python 3.12 | Ejecución de experimentos y procesamiento de métricas |
| Psycopg 3 | Comunicación entre Python y PostgreSQL |
| SQL | Consultas y gestión de bases de datos |
| Docker | Contenedores independientes |
| Docker Compose | Orquestación de servicios |
| ngrok | Exposición temporal de la aplicación |
| Git y GitHub | Control de versiones |

---

## 🏗️ 5. Arquitectura del sistema

SMARTBUS utiliza una arquitectura modular, separando la interfaz gráfica, la lógica del negocio, el almacenamiento y los laboratorios experimentales.

```mermaid
flowchart TD
    U["Usuario"] --> F["Frontend React"]
    F --> GEO["Geoapify / Leaflet"]
    F --> J["Backend Spring Boot"]
    J --> M[("MariaDB")]
    J --> P[("PostgreSQL")]
    P --> I["ISAM desarrollado en C"]

    F --> L["Laboratorio BDII - Python"]
    L --> A[("PostgreSQL - Nodo A")]
    L --> B[("PostgreSQL - Nodo B")]
    L --> C[("PostgreSQL - Nodo C")]
    L --> R["Historial de resultados"]
```

### Frontend

Se encarga de la interacción con el usuario, búsqueda de ubicaciones, visualización de rutas y presentación de resultados experimentales.

### Backend

Gestiona las solicitudes realizadas desde el frontend mediante una API REST. Procesa la información de transporte y determina las rutas disponibles.

### Bases de datos

- **MariaDB:** almacena empresas, rutas, paraderos y usuarios.
- **PostgreSQL:** almacena información geográfica y permite utilizar diferentes métodos de indexación.
- **Nodos PostgreSQL distribuidos:** permiten evaluar fragmentación, replicación y consultas distribuidas.

### Laboratorio experimental

Componente desarrollado en Python encargado de generar datos, ejecutar consultas, medir tiempos y presentar resultados.

Los datos experimentales se mantienen separados de los datos originales de transporte.

---

## 🗺️ 6. Algoritmo de planificación de rutas

El sistema identifica las rutas de transporte que permiten trasladar al usuario desde un origen hasta un destino.

### Funcionamiento

1. El usuario selecciona una ubicación de origen.
2. El usuario selecciona una ubicación de destino.
3. El sistema recupera las rutas y sus coordenadas.
4. Se identifican los paraderos cercanos al origen.
5. Se identifican los paraderos cercanos al destino.
6. Se comprueba el sentido de circulación.
7. Se verifica que el paradero de subida se encuentre antes que el de bajada.
8. Se devuelven las alternativas directas disponibles.

### Criterios de selección

- Distancia máxima de aproximación: **500 metros por extremo**.
- Compatibilidad entre origen y destino.
- Respeto del sentido de circulación.
- Orden correcto de los paraderos.
- Disponibilidad de un recorrido directo.

Para calcular distancias geográficas se utiliza la fórmula de **Haversine**.

### Datos geográficos de referencia

| Indicador | Cantidad |
|---|---:|
| Puntos geográficos | 1 473 |
| Recorridos por sentido | 10 |
| Referencias válidas a paraderos | 333 |
| Radio máximo de aproximación | 500 m |

La versión actual se enfoca en viajes directos y no contempla transbordos ni información de tráfico en tiempo real.

---

## 📚 7. Implementación del índice ISAM

### ¿Qué es ISAM?

ISAM significa **Indexed Sequential Access Method**.

Es un método de acceso que organiza los registros de forma ordenada y utiliza un índice para localizar rápidamente las páginas donde se encuentran las claves buscadas.

A diferencia de un B-tree, ISAM mantiene una estructura primaria relativamente estática y utiliza páginas de desbordamiento para gestionar nuevas inserciones.

### Estructura interna

| Archivo | Función |
|---|---|
| `datos.dat` | Almacena las páginas primarias ordenadas |
| `indice.dat` | Almacena las claves de referencia de cada página |
| `overflow.dat` | Almacena registros adicionales mediante desbordamiento |

```mermaid
flowchart TD
    Q["Consulta SQL"] --> I["Índice disperso"]
    I --> P1["Página primaria 1"]
    I --> P2["Página primaria 2"]
    I --> P3["Página primaria 3"]

    P1 --> O1["Overflow"]
    P2 --> O2["Overflow"]
    O2 --> O3["Overflow adicional"]
```

### Características de la implementación

- Desarrollado en lenguaje C.
- Integrado como extensión de PostgreSQL.
- Páginas primarias de 4 KiB.
- Factor de llenado inicial de 70 % por defecto.
- Índice disperso.
- Búsqueda binaria sobre el índice.
- Páginas de desbordamiento.
- Búsquedas por igualdad.
- Consultas por rango.
- Inserción de nuevas claves.
- Referencias TID hacia las filas reales de PostgreSQL.
- Compatibilidad con claves enteras `INTEGER` (`int4`).

### Integración con PostgreSQL

ISAM puede utilizarse directamente mediante instrucciones SQL.

```sql
CREATE EXTENSION IF NOT EXISTS isam;
```

Creación de un índice:

```sql
CREATE INDEX ejemplo_isam
ON ejemplo USING isam (id);
```

Búsqueda por igualdad:

```sql
SELECT *
FROM ejemplo
WHERE id = 100;
```

Búsqueda por rango:

```sql
SELECT *
FROM ejemplo
WHERE id BETWEEN 100 AND 200;
```

Información del índice:

```sql
SELECT isam_info('ejemplo_isam');
```

Estos ejemplos requieren una tabla `ejemplo` con una columna `id` de tipo `INTEGER`.

### Complejidad de búsqueda

Considerando:

- `P`: cantidad de páginas primarias.
- `L`: longitud de la cadena de overflow consultada.

El costo aproximado de localizar una clave es:

```
O(log P + L)
```

A esto se añade el acceso y la búsqueda dentro de la página correspondiente.

Si aumenta considerablemente la cantidad de inserciones concentradas en determinadas páginas, las cadenas de overflow pueden crecer y afectar el rendimiento.

---

## ⚡ 8. Comparación de métodos de acceso

El laboratorio compara tres métodos de acceso a los datos.

| Característica | Sin índice | B-tree | ISAM |
|---|---|---|---|
| Método de acceso | Secuencial | Árbol balanceado | Índice disperso |
| Estructura | Sin estructura adicional | Dinámica | Relativamente estática |
| Búsqueda por igualdad | Sí | Sí | Sí |
| Búsqueda por rango | Sí | Sí | Sí |
| Inserciones | Directas | Actualización del árbol | Páginas y overflow |
| Rebalanceo | No aplica | Sí | No |
| Espacio adicional | No | Sí | Sí |
| Reconstrucción | No aplica | Según necesidad | Puede ser necesaria |

### Sin índice

PostgreSQL realiza un recorrido secuencial de la tabla para encontrar los registros solicitados.

### B-tree

Es el índice nativo de PostgreSQL. Mantiene una estructura balanceada que permite realizar búsquedas, inserciones y consultas por rango de forma eficiente.

### ISAM

Utiliza páginas ordenadas, un índice disperso y cadenas de overflow. Su estructura favorece las búsquedas y puede reducir el costo inicial de construcción del índice.

---

## 🧪 9. Metodología experimental

### Datasets

Se utilizan tres tipos de datasets.

| Dataset | Descripción |
|---|---|
| D1 | Claves enteras secuenciales |
| D2 | Claves enteras únicas generadas pseudoaleatoriamente |
| D3 | Datos D2 con solicitudes de acceso sesgadas |

D3 utiliza una distribución Pareto discreta para concentrar una mayor cantidad de consultas en determinados registros.

### Tamaños evaluados

| Configuración | Cantidad de registros |
|---|---:|
| Pequeña | 100 000 |
| Mediana | 500 000 |
| Grande | 1 000 000 |

La combinación de datasets y tamaños genera nueve configuraciones experimentales.

### Cargas de trabajo

| Workload | Descripción | Cantidad |
|---|---|---:|
| W1 | Búsquedas de claves existentes | 10 000 |
| W2 | Búsquedas de claves inexistentes | 10 000 |
| W3 | Inserción de nuevos registros | 10 % del dataset |
| W4 | Consultas por rango | 1 000 |
| W1 posterior | Búsquedas después de las inserciones | 1 000 |

### Condiciones experimentales

- Cinco repeticiones por configuración.
- Uso de la mediana como medida representativa.
- Datos reproducibles.
- Mismas solicitudes para cada método de acceso.
- Rotación del orden de ejecución de los métodos.
- Inserciones masivas dentro de una transacción.
- Control del tipo de acceso utilizado por PostgreSQL.
- Verificación mediante planes de ejecución.
- Registro independiente de los resultados.

La caché no se vacía entre todas las operaciones. Por tanto, las mediciones corresponden a las condiciones de ejecución del laboratorio.

### Verificación de consultas

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM ejemplo
WHERE id = 100;
```

Esta instrucción permite comprobar el plan de ejecución y determinar si PostgreSQL utiliza un recorrido secuencial o un índice.

---

## 📊 10. Resultados y métricas

### Dataset D2 — 100 000 registros

Los siguientes resultados corresponden a las medianas obtenidas en una ejecución del laboratorio.

Todos los tiempos se expresan en milisegundos y corresponden al tiempo total de cada carga de trabajo.

| Métrica | Sin índice | B-tree | ISAM |
|---|---:|---:|---:|
| Construcción del índice | — | 99.04 | **40.46** |
| W1 - Búsquedas existentes | 123425.43 | 775.79 | **765.85** |
| W2 - Búsquedas ausentes | 130757.60 | **735.62** | 859.57 |
| W3 - Inserciones | **30.61** | 81.86 | 127.26 |
| W4 - Consultas por rango | 10300.60 | **141.06** | 199.02 |
| Búsquedas posteriores | 10970.70 | **68.87** | 106.62 |

### Tiempo de construcción

```
B-tree   99.04 ms  ████████████████████
ISAM     40.46 ms  ████████
```

ISAM presentó un tiempo de construcción aproximadamente **59.15 % menor** que B-tree.

En esta configuración, ISAM construyó su índice aproximadamente **2.45 veces más rápido**.

### Búsquedas de claves existentes

```
Sin índice   123425.43 ms
B-tree          775.79 ms
ISAM            765.85 ms
```

Ambos índices redujeron considerablemente el tiempo de búsqueda respecto al recorrido secuencial.

ISAM fue aproximadamente 161 veces más rápido que el recorrido sin índice en esta carga de trabajo.

### Espacio de almacenamiento

| Métrica | Sin índice | B-tree | ISAM |
|---|---:|---:|---:|
| Tamaño inicial del índice | 0 B | 2260992 B | 1726104 B |
| Tamaño final del índice | 0 B | 2711552 B | 1754624 B |

### Comparación del tamaño inicial

```
B-tree   2.26 MB  ████████████████████
ISAM     1.73 MB  ███████████████
```

ISAM utilizó aproximadamente **23.66 % menos espacio inicial** que B-tree.

El tamaño de B-tree se obtiene mediante `pg_relation_size`, mientras que ISAM contabiliza sus archivos mediante `isam_info`.

### Resumen de resultados

| Indicador | Resultado |
|---|---|
| Menor tiempo de construcción | ISAM |
| Menor tamaño inicial entre índices | ISAM |
| Menor tiempo de búsqueda existente | ISAM |
| Menor tiempo de búsqueda ausente | B-tree |
| Menor tiempo de inserción | Sin índice |
| Menor tiempo de inserción entre índices | B-tree |
| Menor tiempo de consultas por rango | B-tree |
| Menor tiempo de búsqueda después de insertar | B-tree |

### Interpretación

Los resultados muestran que ISAM puede resultar favorable en escenarios donde se prioriza la construcción rápida del índice, el espacio de almacenamiento y las búsquedas sobre datos relativamente estables.

B-tree presenta ventajas frente a ISAM cuando se realizan inserciones, consultas por rango y búsquedas posteriores a las modificaciones.

El recorrido sin índice presenta menores costos de inserción porque no necesita actualizar una estructura adicional, pero su rendimiento en búsquedas es considerablemente inferior.

> Los resultados presentados corresponden exclusivamente al dataset D2 de 100 000 registros. No representan el comportamiento de todas las configuraciones posibles.

> La versión objetivo de PostgreSQL es 18.6. El servidor utilizado en la corrida documentada reportó PostgreSQL 18.7.

---

## 🌐 11. Distribución de datos

El proyecto incorpora un laboratorio distribuido compuesto por tres instancias independientes de PostgreSQL.

```mermaid
flowchart TD
    C["Coordinador Python"] --> A["Nodo A"]
    C --> B["Nodo B"]
    C --> D["Nodo C"]

    A <-->|20 ms| B
    A <-->|40 ms| D
    B <-->|25 ms| D
```

### Relaciones distribuidas

| Tabla | Contenido |
|---|---|
| `dist.empresa` | Empresas de transporte |
| `dist.ruta` | Rutas de transporte |
| `dist.paradero` | Paraderos registrados |
| `dist.coordenadas` | Coordenadas geográficas |

La tabla principal contiene **1 000 000 de registros sintéticos** en la configuración oficial.

### Fragmentación horizontal

La fragmentación horizontal consiste en dividir las filas de una tabla entre diferentes nodos.

Se implementan dos estrategias.

#### Estrategia 1: Fragmentación por ruta

Las coordenadas pertenecientes a una misma ruta se almacenan en el mismo nodo.

```text
Nodo = (ruta_id - 1) % 3
```

Ventajas esperadas:

- Menor cantidad de consultas multinodo por ruta.
- Mayor localidad de los datos.
- Recuperación conjunta de las coordenadas de una ruta.

Desventajas potenciales:

- Concentración de solicitudes en rutas populares.
- Posible desequilibrio de carga.

#### Estrategia 2: Fragmentación por coordenada

Los registros se distribuyen según su identificador.

```text
Nodo = (id - 1) % 3
```

Ventajas esperadas:

- Distribución más uniforme de los registros.
- Repartición de determinadas cargas entre los nodos.

Desventajas potenciales:

- Las consultas por ruta pueden requerir acceder a varios nodos.
- Mayor comunicación entre instancias.

### Comparación

| Característica | Por ruta | Por coordenada |
|---|---|---|
| Criterio de distribución | Identificador de ruta | Identificador de registro |
| Coordenadas de una ruta | Mismo nodo | Diferentes nodos |
| Consultas por ruta | Locales según ubicación | Multinodo |
| Riesgo de carga concentrada | Mayor en rutas populares | Depende del patrón de acceso |

### Replicación

Las tablas de catálogo se replican en los tres nodos:

- Empresas.
- Rutas.
- Paraderos.

Esto permite consultar los catálogos localmente sin realizar solicitudes adicionales a otros nodos.

La tabla principal de coordenadas se fragmenta, pero no se replica. Por ello, la indisponibilidad de un nodo puede impedir el acceso a su fragmento.

### Latencia simulada

| Conexión | Latencia |
|---|---:|
| Nodo A - Nodo B | 20 ms |
| Nodo A - Nodo C | 40 ms |
| Nodo B - Nodo C | 25 ms |

Las latencias se simulan mediante software para reproducir diferentes condiciones de comunicación.

---

## 📈 12. Experimentos distribuidos

### Distribución de operaciones

| Operación | Porcentaje |
|---|---:|
| Lecturas por identificador | 35 % |
| Lecturas por ruta | 35 % |
| Escrituras | 30 % |
| Total | 100 % |

```
Lecturas    70 %  ██████████████
Escrituras  30 %  ██████
```

La configuración oficial ejecuta 100 operaciones por fase y cinco repeticiones.

### Escenarios evaluados

| Escenario | Descripción |
|---|---|
| Normal | Ejecución de solicitudes con distribución regular |
| Sesgado | Concentración de solicitudes en determinados registros |
| Indisponibilidad | Simulación de un nodo que no puede atender solicitudes |

### Métricas registradas

- Tiempo total de ejecución.
- Mediana del tiempo por operación.
- Cantidad de operaciones locales.
- Cantidad de operaciones multinodo.
- Cantidad de solicitudes remotas.
- Latencia acumulada.
- Volumen aproximado de información transferida.
- Lecturas completadas.
- Escrituras completadas.
- Operaciones fallidas.

### Métodos de acceso comparados

- B-tree.
- ISAM.

Los índices se evalúan sobre las columnas utilizadas para las consultas por ruta.

Los resultados permiten analizar qué estrategia resulta más conveniente dependiendo de la distribución de los datos y el comportamiento de las solicitudes.

> Las latencias y los fallos de nodo se simulan desde el coordinador. El volumen de transferencia se estima mediante la representación JSON de los datos, no mediante una medición directa del tráfico TCP.

---

## 📁 13. Estructura del proyecto

```text
SMARTBUS-PROYECT/
│
├── frontend/
│   ├── Interfaz React
│   ├── Mapas
│   └── Proxy de servicios
│
├── backend/
│   └── smt/
│       ├── API REST
│       ├── Controladores
│       └── Servicios
│
├── database/
│   └── Scripts SQL
│
├── scripts/
│   └── Generación de geodatos
│
├── isam/
│   ├── src/
│   ├── sql/
│   ├── test/
│   └── scripts/
│
├── laboratorio/
│   ├── Experimentos de indexación
│   ├── Experimentos distribuidos
│   ├── Interfaz web
│   └── Pruebas
│
├── docker-compose.yml
└── README.md
```

---

## 💻 14. Instalación y ejecución

### Requisitos

- Docker Desktop o Docker Engine.
- Docker Compose v2.
- Git.
- Conexión a Internet.
- Espacio suficiente para generar los datasets experimentales.

No es necesario instalar Java, Node.js, Python, MariaDB o PostgreSQL directamente si se utiliza Docker.

### Clonar el repositorio

```bash
git clone https://github.com/CristhianRospigliosi/SMARTBUS-PROYECT.git
```

```bash
cd SMARTBUS-PROYECT
```

### Configurar variables de entorno

Crear un archivo `.env` en la carpeta principal del proyecto.

```env
REACT_APP_GEOAPIFY_API_KEY=TU_CLAVE_GEOAPIFY
LAB_WEB_PASSWORD=TU_CONTRASENA_SEGURA
```

La contraseña del laboratorio debe tener al menos 12 caracteres.

Verificar que las variables estén incluidas en la configuración del servicio frontend dentro de `docker-compose.override.yml`.

```yaml
services:
  frontend:
    environment:
      REACT_APP_GEOAPIFY_API_KEY: ${REACT_APP_GEOAPIFY_API_KEY:-}
      LAB_WEB_PASSWORD: ${LAB_WEB_PASSWORD:-}
```

No publicar contraseñas ni claves de API en el repositorio.

### Construir e iniciar los contenedores

```bash
docker compose --profile web up -d --build
```

### Verificar los servicios

```bash
docker compose --profile web ps
```

### Puertos utilizados

| Servicio | Dirección |
|---|---|
| Frontend SMARTBUS | http://localhost:3000/smartroad/ |
| Backend Spring Boot | http://localhost:8080 |
| Laboratorio BDII | http://localhost:8090 |
| MariaDB | localhost:3309 |
| PostgreSQL | localhost:5434 |
| Nodos distribuidos | Red interna Docker |

### Acceder a la aplicación

Abrir en el navegador:

```text
http://localhost:3000/smartroad/
```

---

## 🔬 15. Uso del laboratorio

Desde la interfaz principal de SMARTBUS se puede acceder a:

- **Benchmark BDII**
- **Distribución BDII**

También es posible ingresar directamente mediante:

```text
http://localhost:8090
```

### Ejecutar una prueba de indexación

1. Seleccionar el dataset.
2. Seleccionar la cantidad de registros.
3. Ejecutar la prueba.
4. Esperar la finalización de las cargas de trabajo.
5. Consultar los resultados.
6. Comparar los métodos de acceso.
7. Exportar las métricas.

### Ejecutar una prueba distribuida

1. Seleccionar la configuración experimental.
2. Seleccionar el método de indexación.
3. Ejecutar las estrategias de fragmentación.
4. Evaluar los escenarios de carga.
5. Consultar las métricas obtenidas.
6. Exportar los resultados.

### Persistencia de resultados

Los resultados se almacenan en el volumen `lab_results`.

Esto permite conservar el historial de experimentos incluso después de detener los contenedores.

Para copiar los resultados al equipo local:

```bash
docker compose cp laboratorio:/resultados ./resultados
```

### Ejecutar únicamente el laboratorio

```bash
docker compose up -d --build laboratorio
```

> Las pruebas de mayor tamaño pueden requerir un tiempo considerable, especialmente cuando se realizan consultas sin índice.

---

## 🔗 16. Acceso remoto mediante ngrok

Para realizar demostraciones desde otros dispositivos se puede utilizar ngrok.

```bash
ngrok http 3000
```

Posteriormente, acceder mediante la dirección pública generada:

```text
https://TU-DOMINIO-NGROK/smartroad/
```

El sistema utiliza un proxy para comunicar el frontend con los servicios internos.

De esta manera, solamente es necesario exponer un puerto de la aplicación.

```mermaid
flowchart LR
    U["Usuario remoto"] --> N["ngrok"]
    N --> F["Frontend"]
    F --> J["Backend"]
    F --> L["Laboratorio"]
    J --> DB[("Bases de datos")]
```

El acceso remoto está pensado para demostraciones temporales. Las bases de datos no necesitan exponerse directamente a Internet.

---

## ✅ 17. Pruebas y validación

El proyecto incorpora pruebas para verificar diferentes componentes del sistema.

| Componente | Validaciones |
|---|---|
| Núcleo ISAM | Construcción y búsqueda |
| ISAM | Inserciones y overflow |
| ISAM | Claves duplicadas |
| PostgreSQL | Integración del método de acceso |
| Consultas SQL | Igualdad y rangos |
| Laboratorio | Generación reproducible de datos |
| Laboratorio | Persistencia de resultados |
| Distribución | Ubicación de fragmentos |
| Distribución | Replicación de catálogos |
| Distribución | Simulación de cargas y fallos |

### Ejecutar pruebas del laboratorio

```bash
docker compose exec laboratorio python -m unittest discover -s tests -v
```

### Consultar registros de los contenedores

```bash
docker compose logs --tail=100 laboratorio lab_a lab_b lab_c
```

### Detener los servicios

```bash
docker compose --profile web down
```

> No utilizar `docker compose down -v` si se desea conservar las bases de datos y los resultados experimentales.

---

## ⚠️ 18. Limitaciones

- El índice ISAM implementado tiene un propósito principalmente académico.
- La estructura ISAM no realiza rebalanceo automático.
- Las inserciones concentradas pueden incrementar las cadenas de overflow.
- ISAM no incorpora WAL propio ni las mismas garantías de recuperación que B-tree.
- Las latencias distribuidas se simulan mediante software.
- La tabla principal fragmentada no cuenta con failover automático.
- La aplicación recomienda rutas directas, sin transbordos.
- No se dispone de información de tráfico ni horarios en tiempo real.
- Las distancias de aproximación son geográficas, no recorridos peatonales reales.
- Los resultados experimentales dependen del hardware, la configuración y las condiciones de ejecución.

Las métricas incluidas corresponden a las ejecuciones documentadas. Los resultados adicionales pueden incorporarse mediante los archivos CSV y JSON generados por el laboratorio.

---

## 📝 19. Conclusiones

SMARTBUS demuestra la integración de una aplicación web funcional con diferentes técnicas de almacenamiento, indexación y distribución de datos.

La implementación de ISAM permite analizar un método de acceso alternativo al B-tree nativo de PostgreSQL y estudiar sus ventajas y limitaciones mediante experimentos reproducibles.

Los resultados obtenidos muestran que:

- La utilización de índices mejora considerablemente el rendimiento de las búsquedas.
- ISAM puede ofrecer ventajas en tiempo de construcción y espacio de almacenamiento.
- B-tree presenta ventajas en determinados escenarios de modificación y consulta.
- La estrategia de fragmentación influye en la comunicación entre nodos.
- La replicación de catálogos permite reducir solicitudes remotas.
- No existe una única estrategia óptima para todas las cargas de trabajo.

El proyecto permite comprender cómo las decisiones relacionadas con el almacenamiento, la indexación y la distribución afectan directamente el rendimiento de una aplicación.

---

## 📖 20. Referencias

- [Documentación oficial de PostgreSQL](https://www.postgresql.org/docs/18/)
- [PostgreSQL - Index Access Methods](https://www.postgresql.org/docs/18/indexam.html)
- [PostgreSQL - B-tree Indexes](https://www.postgresql.org/docs/18/btree.html)
- [PostgreSQL - EXPLAIN](https://www.postgresql.org/docs/18/using-explain.html)
- [Documentación de Spring Boot](https://spring.io/projects/spring-boot)
- [Documentación de React](https://react.dev/)
- [Documentación de Docker](https://docs.docker.com/)
- [Documentación de Psycopg](https://www.psycopg.org/psycopg3/docs/)
- [Documentación de Leaflet](https://leafletjs.com/)
- [Documentación de Geoapify](https://www.geoapify.com/)

---

## 👥 21. Autoría

Proyecto académico desarrollado por el equipo SMARTBUS para el curso de **Base de Datos II**.

Se utilizó asistencia de herramientas de inteligencia artificial, específicamente ChatGPT de OpenAI, durante el desarrollo, depuración, validación y documentación de determinados componentes del proyecto.

---

<div align="center">

## 🚌 SMARTBUS

**Transporte público, indexación y distribución de datos en un mismo sistema.**

Proyecto Final — Base de Datos II

</div>
