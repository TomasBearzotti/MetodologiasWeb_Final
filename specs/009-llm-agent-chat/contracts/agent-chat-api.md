# Interface Contract: Agent Chat API (`POST /api/agent/chat`)

**Feature**: `009-llm-agent-chat`  
**Endpoint**: `POST /api/agent/chat`  
**Auth**: Pública (disponible para visitantes y usuarios autenticados)

---

## Request (`application/json`)

```json
{
  "message": "¿Qué eventos salen menos de $15.000?",
  "history": [
    { "role": "user", "content": "Hola" },
    { "role": "assistant", "content": "¡Hola! Soy el asistente de EventPass..." }
  ]
}
```

---

## Responses

### `200 OK`

```json
{
  "reply": "Encontré 4 eventos activos por debajo de $15.000:\n- **Ciclo de Stand-Up: Noche de Risas** — $9.500 (140 entradas disponibles)...",
  "toolsUsed": ["search_events"]
}
```

### `400 Bad Request` (mensaje vacío o > 1000 caracteres / historial inválido)

```json
{
  "success": false,
  "error": {
    "message": "Los datos enviados no son validos",
    "details": {
      "message": ["El mensaje es obligatorio"]
    }
  }
}
```

### `503 Service Unavailable` / `502 Bad Gateway`

Devuelto con mensaje controlado (sin claves ni stack traces) si falta `GEMINI_API_KEY` o si el proveedor Gemini falla / agota tiempo de espera.
