# Feature Specification: Vistas Públicas y Administración de Eventos

**Feature Branch**: `004-frontend-events-crud`  
**Created**: 2026-12-10  
**Status**: Draft  
**Input**: User description: "Implementar las vistas públicas y de administración para la entidad `events`, conectadas a `/api/events` mediante RTK Query. 1. API Slice (RTK Query): queries y mutaciones para listar, obtener por ID, crear, editar y eliminar (baja lógica y baja física) con invalidación automática de caché. 2. Vista Pública (Cartelera de Eventos): página principal (`/`) con grilla de eventos activos (póster, título, fecha, precio y entradas disponibles) y vista de detalle (`/events/:id`). 3. Panel de Administración (`/admin/events`, protegido solo para `admin`): listado/tabla con estado activo/inactivo, formulario de alta y edición con validación en cliente, botones de baja lógica (desactivar/reactivar) y baja física, y ventana modal de confirmación obligatoria antes de toda eliminación con Cancelar o Confirmar."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explorar la Cartelera Pública y Ver el Detalle de un Evento (Priority: P1)

Como visitante o usuario de EventPass, quiero ver en la página principal (`/`) una grilla atractiva con todos los eventos activos (mostrando póster, título, fecha, precio y entradas disponibles) y poder ingresar al detalle completo de cualquier evento (`/events/:id`), para decidir a qué espectáculo asistir.

**Why this priority**: La cartelera pública y el detalle del evento constituyen la experiencia central para todos los usuarios de la plataforma.

**Independent Test**: Se puede probar de forma independiente abriendo `/` (verificando carga, grilla de eventos activos y datos mostrados en cada tarjeta), haciendo clic en un evento para abrir `/events/:id` (verificando toda la información completa) y probando estados de carga, cartelera vacía o evento inexistente.

**Acceptance Scenarios**:

1. **Given** existen eventos activos registrados en el sistema, **When** un visitante abre la página principal (`/`), **Then** visualiza una grilla responsiva de tarjetas donde cada evento muestra póster (o imagen de respaldo si no tiene), título, fecha legible, precio (indicando "Gratis" si es 0) y cantidad de entradas disponibles.
2. **Given** un visitante en la cartelera (`/`), **When** selecciona un evento, **Then** navega a `/events/:id` y visualiza toda la información del evento (póster, título, descripción completa, fecha y hora, precio, entradas disponibles y enlace para volver a la cartelera).
3. **Given** un visitante accede a `/events/:id` con un identificador inexistente o inválido, **When** la consulta falla, **Then** visualiza un mensaje claro indicando que el evento no fue encontrado junto con una acción para regresar a la cartelera.
4. **Given** no existen eventos activos publicados, **When** un visitante abre `/`, **Then** visualiza un estado vacío amigable en lugar de una pantalla en blanco o error.

---

### User Story 2 - Crear y Editar Eventos desde el Panel de Administración (Priority: P1)

Como administrador de EventPass, quiero gestionar el catálogo completo de eventos en `/admin/events` viendo tanto eventos activos como inactivos, pudiendo crear nuevos eventos y editar existentes mediante un formulario validado que refleje los cambios inmediatamente en toda la aplicación.

**Why this priority**: Permite mantener actualizada la cartelera sin intervención técnica y garantiza calidad de datos antes de enviar al servidor.

**Independent Test**: Se puede probar ingresando como `admin` a `/admin/events`, verificando la tabla con estados activo/inactivo, probando errores de validación al enviar campos vacíos o números negativos, creando un evento nuevo, editando sus datos y comprobando que los cambios se reflejan al instante al volver a `/`.

**Acceptance Scenarios**:

