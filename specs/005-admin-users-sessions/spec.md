# Feature Specification: Panel de Administración de Usuarios, Roles y Sesiones

**Feature Branch**: `005-admin-users-sessions`  
**Created**: 2026-12-11  
**Status**: Draft  
**Input**: User description: "Implementar el Panel de Administración de Usuarios, Roles y Sesiones Activas dentro de `/admin` utilizando el plugin `admin()` de Better Auth que ya está configurado en el backend. Requisitos funcionales: 1. Ruta privada `/admin/usuarios` (o `/admin/sesiones`) protegida exclusivamente para rol `admin` y enlace en menú de `/admin`. 2. Listado de usuarios registrados (nombre, email, rol actual, fecha de registro) y cambio de rol entre `user` y `admin` impidiendo que el administrador autenticado se quite el rol `admin` a sí mismo, con feedback visual y refresco automático. 3. Consulta de sesiones activas por usuario (estado/identificador, IP o User-Agent, fecha de creación y expiración) y revocación puntual o masiva de todas las sesiones del usuario mediante Modal de Confirmación reutilizable."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Listar Usuarios y Gestionar Roles con Protección de Auto-Degradación (Priority: P1)

Como administrador de EventPass, quiero consultar todos los usuarios registrados en `/admin/usuarios` y cambiar el rol de cualquier usuario entre `user` y `admin`, con la garantía de que el sistema me impida quitarme el rol de administrador a mí mismo, para administrar permisos de forma segura y sin riesgo de bloquear el acceso administrativo.

**Why this priority**: La administración de usuarios y roles es la capacidad central de gobierno de permisos y requiere la salvaguarda contra auto-degradación desde el primer momento.

**Independent Test**: Se puede probar ingresando como `admin` a `/admin/usuarios`, verificando la tabla con nombre, correo, rol actual y fecha de registro, comprobando que el control de rol del propio administrador autenticado está deshabilitado con un aviso claro, y cambiando el rol de otro usuario (`user` <-> `admin`) verificando feedback de éxito y actualización inmediata de la tabla.

**Acceptance Scenarios**:

1. **Given** un administrador autenticado accede a `/admin/usuarios` (desde el menú lateral del panel `/admin` o por URL directa), **When** la página carga, **Then** visualiza un listado con todos los usuarios registrados mostrando nombre, email, rol actual (`admin` o `user`) y fecha de registro.
2. **Given** el administrador autenticado ve su propia fila en el listado, **When** intenta cambiar su propio rol a `user`, **Then** el control está deshabilitado (y cualquier intento bloqueado por lógica) mostrando un aviso claro indicando que no puede quitarse su propio rol de administrador.
3. **Given** el administrador selecciona otro usuario distinto de sí mismo, **When** cambia su rol entre `user` y `admin`, **Then** el cambio se persiste, se muestra un mensaje claro de confirmación y el listado se actualiza automáticamente reflejando el nuevo rol.
4. **Given** un visitante sin sesión o un usuario con rol `user`, **When** intenta acceder por URL a `/admin/usuarios` (o `/admin/sesiones`), **Then** es bloqueado y redirigido según las reglas de protección de rutas (`/login` o `/`).

---

### User Story 2 - Consultar y Revocar Sesiones Activas de un Usuario (Priority: P1)

Como administrador de EventPass, quiero inspeccionar las sesiones activas de cualquier usuario seleccionado (viendo identificador/estado, dirección IP o dispositivo/navegador, fecha de creación y fecha de expiración) y poder revocar una sesión puntual o todas las sesiones del usuario previa confirmación en un modal, para responder ante accesos sospechosos o dispositivos perdidos.

**Why this priority**: Complementa la gestión de roles con control operativo real sobre sesiones abiertas, evitando cierres accidentales mediante confirmación explícita.

**Independent Test**: Se puede probar seleccionando un usuario en `/admin/usuarios`, abriendo su panel de sesiones activas, verificando que se muestran estado/ID, IP o User-Agent, fecha de creación y expiración, probando `Cancelar` en el modal de confirmación (sin cambios) y confirmando tanto la revocación de una sesión puntual como la revocación masiva de todas las sesiones del usuario.

**Acceptance Scenarios**:

1. **Given** un administrador en `/admin/usuarios`, **When** elige ver las sesiones de un usuario, **Then** se muestran las sesiones registradas de ese usuario con su estado/identificador, dirección IP o dispositivo/navegador (User-Agent), fecha de creación y fecha de expiración.
2. **Given** el panel de sesiones de un usuario con al menos una sesión activa, **When** el administrador hace clic en `Revocar` sobre una sesión puntual o en `Revocar todas las sesiones`, **Then** se abre una ventana modal de confirmación identificando claramente el alcance de la acción con botones `Cancelar` y `Confirmar`.
3. **Given** el modal de confirmación abierto, **When** el administrador presiona `Cancelar`, **Then** el modal se cierra y ninguna sesión es revocada.
4. **Given** el modal de confirmación abierto para una sesión puntual o para todas las sesiones, **When** el administrador presiona `Confirmar`, **Then** la(s) sesión(es) se revoca(n), se muestra un aviso de éxito y el listado de sesiones del usuario se actualiza automáticamente.
5. **Given** un usuario sin sesiones activas registradas, **When** el administrador consulta sus sesiones, **Then** visualiza un mensaje claro indicando que el usuario no tiene sesiones activas en ese momento.

