---
description: "Task list for Paginación de Eventos (?page=&limit=)"
---

# Tasks: Paginación de Eventos (`?page=&limit=`)

**Input**: Design documents from `/specs/007-events-pagination/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/events-pagination-api.md](contracts/events-pagination-api.md), [quickstart.md](quickstart.md)

**Tests**: No se solicitaron suites de tests automatizados; se valida mediante builds TypeScript (`backend` y `frontend`), verificación directa del esquema Zod `listEventsQuerySchema` y los escenarios de `quickstart.md`.

**Organization**: Tasks are grouped by foundational layer and user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Actualizar el contrato paginado en backend (tipos, Zod, servicio MongoDB, controlador) y la capa RTK Query + tipos en frontend antes de conectar las vistas.

**⚠️ CRITICAL**: No user story UI work can begin until this phase is complete.

- [X] T001 [P] Update `PaginationMeta` (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`) and `PaginatedResult<T>` (`data: T[]`, `pagination: PaginationMeta`) in `backend/src/types/pagination.types.ts`
- [X] T002 [P] Add `listEventsQuerySchema` (`page` integer `>= 1` default `1`, `limit` integer `>= 1` and `<= 50` default `6`, `includeInactive` `"true"`/`"false"` default `false`, rejecting `""`, decimals, `<= 0`, `> 50` and non-numeric strings) and `ListEventsQuery` type in `backend/src/schemas/event.schema.ts`
- [X] T003 Update `listEvents` to accept `{ page, limit, includeInactive }`, execute `Event.find(filter).sort({ date: 1, _id: 1 }).skip((page - 1) * limit).limit(limit)` and `Event.countDocuments(filter)` in parallel via `Promise.all`, and return `{ data, pagination }` with `totalPages`, `hasNextPage`, `hasPrevPage` in `backend/src/services/events.service.ts`
- [X] T004 Update `getEvents` controller to validate `req.query` with `listEventsQuerySchema` (returning `400` `{ success: false, error: { message, details } }` on failure) and respond `200` `{ success: true, data, pagination }` in `backend/src/controllers/events.controller.ts`
- [X] T005 [P] Add `PaginationMeta`, `EventsQueryParams`, and `PaginatedEventsResponse` interfaces in `frontend/src/types/event.ts`
- [X] T006 Update `getEvents` endpoint in RTK Query to accept `EventsQueryParams | void`, forward `page`, `limit`, and `includeInactive` params, return `PaginatedEventsResponse`, and preserve `providesTags` in `frontend/src/store/eventsApi.ts`

**Checkpoint**: Foundation ready — backend `GET /api/events?page=&limit=` and frontend RTK Query pagination contract are complete.

---

## Phase 2: User Story 1 - Navegar la cartelera pública de eventos por páginas (Priority: P1) 🎯 MVP

**Goal**: Ofrecer controles de paginación reutilizables en la Cartelera Pública (`/`) mostrando los eventos activos paginados y permitiendo cambiar página y tamaño de página.

**Independent Test**: Abrir `/`, verificar que se muestran 6 eventos activos, avanzar a página 2, volver a página 1 y cambiar el límite (ej. de 6 a 12) verificando que vuelve a página 1 y muestra el total exacto de eventos activos.

### Implementation for User Story 1

- [X] T007 [US1] Create reusable `<Pagination />` component (`Anterior`, windowed page buttons + `"Página X de Y"` + range summary, `Siguiente`, optional limit `<select>` with default options `[6, 9, 12, 24]`, disabled states on `!hasPrevPage`/`!hasNextPage`/`isFetching`, accessible `nav aria-label` and `aria-current="page"`) in `frontend/src/components/Pagination.tsx`
- [X] T008 [US1] Integrate `page` (default `1`), `limit` (default `6`), `useGetEventsQuery({ page, limit })`, total count from `pagination.total`, and `<Pagination />` (resetting `page` to `1` on limit change) in `frontend/src/pages/Home.tsx`

**Checkpoint**: User Story 1 is functional and independently testable on `/`.

---

## Phase 3: User Story 2 - Gestionar eventos paginados en el panel de administración (Priority: P1)

**Goal**: Paginar el listado de eventos activos e inactivos en `/admin/events` reutilizando `<Pagination />` y ajustando automáticamente la página si una baja física vacía la última página.

**Independent Test**: Iniciar sesión como `admin`, navegar a `/admin/events`, recorrer páginas comprobando que incluye activos e inactivos, cambiar el límite y eliminar el último evento de una página `> 1` verificando que retrocede a una página válida.

### Implementation for User Story 2

- [X] T009 [US2] Integrate `page` (default `1`), `limit` (default `6`), `useGetEventsQuery({ page, limit, includeInactive: true })`, `<Pagination />` (resetting `page` to `1` on limit change), and automatic page clamping when `pagination.totalPages > 0 && page > pagination.totalPages` in `frontend/src/pages/admin/AdminEvents.tsx`

