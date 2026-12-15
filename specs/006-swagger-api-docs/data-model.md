# Data Model & Swagger 2.0 Definitions: Documentación Interactiva de la API

**Feature**: `006-swagger-api-docs`  
**Date**: 2026-12-15

Este documento detalla las definiciones de modelos (`definitions`) que compondrán la especificación **Swagger 2.0** (`swagger: "2.0"`), alineadas con los modelos Mongoose, esquemas Zod y middlewares de respuesta reales del backend (`backend/src/models/Event.ts`, `backend/src/schemas/event.schema.ts`, `backend/src/types/pagination.types.ts`, `backend/src/middlewares/validate.ts`, `backend/src/middlewares/error.middleware.ts`).

---

## 1. Definiciones Comunes (`base.swagger.ts`)

### `HealthResponse`
Respuesta de verificación de estado operativo del servicio (`GET /api/health` / `GET /health`).

| Campo | Tipo Swagger 2.0 | Requerido | Descripción / Ejemplo |
|-------|------------------|-----------|------------------------|
| `status` | `string` | Sí | Estado del servidor (`"ok"`) |
| `uptimeSeconds` | `number` | Sí | Tiempo activo del proceso en segundos (`124.53`) |
| `timestamp` | `string` (`format: "date-time"`) | Sí | Marca temporal ISO-8601 (`"2026-12-15T12:00:00.000Z"`) |

### `PaginationMeta`
Metadatos de paginación alineados con `backend/src/types/pagination.types.ts`.

| Campo | Tipo Swagger 2.0 | Requerido | Descripción / Ejemplo |
|-------|------------------|-----------|------------------------|
| `total` | `integer` | Sí | Total de registros que cumplen el filtro (`42`) |
| `page` | `integer` | Sí | Página actual, base 1 (`1`) |
| `limit` | `integer` | Sí | Cantidad máxima de registros por página (`10`) |
| `totalPages` | `integer` | Sí | Total de páginas disponibles (`5`) |

### `ErrorResponse`
Respuesta estandarizada de error emitida por controladores, `validateBody`, `authMiddleware`, `requireRole` y `errorMiddleware`.

| Campo | Tipo Swagger 2.0 | Requerido | Descripción |
|-------|------------------|-----------|-------------|
| `success` | `boolean` | Sí | Siempre `false` |
| `error` | `object` | Sí | Objeto con detalle del error |
| `error.message` | `string` | Sí | Mensaje legible del error (ej. `"Evento no encontrado"`, `"Sesion requerida"`, `"Los datos enviados no son validos"`) |
| `error.details` | `object` (`additionalProperties: { type: "array", items: { type: "string" } }`) | No | Mapa opcional de errores por campo emitido en fallos de validación Zod (`400`) |

---

## 2. Definiciones de Eventos (`events.swagger.ts`)

### `Event`
Entidad persistida en MongoDB (`backend/src/models/Event.ts`).

| Campo | Tipo Swagger 2.0 | Requerido | Restricciones / Ejemplo |
|-------|------------------|-----------|--------------------------|
| `_id` | `string` | Sí | ObjectId de MongoDB (`"675f1a2b3c4d5e6f7a8b9c0d"`) |
| `title` | `string` | Sí | Título del evento (`"Recital de Soda Stereo Sinfónico"`) |
| `description` | `string` | Sí | Descripción detallada del evento |
| `date` | `string` (`format: "date-time"`) | Sí | Fecha y hora ISO-8601 (`"2026-12-20T21:00:00.000Z"`) |
| `price` | `number` | Sí | `minimum: 0` (`25000`) |
| `availableTickets` | `integer` | Sí | `minimum: 0` (`150`) |
| `posterUrl` | `string` (`format: "uri"`) | No | URL pública de la imagen del póster |
| `isActive` | `boolean` | Sí | `true` si está activo en cartelera, `false` si recibió baja lógica |
| `createdAt` | `string` (`format: "date-time"`) | No | Timestamp de creación generado por Mongoose |
| `updatedAt` | `string` (`format: "date-time"`) | No | Timestamp de última actualización generado por Mongoose |