1. **Given** un administrador autenticado en `/admin/events`, **When** carga la vista, **Then** visualiza un listado/tabla con todos los eventos (activos e inactivos), mostrando título, fecha, precio, entradas disponibles, indicador visual de estado (`Activo` / `Inactivo`) y acciones disponibles.
2. **Given** un administrador abriendo el formulario de alta o edición, **When** intenta guardar con campos obligatorios vacíos, fecha inválida, precio negativo, entradas negativas o URL mal formada, **Then** el sistema bloquea el envío y muestra mensajes de error claros junto a cada campo inválido.
3. **Given** un administrador completando un evento válido en el formulario de alta, **When** confirma el guardado, **Then** el evento se crea, aparece de inmediato en el listado administrativo y queda visible automáticamente en la cartelera pública (`/`) sin necesidad de recargar la página.
4. **Given** un administrador seleccionando `Editar` sobre un evento existente, **When** modifica sus campos y guarda, **Then** el evento se actualiza de inmediato tanto en `/admin/events` como en `/` y `/events/:id`.

---

### User Story 3 - Desactivar, Reactivar y Eliminar Eventos con Confirmación Obligatoria (Priority: P1)

Como administrador de EventPass, quiero poder desactivar temporalmente un evento (baja lógica), volver a reactivarlo cuando corresponda, o eliminarlo definitivamente (baja física), contando siempre con una ventana modal de confirmación antes de cualquier eliminación para evitar borrados accidentales.

**Why this priority**: Protege la integridad de la cartelera evitando eliminaciones involuntarias y da control completo sobre la visibilidad y ciclo de vida de los eventos.

**Independent Test**: Se puede probar desde `/admin/events` haciendo clic en `Desactivar` y `Eliminar` sobre un evento, comprobando que ambos abren el modal de confirmación con opciones `Cancelar` y `Confirmar`, verificando que `Cancelar` no realiza cambios, que confirmar desactivación cambia el estado a `Inactivo` y oculta el evento de `/`, que `Reactivar` lo devuelve a `/`, y que confirmar eliminación definitiva lo remueve por completo.

**Acceptance Scenarios**:

1. **Given** un administrador en `/admin/events`, **When** solicita desactivar (baja lógica) o eliminar definitivamente (baja física) un evento, **Then** se abre una ventana modal de confirmación que identifica claramente el evento y el tipo de acción (reversible vs. irreversible) con botones `Cancelar` y `Confirmar`.
2. **Given** el modal de confirmación abierto, **When** el administrador presiona `Cancelar` (o cierra el modal), **Then** el modal se cierra y no se realiza ningún cambio sobre el evento.
3. **Given** el modal de confirmación abierto para baja lógica, **When** el administrador presiona `Confirmar`, **Then** el evento pasa a estado `Inactivo` en la tabla administrativa y desaparece automáticamente de la cartelera pública (`/`).
4. **Given** un evento en estado `Inactivo` en `/admin/events`, **When** el administrador selecciona `Reactivar`, **Then** el evento vuelve a estado `Activo` y reaparece inmediatamente en la cartelera pública (`/`).
5. **Given** el modal de confirmación abierto para baja física, **When** el administrador presiona `Confirmar`, **Then** el evento se elimina permanentemente de la base de datos y desaparece de la tabla administrativa y de la cartelera pública.

---

### Edge Cases

