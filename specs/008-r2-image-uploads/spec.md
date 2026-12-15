# Feature Specification: Carga de Imágenes en Almacenamiento Externo (Cloudflare R2)

**Feature Branch**: `008-r2-image-uploads`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Implementar el servicio base de carga de imágenes en almacenamiento externo usando Cloudflare R2 (compatible con S3) e integrarlo en el módulo de `events` (`posterUrl`), persistiendo en MongoDB únicamente la URL pública de la imagen. Backend: servicio de almacenamiento con inicialización perezosa y variables documentadas en `.env.example`, endpoint reutilizable `POST /api/uploads` protegido solo para `admin` (401/403), validación de formato JPEG/PNG/WebP y máximo 5 MB (400), parámetro opcional `folder` por whitelist (`events`, `artists`, `venues`, default `events`) organizando objetos como `<folder>/<uuid>.<ext>`, respuesta `201` `{ url, key }` y documentación en Swagger 2.0. Frontend: mutación de subida a `/api/uploads`, componente reutilizable `ImageUpload` desacoplado (`folder`, `value`, `onChange`) con vista previa, validación en cliente, estado de carga y errores claros, e integración en creación/edición de eventos en `/admin/events` verificando visualización en `/admin/events`, `/` y `/events/:id`."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Subir un póster al crear o editar un evento desde el panel admin (Priority: P1)

Como administrador de EventPass, quiero seleccionar un archivo de imagen desde mi computadora al crear o editar un evento en `/admin/events`, ver una vista previa inmediata tras subirlo al almacenamiento externo y guardar únicamente la URL pública resultante, para que los pósters se muestren en el panel de administración, en la cartelera pública (`/`) y en la vista de detalle (`/events/:id`).

**Why this priority**: Es el flujo completo evaluable de la consigna (+1 punto): demuestra la subida real al almacenamiento externo, la persistencia exclusiva de la URL en la base de datos y la visualización pública de la imagen.

**Independent Test**: Iniciar sesión como `admin`, abrir `/admin/events`, crear un nuevo evento seleccionando una imagen PNG/JPG/WebP válida (< 5 MB), confirmar que aparece la vista previa y se completa la URL pública, guardar el evento y verificar que el póster se renderiza correctamente en `/admin/events`, `/` y `/events/:id`. Luego editar el mismo evento reemplazando la imagen por otra y comprobar que se actualiza la vista previa y la visualización pública.

**Acceptance Scenarios**:

1. **Given** un administrador está en el formulario de creación de evento en `/admin/events`, **When** selecciona un archivo JPEG, PNG o WebP de hasta 5 MB, **Then** ve un indicador de carga mientras se sube al almacenamiento externo, recibe la URL pública generada y visualiza inmediatamente la vista previa del póster.
2. **Given** la imagen se subió correctamente en el formulario, **When** el administrador guarda el evento, **Then** en la base de datos se almacena únicamente la URL pública de la imagen (sin contenido binario) y el póster se muestra en `/admin/events`, `/` y `/events/:id`.
3. **Given** un administrador edita un evento que ya tiene póster, **When** abre el formulario de edición, **Then** visualiza la vista previa del póster actual y puede reemplazarlo subiendo una nueva imagen o quitarlo antes de guardar.

---

### User Story 2 - Proteger y validar el servicio de carga de imágenes en la API (Priority: P1)

Como responsable de seguridad y operador de la plataforma, quiero que el endpoint `POST /api/uploads` solo permita subidas a administradores autenticados, valide estrictamente el formato (JPEG, PNG, WebP), el tamaño (máximo 5 MB) y la carpeta destino permitida, y no impida el arranque del servidor si las credenciales de almacenamiento aún no fueron configuradas.

**Why this priority**: Evita subidas anónimas o abusivas al bucket externo, garantiza respuestas HTTP claras (`201`, `400`, `401`, `403`) y asegura que el entorno local o los despliegues sin credenciales de almacenamiento sigan levantando sin fallos.

**Independent Test**: Enviar peticiones a `POST /api/uploads` sin sesión (`401`), con sesión de rol `user` (`403`), con sesión `admin` pero sin archivo o con archivo inválido/mayor a 5 MB o carpeta fuera de whitelist (`400`), y con sesión `admin` y una imagen válida (`201` con `{ url, key }` en formato `<folder>/<uuid>.<ext>`). Verificar además que el servidor arranca sin error cuando faltan las variables de almacenamiento.

**Acceptance Scenarios**:

