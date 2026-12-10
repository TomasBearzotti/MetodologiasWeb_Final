# Frontend Routing & Auth Integration Contracts

**Feature**: `002-frontend-auth-shell`  
**Date**: 2026-12-10

## 1. Árbol de Rutas del Frontend (`frontend/src/router/index.tsx`)

| Path | Layout | Guard | Componente | Comportamiento de acceso |
|------|--------|-------|------------|--------------------------|
| `/` | `Layout` | Público | `Home` | Vista pública Inicio / Cartelera accesible para todos |
| `/login` | `Layout` | Público (redirige a `/` si ya hay sesión) | `Login` | Formulario de inicio de sesión |
| `/register` | `Layout` | Público (redirige a `/` si ya hay sesión) | `Register` | Formulario de registro (rol por defecto `user`) |
| `/admin` | `Layout` -> `AdminLayout` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | Redirect a `/admin/eventos` | Sin sesión -> `/login`; rol `user` -> `/`; rol `admin` -> `/admin/eventos` |
| `/admin/eventos` | `Layout` -> `AdminLayout` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | `AdminEvents` | Sección base para gestión de Eventos |
| `/admin/artistas` | `Layout` -> `AdminLayout` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | `AdminArtists` | Sección base para gestión de Artistas |
| `/admin/recintos` | `Layout` -> `AdminLayout` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | `AdminVenues` | Sección base para gestión de Recintos |
| `*` | `Layout` | Público | `NotFound` | Pantalla 404 con enlace a `/` |

## 2. Contrato de Cliente Better Auth (`frontend/src/lib/auth-client.ts`)

Todas las llamadas salen al mismo origen bajo `/api/auth/*` (resuelto por proxy de Vite en local y rewrite `/api/*` en Render):

| Operación | Método cliente | Endpoint relativo | Efecto esperado en UI |
|-----------|----------------|-------------------|-----------------------|
| Consultar sesión | `useSession()` | `GET /api/auth/get-session` | Rehidrata sesión al cargar/recargar; expone `{ data, isPending }` |
| Iniciar sesión | `signIn.email({ email, password })` | `POST /api/auth/sign-in/email` | En éxito redirige a ruta previa (`location.state.from`) o `/`; en error muestra mensaje claro |
| Registrarse | `signUp.email({ name, email, password })` | `POST /api/auth/sign-up/email` | Crea usuario con rol `user` por defecto; en éxito redirige a `/`; en error (ej. email duplicado) muestra mensaje claro |
| Cerrar sesión | `signOut()` | `POST /api/auth/sign-out` | Invalida sesión, limpia caché de RTK Query y redirige automáticamente a `/` |

## 3. Contrato de Cliente API (`frontend/src/lib/api.ts` + `frontend/src/store/api.ts`)

- `api` (Axios): `baseURL: "/api"`, `withCredentials: true`.
- `baseApi` (RTK Query): `axiosBaseQuery` devolviendo `{ data }` o `{ error: string }` normalizado vía `getErrorMessage`.
- Las futuras secciones (`Eventos`, `Artistas`, `Recintos`) inyectan sus endpoints usando rutas relativas a `/api` (ej. `url: "/v1/events"`).
