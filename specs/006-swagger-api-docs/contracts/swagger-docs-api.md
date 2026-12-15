# Interface Contract: Swagger 2.0 Documentation & Documented Endpoints

**Feature**: `006-swagger-api-docs`  
**Standard**: Swagger 2.0 (`"swagger": "2.0"`)  
**Base Path**: `"/api"`

---

## 1. Documentation Delivery Endpoints

| Method | Path | Auth | Content-Type | Description |
|--------|------|------|--------------|-------------|
| `GET` | `/api/docs` (y `/api/docs/`) | Pública | `text/html` | Interfaz interactiva Swagger UI configurada con el documento Swagger 2.0 |
| `GET` | `/api/docs.json` | Pública | `application/json` | Especificación Swagger 2.0 cruda (`"swagger": "2.0"`) |
| `GET` | `/api/health` | Pública | `application/json` | Alias bajo `/api` del chequeo de salud existente en `GET /health` |

---

## 2. Documented API Operations (under `basePath: "/api"`)

### Tag: `Health`

| Method | Path | Query/Path Params | Auth | Responses |
|--------|------|-------------------|------|-----------|
| `GET` | `/health` | — | Pública | `200` (`HealthResponse`) |

### Tag: `Events`

| Method | Path | Parameters | Auth | Responses |
|--------|------|------------|------|-----------|
| `GET` | `/events` | Query: `page` (integer, min 1, default 1), `limit` (integer, min 1, max 100, default 10), `includeInactive` (boolean, default false) | Pública | `200` (`PaginatedEventsResponse`), `400` (`ErrorResponse`) |
| `GET` | `/events/{id}` | Path: `id` (string, required — MongoDB ObjectId) | Pública | `200` (`EventResponse`), `400` (`ErrorResponse`), `404` (`ErrorResponse`) |
| `POST` | `/events` | Body: `CreateEventInput` (required) | Cookie de sesión (`admin`) | `201` (`EventResponse`), `400` (`ErrorResponse`), `401` (`ErrorResponse`), `403` (`ErrorResponse`) |
| `PUT` | `/events/{id}` | Path: `id` (string, required); Body: `UpdateEventInput` (required) | Cookie de sesión (`admin`) | `200` (`EventResponse`), `400` (`ErrorResponse`), `401` (`ErrorResponse`), `403` (`ErrorResponse`), `404` (`ErrorResponse`) |
| `DELETE` | `/events/{id}` | Path: `id` (string, required); Query: `mode` (string, enum: `["soft", "hard"]`, default `"soft"` — baja lógica vs baja física) | Cookie de sesión (`admin`) | `200` (`DeleteEventResponse`), `400` (`ErrorResponse`), `401` (`ErrorResponse`), `403` (`ErrorResponse`), `404` (`ErrorResponse`) |

---

## 3. Swagger 2.0 Root Contract Guarantees

El JSON retornado por `GET /api/docs.json` debe cumplir estrictamente:
- `"swagger": "2.0"` (sin campo `"openapi"`).
- `"basePath": "/api"`.
- `"consumes": ["application/json"]` y `"produces": ["application/json"]`.
- `"info"` con `title`, `version` y `description`.
- `"securityDefinitions"` definiendo `sessionCookie` (`type: "apiKey"`, `in: "header"`, `name: "Cookie"`).
- `"definitions"` con al menos: `HealthResponse`, `PaginationMeta`, `ErrorResponse`, `Event`, `CreateEventInput`, `UpdateEventInput`, `EventResponse`, `PaginatedEventsResponse`, `DeleteEventResponse`.
- Sin palabras clave exclusivas de OpenAPI 3.x (`components`, `requestBody`, `servers`, `nullable`).
