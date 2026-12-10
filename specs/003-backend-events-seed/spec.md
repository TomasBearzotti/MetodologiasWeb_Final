# Feature Specification: Módulo Backend de Eventos y Carga Inicial (Seed)

**Feature Branch**: `003-backend-events-seed`  
**Created**: 2026-12-10  
**Status**: Draft  
**Input**: User description: "Implementar el módulo completo de Backend para la entidad `events` (`/api/events`) y el script de seed inicial. 1. Modelo Mongoose (`Event`): title, description, date, price (>= 0), availableTickets (>= 0), posterUrl (opcional/URL), isActive (default true), timestamps. 2. Validación con Zod (createEventSchema, updateEventSchema) devolviendo HTTP 400 con errores claros por campo. 3. Endpoints RESTful (/api/events): públicos GET /api/events (activos por defecto, parámetro para ver inactivos) y GET /api/events/:id (400/404); protegidos admin (401/403) POST, PUT y DELETE (baja lógica por defecto / ?mode=soft y baja física ?mode=hard). 4. Script de Seed (npm run seed): crear admin@eventpass.com y user@eventpass.com usando Better Auth + al menos 5 eventos activos de ejemplo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explorar la Cartelera Pública de Eventos (Priority: P1)

Como visitante o usuario de EventPass, quiero consultar el listado de eventos activos y ver el detalle completo de un evento específico sin necesidad de iniciar sesión, para descubrir recitales, obras de teatro y espectáculos disponibles.

**Why this priority**: La consulta pública de la cartelera es el flujo central del producto y permite validar inmediatamente que los datos de eventos están disponibles para el frontend.

**Independent Test**: Se puede probar de forma independiente consultando el listado público (confirmando que solo aparecen eventos activos) y solicitando el detalle de un evento existente, uno inexistente y un identificador con formato inválido.

**Acceptance Scenarios**:

1. **Given** existen eventos activos e inactivos registrados, **When** un visitante consulta el listado de eventos sin filtros especiales, **Then** recibe únicamente los eventos activos con todos sus atributos y fechas de creación/actualización.
2. **Given** existen eventos activos e inactivos registrados, **When** se consulta el listado solicitando incluir inactivos para administración, **Then** recibe tanto los eventos activos como los inactivos.
3. **Given** un evento existente, **When** un visitante consulta el detalle usando su identificador, **Then** recibe la información completa del evento.
4. **Given** un identificador inexistente o con formato inválido, **When** un visitante solicita el detalle del evento, **Then** recibe un rechazo claro indicando identificador inválido o recurso no encontrado según corresponda.

---

### User Story 2 - Gestionar Eventos desde el Rol Administrador (Priority: P1)

Como administrador de EventPass, quiero crear, modificar, desactivar (baja lógica) y eliminar definitivamente (baja física) eventos de la cartelera con validación clara de datos, mientras cualquier visitante o usuario estándar queda bloqueado de ejecutar operaciones de escritura.

**Why this priority**: El ABM completo con validación estricta, control de acceso por rol y soporte de baja lógica/física es el núcleo funcional del módulo administrativo.

**Independent Test**: Se puede probar independientemente ejecutando creación, actualización, baja lógica y baja física con sesión de administrador, validando rechazos por datos inválidos, ausencia de sesión y sesión de usuario estándar.

**Acceptance Scenarios**:

