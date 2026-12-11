# Data Model: Panel de Administración de Usuarios, Roles y Sesiones

**Feature**: `005-admin-users-sessions`  
**Date**: 2026-12-11

## Tipos Frontend (`frontend/src/types/auth.ts`)

### `ManagedUser`
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | `string` | Identificador único del usuario en Better Auth |
| `name` | `string` | Nombre del usuario |
| `email` | `string` | Correo electrónico |
| `role` | `string \| null \| undefined` | Rol actual (`"admin"` o `"user"`, default `"user"`) |
| `createdAt` | `Date \| string` | Fecha de registro |

### `UserSessionItem`
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | `string` | Identificador de la sesión |
| `token` | `string` | Token usado por `revokeUserSession({ sessionToken })` |
| `userId` | `string` | Identificador del usuario propietario |
| `ipAddress` | `string \| null \| undefined` | IP de origen (opcional) |
| `userAgent` | `string \| null \| undefined` | Navegador / dispositivo (opcional) |
| `createdAt` | `Date \| string` | Fecha de inicio de sesión |
| `expiresAt` | `Date \| string` | Fecha de expiración |
