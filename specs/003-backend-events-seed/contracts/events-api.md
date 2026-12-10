# REST API Contracts: `/api/events`

**Feature**: `003-backend-events-seed`  
**Date**: 2026-12-10

## Endpoints Públicos

### 1. `GET /api/events`
- **Auth**: Pública
- **Query Params**:
  - `includeInactive` (`"true"` opcional): si es `"true"`, incluye eventos con `isActive: false`; de lo contrario solo devuelve `isActive: true`.
- **Response `200 OK`**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "6758a1...",
      "title": "Noche de Rock Sinfónico",
      "description": "...",
      "date": "2026-12-20T21:00:00.000Z",
      "price": 18500,
      "availableTickets": 250,
      "posterUrl": "https://...",
      "isActive": true,
      "createdAt": "2026-12-10T16:00:00.000Z",
      "updatedAt": "2026-12-10T16:00:00.000Z"
    }
  ]
}
```

### 2. `GET /api/events/:id`
- **Auth**: Pública
- **Responses**:
  - `200 OK`: `{ "success": true, "data": { ...event } }`
  - `400 Bad Request`: ID con formato ObjectId inválido (`{ "success": false, "error": { "message": "ID de evento inválido" } }`)
  - `404 Not Found`: evento inexistente (`{ "success": false, "error": { "message": "Evento no encontrado" } }`)

---

## Endpoints Protegidos (`authMiddleware` + `requireRole("admin")`)

Todos devuelven `401 Unauthorized` sin sesión y `403 Forbidden` si `user.role !== "admin"`.

### 3. `POST /api/events`
- **Body**: validado con `createEventSchema` (`validateBody`)
- **Responses**:
  - `201 Created`: `{ "success": true, "data": { ...createdEvent } }`
  - `400 Bad Request`: `{ "success": false, "error": { "message": "Los datos enviados no son validos", "details": { ... } } }`

### 4. `PUT /api/events/:id`
- **Body**: validado con `updateEventSchema` (`validateBody`)
- **Responses**:
  - `200 OK`: `{ "success": true, "data": { ...updatedEvent } }`
  - `400 Bad Request`: ID inválido o datos inválidos
  - `404 Not Found`: evento inexistente

### 5. `DELETE /api/events/:id`
- **Query Params**:
  - `mode`: `"soft"` (default si se omite) o `"hard"`
- **Responses**:
  - `200 OK` (baja lógica): `{ "success": true, "mode": "soft", "message": "Evento desactivado correctamente", "data": { ...eventWithIsActiveFalse } }`
  - `200 OK` (baja física): `{ "success": true, "mode": "hard", "message": "Evento eliminado definitivamente", "data": { ...deletedEvent } }`
  - `400 Bad Request`: ID inválido o `mode` distinto de `"soft"`/`"hard"`
  - `404 Not Found`: evento inexistente
