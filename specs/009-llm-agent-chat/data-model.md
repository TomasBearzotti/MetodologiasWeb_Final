# Data Model & Schemas: Asistente Conversacional IA

**Feature**: `009-llm-agent-chat`  
**Date**: 2026-12-15

## 1. Backend Validation Schema (`backend/src/schemas/agent.schema.ts`)

### `chatHistoryItemSchema`
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| `role` | `"user" \| "assistant"` | Enum estricto |
| `content` | `string` | `trim()`, `min(1)`, `max(2000)` |

### `agentChatSchema` (`AgentChatInput`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| `message` | `string` | Obligatorio, `trim()`, `min(1)`, `max(1000)` |
| `history` | `ChatHistoryItem[]` | Opcional, default `[]`, máximo `20` mensajes |

---

## 2. Backend Tool Schemas (`backend/src/agent/tools/events.tools.ts`)

### `search_events`
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `query` | `string` (nullish) | Búsqueda parcial insensible a mayúsculas sobre `title` y `description` |
| `maxPrice` | `number` (nullish) | Precio máximo en ARS (`>= 0`) |
| `onlyAvailable` | `boolean` (nullish) | Si es `true`, filtra `availableTickets > 0` |
| `fromDate` | `string` (nullish) | Fecha mínima ISO (`YYYY-MM-DD` o ISO-8601) |
| `toDate` | `string` (nullish) | Fecha máxima ISO (`YYYY-MM-DD` o ISO-8601) |
| `limit` | `number` (nullish) | Cantidad máxima de resultados (default `10`, máximo `20`) |

### `get_event_details`
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | `string` (nullish) | ObjectId de MongoDB del evento |
| `title` | `string` (nullish) | Título (o parte del título) del evento si no se conoce el ID |

---

## 3. Environment Variables (`backend/.env.example`)

| Variable | Requerida | Default | Descripción |
|----------|-----------|---------|-------------|
| `GEMINI_API_KEY` | Sí (al usar el chat) | — | Clave de API de Google AI Studio / Gemini |
| `LLM_MODEL` | No | `gemini-2.5-flash` | Modelo de Gemini con soporte de tool calling |

---

## 4. Frontend Types (`frontend/src/store/agentApi.ts`)

### `ChatMessage`
`{ role: "user" | "assistant"; content: string; toolsUsed?: string[] }`

### `AgentChatRequest`
`{ message: string; history?: Array<{ role: "user" | "assistant"; content: string }> }`

### `AgentChatResponse`
`{ reply: string; toolsUsed?: string[] }`
