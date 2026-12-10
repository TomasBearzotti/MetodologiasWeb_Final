# Research & Architectural Decisions: Base del Frontend, Autenticación y Autorización

**Feature**: `002-frontend-auth-shell`  
**Date**: 2026-12-10

## 1. Cliente API relativo `/api` con Redux Toolkit y RTK Query

- **Decision**: Actualizar `frontend/src/lib/api.ts` para configurar `axios.create({ baseURL: "/api", withCredentials: true })` y mantener `axiosBaseQuery` en `frontend/src/store/api.ts` (`baseApi`), exponiendo `tagTypes: ["Eventos", "Artistas", "Recintos"]` listo para que cada integrante agregue sus endpoints con `baseApi.injectEndpoints(...)`.
- **Rationale**:
  - El usuario solicita explícitamente `baseUrl: "/api"` con rutas relativas para compatibilidad directa con el proxy de Vite (`"/api": "http://localhost:3000"`) en local y el rewrite `/api/*` en Render.
  - Usar `axiosBaseQuery` reutiliza el normalizador `getErrorMessage` del curso (`mdClases/clase11.md`) y garantiza envío de cookies de sesión con `withCredentials: true`.
- **Alternatives considered**:
  - *Mantener `baseURL: "/api/v1"`*: Rechazado porque el requisito pide `baseUrl: "/api"` para dar flexibilidad tanto a `/api/v1/...` como a cualquier otro prefijo bajo `/api`.
  - *Reemplazar Axios por `fetchBaseQuery`*: Rechazado para conservar el patrón de `axiosBaseQuery` + `lib/api.ts` ya construido en el template base.

## 2. Integración de Better Auth y persistencia de sesión

- **Decision**: Mantener `createAuthClient({ plugins: [adminClient()] })` sin `baseURL` absoluto en `frontend/src/lib/auth-client.ts` (usa mismo origen `/api/auth/*`), aprovechar `useSession()` para rehidratar automáticamente la sesión al recargar la página, y agregar un helper `getAuthErrorMessage(error)` para traducir códigos frecuentes de Better Auth (credenciales inválidas, correo ya registrado, error de red) a mensajes claros en español.
- **Rationale**:
  - `useSession()` consulta `/api/auth/get-session` con la cookie first-party al montar y mantiene sincronizado el estado tras `signIn`, `signUp` y `signOut`.
  - Al cerrar sesión, ejecutar `await signOut()`, limpiar el caché de RTK Query (`store.dispatch(baseApi.util.resetApiState())`) y redirigir a `/` (`window.location.replace("/")` o `navigate("/", { replace: true })` con recarga limpia para evitar estados residuales de caché, según `mdClases/clase13.md`).
- **Alternatives considered**:
  - *Guardar el usuario manualmente en `localStorage` o en un slice de Redux*: Rechazado porque duplica la fuente de verdad y contradice el patrón de Better Auth (`useSession`) documentado en `clase13.md`.

## 3. Validación de formularios de `/login` y `/register`

- **Decision**: Implementar `/login` y `/register` usando `react-hook-form` junto con `zodResolver` y schemas en `frontend/src/schemas/auth.schema.ts`:
  - `loginSchema`: `email` (requerido, formato email válido) y `password` (requerido, no vacío).
  - `registerSchema`: `name` (requerido, mínimo 2 caracteres), `email` (requerido, formato email válido), `password` (mínimo 8 caracteres, alineado con el mínimo por defecto de Better Auth) y `confirmPassword` (coincidencia exacta con `password`).
  - No incluir ningún campo de `role` en el formulario ni en el payload de `signUp.email`; Better Auth asigna `role: "user"` por defecto en el servidor.
  - Si el usuario ya posee sesión activa (`session` no nulo), redirigir automáticamente a `/` desde `/login` y `/register`.
