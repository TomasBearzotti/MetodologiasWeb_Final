---
description: "Task list for Documentación Interactiva de la API (Swagger 2.0)"
---

# Tasks: Documentación Interactiva de la API (Swagger 2.0)

**Input**: Design documents from `/specs/006-swagger-api-docs/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/swagger-docs-api.md](contracts/swagger-docs-api.md), [quickstart.md](quickstart.md)

**Tests**: No se solicitaron suites de tests automatizados en la especificación; la verificación se realiza mediante compilación TypeScript (`npm run build`) y validación funcional/de esquema contra `GET /api/docs.json` y `GET /api/docs` según `quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/` (esta feature modifica únicamente `backend/`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar las dependencias necesarias para servir Swagger UI con tipado TypeScript en Express 5.

- [X] T001 Install `swagger-ui-express` (dependency) and `@types/swagger-ui-express` (devDependency) in `backend/package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Crear los tipos estrictos de Swagger 2.0, la especificación base compartida y el ensamblador modular en `backend/src/docs/`.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 Create strict Swagger 2.0 TypeScript interfaces (`Swagger2Document` with literal `swagger: "2.0"`, `SwaggerResourceModule`, `SwaggerTag`, `SwaggerPathItem`, `SwaggerOperation`, `SwaggerParameter`, `SwaggerSchema`, `SwaggerSecurityDefinition`) in `backend/src/docs/swagger.types.ts`
- [X] T003 Create base Swagger 2.0 document (`swagger: "2.0"`, `info`, `basePath: "/api"`, `consumes: ["application/json"]`, `produces: ["application/json"]`, `securityDefinitions.sessionCookie` with `type: "apiKey"`, `in: "header"`, `name: "Cookie"`, and shared `definitions`: `HealthResponse`, `PaginationMeta` with required `total`, `page`, `limit`, `totalPages`, and `ErrorResponse` with required `success: false`, `error.message`, optional `error.details`) in `backend/src/docs/base.swagger.ts`
- [X] T004 Create modular Swagger 2.0 composer that merges `baseSwagger` with `resourceModules: SwaggerResourceModule[]` into an exported `swaggerDocument` in `backend/src/docs/index.ts`

**Checkpoint**: Foundation ready — Swagger 2.0 base structure and composer are in place.

---

## Phase 3: User Story 1 - Explorar y probar la API desde la interfaz interactiva (Priority: P1) 🎯 MVP

**Goal**: Servir la interfaz interactiva Swagger UI en `GET /api/docs` y la especificación Swagger 2.0 cruda en `GET /api/docs.json`, manteniendo el chequeo de salud accesible bajo `/api/health` además de `/health`.

**Independent Test**: Iniciar el backend y verificar que `GET /api/docs.json` devuelve `200` con `"swagger": "2.0"` y `"basePath": "/api"`, `GET /api/docs` (y `/api/docs/`) carga Swagger UI sin errores, y `GET /api/health` responde `200` con `status: "ok"`.

### Implementation for User Story 1

- [X] T005 [US1] Extract shared `healthHandler` and mount it on both `GET /health` and `GET /api/health` in `backend/src/server.ts`
- [X] T006 [US1] Mount `GET /api/docs.json` (returning `swaggerDocument`) and `GET /api/docs` (`swaggerUi.serve`, `swaggerUi.setup(swaggerDocument, { customSiteTitle: "EventPass API — Swagger 2.0" })`) in `backend/src/server.ts`

**Checkpoint**: User Story 1 is functional and independently testable — `/api/docs`, `/api/docs.json`, and `/api/health` respond cleanly.

---

## Phase 4: User Story 2 - Consultar contratos completos de Eventos y Salud del Servicio (Priority: P1)

**Goal**: Documentar completamente `/health` y las 5 operaciones de `events` (`GET /events`, `GET /events/{id}`, `POST /events`, `PUT /events/{id}`, `DELETE /events/{id}` con baja lógica `soft` y baja física `hard`), con todos sus modelos y códigos HTTP (`200`, `201`, `400`, `401`, `403`, `404`).

**Independent Test**: Inspeccionar `/api/docs` y `/api/docs.json` comprobando que existen las tags `Health` y `Events`, todas las operaciones requeridas, las definiciones `Event`, `CreateEventInput`, `UpdateEventInput`, `EventResponse`, `PaginatedEventsResponse`, `DeleteEventResponse`, `ErrorResponse`, `HealthResponse`, y ejecutar **Try it out** en `GET /health` y `GET /events`.

### Implementation for User Story 2

