---

description: "Task list for frontend base architecture, authentication, authorization, and admin shell"
---

# Tasks: Base del Frontend, Autenticación y Autorización

**Input**: Design documents from `/specs/002-frontend-auth-shell/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/frontend-auth-routes.md`, `quickstart.md`

**Tests**: No se solicitan tests unitarios automatizados en la especificación; la validación se realiza mediante `npm run build`, `npm run lint`, arranque en modo desarrollo y los escenarios funcionales descritos en `quickstart.md`.

**Organization**: Las tareas están agrupadas por User Story en orden de prioridad para permitir desarrollo y verificación independiente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece (`US1`, `US2`, `US3`, `US4`)
- Todas las tareas incluyen rutas exactas de archivos en el repositorio

## Path Conventions

- **Frontend**: `frontend/src/`, `frontend/vite.config.ts`, `frontend/package.json`

---

## Phase 1: Setup (Verification of Existing Stack)

**Purpose**: Confirmar que las dependencias requeridas y el proxy de desarrollo `/api` están listos antes de implementar.

- [X] T001 Verify `/api` proxy configuration in `frontend/vite.config.ts` and installed dependencies (`better-auth`, `@reduxjs/toolkit`, `react-hook-form`, `@hookform/resolvers`, `zod`) in `frontend/package.json`

---

## Phase 2: Foundational (Core API, State, Auth Client & Types)

**Purpose**: Configurar la base compartida de comunicación `/api`, RTK Query, tipos de roles y cliente de Better Auth requerida por todas las historias de usuario.

**⚠️ CRITICAL**: Completar antes de implementar las historias de usuario.

- [X] T002 [P] Update Axios client to use `baseURL: "/api"` with `withCredentials: true` and preserve `getErrorMessage` in `frontend/src/lib/api.ts`
- [X] T003 [P] Update RTK Query `baseApi` to expose `tagTypes: ["Eventos", "Artistas", "Recintos"]` over `axiosBaseQuery` in `frontend/src/store/api.ts`
- [X] T004 [P] Define `UserRole` (`"admin" | "user"`) and `AdminNavItem` types in `frontend/src/types/auth.ts`
- [X] T005 [P] Add `getAuthErrorMessage` Spanish error mapper (invalid credentials, existing email, network failure) while preserving `adminClient()`, `useSession`, `signIn`, `signUp`, and `signOut` in `frontend/src/lib/auth-client.ts`

**Checkpoint**: Cliente API `/api`, RTK Query `baseApi` y cliente de Better Auth listos para todas las historias.

---

## Phase 3: User Story 1 - Registro e Inicio de Sesión con Validación y Persistencia (Priority: P1) 🎯 MVP

**Goal**: Implementar `/login` y `/register` con React Hook Form + Zod, mensajes de error claros y visibles, rol por defecto `user` y persistencia de sesión con Better Auth.

**Independent Test**: Probar `/register` (errores de validación, registro válido con rol `user`, email duplicado) y `/login` (campos vacíos, formato inválido, credenciales incorrectas, ingreso exitoso y recarga de página conservando sesión).

### Implementation for User Story 1

- [X] T006 [P] [US1] Create `loginSchema` (`email` required trimmed valid email, `password` required min 1 char) and `registerSchema` (`name` required trimmed min 2 chars, `email` required trimmed valid email, `password` required min 8 chars, `confirmPassword` matching `password` via `refine`, without any `role` field) plus inferred `LoginFormValues` and `RegisterFormValues` in `frontend/src/schemas/auth.schema.ts`
- [X] T007 [P] [US1] Implement `Login` page with React Hook Form + `zodResolver(loginSchema)`, `signIn.email`, clear field-level and server-level error messages, submitting state, redirect to `location.state.from` or `/` after login, and automatic redirect to `/` when already authenticated in `frontend/src/pages/Login.tsx` (depends on T005, T006)
- [X] T008 [P] [US1] Implement `Register` page with React Hook Form + `zodResolver(registerSchema)`, `signUp.email` (default role `user`, no role selector), clear field-level and server-level error messages (including already registered email), submitting state, redirect to `/` after registration, and automatic redirect to `/` when already authenticated in `frontend/src/pages/Register.tsx` (depends on T005, T006)

