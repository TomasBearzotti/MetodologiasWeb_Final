# Data Model & Validation Schemas: Base del Frontend, Autenticación y Autorización

**Feature**: `002-frontend-auth-shell`  
**Date**: 2026-12-10

## 1. Tipos de Sesión y Roles (`frontend/src/types/auth.ts`)

| Tipo | Definición | Uso |
|------|------------|-----|
| `UserRole` | `"admin" \| "user"` | Roles soportados por el plugin `admin` de Better Auth y validados por `ProtectedRoute` y `Layout` |
| `AdminNavItem` | `{ label: string; to: string; description: string }` | Definición tipada de las secciones del shell `/admin` (`Eventos`, `Artistas`, `Recintos`) |

## 2. Schemas de Validación Zod (`frontend/src/schemas/auth.schema.ts`)

### `loginSchema` -> `LoginFormValues`

| Campo | Tipo | Reglas de validación | Mensaje de error esperado |
|-------|------|----------------------|---------------------------|
| `email` | `string` | Requerido (`trim()`, no vacío), formato email válido | `"El email es obligatorio"` / `"Ingresá un email válido"` |
| `password` | `string` | Requerido (mínimo 1 carácter) | `"La contraseña es obligatoria"` |

### `registerSchema` -> `RegisterFormValues`

| Campo | Tipo | Reglas de validación | Mensaje de error esperado |
|-------|------|----------------------|---------------------------|
| `name` | `string` | Requerido (`trim()`), mínimo 2 caracteres | `"El nombre es obligatorio"` / `"El nombre debe tener al menos 2 caracteres"` |
| `email` | `string` | Requerido (`trim()`, no vacío), formato email válido | `"El email es obligatorio"` / `"Ingresá un email válido"` |
| `password` | `string` | Requerido, mínimo 8 caracteres (estándar Better Auth) | `"La contraseña debe tener al menos 8 caracteres"` |
| `confirmPassword` | `string` | Requerido, debe coincidir exactamente con `password` (`refine`) | `"Las contraseñas no coinciden"` |

> **Nota de seguridad**: Ningún schema ni payload de registro incluye el campo `role`. El backend asigna `"user"` por defecto.

## 3. Estado Global RTK Query (`frontend/src/store/api.ts`)

- `reducerPath`: `"api"`
- `baseURL`: `"/api"` (con `withCredentials: true` en Axios)
- `tagTypes`: `["Eventos", "Artistas", "Recintos"]` (preparados para invalidación de caché en las futuras secciones del equipo)
- `endpoints`: vacío inicialmente (`() => ({})`), extensible mediante `baseApi.injectEndpoints(...)`.