1. **Given** un administrador autenticado, **When** envía datos válidos para crear un evento (título, descripción, fecha, precio >= 0, entradas disponibles >= 0 y opcionalmente URL de póster), **Then** el evento se crea activo por defecto y se devuelve el registro creado.
2. **Given** un administrador autenticado, **When** envía datos inválidos al crear o modificar un evento (campos obligatorios vacíos, precio o entradas negativas, fecha inválida o URL mal formada), **Then** la operación es rechazada devolviendo mensajes de error claros por cada campo inválido.
3. **Given** un administrador autenticado y un evento existente, **When** envía una actualización con campos válidos, **Then** el evento se actualiza y devuelve su versión modificada.
4. **Given** un administrador autenticado y un evento activo, **When** ejecuta una eliminación en modalidad lógica (por defecto o explícitamente lógica), **Then** el evento pasa a estado inactivo (`isActive: false`), deja de aparecer en la cartelera pública por defecto, pero permanece almacenado para consulta administrativa.
5. **Given** un administrador autenticado y un evento existente, **When** ejecuta una eliminación en modalidad física/definitiva, **Then** el evento es borrado permanentemente y consultas posteriores por su identificador devuelven no encontrado.
6. **Given** un visitante sin sesión o un usuario autenticado con rol estándar (`user`), **When** intenta crear, modificar o eliminar un evento, **Then** la operación es rechazada por falta de autenticación (visitante) o falta de permisos (usuario estándar).

---

### User Story 3 - Inicializar el Entorno con Datos y Usuarios de Prueba (Priority: P2)

Como desarrollador o evaluador de EventPass, quiero ejecutar un comando único de carga inicial (seed) que cree las cuentas de prueba (`admin@eventpass.com` y `user@eventpass.com`) y al menos 5 eventos activos de ejemplo, para poder iniciar sesión y explorar la plataforma inmediatamente sin cargar datos manualmente.

**Why this priority**: Permite verificar tanto el flujo de autenticación/roles como la cartelera pública desde el primer minuto en cualquier entorno nuevo.

**Independent Test**: Se puede probar ejecutando el comando de carga inicial sobre una base vacía (y nuevamente sobre una base ya poblada), verificando que se puede iniciar sesión con ambos usuarios de prueba y que el listado público devuelve al menos 5 eventos activos.

**Acceptance Scenarios**:

1. **Given** un entorno sin datos iniciales, **When** se ejecuta el proceso de carga inicial, **Then** se crean las cuentas `admin@eventpass.com` (con rol `admin`) y `user@eventpass.com` (con rol `user`) utilizables para iniciar sesión, junto con al menos 5 eventos activos de ejemplo.
2. **Given** un entorno donde el proceso de carga inicial ya fue ejecutado anteriormente, **When** se vuelve a ejecutar el comando, **Then** finaliza correctamente sin duplicar cuentas ni fallar por registros ya existentes.

---

### Edge Cases

- ¿Qué ocurre si se envía `price: 0` (evento gratuito) o `availableTickets: 0` (entradas agotadas)? Ambos valores deben aceptarse como válidos ya que cumplen la regla `>= 0`.
- ¿Qué ocurre si `posterUrl` se omite o se envía vacía al crear o actualizar un evento? Debe aceptarse como opcional sin disparar error de formato de URL.
- ¿Qué ocurre si en una actualización no se envía ningún campo modificable o se envía un identificador con formato inválido? El sistema debe rechazar la solicitud con un error claro de validación.
- ¿Qué ocurre si se intenta eliminar (baja lógica o física) un evento cuyo identificador no existe o tiene formato inválido? Debe devolver no encontrado o identificador inválido de forma consistente con la consulta por detalle.
- ¿Qué ocurre si se pasa un modo de eliminación no reconocido distinto de baja lógica o física? Debe rechazarse con un mensaje claro de parámetro inválido en lugar de ejecutar una eliminación inesperada.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE gestionar eventos con los siguientes atributos: `title` (texto obligatorio), `description` (texto obligatorio), `date` (fecha obligatoria), `price` (número obligatorio mayor o igual a 0), `availableTickets` (número obligatorio mayor o igual a 0), `posterUrl` (URL opcional) e `isActive` (booleano activo por defecto en `true`), registrando automáticamente fecha de creación y última actualización.
- **FR-002**: El sistema DEBE validar los datos de entrada tanto en la creación como en la modificación de eventos, rechazando solicitudes inválidas con mensajes de error claros y detallados por cada campo afectado.
- **FR-003**: El sistema DEBE permitir a cualquier visitante listar los eventos públicos, mostrando por defecto únicamente los eventos activos (`isActive: true`).
- **FR-004**: El listado de eventos DEBE admitir un parámetro de consulta opcional que permita incluir eventos inactivos para su gestión en el panel de administración.
- **FR-005**: El sistema DEBE permitir a cualquier visitante consultar un evento individual por su identificador, diferenciando entre identificador con formato inválido y evento inexistente.
- **FR-006**: Las operaciones de creación, modificación y eliminación de eventos DEBEN exigir sesión autenticada y rol `admin`, rechazando con error de autenticación a visitantes sin sesión y con error de permisos a usuarios autenticados con rol `user`.
- **FR-007**: El sistema DEBE permitir a un administrador crear nuevos eventos y devolver el evento creado con confirmación de alta.
- **FR-008**: El sistema DEBE permitir a un administrador modificar los datos de un evento existente (incluyendo reactivar o desactivar `isActive`) y devolver el registro actualizado.
- **FR-009**: El sistema DEBE permitir a un administrador eliminar un evento en dos modalidades: baja lógica (comportamiento por defecto o solicitando modo lógico, cambiando `isActive` a `false`) y baja física (solicitando modo definitivo, eliminando permanentemente el registro).
- **FR-010**: El sistema DEBE proveer un comando de carga inicial (seed) que cree dos usuarios de prueba completamente operativos para iniciar sesión: `admin@eventpass.com` (rol `admin`) y `user@eventpass.com` (rol `user`).
- **FR-011**: El comando de carga inicial DEBE poblar al menos 5 eventos activos de ejemplo con datos realistas para que la vista pública muestre contenido desde el inicio.
- **FR-012**: El comando de carga inicial DEBE ser seguro ante ejecuciones repetidas (idempotente), evitando fallos o duplicación innecesaria de usuarios o eventos ya sembrados.