- **Rationale**: Garantiza feedback inmediato antes de enviar al servidor, mensajes comprensibles en español tanto por campo como a nivel formulario (credenciales incorrectas, email duplicado, error de conexión) y evita que un usuario pueda intentar manipular su rol en el registro.
- **Alternatives considered**:
  - *Validación manual con `useState`*: Rechazado porque el requisito solicita explícitamente React Hook Form + Zod.

## 4. Navbar responsivo en `Layout.tsx`

- **Decision**: Implementar un header responsivo en `frontend/src/layouts/Layout.tsx` con:
  - Marca/título clickeable hacia `/` y enlace explícito `Inicio / Cartelera` (`/`).
  - Menú desktop horizontal (`hidden md:flex`) y botón hamburguesa accesible (`aria-expanded`, `aria-label`) para menú desplegable en móvil (`md:hidden`).
  - Renderizado condicional basado en `useSession()`:
    - Mientras `isPending`: evita parpadeo de botones de Login/Registro.
    - Sin sesión: enlaces `Iniciar Sesión` (`/login`) y `Registrarse` (`/register`).
    - Con sesión (`role === "admin"`): enlace `Panel Admin` (`/admin`) + indicador de usuario + botón `Cerrar Sesión`.
    - Con sesión (`role === "user"`): indicador de usuario + botón `Cerrar Sesión` (sin `Panel Admin`).
- **Rationale**: Cubre todos los estados de sesión/rol y garantiza usabilidad en móvil y escritorio sin desbordamiento.
- **Alternatives considered**:
  - *Navbar solo de escritorio con `flex-wrap`*: Rechazado porque en pantallas pequeñas se desordena y ofrece peor experiencia móvil que un menú colapsable.

## 5. Protección de rutas (`ProtectedRoute`) y shell administrativo (`AdminLayout`)

- **Decision**:
  - Mantener `ProtectedRoute` en `frontend/src/router/ProtectedRoute.tsx` con soporte para `roles?: UserRole[]` y `redirectTo?: string` (por defecto `"/"`):
    - Si `isPending`: renderizar un estado de carga centrado (`"Verificando sesión..."`) para no redirigir prematuramente al recargar `/admin/*`.
    - Si `!session`: `<Navigate to="/login" replace state={{ from: location }} />`.
    - Si `roles && !roles.includes(session.user.role as UserRole)`: `<Navigate to={redirectTo} replace />` (`"/"`).
    - Si cumple: `<Outlet />`.
  - Crear `frontend/src/layouts/AdminLayout.tsx` montado bajo `path: "admin"` dentro de `<ProtectedRoute roles={["admin"]} redirectTo="/" />`, con navegación responsiva (barra lateral en escritorio / pestañas horizontales en móvil) usando `NavLink` con estado activo hacia:
    - `/admin/eventos` (`Eventos`)
    - `/admin/artistas` (`Artistas`)
    - `/admin/recintos` (`Recintos`)
  - Al acceder a `/admin` (index), redirigir con `<Navigate to="/admin/eventos" replace />` (o mostrar un resumen/acceso directo a las 3 secciones; redirigir a `/admin/eventos` o mostrar una vista índice limpia — redirigir o mostrar resumen con tarjetas clickeables? Una redirección automática a `/admin/eventos` o una vista índice con las 3 secciones funciona muy bien; redirigir `/admin` -> `/admin/eventos` hace que al entrar al Panel Admin siempre haya una pestaña activa resaltada de inmediato).
- **Rationale**: Deja una estructura clara, predecible y lista para que cada uno de los 3 integrantes reemplace su componente (`AdminEvents.tsx`, `AdminArtists.tsx`, `AdminVenues.tsx`) sin tocar `ProtectedRoute` ni `AdminLayout`.
- **Alternatives considered**:
  - *Poner las 3 secciones en un único archivo `Admin.tsx` con estado local de tabs*: Rechazado porque generarían conflictos de merge entre los 3 integrantes y no soportarían URLs directas `/admin/eventos`, `/admin/artistas`, `/admin/recintos`.