- [X] T007 [P] [US2] Document `GET /health` path under tag `Health` returning `200` (`$ref: "#/definitions/HealthResponse"`) in `backend/src/docs/base.swagger.ts`
- [X] T008 [P] [US2] Create `eventsSwaggerModule` model `definitions` (`Event` with `_id`, `title`, `description`, `date`, `price` `minimum: 0`, `availableTickets` `integer` `minimum: 0`, optional `posterUrl` `format: "uri"`, `isActive`, `createdAt`, `updatedAt`; `CreateEventInput` with required `title` `minLength: 1`, `description` `minLength: 1`, `date`, `price` `minimum: 0`, `availableTickets` `integer` `minimum: 0`, optional `posterUrl`, `isActive` default `true`; `UpdateEventInput` with all fields optional and `minProperties: 1`; `EventResponse`; `PaginatedEventsResponse`; `DeleteEventResponse` with `mode` `enum: ["soft", "hard"]`) in `backend/src/docs/events.swagger.ts`
- [X] T009 [US2] Document all 5 `events` endpoints (`GET /events` with query params `page` integer min 1 default 1, `limit` integer min 1 max 100 default 10, `includeInactive` boolean default false; `GET /events/{id}` with path param `id`; `POST /events` with body `CreateEventInput` and `security: [{ sessionCookie: [] }]`; `PUT /events/{id}` with path param `id`, body `UpdateEventInput` and `security: [{ sessionCookie: [] }]`; `DELETE /events/{id}` with path param `id`, query param `mode` enum `["soft", "hard"]` default `"soft"` explaining baja lógica vs baja física and `security: [{ sessionCookie: [] }]`) covering HTTP codes `200`, `201`, `400`, `401`, `403`, `404` in `backend/src/docs/events.swagger.ts`
- [X] T010 [US2] Register `eventsSwaggerModule` in `resourceModules` inside `backend/src/docs/index.ts`

**Checkpoint**: User Stories 1 and 2 are both complete and independently testable.

---

## Phase 5: User Story 3 - Extender la documentación por recurso sin conflictos entre integrantes (Priority: P2)

**Goal**: Garantizar que el ensamblador modular permita sumar `artists.swagger.ts` y `venues.swagger.ts` en PRs independientes sin sobrescrituras accidentales ni edición de `events.swagger.ts`.

**Independent Test**: Verificar en `backend/src/docs/index.ts` que la composición fusiona `tags`, `paths` y `definitions` de forma determinista y sin mutar módulos individuales, y documenta el punto exacto de registro para futuros recursos.

### Implementation for User Story 3

- [X] T011 [US3] Harden modular composition (immutable merge of `tags`, `paths`, and `definitions` with inline guidance comments for adding `artistsSwaggerModule` and `venuesSwaggerModule`) in `backend/src/docs/index.ts`

**Checkpoint**: All user stories are independently functional and team-ready.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validar compilación TypeScript, cumplimiento estricto de Swagger 2.0 y funcionamiento real del servidor.

- [X] T012 Run `npm run build` in `backend/` and verify zero TypeScript errors and generated `backend/dist/docs/` output
- [X] T013 Validate `GET /api/docs.json`, `GET /api/docs`, `GET /api/health`, and `GET /api/events` against `specs/006-swagger-api-docs/quickstart.md` (confirming `"swagger": "2.0"`, `"basePath": "/api"`, all required `definitions` and `paths`, and zero OpenAPI 3.x keys)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — starts immediately (`T001`).
- **Foundational (Phase 2)**: Depends on Setup (`T001`) — blocks all user stories (`T002` → `T003` → `T004`).
- **User Story 1 (Phase 3)**: Depends on Foundational (`T004`) — `T005` and `T006` both edit `backend/src/server.ts` so they run sequentially.
- **User Story 2 (Phase 4)**: Depends on Foundational (`T004`) — `T007` (`base.swagger.ts`) and `T008` (`events.swagger.ts`) can run in parallel; `T009` follows `T008`; `T010` registers `eventsSwaggerModule` in `backend/src/docs/index.ts`.
- **User Story 3 (Phase 5)**: Depends on `T004` / `T010` (`T011` in `backend/src/docs/index.ts`).
- **Polish (Phase 6)**: Depends on all previous phases (`T012` → `T013`).

### Parallel Opportunities

```bash
# Phase 4 — Parallelizable tasks on different files:
Task T007: "Document GET /health path in backend/src/docs/base.swagger.ts"
Task T008: "Create eventsSwaggerModule definitions in backend/src/docs/events.swagger.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete Phase 1 (Setup: install `swagger-ui-express` + types).
2. Complete Phase 2 (Foundational: `swagger.types.ts`, `base.swagger.ts`, `index.ts`).
3. Complete Phase 3 (US1: mount `/api/docs`, `/api/docs.json`, `/api/health` in `server.ts`).
4. Complete Phase 4 (US2: document `/health` and all 5 `events` endpoints + definitions).
5. Complete Phase 5 & Phase 6 (US3 hardening + `npm run build` + quickstart validation).
