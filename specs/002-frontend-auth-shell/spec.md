# Feature Specification: Base del Frontend, Autenticación y Autorización

**Feature Branch**: `002-frontend-auth-shell`  
**Created**: 2026-12-10  
**Status**: Draft  
**Input**: User description: "Implementar la base del frontend y el flujo completo de autenticación y autorización integrado con Better Auth y Redux Toolkit / RTK Query. Requisitos funcionales: 1. Estado global y cliente API con baseUrl '/api' y persistencia de sesión al recargar. 2. Layout y navegación responsiva (Inicio/Cartelera, Login/Registro, Panel Admin solo para role === 'admin', Cerrar Sesión redirigiendo a '/'). 3. Páginas de autenticación (/login y /register) con validación y mensajes claros, rol por defecto 'user'. 4. Protección de rutas (/admin/*) y shell base de /admin con secciones Eventos, Artistas y Recintos."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registro e Inicio de Sesión con Validación y Persistencia (Priority: P1)

Como visitante de la plataforma, quiero registrarme con una cuenta nueva o iniciar sesión con mis credenciales existentes recibiendo retroalimentación clara ante cualquier error, y mantener mi sesión activa al recargar el navegador, para poder operar en la aplicación sin tener que autenticarme repetidamente.

**Why this priority**: Sin registro, inicio de sesión ni persistencia de sesión no es posible distinguir usuarios autenticados de visitantes ni habilitar controles por rol.

**Independent Test**: Se puede probar de forma independiente abriendo `/register` para crear una cuenta nueva (verificando rol por defecto `user` y errores de validación/correo duplicado), luego abriendo `/login` para ingresar con credenciales válidas e inválidas, y recargando la página para confirmar que la sesión se mantiene activa.

**Acceptance Scenarios**:

1. **Given** un visitante en la pantalla de registro (`/register`), **When** completa los datos requeridos válidos y envía el formulario, **Then** se crea su cuenta con rol estándar (`user`), inicia sesión y accede a la aplicación sin errores.
2. **Given** un visitante en `/register` o `/login`, **When** intenta enviar campos vacíos o con formato inválido (por ejemplo, correo mal formado o contraseña insuficiente), **Then** el sistema bloquea el envío y muestra mensajes de error claros y visibles junto a los campos afectados.
3. **Given** un visitante en `/register`, **When** intenta registrarse con un correo electrónico que ya existe, **Then** se muestra un mensaje visible indicando que el correo ya está registrado sin perder el contexto del formulario.
4. **Given** un visitante en `/login`, **When** ingresa credenciales incorrectas, **Then** se muestra un mensaje de error claro y visible en pantalla indicando que las credenciales son inválidas.
5. **Given** un usuario que ya inició sesión correctamente, **When** recarga la página del navegador, **Then** su sesión permanece activa y la interfaz conserva el estado autenticado sin pedirle volver a ingresar credenciales.

---

### User Story 2 - Navegación Responsiva según Estado de Sesión y Rol (Priority: P1)

Como usuario de la plataforma (visitante, usuario estándar o administrador), quiero contar con una barra de navegación adaptable a dispositivos móviles y escritorio que muestre únicamente las opciones relevantes para mi estado de sesión y rol, para moverme con claridad por la aplicación.

**Why this priority**: La navegación es el punto de entrada principal a todas las vistas públicas, de autenticación y de administración, y garantiza que los usuarios no vean acciones que no les corresponden.

**Independent Test**: Se puede probar independientemente inspeccionando la barra de navegación en tres estados (sin sesión, con sesión de rol `user` y con sesión de rol `admin`), verificando enlaces visibles, adaptación en pantalla móvil y el cierre de sesión con redirección automática a `/`.

**Acceptance Scenarios**:

1. **Given** un visitante sin sesión iniciada, **When** visualiza la barra de navegación, **Then** ve el enlace a la vista pública (`Inicio` / `Cartelera`) y los accesos a `Iniciar Sesión` (`/login`) y `Registrarse` (`/register`), sin ver el enlace al Panel de Administración ni el botón de Cerrar Sesión.
2. **Given** un usuario autenticado con rol `user`, **When** visualiza la barra de navegación, **Then** ve el enlace a la vista pública y el botón de `Cerrar Sesión`, sin ver el enlace al Panel de Administración ni los accesos a Login/Registro.
3. **Given** un usuario autenticado con rol `admin`, **When** visualiza la barra de navegación, **Then** ve el enlace a la vista pública, el enlace al `Panel Admin` (`/admin`) y el botón de `Cerrar Sesión`.
4. **Given** cualquier usuario autenticado, **When** hace clic en `Cerrar Sesión`, **Then** su sesión se invalida y es redirigido automáticamente a la página de inicio (`/`).
5. **Given** un usuario accediendo desde un dispositivo con pantalla pequeña (móvil), **When** navega por la aplicación, **Then** la barra de navegación se adapta de forma legible y usable sin desbordamientos horizontales.

