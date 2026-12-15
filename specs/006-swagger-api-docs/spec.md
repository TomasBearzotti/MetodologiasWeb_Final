# Feature Specification: Documentación Interactiva de la API (Swagger 2.0)

**Feature Branch**: `006-swagger-api-docs`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Configurar la documentación interactiva de la API usando estrictamente la especificación Swagger 2.0 (`swagger: \"2.0\"`), servida desde el backend en `/api/docs`. Requisitos técnicos y funcionales: 1. Configuración base modular en Backend: montar Swagger UI en `GET /api/docs` y el JSON crudo en `GET /api/docs.json`, estructurando la especificación de forma modular por recurso para que el resto del equipo pueda sumar `artists` y `venues` en futuros PRs sin conflictos de merge. 2. Cobertura inicial: documentar `/health` y todos los endpoints de `events` (`GET /events`, `GET /events/{id}`, `POST /events`, `PUT /events/{id}`, `DELETE /events/{id}` con baja lógica y física), incluyendo definiciones de modelos (`Event`, `CreateEventInput`, `UpdateEventInput`, `PaginatedEventsResponse`, `ErrorResponse`) y códigos HTTP (`200`, `201`, `400`, `401`, `403`, `404`). 3. Compatibilidad con desarrollo local y despliegue productivo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explorar y probar la API desde la interfaz interactiva (Priority: P1)

Como evaluador, desarrollador o integrante del equipo, quiero acceder a una página de documentación interactiva en `/api/docs` para ver todos los endpoints disponibles de EventPass, sus parámetros, modelos de datos y códigos de respuesta, y poder probar consultas directamente desde el navegador sin herramientas externas.

**Why this priority**: Es el núcleo del requisito evaluable de la consigna (+1 punto). Sin la vista interactiva accesible en `/api/docs` y respaldada por una especificación Swagger 2.0 válida, la funcionalidad no entrega valor ni cumple el criterio de entrega.

**Independent Test**: Abrir `/api/docs` en el navegador (tanto en entorno local como en el entorno desplegado), verificar que cargue la interfaz interactiva con la documentación de salud del servicio y del recurso de eventos, y ejecutar una consulta pública de listado de eventos desde la propia página obteniendo una respuesta exitosa.

**Acceptance Scenarios**:

1. **Given** el servicio está en ejecución, **When** un usuario navega a `/api/docs`, **Then** visualiza la interfaz interactiva con el título, la descripción y la versión de la API de EventPass, agrupando los endpoints por categoría (salud del sistema y eventos).
2. **Given** un usuario visualiza `/api/docs`, **When** despliega la operación de listado de eventos y ejecuta una prueba interactiva, **Then** la solicitud se envía contra la API activa y muestra el código de estado y el cuerpo de respuesta real.
3. **Given** un usuario accede a `/api/docs.json`, **When** descarga o inspecciona el documento devuelto, **Then** recibe un JSON válido que declara estrictamente la versión `"2.0"` de Swagger (`"swagger": "2.0"`) y contiene la especificación completa servida por la interfaz.

---

### User Story 2 - Consultar contratos completos de Eventos y Salud del Servicio (Priority: P1)

Como consumidor de la API o docente evaluador, quiero que cada endpoint ya implementado de eventos y el chequeo de salud cuenten con su contrato completo —incluyendo parámetros de consulta, cuerpo de entrada, modelos de respuesta, requisitos de autorización y posibles errores— para entender con exactitud cómo interactuar con cada operación sin leer el código fuente.

**Why this priority**: Una documentación incompleta o desalineada con los endpoints reales no permite evaluar ni consumir el recurso `events` correctamente, especialmente en operaciones administrativas y de borrado lógico/físico.

**Independent Test**: Revisar en `/api/docs` y en `/api/docs.json` cada una de las operaciones documentadas (`GET /health`, `GET /events`, `GET /events/{id}`, `POST /events`, `PUT /events/{id}`, `DELETE /events/{id}`) y comprobar que estén presentes los modelos de datos requeridos y todos los códigos de estado esperados.

**Acceptance Scenarios**:

1. **Given** un usuario consulta la sección de Eventos en `/api/docs`, **When** inspecciona `GET /events`, **Then** encuentra documentados los parámetros de consulta de paginación (`page`, `limit`) y de filtrado (`includeInactive`), junto con el esquema de respuesta correspondiente.
2. **Given** un usuario inspecciona `POST /events` y `PUT /events/{id}`, **When** revisa sus especificaciones, **Then** visualiza los campos obligatorios y opcionales de entrada (`CreateEventInput`, `UpdateEventInput`), la indicación de que requieren sesión con rol administrador y las respuestas posibles (`201`/`200`, `400`, `401`, `403` y `404` cuando aplica).
3. **Given** un usuario inspecciona `DELETE /events/{id}`, **When** lee su descripción y parámetros, **Then** comprende claramente la diferencia entre baja lógica (`mode=soft`, por defecto) y baja física (`mode=hard`), junto con las respuestas `200`, `400`, `401`, `403` y `404`.
4. **Given** un usuario consulta la sección de Salud en `/api/docs`, **When** inspecciona el endpoint de estado del servicio (`/health`), **Then** ve documentada la respuesta `200` con estado operativo, tiempo activo y marca temporal.

