# Interface Contract: Paginated Events API (`GET /api/events`)

**Feature**: `007-events-pagination`  
**Endpoint**: `GET /api/events`

---

## Request Query Parameters

| Param | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `page` | integer | No | `1` | `>= 1` |
| `limit` | integer | No | `6` | `1 <= limit <= 50` |
| `includeInactive` | boolean (`"true"` / `"false"`) | No | `false` | `"true"` incluye eventos con `isActive: false` |

---

## Responses

### `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "_id": "675f1a2b3c4d5e6f7a8b9c0d",
      "title": "Noche de Rock Sinfónico en el Gran Rex",
      "description": "Un recorrido en vivo por los clásicos del rock nacional...",
      "date": "2027-01-18T21:00:00.000Z",
      "price": 24500,
      "availableTickets": 320,
      "posterUrl": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800",
      "isActive": true,
      "createdAt": "2026-12-15T12:00:00.000Z",
      "updatedAt": "2026-12-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 22,
    "page": 1,
    "limit": 6,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### `400 Bad Request` (parámetros inválidos)

Ejemplos: `GET /api/events?page=0`, `GET /api/events?page=abc`, `GET /api/events?limit=51`, `GET /api/events?limit=1.5`.

```json
{
  "success": false,
  "error": {
    "message": "Los parámetros de consulta no son válidos",
    "details": {
      "limit": ["El límite debe ser como máximo 50"]
    }
  }
}
```

---

## Frontend Pagination Component Contract (`Pagination.tsx`)

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `pagination` | `PaginationMeta` | Sí | Metadatos devueltos por la API |
| `onPageChange` | `(page: number) => void` | Sí | Callback al pulsar Anterior, Siguiente o un número de página |
| `onLimitChange` | `(limit: number) => void` | No | Callback al cambiar el selector de ítems por página |
| `limitOptions` | `number[]` | No | Opciones del selector (default `[6, 9, 12, 24]`) |
| `isFetching` | `boolean` | No | Deshabilita controles mientras se actualiza la página |