---

### User Story 3 - Protección de Rutas Administrativas por Sesión y Rol (Priority: P1)

Como responsable de la seguridad de la plataforma, quiero que cualquier acceso directo por URL a las rutas de administración (`/admin` y sus subrutas) verifique tanto la existencia de sesión como el rol de administrador, para impedir que visitantes o usuarios estándar ingresen a funciones de gestión.

**Why this priority**: Ocultar el enlace en la barra de navegación no es suficiente; el acceso directo por URL debe estar protegido de forma estricta antes de conectar las secciones de gestión del equipo.

**Independent Test**: Se puede probar de forma independiente ingresando directamente en la barra de direcciones `/admin` y `/admin/eventos` sin sesión (verificando redirección a `/login`), con sesión de rol `user` (verificando bloqueo y redirección a `/`), y con sesión de rol `admin` (verificando acceso permitido).

**Acceptance Scenarios**:

1. **Given** un visitante sin sesión iniciada, **When** accede directamente por URL a `/admin` o a cualquier subruta `/admin/*`, **Then** es redirigido automáticamente a `/login`.
2. **Given** un usuario autenticado con rol `user`, **When** accede directamente por URL a `/admin` o a cualquier subruta `/admin/*`, **Then** se le impide el acceso al panel y es redirigido automáticamente a la página de inicio (`/`).
3. **Given** un usuario autenticado con rol `admin`, **When** accede a `/admin` o cualquiera de sus subrutas, **Then** el sistema permite el ingreso y renderiza el contenido del panel de administración.
4. **Given** un usuario cuya verificación de sesión está en curso al recargar una ruta protegida, **When** el sistema consulta el estado de sesión, **Then** muestra un indicador temporal de carga en lugar de redirigir prematuramente a `/login`.

---

### User Story 4 - Estructura Base del Panel de Administración para el Equipo (Priority: P2)

Como administrador y miembro del equipo de desarrollo, quiero contar con una estructura común dentro de `/admin` que ofrezca navegación hacia las secciones `Eventos`, `Artistas` y `Recintos`, para que los tres integrantes puedan integrar cada módulo de gestión en paralelo sin conflictos de diseño ni enrutamiento.

**Why this priority**: Habilita el trabajo en paralelo del equipo en la siguiente iteración sobre una base uniforme y ya protegida por rol.

**Independent Test**: Se puede probar independientemente ingresando como `admin` a `/admin` y navegando entre las secciones `Eventos`, `Artistas` y `Recintos`, confirmando que cada ruta carga dentro del contenedor administrativo común con su sección activa destacada.

**Acceptance Scenarios**:

1. **Given** un usuario con rol `admin` en `/admin`, **When** visualiza el panel, **Then** observa un contenedor base con navegación dedicada hacia `Eventos`, `Artistas` y `Recintos`.
2. **Given** un usuario con rol `admin` dentro del panel administrativo, **When** selecciona `Eventos`, `Artistas` o `Recintos`, **Then** navega a la subruta correspondiente dentro de `/admin` mostrando la vista base lista para esa sección y resaltando la opción activa.

---

### Edge Cases