### Key Entities

- **Evento (Event)**: Espectáculo, recital u obra de teatro publicado en la cartelera. Atributos: título, descripción, fecha, precio (`>= 0`), entradas disponibles (`>= 0`), URL de póster opcional, estado de visibilidad (`isActive`, verdadero por defecto) y marcas temporales de creación y modificación.
- **Usuario de Prueba (Seed User)**: Cuenta preconfigurada creada por el proceso de carga inicial (`admin@eventpass.com` con rol `admin` y `user@eventpass.com` con rol `user`) habilitada para autenticarse en la plataforma.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de las consultas públicas al listado de eventos devuelven exclusivamente eventos activos por defecto, y el 100% de las consultas con inclusión de inactivos devuelven tanto activos como inactivos.
- **SC-002**: El 100% de las solicitudes con datos inválidos (creación o modificación) son rechazadas con mensajes específicos por campo antes de persistir cambios.
- **SC-003**: El 100% de los intentos de creación, modificación o eliminación sin sesión o con rol `user` son rechazados (0 escrituras no autorizadas).
- **SC-004**: El 100% de las bajas lógicas ocultan el evento de la cartelera pública conservando el registro, y el 100% de las bajas físicas eliminan el registro definitivamente.
- **SC-005**: Ejecutar el comando de carga inicial deja disponibles ambos usuarios de prueba (`admin@eventpass.com` y `user@eventpass.com`) con inicio de sesión funcional y al menos 5 eventos activos listos para visualizarse en menos de 15 segundos.

## Assumptions

- Los endpoints de eventos se expondrán bajo el prefijo relativo `/api/events`, alineado con el cliente frontend.
- La contraseña inicial de los usuarios de prueba creados por el seed seguirá la política mínima de 8 caracteres (documentada claramente en la salida de consola del seed para facilitar las pruebas).
- En la baja lógica, el evento no se elimina físicamente y puede volver a activarse mediante una actualización de `isActive: true`.
- La consulta de eventos con inclusión de inactivos puede ser utilizada desde el listado administrativo mediante un query param estándar (por ejemplo `?includeInactive=true`).
- La ordenación por defecto del listado de eventos muestra primero los próximos eventos por fecha ascendente (o por creación), ofreciendo una cartelera ordenada y legible.