1. **Given** un usuario no autenticado intenta subir un archivo a `POST /api/uploads`, **When** envía la solicitud, **Then** el sistema responde `401` rechazando la operación.
2. **Given** un usuario autenticado con rol `user` intenta subir un archivo a `POST /api/uploads`, **When** envía la solicitud, **Then** el sistema responde `403` indicando permisos insuficientes.
3. **Given** un administrador envía un archivo que no es JPEG/PNG/WebP, supera los 5 MB, falta el archivo o especifica una carpeta fuera de `events`/`artists`/`venues`, **When** envía la solicitud, **Then** el sistema responde `400` con un mensaje descriptivo sin subir ningún objeto al almacenamiento externo.
4. **Given** un administrador envía una imagen válida con `folder=events` (o sin `folder`, aplicando el valor por defecto `events`), **When** el almacenamiento externo procesa la carga, **Then** el sistema responde `201` con `{ url, key }` donde `key` sigue el patrón `events/<identificador-unico>.<ext>` y `url` es la URL pública accesible.

---

### User Story 3 - Reutilizar la carga de imágenes en futuros recursos y consultarla en Swagger 2.0 (Priority: P2)

Como integrante del equipo responsable de `artists` o `venues`, quiero contar con un endpoint parametrizable por carpeta (`events`, `artists`, `venues`), un componente visual de subida desacoplado y la documentación del endpoint en `/api/docs` para integrar la carga de `photoUrl` en mis propios formularios sin duplicar lógica ni modificar el módulo de `events`.

**Why this priority**: El requisito de imágenes en el plan de trabajo prevé que Franco (`artists`) y Luca (`venues`) integren sus propios formularios en PRs posteriores apoyándose en esta base compartida.

**Independent Test**: Verificar que `POST /api/uploads` acepta `folder=artists` y `folder=venues`, que el componente de carga de imagen recibe `folder`, `value` y `onChange` sin acoplarse a campos de eventos, y que `POST /uploads` figura documentado en `/api/docs` y `/api/docs.json`.

**Acceptance Scenarios**:

1. **Given** un desarrollador integra el componente de carga en otro formulario pasando `folder="artists"` o `folder="venues"`, **When** sube una imagen válida, **Then** el objeto se almacena bajo el prefijo `artists/` o `venues/` y el componente notifica la nueva URL mediante `onChange`.
2. **Given** un evaluador o integrante abre `/api/docs`, **When** consulta la sección de Uploads, **Then** encuentra documentado `POST /uploads` con sus parámetros (`file`, `folder`), requisito de sesión administrador y códigos de respuesta `201`, `400`, `401` y `403`.

---

### Edge Cases

