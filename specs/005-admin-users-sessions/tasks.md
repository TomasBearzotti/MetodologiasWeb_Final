---

description: "Task list for admin users, roles, and active sessions panel using Better Auth admin plugin"
---

# Tasks: Panel de Administración de Usuarios, Roles y Sesiones

**Input**: Design documents from `/specs/005-admin-users-sessions/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/admin-auth-api.md`, `quickstart.md`

**Tests**: No se solicitan tests unitarios automatizados; la validación se realiza mediante `npm run build`, `npm run lint` y pruebas en vivo contra `/api/auth/admin/*`.

**Organization**: Las tareas están agrupadas por User Story en orden de prioridad.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece (`US1`, `US2`)
- Todas las tareas incluyen rutas exactas de archivos en el repositorio

## Path Conventions

- **Frontend**: `frontend/src/`

---

## Phase 1: Foundational (Types & Auth Client Verification)

**Purpose**: Definir tipos para usuarios administrados y sesiones de Better Auth y confirmar que `adminClient()` está activo.

- [X] T001 [P] Add `ManagedUser` and `UserSessionItem` interfaces to `frontend/src/types/auth.ts`
- [X] T002 [P] Verify `adminClient()` is enabled in `frontend/src/lib/auth-client.ts` and `admin()` plugin is enabled in `backend/src/lib/auth.ts`

**Checkpoint**: Tipos y configuración de Better Auth Admin verificados.

---

## Phase 2: User Story 2 - Consultar y Revocar Sesiones Activas de un Usuario (Reusable Panel) (Priority: P1)

**Purpose**: Construir el panel de sesiones activas reutilizable antes de integrarlo en la página principal de administración de usuarios.

- [X] T003 [US2] Create `UserSessionsPanel` component displaying session status (`Activa`/`Expirada`), short ID, IP (`No disponible` fallback), User-Agent (`Dispositivo desconocido` fallback), createdAt, expiresAt, plus individual `Revocar` and bulk `Revocar todas las sesiones` triggers wired to parent confirmation handlers in `frontend/src/components/admin/UserSessionsPanel.tsx` (depends on T001)

**Checkpoint**: Panel de sesiones listo para integrarse en `AdminUsers`.

---

## Phase 3: User Story 1 & 2 - Página `/admin/usuarios`, Gestión de Roles, Revocación con Modal y Rutas (Priority: P1) 🎯 MVP

**Goal**: Listar usuarios registrados con `authClient.admin.listUsers`, cambiar roles con `authClient.admin.setRole` bloqueando auto-degradación en UI y lógica, consultar/revocar sesiones (`listUserSessions`, `revokeUserSession`, `revokeUserSessions`) mediante `ConfirmModal`, y conectar `/admin/usuarios` (y `/admin/sesiones` -> redirect) en `AdminLayout` y `router/index.tsx`.

- [X] T004 [US1] Implement `AdminUsers` page with `authClient.admin.listUsers`, role selector calling `authClient.admin.setRole` with UI + logic guard blocking self-demotion (`user.id === currentUser.id`), success/error banners, automatic refresh, and integrated `UserSessionsPanel` + `ConfirmModal` for `revokeUserSession` (`sessionToken`) and `revokeUserSessions` (`userId`) in `frontend/src/pages/admin/AdminUsers.tsx` (depends on T001, T002, T003)
- [X] T005 [P] [US1] Add `"Usuarios"` (`/admin/usuarios`) navigation item to `ADMIN_SECTIONS` in `frontend/src/layouts/AdminLayout.tsx`
- [X] T006 [US1] Wire `/admin/usuarios` (`AdminUsers`) and `/admin/sesiones` (redirect to `/admin/usuarios`) inside `ProtectedRoute roles={["admin"]}` in `frontend/src/router/index.tsx` (depends on T004, T005)

**Checkpoint**: Panel de usuarios, roles y sesiones conectado y protegido para `admin`.

---

## Phase 4: Polish & Validation

**Purpose**: Validar compilación, lint y funcionamiento en vivo de los endpoints `/api/auth/admin/*`.

- [X] T007 Run `npm run build` and `npm run lint` in `frontend/` confirming exit code 0 with zero TypeScript or oxlint errors (depends on T006)
- [X] T008 Verify Better Auth admin endpoints (`/api/auth/admin/list-users`, `/api/auth/admin/list-user-sessions`) respond properly for `admin@eventpass.com` and reject `user@eventpass.com` (`403`) on live backend (depends on T007)
- [X] T009 Refine `AdminUsers.tsx` and `UserSessionsPanel.tsx` to eliminate horizontal scroll (`table-fixed`), color-code roles (`admin` red, `user` blue), and expand sessions inline directly beneath the selected user row
- [X] T010 Force immediate logout/redirect to `/login` when an admin revokes their own active session in `AdminUsers.tsx`, and revalidate session via `refetch()` on protected route navigation in `ProtectedRoute.tsx`
