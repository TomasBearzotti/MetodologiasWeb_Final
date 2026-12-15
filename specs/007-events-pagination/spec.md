# Feature Specification: Paginación de Eventos (`?page=&limit=`)

**Feature Branch**: `007-events-pagination`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Implementar paginación real en el backend y frontend para el modelo `events` siguiendo el formato `?page=&limit=`. 1. Backend (`GET /api/events`): aceptar query params `page` (default `1`, entero >= 1) y `limit` (default `6` o `9`, entero entre 1 y 50), validar devolviendo `400` si los parámetros son inválidos, aplicar paginación real junto con conteo total sobre el mismo filtro (respetando `isActive` para vista pública vs admin) y devolver `{ data: Event[], pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage } }`. 2. Frontend: actualizar consulta de eventos para soportar `{ page, limit, ... }`, agregar controles de paginación reutilizables (Anterior, números de página / 'Página X de Y', Siguiente y selector de límite opcional) en la Cartelera Pública (`/`) y en el Panel Admin (`/admin/events`), y asegurar al menos 20–24 eventos en los datos de ejemplo para demostrar la paginación en múltiples páginas."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navegar la cartelera pública de eventos por páginas (Priority: P1)

Como visitante de EventPass, quiero explorar la cartelera pública de eventos activos dividida en páginas manejables (con controles para avanzar, retroceder, saltar a una página y elegir cuántos eventos ver por página) para recorrer el catálogo cómodamente sin cargar toda la lista de una sola vez.

**Why this priority**: Es la experiencia principal del usuario final y el núcleo del requisito evaluable de paginación (+1 punto). Permite verificar de forma inmediata que la consulta paginada y la interfaz trabajan juntas sobre datos reales.

**Independent Test**: Abrir la cartelera pública (`/`), comprobar que se muestra únicamente la primera página de eventos activos (por defecto 6 eventos), avanzar a la página 2 y volver a la página 1, verificando que los elementos mostrados cambian y que el indicador refleja con precisión la página actual y el total de páginas.

**Acceptance Scenarios**:

1. **Given** existen al menos 20 eventos activos en la cartelera, **When** un visitante ingresa a `/`, **Then** visualiza los primeros 6 eventos activos ordenados cronológicamente, junto con el indicador "Página 1 de N", el botón "Anterior" deshabilitado y el botón "Siguiente" habilitado.
2. **Given** el visitante está en la página 1, **When** hace clic en "Siguiente" o en el número de página `2`, **Then** se cargan y muestran los siguientes 6 eventos sin duplicar ítems de la página anterior y el botón "Anterior" pasa a estar habilitado.
3. **Given** el visitante está en la última página disponible, **When** observa los controles de paginación, **Then** el botón "Siguiente" aparece deshabilitado y se muestran únicamente los eventos restantes de esa página.
4. **Given** el visitante está en la página 2, **When** cambia el tamaño de página (por ejemplo, de 6 a 12 eventos por página), **Then** la vista vuelve automáticamente a la página 1 y recalcula el total de páginas en función del nuevo límite.

---

### User Story 2 - Gestionar eventos paginados en el panel de administración (Priority: P1)

Como administrador, quiero que el listado de eventos en `/admin/events` (que incluye tanto eventos activos como inactivos) esté paginado con los mismos controles reutilizables para administrar grandes volúmenes de registros de forma ordenada y consistente con la cartelera pública.

**Why this priority**: El panel de administración muestra todos los eventos (incluidos los dados de baja lógica) y realiza altas, ediciones y bajas. Sin paginación en el panel y sin un conteo coherente sobre el filtro de administración, la experiencia queda inconsistente respecto a la vista pública.

**Independent Test**: Iniciar sesión como `admin`, navegar a `/admin/events`, comprobar que se muestran tanto eventos activos como inactivos paginados con totales exactos, recorrer páginas, cambiar el límite y verificar que tras dar de baja o eliminar un evento el listado y los metadatos de paginación se actualizan automáticamente.

**Acceptance Scenarios**:

1. **Given** existen eventos activos e inactivos registrados, **When** un administrador accede a `/admin/events`, **Then** el total de elementos y de páginas refleja la suma de eventos activos e inactivos, diferenciándose correctamente de la cartelera pública que solo cuenta eventos activos.
2. **Given** un administrador se encuentra en la última página de `/admin/events` donde queda un único evento, **When** realiza una baja física de ese evento, **Then** la lista se actualiza y regresa automáticamente a la página anterior válida en lugar de quedar atrapada en una página vacía.
3. **Given** un administrador crea un nuevo evento desde `/admin/events`, **When** se confirma el alta, **Then** los metadatos de total de eventos y páginas se actualizan reflejando el nuevo registro.

