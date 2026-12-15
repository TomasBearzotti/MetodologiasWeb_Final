# Research & Technical Decisions: Paginación de Eventos (`?page=&limit=`)

**Feature**: `007-events-pagination`  
**Date**: 2026-12-15

## 1. Validación estricta de query params `page` y `limit` con Zod

- **Decision**: Definir `listEventsQuerySchema` en `backend/src/schemas/event.schema.ts` validando `page` (entero `>= 1`, default `1`), `limit` (entero `1..50`, default `6`) e `includeInactive` (`"true"` / `"false"`, default `false`), y devolver `400` con `{ success: false, error: { message, details } }` ante cualquier valor inválido.
- **Rationale**:
  - `req.query` en Express entrega strings (o `undefined`). Usar `z.preprocess` para distinguir `undefined` (aplica default) de `""` (string vacío → rechaza con `400`), combinado con una validación estricta de enteros (`/^\d+$/` o `Number` + `Number.isInteger`), impide que valores como `page=1.5`, `page=0`, `page=-1`, `page=abc`, `limit=51` o `limit=` pasen silenciosamente.
  - Mantiene el mismo formato de error `400` que `validateBody` (`backend/src/middlewares/validate.ts`), asegurando consistencia en toda la API y con Swagger 2.0 (`ErrorResponse`).
- **Alternatives considered**:
  - Parseo manual con `Number.parseInt` y fallback silencioso a `1`/`6`: descartado porque el requisito pide explícitamente validar con Zod y devolver `400` ante parámetros inválidos.

## 2. Consulta paginada determinista en MongoDB / Mongoose

- **Decision**: Ejecutar `Event.find(filter).sort({ date: 1, _id: 1 }).skip((page - 1) * limit).limit(limit)` y `Event.countDocuments(filter)` en paralelo mediante `Promise.all` dentro de `backend/src/services/events.service.ts`.
- **Rationale**:
  - Usar el mismo objeto `filter` (`includeInactive ? {} : { isActive: true }`) para `find` y `countDocuments` garantiza que `pagination.total` coincida exactamente con los documentos elegibles en vista pública vs vista admin.
  - Ejecutar ambas consultas en paralelo con `Promise.all` reduce la latencia total.
  - Agregar `_id: 1` como segundo criterio de ordenamiento junto a `date: 1` evita duplicados o saltos entre páginas cuando dos eventos tienen exactamente la misma fecha/hora.
- **Alternatives considered**:
  - Traer todos los eventos y cortar con `.slice()` en memoria: descartado porque no escala y viola el requisito de paginación real con `.skip().limit()` y `countDocuments`.

## 3. Estructura de respuesta `{ success, data, pagination }` y alineación con Swagger 2.0

- **Decision**: Retornar `{ success: true, data: Event[], pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage } }` desde `GET /api/events`, y actualizar `backend/src/types/pagination.types.ts`, `backend/src/docs/base.swagger.ts` (`PaginationMeta`) y `backend/src/docs/events.swagger.ts` (`PaginatedEventsResponse` y query params `limit` default `6`, max `50`).
- **Rationale**:
  - Cumple textualmente el contrato pedido (`data` + `pagination` con los 6 campos) conservando `success: true` como el resto de endpoints del backend.
  - Mantiene Swagger 2.0 (`/api/docs`) 100% sincronizado con la respuesta real de `GET /api/events`.
- **Alternatives considered**:
  - Devolver `{ data, meta }` en vez de `{ data, pagination }`: descartado porque la especificación solicita explícitamente la clave `pagination` con `hasNextPage` y `hasPrevPage`.

## 4. Componente reutilizable `<Pagination />` y comportamiento en Home y AdminEvents

- **Decision**: Crear `frontend/src/components/Pagination.tsx` desacoplado de `events`, aceptando `pagination: PaginationMeta`, `onPageChange`, `onLimitChange` (opcional), `limitOptions` (default `[6, 9, 12, 24]`) e `isFetching`. Integrarlo en `frontend/src/pages/Home.tsx` y `frontend/src/pages/admin/AdminEvents.tsx`.
- **Rationale**:
  - Permite que Franco (`artists`) y Luca (`venues`) reutilicen exactamente el mismo componente en sus PRs de paginación.
  - Al cambiar `limit`, las vistas resetean `page` a `1`.
  - En `AdminEvents.tsx`, un efecto/chequeo post-borrado garantiza que si `pagination.totalPages > 0 && page > pagination.totalPages` (por ejemplo, al hacer baja física del último ítem de la página 4), la vista retrocede automáticamente a `pagination.totalPages`.
  - Para muchas páginas (`totalPages > 7`), el componente muestra una ventana compacta con puntos suspensivos (`1 ... 4 5 6 ... 24`) evitando desbordes visuales.
- **Alternatives considered**:
  - Sincronizar `page` y `limit` obligatoriamente en URL search params: opcional y no requerido; estado local con `useState` es más simple y evita acoplamiento extra en `/admin/events`, pudiendo extenderse a URL params en el futuro si se desea.

## 5. Seed ampliado e idempotente (24 eventos)

- **Decision**: Ampliar `SEED_EVENTS` en `backend/scripts/seed.ts` a **24 eventos** (22 activos + 2 inactivos), conservando el upsert idempotente por `title` (`$setOnInsert`).
- **Rationale**:
  - Con `limit = 6`, 22 eventos activos generan **4 páginas completas/parciales** en la Cartelera Pública (`6 + 6 + 6 + 4`) y 24 eventos totales generan **4 páginas exactas** en `/admin/events` (`6 + 6 + 6 + 6`), permitiendo demostrar tanto la paginación como la diferencia de conteo entre vista pública y vista admin.
- **Alternatives considered**:
  - Borrar la colección antes de insertar: descartado para no destruir eventos creados manualmente por el equipo o en pruebas.