**Checkpoint**: Páginas `/login` y `/register` completas y validadas con React Hook Form + Zod + Better Auth.

---

## Phase 4: User Story 2 - Navegación Responsiva según Estado de Sesión y Rol (Priority: P1)

**Goal**: Implementar un Navbar responsivo en `Layout` que adapte sus enlaces según sesión y rol (`Inicio/Cartelera`, `Login/Registro`, `Panel Admin` solo para `admin`, `Cerrar Sesión` redirigiendo a `/`).

**Independent Test**: Verificar el Navbar en escritorio y móvil en los 3 estados (visitante, `user`, `admin`) y comprobar que `Cerrar Sesión` invalida la sesión, limpia caché y redirige a `/`.

### Implementation for User Story 2

- [X] T009 [P] [US2] Update public landing view (`Inicio / Cartelera` placeholder) in `frontend/src/pages/Home.tsx`
- [X] T010 [US2] Implement responsive Navbar with mobile menu toggle, `Inicio / Cartelera` link (`/`), conditional `Iniciar Sesión` (`/login`) and `Registrarse` (`/register`) when logged out, `Panel Admin` (`/admin`) only when `session.user.role === "admin"`, and `Cerrar Sesión` handler calling `signOut()`, dispatching `baseApi.util.resetApiState()`, and redirecting to `/` in `frontend/src/layouts/Layout.tsx` (depends on T003, T005)

**Checkpoint**: Layout principal y Navbar responsivo operativos para los 3 estados de sesión y rol.

---

## Phase 5: User Story 3 - Protección de Rutas Administrativas por Sesión y Rol (Priority: P1)

**Goal**: Proteger `/admin` y `/admin/*` contra acceso directo por URL sin sesión (redirigiendo a `/login`) o con rol `user` (redirigiendo a `/`), manejando correctamente el estado de espera `isPending`.

**Independent Test**: Acceder directamente a `/admin` y `/admin/eventos` sin sesión (-> `/login`), con sesión `user` (-> `/`), y con sesión `admin` (acceso permitido incluso tras recargar `F5`).

### Implementation for User Story 3

- [X] T011 [US3] Refine `ProtectedRoute` to render a clean loading indicator while `isPending` is true, redirect unauthenticated visitors to `/login` preserving `state={{ from: location }}`, and redirect authenticated users whose role is not in `roles` to `redirectTo` (`"/"`) in `frontend/src/router/ProtectedRoute.tsx` (depends on T004, T005)

**Checkpoint**: Guard de rutas listo para proteger cualquier subruta administrativa por sesión y rol.

---

## Phase 6: User Story 4 - Estructura Base del Panel de Administración para el Equipo (Priority: P2)

**Goal**: Construir el shell/layout base de `/admin` con navegación hacia `Eventos`, `Artistas` y `Recintos` y conectar el árbol completo de rutas en el router.

**Independent Test**: Ingresar como `admin` a `/admin` y navegar entre `/admin/eventos`, `/admin/artistas` y `/admin/recintos` verificando estado activo y vistas base independientes.

### Implementation for User Story 4

- [X] T012 [P] [US4] Create `AdminEvents` placeholder section ready for the Eventos module in `frontend/src/pages/admin/AdminEvents.tsx`
- [X] T013 [P] [US4] Create `AdminArtists` placeholder section ready for the Artistas module in `frontend/src/pages/admin/AdminArtists.tsx`
- [X] T014 [P] [US4] Create `AdminVenues` placeholder section ready for the Recintos module in `frontend/src/pages/admin/AdminVenues.tsx`
- [X] T015 [US4] Create responsive `AdminLayout` shell with active-state `NavLink` navigation for `Eventos` (`/admin/eventos`), `Artistas` (`/admin/artistas`), and `Recintos` (`/admin/recintos`) plus `<Outlet />` in `frontend/src/layouts/AdminLayout.tsx` (depends on T004)
- [X] T016 [US4] Wire complete route tree (`/`, `/login`, `/register`, `/admin` protected by `ProtectedRoute roles={["admin"]} redirectTo="/"` with `AdminLayout` and index redirect to `/admin/eventos`, `eventos`, `artistas`, `recintos`, plus `*` -> `NotFound`) in `frontend/src/router/index.tsx` (depends on T007, T008, T009, T010, T011, T012, T013, T014, T015)