**Checkpoint**: User Stories 1 and 2 are both complete and independently testable.

---

## Phase 4: User Story 3 - Consumir la API paginada con validación estricta y datos de demostración suficientes (Priority: P2)

**Goal**: Proveer 24 eventos de ejemplo (22 activos + 2 inactivos) en el seed idempotente y sincronizar la documentación Swagger 2.0 con el contrato real paginado.

**Independent Test**: Verificar que `backend/scripts/seed.ts` define 24 eventos (22 activos + 2 inactivos) y que `GET /api/docs.json` refleja `limit` (1..50, default 6) y `PaginatedEventsResponse.pagination` con `hasNextPage` y `hasPrevPage`.

### Implementation for User Story 3

- [X] T010 [P] [US3] Expand `SEED_EVENTS` to 24 varied events (22 active + 2 inactive) keeping idempotent `updateOne` upsert by `title` in `backend/scripts/seed.ts`
- [X] T011 [P] [US3] Synchronize Swagger 2.0 `PaginationMeta` (`hasNextPage`, `hasPrevPage`) in `backend/src/docs/base.swagger.ts` and `GET /events` (`limit` default `6`, `maximum: 50`, `PaginatedEventsResponse` with required `pagination`) in `backend/src/docs/events.swagger.ts`

**Checkpoint**: All user stories are complete and aligned across backend, frontend, seed, and Swagger 2.0.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Verificar compilación estricta de ambos proyectos y validar casos borde del esquema Zod y Swagger 2.0.

- [X] T012 Run `npm run --prefix backend build` and `npm run --prefix frontend build` verifying zero TypeScript and Vite errors
- [X] T013 Validate `listEventsQuerySchema` edge cases (defaults, valid values, `page=0`, `page=abc`, `limit=51`, `limit=1.5`, `includeInactive`) and Swagger 2.0 `PaginatedEventsResponse` alignment per `specs/007-events-pagination/quickstart.md`

---

## Phase 6: Search + Top/Bottom Pagination Controls Extension

- [X] T014 Add optional `search` query parameter validation (`max 100`) and case-insensitive regex filtering via `escapeRegex` in `backend/src/schemas/event.schema.ts`, `backend/src/services/events.service.ts`, and `backend/src/docs/events.swagger.ts`
- [X] T015 Create reusable `useDebouncedValue` hook in `frontend/src/hooks/useDebouncedValue.ts` and reusable `<ListControlsBar />` (search input + embedded `<Pagination />`) in `frontend/src/components/ListControlsBar.tsx` + `embedded` prop in `frontend/src/components/Pagination.tsx`
- [X] T016 Forward `search` in RTK Query `getEvents` in `frontend/src/types/event.ts` and `frontend/src/store/eventsApi.ts`
- [X] T017 Integrate `<ListControlsBar />` above and `<Pagination />` below the event listings in `frontend/src/pages/Home.tsx` and `frontend/src/pages/admin/AdminEvents.tsx`
- [X] T018 Verify `backend` and `frontend` builds pass with zero errors

---

## Dependencies & Execution Order

- **Phase 1 (Foundational)**: `T001`, `T002`, and `T005` can run in parallel; `T003` depends on `T001`–`T002`; `T004` depends on `T002`–`T003`; `T006` depends on `T005`.
- **Phase 2 (US1)**: `T007` depends on `T005`; `T008` depends on `T006` and `T007`.
- **Phase 3 (US2)**: `T009` depends on `T006` and `T007` (can run in parallel with `T008`).
- **Phase 4 (US3)**: `T010` and `T011` are independent and can run in parallel.
- **Phase 5 (Polish)**: `T012` → `T013` depend on all previous phases.

## Parallel Opportunities

```bash
# Phase 1 parallel types & schemas:
Task T001: "Update PaginationMeta in backend/src/types/pagination.types.ts"
Task T002: "Add listEventsQuerySchema in backend/src/schemas/event.schema.ts"
Task T005: "Add pagination types in frontend/src/types/event.ts"

# Phase 2/3 parallel view integrations (once T006 & T007 complete):
Task T008: "Integrate Pagination in frontend/src/pages/Home.tsx"
Task T009: "Integrate Pagination in frontend/src/pages/admin/AdminEvents.tsx"

# Phase 4 parallel seed & Swagger alignment:
Task T010: "Expand SEED_EVENTS to 24 events in backend/scripts/seed.ts"
Task T011: "Sync Swagger 2.0 pagination schemas in backend/src/docs/"
```

## Implementation Strategy

1. Complete Phase 1 (Foundational backend + RTK Query contract).
2. Complete Phase 2 (US1 — `<Pagination />` + `Home.tsx`, MVP).
3. Complete Phase 3 (US2 — `AdminEvents.tsx`).
4. Complete Phase 4 (US3 — 24-event seed + Swagger 2.0 sync).
5. Complete Phase 5 (builds + Zod & Swagger validation).
