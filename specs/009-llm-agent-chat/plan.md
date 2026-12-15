# Implementation Plan: Asistente Conversacional IA de la Cartelera (LangChain + Gemini)

**Branch**: `009-llm-agent-chat` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-llm-agent-chat/spec.md`

## Summary

Implementar el Agente LLM conversacional de EventPass utilizando **LangChain + Google Gemini (`@langchain/google-genai`)** —reemplazando y desinstalando `@langchain/groq`— con inicialización perezosa (`GEMINI_API_KEY` + `LLM_MODEL` opcional, default `gemini-2.5-flash`), herramientas modulares de solo lectura sobre MongoDB (`events.tools.ts`: `search_events`, `get_event_details`; registro listo para `artists.tools.ts` y `venues.tools.ts`), endpoint público `POST /api/agent/chat` validado con Zod (`200 { reply, toolsUsed }`, `400` en entrada inválida, errores controlados `502`/`503`) y documentado en Swagger 2.0. En el frontend, agregar la mutación `sendAgentMessage` en RTK Query (`agentApi.ts`) y un widget flotante desplegable (`AgentChatWidget.tsx`) montado en `Layout.tsx` con historial diferenciado, Markdown, sugerencias rápidas, estado *"Pensando..."*, manejo de errores y botón de limpiar conversación.

## Technical Context

**Language/Version**: TypeScript 6 (Node.js 24 backend ESM + React 19 / Vite 8 frontend)

**Primary Dependencies**: Backend: `langchain` 1.6.3, `@langchain/core` 1.3.5, `@langchain/google-genai` (a instalar), `mongoose` 9.9.3, `zod` 4.4.3, `express` 5.2.1 (se desinstala `@langchain/groq`); Frontend: `@reduxjs/toolkit` 2.13.0, `react-markdown` 10.1.0, `remark-gfm` 4.0.1, `tailwindcss` 4.3.3

**Storage**: MongoDB Atlas (consultas de solo lectura sobre colección `Event` filtrando `isActive: true`); historial conversacional en memoria del frontend

**Testing**: Compilación estricta TypeScript en `backend` y `frontend` (`npm run build`), verificación de arranque perezoso sin `GEMINI_API_KEY`, validación de `agentChatSchema` y comprobación de `POST /agent/chat` en Swagger 2.0

**Target Platform**: Render Web Service + Cloudflare Pages (`eventpass.zotti.com.ar`) y desarrollo local

**Project Type**: Full-stack web application (`backend/` + `frontend/`)

**Performance Goals**: Respuesta con timeout controlado (30s) y límite de recursión (`recursionLimit: 10`), consultas MongoDB acotadas (`limit <= 20`)

**Constraints**: Inicialización perezosa sin bloquear arranque sin `GEMINI_API_KEY`, tools estrictamente de solo lectura (`isActive: true`), cero filtración de credenciales o stack traces, límite de 1000 caracteres por mensaje y 20 turnos en historial, sin `@langchain/groq`

**Scale/Scope**: 1 proveedor Gemini + 1 módulo inicial de tools (`events.tools.ts`, 2 tools) + 1 endpoint REST `POST /api/agent/chat` + 1 módulo Swagger + 1 widget flotante en `Layout.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Plantilla base sin principios adicionales ratificados.
- **Principios operativos del proyecto verificados**:
  - **Cero secretos versionados**: APROBADO — `GEMINI_API_KEY` y `LLM_MODEL` documentados sin valores reales en `backend/.env.example`.
  - **Modularidad para futuros PRs (`artists`, `venues`)**: APROBADO — registro de tools en `backend/src/agent/tools/index.ts` separado de `events.tools.ts`, y Swagger en `backend/src/docs/agent.swagger.ts`.
  - **Solo lectura sobre datos reales**: APROBADO — las tools solo leen eventos activos (`isActive: true`).
  - **Re-evaluación post-diseño (Phase 1)**: APROBADO.

## Project Structure

### Documentation (this feature)

```text
specs/009-llm-agent-chat/
├── plan.md                        # Este archivo (/speckit-plan)
├── research.md                    # Decisiones técnicas (Gemini vs Groq, invoke vs stream, widget)
├── data-model.md                  # Esquemas Zod, parámetros de tools y variables de entorno
├── quickstart.md                  # Guía de configuración y validación
├── contracts/
│   └── agent-chat-api.md          # Contrato HTTP POST /api/agent/chat
└── checklists/
    └── requirements.md            # Checklist de calidad de la spec
```

### Source Code (repository root)

```text
backend/
├── .env.example                   # Reemplazar GROQ_* por GEMINI_API_KEY y LLM_MODEL=gemini-2.5-flash
├── package.json                   # Desinstalar @langchain/groq e instalar @langchain/google-genai
└── src/
    ├── agent/
    │   ├── llm.ts                 # ChatGoogleGenerativeAI con inicialización perezosa (503 si falta GEMINI_API_KEY)
    │   ├── prompts.ts             # System prompt oficial en español de EventPass
    │   ├── agent.ts               # runAgentChat({ message, history }) devolviendo { reply, toolsUsed }
    │   └── tools/
    │       ├── events.tools.ts    # search_events y get_event_details (solo lectura, isActive: true)
    │       └── index.ts           # Registro modular [...eventsTools] listo para artistsTools y venuesTools
    ├── schemas/
    │   └── agent.schema.ts        # agentChatSchema (message 1..1000, history opcional max 20)
    ├── controllers/
    │   └── agent.controller.ts    # POST /api/agent/chat devolviendo 200 { reply, toolsUsed }
    ├── routes/
    │   ├── agent.routes.ts        # Router público POST /chat con validateBody(agentChatSchema)
    │   └── index.ts               # Montar router.use("/agent", agentRouter)
    └── docs/
        ├── agent.swagger.ts       # Módulo Swagger 2.0 para POST /agent/chat
        └── index.ts               # Registrar agentSwaggerModule

frontend/
└── src/
    ├── store/
    │   └── agentApi.ts            # Mutación sendAgentMessage → POST /agent/chat
    ├── components/
    │   └── AgentChatWidget.tsx    # Botón flotante + panel de chat (historial, Markdown, sugerencias, Pensando..., errores, limpiar)
    └── layouts/
        └── Layout.tsx             # Montar <AgentChatWidget /> en el layout público
```

**Structure Decision**: Se reutiliza y limpia la carpeta existente `backend/src/agent/` migrando a `@langchain/google-genai` (eliminando `@langchain/groq`), se suma el endpoint REST en `routes/agent.routes.ts` + Swagger en `docs/agent.swagger.ts`, y en el frontend se agrega `agentApi.ts` + `AgentChatWidget.tsx` montado en `Layout.tsx`.

## Complexity Tracking

No se identificaron violaciones ni desvíos que requieran justificación.