---

### User Story 3 - Consumir la API paginada con validación estricta y datos de demostración suficientes (Priority: P2)

Como consumidor de la API o docente evaluador, quiero consultar `GET /api/events?page=&limit=` recibiendo metadatos completos de paginación y errores claros `400` ante parámetros inválidos, contando además con un conjunto inicial de al menos 20–24 eventos de ejemplo para demostrar múltiples páginas en cualquier entorno.

**Why this priority**: Garantiza la robustez del contrato público de la API, la alineación con la documentación interactiva Swagger 2.0 y la demostrabilidad inmediata en la defensa oral sin necesidad de cargar datos manualmente.

**Independent Test**: Consultar `GET /api/events?page=2&limit=6` verificando la estructura `{ data, pagination }` con `total`, `page`, `limit`, `totalPages`, `hasNextPage` y `hasPrevPage`; probar consultas inválidas (`page=0`, `page=-1`, `limit=100`, `page=abc`) verificando respuestas `400`; y ejecutar el proceso de carga inicial de datos comprobando que puebla al menos 20–24 eventos.

**Acceptance Scenarios**:

1. **Given** hay 24 eventos cargados (22 activos y 2 inactivos), **When** se solicita `GET /api/events?page=2&limit=6`, **Then** responde `200` con 6 eventos activos y `pagination: { total: 22, page: 2, limit: 6, totalPages: 4, hasNextPage: true, hasPrevPage: true }`.
2. **Given** se solicita `GET /api/events?page=1&limit=6&includeInactive=true`, **When** se procesa la consulta, **Then** responde `200` con `pagination.total: 24` y `pagination.totalPages: 4`.
3. **Given** un cliente envía parámetros fuera de rango o no numéricos (`page=0`, `page=abc`, `limit=0`, `limit=51`, `limit=2.5`), **When** consulta `GET /api/events`, **Then** el sistema rechaza la solicitud con código `400` y un mensaje descriptivo de error de validación.

---

### Edge Cases

- ¿Qué ocurre si el cliente solicita una página mayor al `totalPages` existente (por ejemplo `page=99` cuando hay 4 páginas)? Debe responder `200` con `data: []`, `page: 99`, `totalPages: 4`, `hasNextPage: false` y `hasPrevPage: true` (si hay al menos una página).
- ¿Qué ocurre si no hay ningún evento que cumpla el filtro (`total === 0`)? Debe responder `200` con `data: []`, `total: 0`, `page: 1`, `totalPages: 0`, `hasNextPage: false`, `hasPrevPage: false`, y la interfaz debe mostrar el estado vacío sin renderizar controles rotos.
- ¿Qué ocurre si el usuario omite `page` y/o `limit` al consultar `GET /api/events`? Se aplican los valores por defecto (`page = 1`, `limit = 6`) devolviendo igualmente la estructura paginada completa.
- ¿Qué ocurre si se envía `limit` mayor al máximo permitido (50) o menor a 1, o decimales como `page=1.5`? Debe devolverse error `400` con detalle claro de qué parámetro falló.
- ¿Qué ocurre cuando hay muchas páginas (por ejemplo, si el usuario selecciona `limit=1` con 24 eventos)? Los controles de paginación deben mantenerse legibles y usables en escritorio y móvil sin desbordar horizontalmente (mostrando una ventana acotada de números de página o el resumen "Página X de Y").

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El endpoint `GET /api/events` MUST aceptar los parámetros de consulta opcionales `page` (entero mayor o igual a 1, valor por defecto `1`) y `limit` (entero entre 1 y 50 inclusive, valor por defecto `6`), además del filtro existente `includeInactive`.
- **FR-002**: El sistema MUST validar `page` y `limit` antes de ejecutar la consulta y responder con código HTTP `400` y formato de error estandarizado si cualquiera de los parámetros no es un entero válido o está fuera del rango permitido (`page < 1`, `limit < 1` o `limit > 50`).
- **FR-003**: El sistema MUST aplicar paginación real en origen (recuperando únicamente el subconjunto correspondiente a la página solicitada y calculando el conteo total sobre exactamente el mismo filtro de estado activo/inactivo).
- **FR-004**: El endpoint `GET /api/events` MUST devolver una respuesta estructurada con los elementos de la página y el objeto de metadatos `pagination`: `{ success: true, data: Event[], pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage } }`.
- **FR-005**: El cálculo de metadatos MUST garantizar: `totalPages = Math.ceil(total / limit)` (siendo `0` cuando `total === 0`), `hasPrevPage = page > 1 && total > 0`, y `hasNextPage = page < totalPages`.
- **FR-006**: El frontend MUST actualizar su capa de consulta de eventos para enviar `{ page, limit, includeInactive }` y consumir los metadatos `pagination` devueltos por el servidor.
- **FR-007**: El sistema MUST proveer un componente reutilizable de controles de paginación que incluya botones "Anterior" y "Siguiente" con estados deshabilitados apropiados, indicador "Página X de Y" junto con selección de páginas y selector de cantidad de elementos por página (por ejemplo 6, 9, 12, 24).
- **FR-008**: Los controles de paginación MUST integrarse tanto en la Cartelera Pública (`/`) como en el Panel de Administración de Eventos (`/admin/events`), reiniciando a la página 1 cada vez que el usuario modifica el límite por página.
- **FR-009**: En `/admin/events`, si una eliminación vacía la página actual siendo `page > 1`, la interfaz MUST retroceder automáticamente a una página válida (`totalPages` o `page - 1`).
- **FR-010**: Los datos iniciales de demostración (seed) MUST contar con al menos 20 a 24 eventos variados (incluyendo eventos activos y al menos 2 inactivos) para permitir probar y demostrar la paginación a lo largo de múltiples páginas.
- **FR-011**: La documentación Swagger 2.0 existente para `GET /events` MUST quedar alineada con el contrato real de respuesta paginada (`pagination` y rangos de `page`/`limit`).