---

### User Story 3 - Extender la documentación por recurso sin conflictos entre integrantes (Priority: P2)

Como integrante del equipo responsable de un nuevo recurso (`artists` o `venues`), quiero que la definición de la especificación esté separada por recurso sobre una base común, para poder agregar mis propios endpoints y modelos en un Pull Request independiente sin generar conflictos de merge con el trabajo de mis compañeros.

**Why this priority**: El proyecto exige PRs individuales por integrante para acreditar autoría del requisito opcional de Swagger 2.0. Una estructura monolítica provocaría conflictos constantes al integrar `events`, `artists` y `venues`.

**Independent Test**: Verificar que la especificación se compone a partir de una definición base compartida (metadatos, esquemas comunes y configuración general) más definiciones independientes por recurso, de modo que incorporar un recurso nuevo solo requiera crear su archivo propio y registrarlo en el punto de composición.

**Acceptance Scenarios**:

1. **Given** la documentación base ya incluye `events`, **When** otro integrante agrega la documentación de `artists` o `venues`, **Then** puede definir sus rutas y modelos en un módulo dedicado a su recurso sin modificar las definiciones de `events`.
2. **Given** se registran múltiples módulos de recursos en la especificación base, **When** se solicita `/api/docs` o `/api/docs.json`, **Then** todos los recursos aparecen consolidados en un único documento Swagger 2.0 válido sin sobrescribir las rutas ni los modelos de otros recursos.

---

### Edge Cases

- ¿Qué ocurre si un usuario navega a `/api/docs` con o sin barra final (`/api/docs/` vs `/api/docs`)? Ambas variantes deben resolver correctamente a la interfaz interactiva sin devolver un error 404.
- ¿Qué ocurre si un usuario intenta ejecutar desde `/api/docs` una operación protegida (`POST`, `PUT` o `DELETE` de eventos) sin haber iniciado sesión o con rol `user`? La API debe responder con `401` (sin sesión) o `403` (sin permisos de administrador) de acuerdo con los códigos documentados.
- ¿Qué ocurre al consultar `/api/docs` a través de un proxy intermedio (entorno local de desarrollo o dominio productivo)? Tanto la página de documentación como la carga del archivo `/api/docs.json` y las pruebas interactivas deben resolver contra el mismo origen sin errores de recursos bloqueados ni rutas rotas.
- ¿Cómo se documenta `/health` cuando el resto de los recursos públicos vive bajo el prefijo `/api`? La especificación debe garantizar que las pruebas interactivas y las rutas documentadas reflejen las URLs reales accesibles por el cliente sin inconsistencias de prefijo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST exponer una interfaz web interactiva de documentación de la API accesible mediante `GET /api/docs` (soportando con y sin barra final).
- **FR-002**: El sistema MUST exponer el documento crudo de especificación en formato JSON mediante `GET /api/docs.json`.
- **FR-003**: El documento servido en `/api/docs.json` MUST cumplir estrictamente con la especificación **Swagger 2.0**, declarando el campo raíz `"swagger": "2.0"` (no OpenAPI 3.x), junto con metadatos `info` (título, descripción y versión), tipos de contenido consumidos/producidos (`application/json`), definiciones de modelos (`definitions`) y rutas (`paths`).
- **FR-004**: La especificación MUST organizarse de forma modular separando la configuración base y modelos comunes de las definiciones específicas de cada recurso, permitiendo incorporar futuros recursos (`artists`, `venues`) de manera aislada.
- **FR-005**: La documentación MUST incluir el endpoint de verificación de salud del servicio (`/health`) con su respuesta exitosa `200` y estructura de estado operativo.
- **FR-006**: La documentación MUST cubrir la totalidad de los endpoints implementados del recurso `events`:
  - `GET /events`: listado de eventos con parámetros de consulta de paginación (`page`, `limit`) y filtrado (`includeInactive`).
  - `GET /events/{id}`: consulta de detalle de un evento por identificador.
  - `POST /events`: alta de un nuevo evento (operación protegida para administradores).
  - `PUT /events/{id}`: actualización parcial o total de un evento existente (operación protegida para administradores).
  - `DELETE /events/{id}`: eliminación de un evento (operación protegida para administradores), documentando explícitamente el parámetro `mode` con sus dos modalidades: baja lógica (`soft`, por defecto) y baja física (`hard`).
