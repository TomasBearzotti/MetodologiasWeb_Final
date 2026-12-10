# Implementation Plan: Base del Frontend, Autenticación y Autorización

**Branch**: `002-frontend-auth-shell` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-frontend-auth-shell/spec.md`

## Summary

Implementar la base completa del frontend en `frontend/` integrando estado global (Redux Toolkit + RTK Query con `baseURL: "/api"`), autenticación y persistencia de sesión con Better Auth (`useSession`, `signIn`, `signUp`, `signOut`), navegación responsiva condicionada por sesión y rol en `Layout`, páginas de `/login` y `/register` validadas con React Hook Form + Zod 4, protección estricta de rutas mediante `ProtectedRoute` para `/admin/*` y un shell/layout administrativo (`AdminLayout`) con navegación lista para las 3 secciones del equipo (`Eventos`, `Artistas`, `Recintos`).

## Technical Context

**Language/Version**: TypeScript ~6.0.2, React 19.2, ESM (`"type": "module"`)  
**Primary Dependencies**:
- `react`, `react-dom`, `react-router` (v7 data router)
- `@reduxjs/toolkit`, `react-redux` (RTK Query + Store)
- `axios` (cliente HTTP relativo `/api` con `withCredentials: true`)
- `better-auth/react` + `better-auth/client/plugins` (`adminClient`)
- `react-hook-form`, `@hookform/resolvers/zod`, `zod` (v4)
- `tailwindcss` (v4 vía `@tailwindcss/vite`), `oxlint`, `prettier`

**Storage**: N/A en frontend (sesión gestionada mediante cookies first-party de Better Auth a través de `/api/auth/*` y caché en memoria vía RTK Query)  
**Testing**: Validación mediante compilación estricta (`npm run build` / `tsc -b`), linter (`npm run lint` / `oxlint`), y verificación funcional de los flujos de registro, login, recarga, navbar responsivo, redirecciones de `ProtectedRoute` y navegación en `/admin/*` según `quickstart.md`  
**Target Platform**: Navegadores web modernos (escritorio y móvil responsivo), servido en local con proxy de Vite (`/api -> http://localhost:3000`) y en producción mediante rewrite `/api/*` en Render  
**Project Type**: Frontend SPA (dentro del repositorio `frontend/` + `backend/`)  
**Performance Goals**: Navegación instantánea entre rutas, verificación de sesión no bloqueante con indicador de carga controlado, build de producción sin advertencias  
**Constraints**:
- Rutas relativas `/api` obligatorias (sin URLs absolutas hardcodeadas para mantener cookies first-party)
- Cero auto-asignación de rol `admin` en el registro (rol `user` por defecto)
- Bloqueo estricto por URL directa en `/admin` y `/admin/*` tanto para visitantes como para usuarios con rol `user`
- `mdClases/` permanece intacta; sin agregar dependencias nuevas innecesarias (todas las librerías requeridas ya están instaladas en `frontend/package.json`)

**Scale/Scope**: ~14 archivos nuevos/actualizados en `frontend/src/` (layout público, layout admin, 2 páginas de auth, 3 vistas placeholder de secciones admin, schemas Zod, guard de rutas, router, cliente API y store).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Contiene únicamente la plantilla por defecto sin principios ratificados adicionales.
- **Compuertas aplicadas**:
  1. **Reutilización del stack del curso (`mdClases`)**: Se usan exactamente las librerías instaladas y documentadas en `mdClases` (`clase7`, `clase9`, `clase10`, `clase11`, `clase13`). -> **PASS**
  2. **Seguridad y autorización**: `ProtectedRoute` valida sesión y rol `admin` en el árbol de rutas (`/admin/*`); el registro no envía ni expone selector de rol. -> **PASS**
  3. **Extensibilidad del equipo**: `baseApi` soporta `injectEndpoints` con `baseURL: "/api"`, y `AdminLayout` expone `<Outlet />` con navegación para `Eventos`, `Artistas` y `Recintos`. -> **PASS**
- **Re-evaluación post-Phase 1**: Todos los artefactos (`research.md`, `data-model.md`, `contracts/frontend-auth-routes.md`, `quickstart.md`) cumplen las compuertas sin violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/002-frontend-auth-shell/
├── plan.md                           # Este archivo (/speckit-plan)
├── research.md                       # Decisiones técnicas (Phase 0)
├── data-model.md                     # Schemas Zod y tipos de sesión/navegación (Phase 1)
├── quickstart.md                     # Guía de validación E2E (Phase 1)
├── contracts/
│   └── frontend-auth-routes.md       # Contratos de rutas, Better Auth y baseApi (Phase 1)
└── checklists/
    └── requirements.md               # Checklist de calidad de la especificación
```

### Source Code (repository root)

```text
frontend/
└── src/
    ├── index.css                     # Estilos base Tailwind + tokens brand (conservado)
    ├── main.tsx                      # StrictMode + Redux Provider + RouterProvider (conservado)
    ├── layouts/
    │   ├── Layout.tsx                # Navbar responsivo (Inicio/Cartelera, Login/Registro, Panel Admin si admin, Cerrar Sesión -> /) + <Outlet />
    │   └── AdminLayout.tsx           # Shell base de /admin con navegación a Eventos, Artistas y Recintos + <Outlet />
    ├── lib/
    │   ├── api.ts                    # Cliente Axios con baseURL: "/api" y withCredentials: true + getErrorMessage
    │   ├── auth-client.ts            # Cliente Better Auth (adminClient, useSession, signIn, signUp, signOut) + mapeo de errores amigables
    │   └── sse.ts                    # Utilidad base conservada
    ├── pages/
    │   ├── Home.tsx                  # Vista pública base (Inicio / Cartelera placeholder)
    │   ├── Login.tsx                 # Formulario de inicio de sesión (React Hook Form + Zod + mensajes claros)
    │   ├── Register.tsx              # Formulario de registro (React Hook Form + Zod, rol por defecto user)
    │   ├── NotFound.tsx              # Vista 404 con retorno a /
    │   └── admin/
    │       ├── AdminEvents.tsx       # Sección placeholder lista para integrante de Eventos
    │       ├── AdminArtists.tsx      # Sección placeholder lista para integrante de Artistas
    │       └── AdminVenues.tsx       # Sección placeholder lista para integrante de Recintos
    ├── router/
    │   ├── index.tsx                 # Rutas públicas (/, /login, /register), privadas (/admin/* con ProtectedRoute roles={["admin"]}) y *
    │   └── ProtectedRoute.tsx        # Guard con estado de carga isPending, redirección a /login sin sesión y a / si rol no permitido
    ├── schemas/
    │   └── auth.schema.ts            # Schemas Zod para loginSchema y registerSchema + tipos inferidos
    ├── store/
    │   ├── api.ts                    # baseApi de RTK Query sobre axiosBaseQuery (baseURL: "/api") con tagTypes base
    │   └── index.ts                  # configureStore + useAppSelector / useAppDispatch
    └── types/
        └── auth.ts                   # UserRole ("admin" | "user") y tipos auxiliares
```

**Structure Decision**: Toda la implementación vive dentro de `frontend/src/`, respetando la estructura modular ya establecida en `001-clean-base-template` y `mdClases`. Se agregan `layouts/AdminLayout.tsx`, `schemas/auth.schema.ts`, `pages/Login.tsx`, `pages/Register.tsx` y `pages/admin/{AdminEvents,AdminArtists,AdminVenues}.tsx` para aislar limpiamente el shell administrativo que conectarán los 3 integrantes del equipo.

## Complexity Tracking

No hay violaciones de constitución que justificar.
