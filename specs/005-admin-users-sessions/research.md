# Research & Architectural Decisions: Panel de Administración de Usuarios y Sesiones

**Feature**: `005-admin-users-sessions`  
**Date**: 2026-12-11

## 1. Uso directo de `authClient.admin.*` sin endpoints custom en backend

- **Decision**: Consumir directamente `authClient.admin.listUsers`, `authClient.admin.setRole`, `authClient.admin.listUserSessions`, `authClient.admin.revokeUserSession` y `authClient.admin.revokeUserSessions` desde el frontend a través de `/api/auth/admin/*`.
- **Rationale**:
  - `backend/src/lib/auth.ts` ya incluye `plugins: [admin()]` y `backend/src/server.ts` ya monta `app.all("/api/auth/*splat", toNodeHandler(getAuth()))`.
  - `frontend/src/lib/auth-client.ts` ya incluye `plugins: [adminClient()]`.
  - Las firmas exactas verificadas en `better-auth@1.7.15` son:
    - `authClient.admin.listUsers({ query: { limit: 100 } })`
    - `authClient.admin.setRole({ userId, role })`
    - `authClient.admin.listUserSessions({ userId })`
    - `authClient.admin.revokeUserSession({ sessionToken })`
    - `authClient.admin.revokeUserSessions({ userId })`
- **Alternatives considered**:
  - *Crear un nuevo `users.controller.ts` y `users.routes.ts` en backend*: Rechazado por duplicar funcionalidad nativa, segura y ya probada de Better Auth.

## 2. Prevención de auto-degradación del administrador autenticado

- **Decision**: Comparar `user.id === currentUser?.id` tanto en el renderizado (deshabilitando el selector de rol y mostrando etiqueta `"Tu cuenta (no modificable)"`) como al inicio de `handleRoleChange(targetUser, nextRole)` (retornando con mensaje de aviso antes de invocar `setRole`).
- **Rationale**: Evita que el único administrador se quite accidentalmente los permisos y quede bloqueado fuera de `/admin`.

## 3. Consulta y revocación de sesiones con `ConfirmModal`

- **Decision**: Extraer `UserSessionsPanel.tsx` debajo (o al lado) de la tabla de usuarios en `AdminUsers.tsx` cuando se selecciona un usuario mediante el botón `Ver sesiones`. Mostrar estado derivado (`Activa` si `expiresAt > now`, `Expirada` en caso contrario), identificador corto, IP (`ipAddress ?? "No disponible"`), User-Agent (`userAgent ?? "Dispositivo desconocido"`), fecha de creación y fecha de expiración. Toda revocación puntual (`revokeUserSession({ sessionToken })`) o masiva (`revokeUserSessions({ userId })`) abre `ConfirmModal` con mensaje claro (incluyendo advertencia extra si el usuario seleccionado es el propio administrador autenticado).
- **Rationale**: Mantiene `AdminUsers.tsx` limpio y modular, reutiliza `ConfirmModal` y evita revocaciones accidentales.
