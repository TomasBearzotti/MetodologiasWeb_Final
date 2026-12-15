# Research & Technical Decisions: Asistente Conversacional IA (LangChain + Gemini)

**Feature**: `009-llm-agent-chat`  
**Date**: 2026-12-15

## 1. Migración de proveedor LLM: desinstalar `@langchain/groq` e instalar `@langchain/google-genai`

- **Decision**: Desinstalar `@langchain/groq` de `backend/package.json`, instalar `@langchain/google-genai`, reemplazar `GROQ_API_KEY`/`GROQ_MODEL` por `GEMINI_API_KEY`/`LLM_MODEL` (default `gemini-2.5-flash`) en `backend/.env.example`, y actualizar `backend/src/agent/llm.ts` para instanciar `ChatGoogleGenerativeAI` de forma perezosa.
- **Rationale**:
  - El usuario ya dispone de cuenta/API key de Gemini y solicitó explícitamente quitar Groq para mantener limpias las dependencias y variables de entorno.
  - `gemini-2.5-flash` soporta *tool calling* nativo con baja latencia y es configurable vía `LLM_MODEL` si en el futuro se desea cambiar de modelo.
  - La inicialización perezosa (`getLlm()`) asegura que el servidor arranque normalmente sin `GEMINI_API_KEY`, lanzando un error HTTP `503` controlado únicamente si se llama a `POST /api/agent/chat` sin clave configurada.
- **Alternatives considered**:
  - Mantener ambos proveedores instalados (`groq` + `google-genai`): descartado por pedido explícito del usuario de desinstalar Groq.

## 2. Invocación del agente y formato de respuesta `{ reply, toolsUsed }`

- **Decision**: Reemplazar la función `streamAgent` no utilizada por `runAgentChat({ message, history })` en `backend/src/agent/agent.ts` usando `createAgent({ model: getLlm(), tools, systemPrompt: SYSTEM_PROMPT })` de `langchain`, con `recursionLimit: 10` y `AbortSignal.timeout(30_000)`.
- **Rationale**:
  - El contrato REST solicitado es `POST /api/agent/chat` devolviendo JSON `200 { reply, toolsUsed }`, lo que encaja directo con `getAgent().invoke(...)` y con RTK Query (`sendAgentMessage` mutation) sin complejidad de SSE.
  - Extraer los nombres de `tool_calls` de los mensajes intermedios producidos por `invoke()` permite informar `toolsUsed` de forma precisa y transparente.
  - Cualquier excepción del proveedor LLM se captura y transforma en un error controlado (`502`/`503`) sin exponer la API key ni stack traces al cliente.
- **Alternatives considered**:
  - Streaming SSE en `/api/agent/chat`: descartado porque el requisito pide explícitamente respuesta JSON `{ reply, toolsUsed? }` vía RTK Query.

## 3. Tools modulares de solo lectura para MongoDB

- **Decision**: Crear `backend/src/agent/tools/events.tools.ts` con `search_events` y `get_event_details` usando `tool` de `@langchain/core/tools`, esquemas Zod con `.nullish()` + `withoutNulls` y `escapeRegex`, filtrando estrictamente `{ isActive: true }`. Registrar en `backend/src/agent/tools/index.ts` mediante spread (`[...eventsTools]`) dejando comentarios claros para `artistsTools` y `venuesTools`.
- **Rationale**:
  - `Artist` y `Venue` aún no existen en `backend/src/models/`; este diseño modular permite que Franco y Luca agreguen `artists.tools.ts` y `venues.tools.ts` en futuros PRs sin tocar `events.tools.ts`.
  - Filtrar siempre `{ isActive: true }` garantiza que el asistente público nunca exponga eventos dados de baja lógica.
- **Alternatives considered**:
  - Exponer una única tool genérica de consulta libre a MongoDB: descartado por seguridad y baja precisión del modelo.

## 4. Interfaz conversacional en el Frontend

- **Decision**: Implementar un widget flotante desplegable `frontend/src/components/AgentChatWidget.tsx` montado en `frontend/src/layouts/Layout.tsx`, conectado a `frontend/src/store/agentApi.ts` (`useSendAgentMessageMutation`) y renderizando las respuestas del asistente con `react-markdown` + `remark-gfm` (ya instalados en `frontend/package.json`).
- **Rationale**:
  - Al vivir en `Layout.tsx`, está disponible en toda la vista pública (`/` y `/events/:id`) y para usuarios logueados sin interrumpir la navegación ni agregar una ruta extra obligatoria.
  - Reutiliza `react-markdown` y `remark-gfm` ya presentes en el repo para mostrar listas, negritas y precios en Markdown limpio.
- **Alternatives considered**:
  - Página separada `/asistente`: descartada porque el widget flotante permite consultar al asistente mientras se navega la cartelera.
