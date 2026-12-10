# Data Model: Módulo Backend de Eventos y Seed

**Feature**: `003-backend-events-seed`  
**Date**: 2026-12-10

## 1. Modelo Mongoose `Event` (`backend/src/models/Event.ts`)

| Campo | Tipo Mongoose | Requerido | Restricciones / Default |
|-------|---------------|-----------|-------------------------|
| `title` | `String` | Sí | `trim: true` |
| `description` | `String` | Sí | `trim: true` |
| `date` | `Date` | Sí | Fecha y hora del evento |
| `price` | `Number` | Sí | `min: 0` |
| `availableTickets` | `Number` | Sí | `min: 0` |
| `posterUrl` | `String` | No | `trim: true`, URL opcional |
| `isActive` | `Boolean` | Sí | `default: true` |
| `createdAt` | `Date` | Automático | `timestamps: true` |
| `updatedAt` | `Date` | Automático | `timestamps: true` |

- **Índices sugeridos**: `{ isActive: 1, date: 1 }` para acelerar la consulta de cartelera pública ordenada por fecha.

## 2. Esquemas Zod (`backend/src/schemas/event.schema.ts`)

### `createEventSchema` -> `CreateEventInput`
- `title`: string no vacío tras `trim()`
- `description`: string no vacío tras `trim()`
- `date`: fecha válida (coerción desde string ISO o `Date`)
- `price`: número `>= 0`
- `availableTickets`: entero `>= 0`
- `posterUrl`: opcional; `""` se transforma a `undefined`, de lo contrario URL válida (`http://` o `https://`)
- `isActive`: booleano opcional (`default: true`)

### `updateEventSchema` -> `UpdateEventInput`
- Mismas validaciones que `createEventSchema` pero todos los campos opcionales (`.partial()`), exigiendo al menos 1 campo presente en el body.

## 3. Datos de Seed (`backend/scripts/seed.ts`)

### Usuarios de prueba (Better Auth)
- **Admin**: `admin@eventpass.com` / `Admin1234!` (`role: "admin"`, nombre `"Admin EventPass"`)
- **Usuario estándar**: `user@eventpass.com` / `User1234!` (`role: "user"`, nombre `"Usuario EventPass"`)

### Eventos de ejemplo
- Al menos 5 (6) eventos activos (`isActive: true`) con fechas futuras, precios variados (incluyendo un evento gratuito `price: 0`), cupos realistas y `posterUrl` válidas.