- ¿Qué ocurre si un evento no tiene `posterUrl` o la URL de la imagen falla al cargar? Se debe mostrar un contenedor visual de respaldo limpio sin romper el diseño de la tarjeta ni del detalle.
- ¿Qué ocurre si un usuario tiene rol `user` o no tiene sesión e intenta entrar a `/admin/events`? La protección de rutas existente bloquea el acceso redirigiendo a `/login` (sin sesión) o a `/` (rol `user`).
- ¿Qué ocurre si ocurre un error de servidor o red al guardar, reactivar o eliminar un evento? Se muestra un mensaje de error claro y recuperable en pantalla, manteniendo al usuario en contexto para reintentar.
- ¿Qué ocurre si el precio es `0` o las entradas disponibles son `0`? La vista pública muestra "Gratis" para precio `0` y "Agotado" / `0 disponibles` para entradas `0`, y el formulario acepta `0` como valor válido.
- ¿Qué ocurre si el usuario hace clic varias veces en `Confirmar` dentro del modal mientras la eliminación está en curso? El botón debe deshabilitarse mostrando estado de procesamiento para evitar envíos duplicados.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El cliente DEBE sincronizar automáticamente los datos de eventos con el servidor para listar, consultar por identificador, crear, actualizar y eliminar (baja lógica y baja física) eventos, invalidando la caché local tras cada mutación para reflejar cambios al instante en todas las vistas.
- **FR-002**: La página principal (`/`) DEBE mostrar una grilla responsiva de eventos activos obtenidos del servidor, exhibiendo póster (o respaldo visual), título, fecha formateada, precio y cantidad de entradas disponibles.
- **FR-003**: Cada tarjeta de la cartelera DEBE permitir navegar a la vista de detalle `/events/:id`.
- **FR-004**: La vista de detalle (`/events/:id`) DEBE mostrar toda la información del evento (póster, título, descripción completa, fecha y hora, precio y entradas disponibles) junto con navegación de retorno a `/`, y manejar de forma amigable estados de carga y eventos inexistentes.
- **FR-005**: La vista administrativa `/admin/events` DEBE estar protegida exclusivamente para usuarios con rol `admin` y mostrar un listado/tabla de todos los eventos (activos e inactivos) con su estado visible.
- **FR-006**: El panel `/admin/events` DEBE incluir un formulario de creación y edición de eventos con validación en el cliente que verifique campos obligatorios, formato de fecha, valores numéricos `>= 0` para precio y entradas disponibles, y formato de URL opcional para el póster, mostrando mensajes de error claros por cada campo inválido.
- **FR-007**: El panel `/admin/events` DEBE ofrecer acciones diferenciadas para baja lógica (desactivar evento activo), reactivación (volver a activar evento inactivo) y baja física (eliminación definitiva).
- **FR-008**: Toda acción de eliminación (tanto baja lógica como baja física) DEBE requerir confirmación explícita mediante una ventana modal con opciones claras de `Cancelar` y `Confirmar`, indicando si la acción es reversible o definitiva.
- **FR-009**: Los cambios realizados en `/admin/events` (creación, edición, desactivación, reactivación o eliminación definitiva) DEBEN reflejarse automáticamente en la cartelera pública (`/`) y en `/events/:id` sin requerir recarga manual del navegador.

### Key Entities

- **Evento (Event)**: Representación en interfaz del evento de cartelera (`id`, `title`, `description`, `date`, `price`, `availableTickets`, `posterUrl`, `isActive`, `createdAt`, `updatedAt`).
- **Confirmación de Eliminación (Delete Confirmation)**: Estado de confirmación modal asociado a un evento objetivo y a un modo de eliminación (`soft` para desactivar o `hard` para eliminar definitivamente).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los eventos activos publicados se visualizan en la grilla principal (`/`) y permiten abrir su vista de detalle (`/events/:id`) en un solo clic.
- **SC-002**: El 100% de las mutaciones ejecutadas por un administrador en `/admin/events` (alta, edición, desactivación, reactivación y borrado físico) se reflejan en `/` en menos de 2 segundos sin recargar manualmente la página.
- **SC-003**: El 100% de las acciones de eliminación (lógica o física) muestran el modal de confirmación previo, con 0 eliminaciones ejecutadas al presionar `Cancelar`.
- **SC-004**: El 100% de los envíos con datos inválidos en el formulario de eventos son detenidos en el cliente con mensajes claros por campo antes de realizar llamadas al servidor.
- **SC-005**: Tanto la cartelera pública (`/`) como el panel `/admin/events` se visualizan y operan correctamente en pantallas de escritorio y móvil sin desbordamientos ni errores en consola.

## Assumptions

- Los endpoints backend de `/api/events` ya se encuentran implementados y operativos (feature `003-backend-events-seed`), devolviendo `{ success: true, data: ... }`.
- La ruta administrativa de eventos se estandariza en `/admin/events` dentro de `AdminLayout` (manteniendo compatibilidad o redirigiendo `/admin` -> `/admin/events` y actualizando el enlace de navegación de `Eventos` a `/admin/events`).
- La reactivación de un evento inactivo se realiza actualizando `isActive: true` mediante la operación de edición del evento.
- Los precios se muestran en formato monetario legible (ARS / `$`) y muestran `"Gratis"` cuando `price === 0`.
