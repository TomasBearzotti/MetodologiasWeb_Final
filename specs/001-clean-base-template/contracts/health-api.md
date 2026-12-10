# API Contracts: Template Base Limpio del Repositorio

**Feature**: `001-clean-base-template`  
**Date**: 2026-12-10

## 1. Health Check Endpoint

### `GET /health`

Verifica que el servidor backend está levantado y respondiendo correctamente, sin depender de servicios externos ni lógica de dominio.

- **Method**: `GET`
- **Path**: `/health`
- **Authentication**: Pública (sin autenticación)
- **Request Body**: Ninguno

#### Success Response (`200 OK`)

```json
{
  "status": "ok",
  "uptimeSeconds": 12.345,
  "timestamp": "2026-12-10T15:50:00.000Z"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | `"ok"` | Sí | Indicador de salud del servicio |
| `uptimeSeconds` | `number` | Sí | Segundos transcurridos desde el arranque del proceso |
| `timestamp` | `string` | Sí | Marca temporal actual en formato ISO-8601 |

---

## 2. Base Versioned API Router

### `/api/v1/*`

- **Mounted in**: `backend/src/server.ts` -> `backend/src/routes/index.ts`
- **Initial state**: Router vacío sin recursos de dominio montados. Nuevas entidades se montan aquí en futuras iteraciones.
- **Error Handling**: Cualquier error no controlado en rutas futuras es capturado por el middleware centralizado de errores (`backend/src/middlewares/error.middleware.ts`), respondiendo con el formato JSON uniforme del curso:

```json
{
  "success": false,
  "error": {
    "message": "Error interno del servidor"
  }
}
```

---

## 3. Frontend Routing Contract

| Path | Component | Layout | Behavior |
|------|-----------|--------|----------|
| `/` | `Home` | `Layout` | Renderiza la vista Home/placeholder limpia y funcional |
| `*` | `NotFound` | `Layout` | Renderiza la vista de ruta no encontrada con enlace de retorno a `/` |
