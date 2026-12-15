---
description: "Task list for Asistente Conversacional IA de la Cartelera (LangChain + Gemini)"
---

# Tasks: Asistente Conversacional IA de la Cartelera (LangChain + Gemini)

**Input**: Design documents from `/specs/009-llm-agent-chat/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/agent-chat-api.md](contracts/agent-chat-api.md), [quickstart.md](quickstart.md)

**Tests**: No se solicitaron suites de tests automatizados; se valida mediante builds TypeScript (`backend` y `frontend`), verificación de arranque perezoso sin `GEMINI_API_KEY`, validación Zod de `agentChatSchema`, herramientas registradas y Swagger 2.0.

**Organization**: Tasks are grouped by setup, foundational Gemini/tools layer, user stories, and final validation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Dependencies & Environment)

**Purpose**: Reemplazar `@langchain/groq` por `@langchain/google-genai` y actualizar las variables de entorno de ejemplo.

- [X] T001 Uninstall `@langchain/groq` and install `@langchain/google-genai` in `backend/package.json`
- [X] T002 [P] Replace `GROQ_API_KEY` and `GROQ_MODEL` with `GEMINI_API_KEY` and `LLM_MODEL=gemini-2.5-flash` (without real values) in `backend/.env.example`

---

## Phase 2: Foundational (Gemini LLM, Prompt & Modular Read-Only Tools)

**Purpose**: Configurar el cliente Gemini perezoso, el system prompt de EventPass y las herramientas modulares de solo lectura sobre MongoDB.

**⚠️ CRITICAL**: No chat endpoint work can begin until this phase is complete.

- [X] T003 Update `getLlm()` to lazily instantiate `ChatGoogleGenerativeAI` (`apiKey: process.env.GEMINI_API_KEY`, `model: process.env.LLM_MODEL || "gemini-2.5-flash"`, `temperature: 0`, throwing controlled HTTP `503` if `GEMINI_API_KEY` is missing) in `backend/src/agent/llm.ts`
- [X] T004 [P] Define EventPass Spanish system prompt (official assistant for Cartelera de Eventos, Recitales y Teatros, strictly grounded in tool results, never inventing events/dates/prices, concise Markdown formatting) in `backend/src/agent/prompts.ts`
- [X] T005 [P] Create read-only MongoDB tools `search_events` (filters: `query`, `maxPrice`, `onlyAvailable`, `fromDate`, `toDate`, `limit` default 10 max 20, strictly `isActive: true`, using `escapeRegex` and `withoutNulls`) and `get_event_details` (lookup active event by ObjectId `id` or `title`) in `backend/src/agent/tools/events.tools.ts`
- [X] T006 [US3] Register `eventsTools` in modular `tools` registry with clear extension placeholders for future `artistsTools` (`search_artists`) and `venuesTools` (`search_venues`) in `backend/src/agent/tools/index.ts`

**Checkpoint**: Foundation ready — Gemini lazy client, prompt, and modular `events` tools are in place.

---

## Phase 3: User Story 2 - Endpoint `POST /api/agent/chat`, Validación y Swagger 2.0 (Priority: P1)

**Goal**: Exponer `POST /api/agent/chat` público validado con Zod (`message` 1–1000 chars, `history` opcional máx. 20), devolviendo `200 { reply, toolsUsed }`, manejando errores del LLM sin filtrar secretos y documentándolo en Swagger 2.0.

**Independent Test**: Validar `agentChatSchema` (vacío y >1000 chars → `400`), verificar que el servidor arranca sin `GEMINI_API_KEY` (y devuelve `503` controlado al llamar `/api/agent/chat`), y comprobar `POST /agent/chat` en `/api/docs.json`.

### Implementation for User Story 2

- [X] T007 [US2] Implement `runAgentChat({ message, history })` using `createAgent({ model: getLlm(), tools, systemPrompt: SYSTEM_PROMPT })`, `recursionLimit: 10`, `AbortSignal.timeout(30_000)`, returning `{ reply, toolsUsed }` and converting provider failures into sanitized HTTP `502`/`503` errors in `backend/src/agent/agent.ts`
- [X] T008 [P] [US2] Create `agentChatSchema` (`message`: trimmed string `min(1)` `max(1000)`; `history`: optional array `max(20)` of `{ role: "user" | "assistant", content: trimmed string min(1) max(2000) }`) in `backend/src/schemas/agent.schema.ts`
- [X] T009 [US2] Create `chatWithAgent` controller in `backend/src/controllers/agent.controller.ts`, public `POST /chat` router with `validateBody(agentChatSchema)` in `backend/src/routes/agent.routes.ts`, and mount `router.use("/agent", agentRouter)` in `backend/src/routes/index.ts`
- [X] T010 [P] [US2] Document `POST /agent/chat` (`AgentChatRequest`, `AgentChatResponse`, `200`, `400`, `503`) in `backend/src/docs/agent.swagger.ts` and register `agentSwaggerModule` in `backend/src/docs/index.ts`

**Checkpoint**: Backend chat API is live, validated, resilient, and documented in Swagger 2.0.

---

## Phase 4: User Story 1 - Consultar la cartelera conversando con el asistente IA (Priority: P1) 🎯 MVP

**Goal**: Conectar el frontend al agente mediante RTK Query y mostrar un widget flotante desplegable en todo el layout público con historial, sugerencias rápidas, estado *"Pensando..."*, Markdown, errores visibles y botón para limpiar la conversación.

**Independent Test**: Abrir `/`, desplegar el widget flotante del asistente, pulsar una sugerencia rápida o enviar un mensaje con Enter, ver *"Pensando..."*, recibir la respuesta renderizada en Markdown y limpiar la conversación.

### Implementation for User Story 1

- [X] T011 [P] [US1] Create `agentApi` RTK Query endpoint (`sendAgentMessage` mutation calling `POST /agent/chat` with `{ message, history }` and returning `{ reply, toolsUsed? }`) in `frontend/src/store/agentApi.ts`
- [X] T012 [US1] Create floating `<AgentChatWidget />` component (toggle button, collapsible chat window with user/assistant bubbles, `react-markdown` + `remark-gfm`, quick suggestions, Enter/button submit, `"Pensando..."` loading state, visible error alert, and clear conversation button) in `frontend/src/components/AgentChatWidget.tsx` and mount it in `frontend/src/layouts/Layout.tsx`

**Checkpoint**: Full conversational assistant works end-to-end across public views.

---

## Phase 5: Polish & Validation

**Purpose**: Verificar compilación de ambos proyectos, remoción de `@langchain/groq`, validación Zod, arranque perezoso y Swagger 2.0.

- [X] T013 Run `npm run --prefix backend build` and `npm run --prefix frontend build` verifying zero TypeScript/Vite errors and `@langchain/groq` removed
- [X] T014 Validate `agentChatSchema`, lazy `503` without `GEMINI_API_KEY`, registered `events` tools (`search_events`, `get_event_details`), and `POST /agent/chat` in compiled Swagger 2.0 per `specs/009-llm-agent-chat/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1**: `T001` and `T002` can run in parallel.
- **Phase 2**: `T003` depends on `T001`; `T004` and `T005` can run in parallel; `T006` depends on `T005`.
- **Phase 3 (US2)**: `T007` depends on `T003`, `T004`, `T006`; `T008` and `T010` can run in parallel; `T009` depends on `T007`, `T008`.
- **Phase 4 (US1)**: `T011` can run in parallel with Phase 2/3; `T012` depends on `T011`.
- **Phase 5**: `T013` → `T014` depend on all previous phases.