---

### Edge Cases

- ¿Qué ocurre si el servicio de autenticación devuelve un error de red o de permisos al listar usuarios, cambiar un rol o revocar sesiones? Se muestra un mensaje de error claro y recuperable en pantalla, manteniendo la vista utilizable y con opción de reintentar.
- ¿Qué ocurre si el administrador revoca todas las sesiones de otro usuario mientras ese usuario está navegando? Al recargar o realizar una acción autenticada, la sesión del usuario queda inválida y se le solicita volver a iniciar sesión.
- ¿Qué ocurre si el administrador intenta revocar sus propias sesiones activas? El modal de confirmación debe advertirle claramente que cerrar su propia sesión lo desconectará de la aplicación.
- ¿Qué ocurre si una sesión no trae dirección IP o User-Agent registrado (campos opcionales/nulos)? Se muestra un texto de respaldo legible (por ejemplo `"No disponible"` / `"Dispositivo desconocido"`) sin romper la tabla ni mostrar `null`/`undefined`.
- ¿Qué ocurre si un usuario accede por la ruta alternativa `/admin/sesiones`? Puede redirigirse de forma transparente a `/admin/usuarios` para que ambas URLs mencionadas funcionen sin mostrar 404.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El panel `/admin` DEBE exponer una ruta privada `/admin/usuarios` (con soporte/redirección desde `/admin/sesiones`) accesible exclusivamente para usuarios con rol `admin`, y agregar su enlace visible en la navegación del panel administrativo.
- **FR-002**: La vista `/admin/usuarios` DEBE listar todos los usuarios registrados mostrando al menos nombre, correo electrónico, rol actual (`admin` / `user`) y fecha de registro.
- **FR-003**: La vista DEBE permitir a un administrador cambiar el rol de cualquier otro usuario entre `user` y `admin`.
- **FR-004**: El sistema DEBE impedir tanto en la interfaz (control deshabilitado + aviso visible) como en la lógica del cliente que el administrador autenticado se quite el rol `admin` a sí mismo.
- **FR-005**: Al completar o fallar un cambio de rol, la interfaz DEBE mostrar retroalimentación visual clara de éxito o error y refrescar automáticamente el listado de usuarios.
- **FR-006**: La vista DEBE permitir seleccionar cualquier usuario para consultar sus sesiones activas, mostrando para cada sesión: estado (activa/expirada) e identificador, dirección IP y/o agente de usuario (dispositivo/navegador), fecha de creación y fecha de expiración.
- **FR-007**: La vista DEBE ofrecer una acción para revocar una sesión puntual y una acción para revocar todas las sesiones del usuario seleccionado.
- **FR-008**: Toda revocación de sesión (puntual o masiva) DEBE solicitar confirmación obligatoria previa mediante el componente reutilizable de Modal de Confirmación (`Cancelar` / `Confirmar`), actualizando automáticamente la lista de sesiones y mostrando feedback visual al confirmar.
- **FR-009**: Toda la comunicación administrativa de usuarios y sesiones DEBE operar directamente a través de la infraestructura de autenticación existente sin requerir endpoints personalizados innecesarios en el backend.

### Key Entities

- **Usuario Administrado (Managed User)**: Registro de usuario con identificador, nombre, email, rol (`admin` o `user`) y fecha de creación.
- **Sesión de Usuario (User Session)**: Sesión registrada asociada a un usuario con identificador/token, dirección IP opcional, agente de usuario (User-Agent) opcional, fecha de creación, fecha de expiración y estado derivado (activa o expirada).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los usuarios registrados se visualizan en `/admin/usuarios` con nombre, email, rol y fecha de registro, y cualquier cambio de rol en otro usuario se refleja automáticamente en menos de 2 segundos.
- **SC-002**: El 100% de los intentos del administrador autenticado por degradar su propio rol son prevenidos (`0` auto-degradaciones posibles desde la interfaz).
- **SC-003**: El 100% de las acciones de revocación de sesión (puntual y masiva) pasan por el modal de confirmación previo, con `0` sesiones revocadas cuando se selecciona `Cancelar`.
- **SC-004**: El 100% de las revocaciones confirmadas invalidan la(s) sesión(es) seleccionada(s) y actualizan la vista en menos de 2 segundos con confirmación visual.
- **SC-005**: La vista `/admin/usuarios` y su panel de sesiones son completamente legibles y operables tanto en escritorio como en dispositivos móviles sin errores de consola.

## Assumptions

- El plugin `admin()` en el backend y `adminClient()` en el frontend ya están configurados sobre `/api/auth/*` y exponen las operaciones de listado de usuarios, cambio de rol, listado de sesiones por usuario y revocación puntual/masiva.
- La ruta principal será `/admin/usuarios`, agregando una redirección desde `/admin/sesiones` -> `/admin/usuarios` para que ambos enlaces funcionen.
- El componente `ConfirmModal` ya implementado en `frontend/src/components/ConfirmModal.tsx` se reutiliza sin duplicar lógica modal.