### Key Entities *(include if feature involves data)*

- **Event**: Entidad de cartelera existente (título, descripción, fecha, precio, entradas disponibles, póster opcional, estado `isActive`).
- **PaginationMetadata**: Estructura de metadatos que acompaña toda respuesta paginada de eventos (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`).
- **EventsPaginationQuery**: Parámetros de entrada para consultas paginadas de eventos (`page`, `limit`, `includeInactive`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de las consultas a `GET /api/events` con parámetros válidos devuelven únicamente hasta `limit` eventos y metadatos `pagination` matemáticamente consistentes con el total real del filtro aplicado.
- **SC-002**: El 100% de las consultas con parámetros `page` o `limit` inválidos (no enteros, menores a 1 o `limit > 50`) son rechazadas con código `400` y mensaje de error claro.
- **SC-003**: Tanto en la Cartelera Pública (`/`) como en el Panel Admin (`/admin/events`), un usuario puede recorrer al menos 3 páginas distintas de eventos de ejemplo usando los controles de paginación en menos de 15 segundos sin recargar manualmente la página.
- **SC-004**: El conjunto de datos iniciales incluye al menos 22 eventos (entre 20 y 24 registros totales), permitiendo demostrar 4 páginas con el límite por defecto de 6 ítems por página.
- **SC-005**: Al cambiar el límite por página o eliminar el último ítem de una página en `/admin/events`, el usuario nunca queda bloqueado en una página vacía con controles inconsistentes.

## Assumptions

- Se adopta `limit = 6` como valor por defecto porque encaja de manera simétrica en grillas de 1, 2 y 3 columnas (móvil, tablet y escritorio), ofreciendo además un selector en la interfaz (ej. `6`, `9`, `12`, `24`) dentro del rango máximo de `50` permitido por el servidor.
- La respuesta de `GET /api/events` mantiene `success: true` junto a `data` y `pagination` para conservar consistencia con el resto de las respuestas de la API (`GET /api/events/:id`, `POST`, `PUT`, `DELETE`).
- El alcance de esta especificación cubre exclusivamente el modelo `events`; los controles de paginación se diseñarán reutilizables para que los modelos `artists` y `venues` puedan adoptarlos en futuros PRs sin duplicar interfaz.
- La carga de datos iniciales (seed) seguirá siendo idempotente (evitando duplicar eventos existentes por título/criterio si ya fueron sembrados o permitiendo regenerarlos de forma controlada).
