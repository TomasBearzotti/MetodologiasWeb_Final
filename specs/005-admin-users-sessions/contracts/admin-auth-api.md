# Admin Auth & Routing Contracts

**Feature**: `005-admin-users-sessions`  
**Date**: 2026-12-11

## 1. Rutas Frontend (`frontend/src/router/index.tsx`)

| Ruta | Guard | Vista |
|------|-------|-------|
| `/admin/usuarios` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | `AdminUsers` |
| `/admin/sesiones` | `ProtectedRoute roles={["admin"]} redirectTo="/"` | Redirect a `/admin/usuarios` |

## 2. Operaciones Better Auth Admin (`authClient.admin.*`)

| Operación | Llamada cliente | Endpoint nativo | Efecto en UI |
|-----------|-----------------|-----------------|--------------|
| Listar usuarios | `authClient.admin.listUsers({ query: { limit: 100 } })` | `GET /api/auth/admin/list-users` | Pobla la tabla de usuarios |
| Cambiar rol | `authClient.admin.setRole({ userId, role })` | `POST /api/auth/admin/set-role` | Muestra feedback y refresca lista de usuarios |
| Listar sesiones | `authClient.admin.listUserSessions({ userId })` | `POST /api/auth/admin/list-user-sessions` | Muestra sesiones del usuario seleccionado |
| Revocar 1 sesión | `authClient.admin.revokeUserSession({ sessionToken })` | `POST /api/auth/admin/revoke-user-session` | Tras `ConfirmModal`, revoca esa sesión y refresca sesiones |
| Revocar todas | `authClient.admin.revokeUserSessions({ userId })` | `POST /api/auth/admin/revoke-user-sessions` | Tras `ConfirmModal`, revoca todas las sesiones del usuario y refresca |