**Checkpoint**: Árbol de rutas completo y shell `/admin` listo para los 3 integrantes del equipo.

---

## Phase 7: Polish & Validation

**Purpose**: Verificar compilación estricta, lint, arranque en desarrollo e integridad de `mdClases/`.

- [X] T017 Run `npm run build` and `npm run lint` in `frontend/` and confirm exit code 0 with zero TypeScript or oxlint errors (depends on T016)
- [X] T018 Verify `mdClases/` integrity (`git status -- mdClases`) and confirm `frontend/` dev server starts cleanly serving `/` without runtime errors (depends on T017)
- [X] T019 [P] [US1] Create reusable Google & GitHub OAuth buttons component (`signIn.social`) in `frontend/src/components/SocialAuthButtons.tsx` and integrate into `frontend/src/pages/Login.tsx` and `frontend/src/pages/Register.tsx`
- [X] T020 [P] [US1] Configure Google & GitHub OAuth providers and trusted account linking in `backend/src/lib/auth.ts` and document `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` in `backend/.env.example`
- [X] T021 [P] Update project title, metadata (`lang="es"`) and custom brand ticket SVG icon in `frontend/index.html` and `frontend/public/favicon.svg`
- [X] T022 Validate `npm run build` and `npm run lint` in `frontend/` plus `npm run build` in `backend/` with zero errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sin dependencias.
- **Phase 2 (Foundational)**: Depende de Phase 1; bloquea todas las User Stories (`T002`–`T005` corren en paralelo).
- **Phase 3 (US1)**, **Phase 4 (US2)**, **Phase 5 (US3)** y **Phase 6 (US4)**: Dependen de Phase 2; casi todos los archivos son independientes entre sí hasta la integración final en `frontend/src/router/index.tsx` (`T016`).
- **Phase 7 (Polish)**: Depende de `T016`.

### Parallel Opportunities

- **Phase 2**: `T002`, `T003`, `T004`, `T005` en paralelo.
- **Phase 3 (US1)**: `T006` primero; luego `T007` y `T008` en paralelo.
- **Phase 4–6**: `T009`, `T010`, `T011`, `T012`, `T013`, `T014` y `T015` tocan archivos distintos y pueden ejecutarse en paralelo antes de `T016`.

---

## Parallel Example: User Stories 1–4 after Foundational

```text
# En paralelo tras completar Phase 2 + T006:
- T007: frontend/src/pages/Login.tsx
- T008: frontend/src/pages/Register.tsx
- T009: frontend/src/pages/Home.tsx
- T010: frontend/src/layouts/Layout.tsx
- T011: frontend/src/router/ProtectedRoute.tsx
- T012: frontend/src/pages/admin/AdminEvents.tsx
- T013: frontend/src/pages/admin/AdminArtists.tsx
- T014: frontend/src/pages/admin/AdminVenues.tsx
- T015: frontend/src/layouts/AdminLayout.tsx
# Luego integración final:
- T016: frontend/src/router/index.tsx
```

---

## Implementation Strategy

### MVP First

1. Completar Phase 1 + Phase 2 (cliente `/api`, RTK Query `baseApi`, tipos y `auth-client.ts`).
2. Completar US1 (`Login` + `Register` + schemas Zod), US2 (`Layout` + `Home`), US3 (`ProtectedRoute`) y US4 (`AdminLayout` + 3 vistas placeholder + `router/index.tsx`).
3. Validar compilación, lint y arranque en modo desarrollo en Phase 7.