### `CreateEventInput`
Cuerpo esperado por `POST /events` (`createEventSchema` en `backend/src/schemas/event.schema.ts`).

| Campo | Tipo Swagger 2.0 | Requerido | Restricciones |
|-------|------------------|-----------|---------------|
| `title` | `string` | Sí | `minLength: 1` |
| `description` | `string` | Sí | `minLength: 1` |
| `date` | `string` (`format: "date-time"`) | Sí | Fecha válida ISO-8601 |
| `price` | `number` | Sí | `minimum: 0` |
| `availableTickets` | `integer` | Sí | `minimum: 0` |
| `posterUrl` | `string` (`format: "uri"`) | No | URL válida (opcional) |
| `isActive` | `boolean` | No | Default: `true` |

### `UpdateEventInput`
Cuerpo esperado por `PUT /events/{id}` (`updateEventSchema` en `backend/src/schemas/event.schema.ts`). Todos los campos son opcionales, pero debe enviarse al menos uno (`minProperties: 1`).

| Campo | Tipo Swagger 2.0 | Requerido | Restricciones |
|-------|------------------|-----------|---------------|
| `title` | `string` | No | `minLength: 1` |
| `description` | `string` | No | `minLength: 1` |
| `date` | `string` (`format: "date-time"`) | No | Fecha válida ISO-8601 |
| `price` | `number` | No | `minimum: 0` |
| `availableTickets` | `integer` | No | `minimum: 0` |
| `posterUrl` | `string` (`format: "uri"`) | No | URL válida |
| `isActive` | `boolean` | No | Estado activo/inactivo |

### `EventResponse`
Envoltorio estándar de respuesta para un único evento (`GET /events/{id}`, `POST /events`, `PUT /events/{id}`).

| Campo | Tipo Swagger 2.0 | Requerido | Descripción |
|-------|------------------|-----------|-------------|
| `success` | `boolean` | Sí | `true` |
| `data` | `$ref: "#/definitions/Event"` | Sí | Evento consultado, creado o actualizado |

### `PaginatedEventsResponse`
Respuesta de listado de eventos (`GET /events`) con soporte de metadatos de paginación.

| Campo | Tipo Swagger 2.0 | Requerido | Descripción |
|-------|------------------|-----------|-------------|
| `success` | `boolean` | Sí | `true` |
| `data` | `array` de `$ref: "#/definitions/Event"` | Sí | Lista de eventos |
| `meta` | `$ref: "#/definitions/PaginationMeta"` | No | Metadatos de paginación (`total`, `page`, `limit`, `totalPages`) |

### `DeleteEventResponse`
Respuesta de `DELETE /events/{id}` tanto para baja lógica (`mode=soft`) como baja física (`mode=hard`).

| Campo | Tipo Swagger 2.0 | Requerido | Descripción |
|-------|------------------|-----------|-------------|
| `success` | `boolean` | Sí | `true` |
| `mode` | `string` (`enum: ["soft", "hard"]`) | Sí | Modalidad de eliminación aplicada |
| `message` | `string` | Sí | `"Evento desactivado correctamente"` o `"Evento eliminado definitivamente"` |
| `data` | `$ref: "#/definitions/Event"` | Sí | Evento desactivado o documento eliminado |

---

## 3. Estructura de Módulo Extensible (`SwaggerResourceModule`)

Para habilitar futuros PRs de `artists` y `venues` sin conflictos:

```text
SwaggerResourceModule
├── tags: SwaggerTag[]                        // Etiquetas de agrupación en Swagger UI
├── paths: Record<string, SwaggerPathItem>    // Rutas relativas a basePath ("/api")
└── definitions: Record<string, SwaggerSchema> // Modelos propios del recurso
```