- ¿Qué ocurre si el usuario recarga la página estando directamente en `/admin/eventos` con una sesión válida de `admin`? Debe esperar la resolución del estado de sesión antes de evaluar permisos y permanecer en `/admin/eventos` sin rebotar a `/login`.
- ¿Qué ocurre si un usuario ya autenticado accede manualmente a `/login` o `/register`? Debe redirigirse automáticamente a la página de inicio (`/`) para evitar flujos redundantes de autenticación.
- ¿Qué ocurre si el servicio de autenticación devuelve un error de red o no está disponible temporalmente durante el login o registro? El formulario debe mostrar un mensaje de error claro y recuperable en pantalla, dejando habilitado el reintento.
- ¿Qué ocurre si la sesión expira en el servidor mientras el usuario está navegando y luego intenta acceder a `/admin`? La verificación de sesión detecta ausencia de sesión válida y redirige a `/login`.
- ¿Qué ocurre si un administrador navega a una subruta inexistente dentro de `/admin/*`? El enrutador debe manejar la ruta desconocida de forma controlada sin errores no capturados.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La aplicación cliente DEBE centralizar la comunicación con los servicios del servidor mediante rutas relativas bajo el prefijo común `/api`, garantizando funcionamiento uniforme tanto en entorno local como en producción desplegada.
- **FR-002**: La aplicación cliente DEBE mantener sincronizado el estado global de datos y el estado de sesión del usuario, persistiendo automáticamente la sesión autenticada tras recargar el navegador.
- **FR-003**: La aplicación DEBE presentar una barra de navegación responsiva presente en las vistas principales con enlace a la vista pública (`Inicio` / `Cartelera`).
- **FR-004**: Cuando no existe sesión activa, la barra de navegación DEBE mostrar enlaces a `Iniciar Sesión` (`/login`) y `Registrarse` (`/register`), y ocultar las opciones reservadas a usuarios autenticados y administradores.
- **FR-005**: Cuando existe sesión activa, la barra de navegación DEBE mostrar una acción de `Cerrar Sesión` y ocultar los enlaces a `/login` y `/register`; el enlace al `Panel Admin` (`/admin`) DEBE mostrarse únicamente si el usuario posee rol `admin`.
- **FR-006**: Al ejecutar `Cerrar Sesión`, el sistema DEBE invalidar la sesión del usuario y redirigirlo automáticamente a la página de inicio (`/`).
- **FR-007**: La aplicación DEBE ofrecer una página de inicio de sesión en `/login` con validación previa al envío y mensajes de error claros y visibles ante campos vacíos, formato inválido o credenciales incorrectas.
- **FR-008**: La aplicación DEBE ofrecer una página de registro en `/register` con validación previa al envío y mensajes de error claros y visibles ante campos vacíos, formato inválido o correo electrónico ya registrado.
- **FR-009**: Toda cuenta creada desde el flujo de registro DEBE recibir por defecto el rol estándar `user`, sin permitir que el visitante se autoasigne el rol `admin`.
- **FR-010**: El sistema DEBE proteger todas las rutas bajo `/admin` y `/admin/*` exigiendo sesión activa y rol `admin`.
- **FR-011**: Cualquier acceso directo por URL a `/admin` o `/admin/*` sin sesión activa DEBE redirigir automáticamente a `/login`.
- **FR-012**: Cualquier acceso directo por URL a `/admin` o `/admin/*` por un usuario autenticado con rol `user` DEBE impedir el ingreso al panel y redirigirlo automáticamente a `/`.
- **FR-013**: Mientras se verifica el estado de sesión en una ruta protegida, el sistema DEBE mostrar un estado de espera controlado en lugar de ejecutar redirecciones prematuras.
- **FR-014**: El panel `/admin` DEBE proveer una estructura/layout base compartida con navegación hacia tres secciones iniciales (`Eventos`, `Artistas` y `Recintos`) listas para que los integrantes del equipo integren sus módulos de gestión.

### Key Entities

- **Usuario (User)**: Persona registrada en la plataforma identificada por correo electrónico, nombre y rol asignado (`user` por defecto al registrarse, o `admin` para gestión).
- **Sesión (Session)**: Estado autenticado activo asociado a un usuario que persiste entre recargas del navegador y se invalida explícitamente al cerrar sesión.
- **Sección Administrativa (Admin Section)**: Cada área funcional del panel de administración (`Eventos`, `Artistas`, `Recintos`) accesible exclusivamente para usuarios con rol `admin`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los usuarios nuevos pueden completar el registro o inicio de sesión en menos de 1 minuto recibiendo confirmación inmediata o mensajes de error comprensibles ante cualquier dato inválido.
- **SC-002**: El 100% de las sesiones válidas se conservan tras recargar la página sin requerir re-autenticación manual.
- **SC-003**: El 100% de los intentos de acceso directo por URL a `/admin` o `/admin/*` sin sesión o con rol `user` son bloqueados y redirigidos correctamente (`0` accesos no autorizados).
- **SC-004**: El 100% de los usuarios que cierran sesión quedan desconectados y aterrizan automáticamente en `/` en un único paso.
- **SC-005**: La barra de navegación y el panel base `/admin` (con las 3 secciones `Eventos`, `Artistas` y `Recintos`) se visualizan y operan correctamente tanto en pantallas de escritorio como en dispositivos móviles sin elementos cortados ni enlaces rotos.
- **SC-006**: Los 3 integrantes del equipo pueden conectar sus respectivas secciones administrativas sobre el shell de `/admin` sin modificar la lógica de autenticación ni de protección de rutas.

## Assumptions

- El backend de autenticación ya cuenta con (o reactivará en paralelo) el servicio de sesiones bajo `/api/auth/*` y la asignación por defecto del rol `user` al registrarse; esta especificación cubre la integración y experiencia completa en el frontend (y el punto de acople necesario con `/api`).
- Para usuarios autenticados con rol `user` que intenten ingresar a `/admin/*`, se adopta como comportamiento estándar la redirección automática a `/` (opción permitida explícitamente en la solicitud; en caso de preferir una pantalla intermedia de "Acceso denegado", podrá ajustarse en el guard de rutas).
- La vista pública inicial (`/`) actúa como Inicio/Cartelera base limpia hasta que se integre el listado real de eventos en una iteración posterior.
- Las subsecciones administrativas iniciales (`Eventos`, `Artistas`, `Recintos`) se entregan como vistas base/placeholder limpias dentro del layout común de `/admin`, listas para ser completadas por cada integrante.
- Si un usuario ya autenticado visita `/login` o `/register`, se lo redirige a `/` para mantener un flujo coherente.