- **FR-007**: La especificación MUST definir y reutilizar los siguientes modelos de datos en `definitions`: `Event`, `CreateEventInput`, `UpdateEventInput`, `PaginatedEventsResponse` y `ErrorResponse`, reflejando los campos, tipos de datos, restricciones básicas (obligatoriedad, valores mínimos, formatos de fecha/URL) y ejemplos representativos.
- **FR-008**: Cada operación documentada MUST especificar todos sus códigos de respuesta HTTP aplicables dentro del conjunto `200`, `201`, `400`, `401`, `403` y `404`, indicando claramente cuándo corresponde error de validación o identificador inválido (`400`), falta de autenticación (`401`), permisos insuficientes (`403`) o recurso inexistente (`404`).
- **FR-009**: Las operaciones protegidas de escritura (`POST`, `PUT`, `DELETE`) MUST indicar explícitamente en la documentación que requieren una sesión autenticada con rol `admin`.
- **FR-010**: La documentación interactiva y el documento JSON MUST ser accesibles de forma pública (sin requerir autenticación previa para leerlos) y funcionar correctamente tanto en acceso directo local como a través de proxies en desarrollo y producción.

### Key Entities *(include if feature involves data)*

- **Documento de Especificación Swagger 2.0**: Contrato formal en formato JSON (`swagger: "2.0"`) que describe metadatos del servicio, rutas agrupadas por etiqueta, parámetros, requisitos de autorización y esquemas de datos compartidos.
- **Módulo de Recurso Documentado**: Unidad independiente que agrupa las rutas (`paths`), etiquetas (`tags`) y definiciones de modelos (`definitions`) correspondientes a un recurso del dominio (inicialmente `events`, extensible a `artists` y `venues`).
- **Event**: Entidad de dominio de cartelera con identificador, título, descripción, fecha, precio, entradas disponibles, URL opcional de póster, indicador de estado activo (`isActive`) y marcas de tiempo de creación/actualización.
- **CreateEventInput / UpdateEventInput**: Contratos de entrada para alta y modificación de eventos, reflejando campos obligatorios en creación y campos opcionales con validación de al menos un atributo en actualización.
- **PaginatedEventsResponse**: Contrato de respuesta para listados paginados de eventos, combinando el arreglo de elementos con metadatos de paginación (página actual, límite por página, total de elementos y total de páginas).
- **ErrorResponse**: Contrato estandarizado de error devuelto por la API ante fallos de validación, autenticación, autorización o recursos no encontrados.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los endpoints de `events` (5 operaciones) y el endpoint de salud del servicio (`/health`) figuran documentados y visibles en `/api/docs` con sus parámetros, modelos y códigos HTTP correspondientes.
- **SC-002**: El documento obtenido en `/api/docs.json` pasa validación estricta contra el estándar Swagger 2.0 (`"swagger": "2.0"`) con 0 errores de esquema.
- **SC-003**: Un evaluador o desarrollador puede abrir `/api/docs`, ubicar un endpoint público de eventos y ejecutar una prueba exitosa en menos de 1 minuto sin consultar el código fuente ni herramientas externas.
- **SC-004**: Un integrante del equipo puede incorporar la documentación de un nuevo recurso (`artists` o `venues`) agregando un único módulo nuevo y registrándolo en el ensamblador base, sin editar los archivos de definición de `events`.
- **SC-005**: La documentación interactiva en `/api/docs` y el JSON en `/api/docs.json` cargan con código `200` y sin errores de recursos faltantes tanto en entorno local como en el entorno productivo desplegado.

## Assumptions

- La documentación en `/api/docs` y `/api/docs.json` es de acceso público para facilitar la evaluación docente y el consumo por parte del equipo; la protección por sesión/rol sigue aplicándose en los endpoints reales de escritura cuando se prueban desde la interfaz.
- La autenticación de la aplicación utiliza cookies de sesión *first-party* gestionadas por el sistema de autenticación existente; al probar endpoints protegidos desde `/api/docs` en el mismo origen, el navegador reutilizará la sesión activa del usuario si ya inició sesión.
- Aunque el listado actual de `GET /api/events` todavía soporta únicamente `includeInactive` en producción hasta que se integre el PR de paginación, la documentación incluirá desde ahora los parámetros `page` y `limit` y el modelo `PaginatedEventsResponse` solicitados, dejando clara la estructura esperada para su alineación con la implementación de paginación.
- El endpoint `/health` actualmente responde en la raíz del servicio (`/health`) mientras que los recursos del dominio responden bajo `/api/*`; durante la planificación técnica se definirá la estrategia más limpia de `basePath`/rutas para que tanto `/health` como `/api/events` sean coherentes y probables desde Swagger 2.0.
- Los recursos `artists` y `venues` están fuera del alcance de esta iteración inicial y serán incorporados por sus respectivos responsables en PRs posteriores aprovechando la estructura modular aquí establecida.