- ¿Qué ocurre si el servidor se inicia sin las variables de entorno de almacenamiento configuradas? El servidor debe arrancar normalmente y atender el resto de los endpoints; solo si alguien intenta subir un archivo mediante `POST /api/uploads` devolverá un error controlado indicando que el servicio de almacenamiento no está configurado.
- ¿Qué ocurre si el usuario selecciona en el navegador un archivo mayor a 5 MB o de un formato no soportado (por ejemplo PDF o GIF)? El componente debe rechazarlo inmediatamente en el cliente con un mensaje claro sin disparar una petición innecesaria al servidor.
- ¿Qué ocurre si la subida al almacenamiento externo falla por red o error de credenciales? El componente muestra un mensaje de error claro, restaura el estado interactivo y conserva cualquier URL previa que tuviera el evento editado.
- ¿Qué ocurre si el administrador intenta guardar el formulario mientras una imagen todavía se está subiendo? El botón de guardado debe permanecer deshabilitado o esperar a que finalice la subida para evitar guardar un evento sin la nueva URL.
- ¿Qué ocurre si se envía un evento sin póster (campo opcional)? El evento debe poder crearse y editarse normalmente sin imagen, y la cartelera/detalle seguir mostrando su estado visual por defecto.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST proveer un servicio de almacenamiento externo compatible con Cloudflare R2 con inicialización perezosa, de modo que la ausencia de credenciales de almacenamiento no impida el arranque del servidor ni el funcionamiento de otros endpoints.
- **FR-002**: El sistema MUST documentar en la plantilla de variables de entorno del backend todas las variables requeridas (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`) sin valores reales.
- **FR-003**: El sistema MUST exponer el endpoint `POST /api/uploads` protegido exclusivamente para usuarios autenticados con rol `admin`, devolviendo `401` sin sesión y `403` para usuarios con rol `user`.
- **FR-004**: El endpoint `POST /api/uploads` MUST recibir archivos en memoria (sin crear archivos temporales en disco), validar que exista un archivo adjunto, aceptar únicamente los tipos `image/jpeg`, `image/png` e `image/webp`, y rechazar archivos mayores a 5 MB devolviendo `400` con un mensaje descriptivo.
- **FR-005**: El endpoint `POST /api/uploads` MUST aceptar un parámetro opcional `folder` restringido a una lista blanca (`events`, `artists`, `venues`) con valor por defecto `events`, devolviendo `400` ante valores fuera de la lista blanca y generando la clave del objeto como `<folder>/<identificador-unico>.<ext>`.
- **FR-006**: Ante una carga exitosa, `POST /api/uploads` MUST responder con HTTP `201` y un cuerpo JSON que incluya `{ url, key }`, donde `url` corresponde a `<R2_PUBLIC_URL>/<key>` (normalizando barras finales).
- **FR-007**: El endpoint `POST /uploads` MUST quedar documentado en la especificación Swagger 2.0 existente (`/api/docs` y `/api/docs.json`) con sus parámetros, seguridad de administrador y códigos `201`, `400`, `401` y `403`.
- **FR-008**: El frontend MUST proveer una operación de subida de archivos hacia `/api/uploads` (ruta relativa, manteniendo cookies *first-party*) y un componente reutilizable de carga de imágenes desacoplado (`folder`, `value`, `onChange`) que valide formato (`image/jpeg`, `image/png`, `image/webp`) y tamaño máximo (5 MB) antes de subir, muestre vista previa de la imagen actual o recién subida, indicador de carga, opción para quitar/reemplazar y mensajes de error claros.
- **FR-009**: El formulario de creación y edición de eventos en `/admin/events` MUST integrar el componente reutilizable de carga de imágenes configurado con `folder="events"` para gestionar `posterUrl`, manteniendo la compatibilidad con la validación del formulario y evitando enviar el formulario mientras una subida está en curso.
- **FR-010**: Al guardar un evento con póster subido, el sistema MUST persistir únicamente la URL pública de la imagen en la base de datos y mostrarla correctamente en `/admin/events`, en la Cartelera Pública (`/`) y en la vista de detalle (`/events/:id`).

### Key Entities *(include if feature involves data)*

- **UploadedImage**: Representa el resultado de una carga exitosa al almacenamiento externo, compuesto por `url` (URL pública persistible) y `key` (ruta del objeto dentro del bucket con formato `<folder>/<uuid>.<ext>`).
- **UploadFolder**: Conjunto acotado de carpetas válidas en el almacenamiento externo (`events`, `artists`, `venues`) que segrega los activos por recurso del dominio.
- **Event (`posterUrl`)**: Entidad de cartelera existente cuyo atributo opcional `posterUrl` almacena exclusivamente la URL pública de la imagen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de las solicitudes no autenticadas (`401`), con rol `user` (`403`), con formato distinto a JPEG/PNG/WebP (`400`), tamaño superior a 5 MB (`400`) o carpeta fuera de whitelist (`400`) son rechazadas antes de escribir en el almacenamiento externo.
- **SC-002**: Un administrador puede subir un póster y crear o actualizar un evento en `/admin/events` en menos de 30 segundos, viendo la vista previa inmediata y confirmando que la imagen se muestra en `/admin/events`, `/` y `/events/:id`.
- **SC-003**: El 100% de los eventos guardados con imagen persisten únicamente una URL pública válida en `posterUrl` (0 bytes de contenido binario almacenados en la base de datos).
- **SC-004**: El servidor arranca con normalidad y atiende el resto de la API aun cuando las variables de entorno de almacenamiento no estén definidas.
- **SC-005**: El componente de carga y el endpoint `POST /api/uploads` permiten a otro integrante incorporar imágenes para `artists` o `venues` únicamente pasando `folder="artists"` o `folder="venues"` sin modificar la lógica de subida ni el módulo de eventos.

## Assumptions

- El bucket de Cloudflare R2 y su dominio público (por ejemplo `https://media-eventpass.zotti.com.ar` o URL pública `r2.dev`) se configuran en Cloudflare y sus credenciales se inyectan vía `.env` local y variables de entorno en Render.
- Al reemplazar el póster de un evento existente o eliminar un evento, esta primera iteración no borra automáticamente el archivo anterior del bucket R2 (la limpieza de objetos huérfanos queda fuera de alcance para mantener el PR acotado y simple).
- En la vista `/admin/events` se mostrará una miniatura del póster junto al título del evento (cuando `posterUrl` exista) para que el administrador pueda verificar visualmente la imagen cargada sin salir de la tabla.
- Las credenciales de Cloudflare R2 nunca se versionan en Git; solo se agregan los nombres de variables vacíos en `backend/.env.example`.
