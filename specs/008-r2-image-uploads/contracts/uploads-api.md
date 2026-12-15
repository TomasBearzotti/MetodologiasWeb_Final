# Interface Contract: Image Upload API (`POST /api/uploads`)

**Feature**: `008-r2-image-uploads`  
**Endpoint**: `POST /api/uploads`  
**Auth**: Cookie de sesión Better Auth con rol `admin`

---

## Request (`multipart/form-data`)

| Field | Location | Type | Required | Constraints |
|-------|----------|------|----------|-------------|
| `file` | `formData` | binary file | Sí | MIME: `image/jpeg`, `image/png`, `image/webp`; tamaño máximo `5 MB` |
| `folder` | `formData` (o `query`) | `string` | No | Whitelist: `"events"` (default), `"artists"`, `"venues"` |

---

## Responses

### `201 Created`

```json
{
  "url": "https://media-eventpass.zotti.com.ar/events/550e8400-e29b-41d4-a716-446655440000.webp",
  "key": "events/550e8400-e29b-41d4-a716-446655440000.webp"
}
```

### `400 Bad Request`

Devuelto cuando falta `file`, el tipo MIME no es JPEG/PNG/WebP, el archivo supera 5 MB o `folder` no pertenece a `["events", "artists", "venues"]`.

```json
{
  "success": false,
  "error": {
    "message": "Formato de archivo no permitido. Solo se aceptan imágenes JPEG, PNG o WebP."
  }
}
```

### `401 Unauthorized`

```json
{
  "success": false,
  "error": {
    "message": "Sesion requerida"
  }
}
```

### `403 Forbidden`

```json
{
  "success": false,
  "error": {
    "message": "No tenes permisos para realizar esta accion"
  }
}
```

### `503 Service Unavailable`

Devuelto únicamente si se invoca `POST /api/uploads` sin tener configuradas las variables de entorno `R2_*` en el servidor.
