# Data Model & Types: Paginación de Eventos (`?page=&limit=`)

**Feature**: `007-events-pagination`  
**Date**: 2026-12-15

## 1. Backend Types (`backend/src/types/pagination.types.ts`)

### `PaginationMeta`

| Campo | Tipo | Regla / Cálculo |
|-------|------|-----------------|
| `total` | `number` | `countDocuments(filter)` — total de documentos que cumplen el filtro |
| `page` | `number` | Página solicitada (entero `>= 1`) |
| `limit` | `number` | Límite por página (entero `1..50`) |
| `totalPages` | `number` | `total === 0 ? 0 : Math.ceil(total / limit)` |
| `hasNextPage` | `boolean` | `page < totalPages` |
| `hasPrevPage` | `boolean` | `page > 1 && total > 0` |

### `PaginatedResult<T>`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `data` | `T[]` | Subconjunto de documentos para la página actual |
| `pagination` | `PaginationMeta` | Metadatos de paginación calculados sobre el mismo filtro |

---

## 2. Backend Query Validation (`backend/src/schemas/event.schema.ts`)

### `listEventsQuerySchema` (`ListEventsQuery`)

| Campo | Entrada HTTP | Default | Validación Zod |
|-------|--------------|---------|----------------|
| `page` | `req.query.page` | `1` | Entero `>= 1`; rechaza `""`, decimales, negativos, `0`, no numéricos (`400`) |
| `limit` | `req.query.limit` | `6` | Entero `>= 1` y `<= 50`; rechaza `""`, decimales, `<= 0`, `> 50`, no numéricos (`400`) |
| `includeInactive` | `req.query.includeInactive` | `false` | `"true"` → `true`, `"false"` o `undefined` → `false`; otros valores → `400` |

---

## 3. Frontend Types (`frontend/src/types/event.ts`)

### `PaginationMeta`
Idéntico al contrato del backend (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`).

### `EventsQueryParams`

| Campo | Tipo | Opcional | Descripción |
|-------|------|----------|-------------|
| `page` | `number` | Sí | Número de página (base 1) |
| `limit` | `number` | Sí | Cantidad de ítems por página (`1..50`) |
| `includeInactive` | `boolean` | Sí | `true` en `/admin/events`, omitido/`false` en `/` |

### `PaginatedEventsResponse`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `success` | `boolean` | `true` |
| `data` | `Event[]` | Eventos de la página solicitada |
| `pagination` | `PaginationMeta` | Metadatos de paginación |
