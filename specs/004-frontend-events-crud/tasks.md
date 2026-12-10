---

description: "Task list for frontend public events views and admin events CRUD with RTK Query"
---

# Tasks: Vistas Públicas y Administración de Eventos

**Input**: Design documents from `/specs/004-frontend-events-crud/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/events-frontend-api.md`, `quickstart.md`

**Tests**: No se solicitan tests unitarios automatizados; la validación se realiza mediante `npm run build`, `npm run lint` y pruebas funcionales contra `/`, `/events/:id` y `/admin/events`.

**Organization**: Las tareas están agrupadas por User Story en orden de prioridad.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos en el repositorio

## Path Conventions

- **Frontend**: `frontend/src/`

---

## Phase 1: Foundational (Types, Formatters & RTK Query Events Slice)

**Purpose**: Crear los tipos, utilidades de formato y el slice de RTK Query conectado a `/api/events` con invalidación automática de caché.

**⚠️ CRITICAL**: Completar antes de las vistas públicas y administrativas.

- [X] T001 [P] Create `Event`, `EventPayload`, `DeleteMode`, and `ApiResponse<T>` types in `frontend/src/types/event.ts`
- [X] T002 [P] Create `formatEventDate`, `formatPrice` (`"Gratis"` when `price === 0`), and `toDateTimeLocalValue` helpers in `frontend/src/lib/format.ts`
- [X] T003 Implement `eventsApi` via `baseApi.injectEndpoints` exposing `useGetEventsQuery`, `useGetEventByIdQuery`, `useCreateEventMutation`, `useUpdateEventMutation`, and `useDeleteEventMutation` with automatic `"Eventos"` cache tag invalidation in `frontend/src/store/eventsApi.ts` (depends on T001)

**Checkpoint**: Slice RTK Query `/api/events` y utilidades base listos para todas las historias.

---

## Phase 2: User Story 1 - Explorar la Cartelera Pública y Ver el Detalle de un Evento (Priority: P1) 🎯 MVP

**Goal**: Mostrar en `/` la grilla de eventos activos desde el backend y en `/events/:id` el detalle completo del evento.

**Independent Test**: Abrir `/` verificando grilla responsiva de eventos activos (póster/respaldo, título, fecha, precio, entradas disponibles) y navegar a `/events/:id` verificando detalle completo y manejo de ID inválido/inexistente.

### Implementation for User Story 1

- [X] T004 [P] [US1] Create responsive `EventCard` component displaying poster (with clean fallback), title, formatted date, price (`Gratis` when 0), available tickets (`Agotado` when 0), and link to `/events/:id` in `frontend/src/components/EventCard.tsx` (depends on T001, T002)
- [X] T005 [P] [US1] Update `Home` page to fetch active events via `useGetEventsQuery()` and render loading, error, empty state, and responsive `EventCard` grid in `frontend/src/pages/Home.tsx` (depends on T003, T004)
- [X] T006 [P] [US1] Create `EventDetail` page fetching event by `:id` via `useGetEventByIdQuery` and displaying poster/fallback, full description, date/time, price, available tickets, back link to `/`, and friendly 404/error state in `frontend/src/pages/EventDetail.tsx` (depends on T002, T003)

**Checkpoint**: Cartelera pública (`/`) y detalle (`/events/:id`) completos.

---

## Phase 3: User Story 2 - Crear y Editar Eventos desde el Panel de Administración (Priority: P1)

**Goal**: Implementar el schema Zod, el formulario de alta/edición con React Hook Form (`valueAsNumber: true` para `price` y `availableTickets`) y la tabla administrativa de todos los eventos (activos e inactivos) en `/admin/events`.

**Independent Test**: Ingresar como `admin` a `/admin/events`, validar errores en cliente con datos inválidos, crear un evento, editarlo y comprobar reflejo instantáneo en `/`.

### Implementation for User Story 2

- [X] T007 [P] [US2] Create `eventFormSchema` (`title`, `description`, `date`, `price >= 0`, `availableTickets` int `>= 0`, optional `posterUrl` empty or valid URL) and `EventFormValues` in `frontend/src/schemas/event.schema.ts`
- [X] T008 [US2] Create reusable `EventForm` component for creating and editing events using React Hook Form + `zodResolver(eventFormSchema)` with `valueAsNumber: true` on `price` and `availableTickets`, inline client validation errors, server error banner, and Cancel/Save actions in `frontend/src/components/admin/EventForm.tsx` (depends on T001, T002, T007)

**Checkpoint**: Formulario de eventos con validación cliente listo para integrarse en `/admin/events`.

---

## Phase 4: User Story 3 - Desactivar, Reactivar y Eliminar Eventos con Confirmación Obligatoria (Priority: P1)

**Goal**: Agregar modal de confirmación obligatorio (`ConfirmModal`), integrar tabla completa + formulario + baja lógica (desactivar/reactivar) + baja física en `/admin/events`, y actualizar las rutas en `AdminLayout` y `router/index.tsx`.

**Independent Test**: En `/admin/events`, verificar modal con `Cancelar`/`Confirmar` en baja lógica y baja física, verificar que `Cancelar` no modifica nada, que desactivar oculta de `/`, que `Reactivar` restaura en `/`, y que eliminar definitivo borra de tabla y `/`.

### Implementation for User Story 3

- [X] T009 [P] [US3] Create accessible `ConfirmModal` component (`role="dialog"`, `aria-modal="true"`, Escape close, `warning`/`danger` variants, `Cancelar` and `Confirmar` buttons with loading/disabled state) in `frontend/src/components/ConfirmModal.tsx`
- [X] T010 [US3] Implement full `AdminEvents` page listing all events (`useGetEventsQuery({ includeInactive: true })`) with Active/Inactive badges, create/edit `EventForm`, `Reactivar` action (`useUpdateEventMutation`), and `Desactivar` (soft) / `Eliminar` (hard) actions gated by `ConfirmModal` (`useDeleteEventMutation`) in `frontend/src/pages/admin/AdminEvents.tsx` (depends on T002, T003, T008, T009)
- [X] T011 [P] [US3] Update `Eventos` navigation link in `frontend/src/layouts/AdminLayout.tsx` to `"/admin/events"`
- [X] T012 [US3] Wire `/events/:id` (`EventDetail`) and `/admin/events` (`AdminEvents`, with `/admin` and `/admin/eventos` redirecting to `/admin/events`) in `frontend/src/router/index.tsx` (depends on T006, T010, T011)

**Checkpoint**: Flujo completo de cartelera pública, detalle y administración de eventos operativo.

---

## Phase 5: Polish & Validation

**Purpose**: Validar compilación TypeScript, lint y funcionamiento en navegador.

- [X] T013 Run `npm run build` and `npm run lint` in `frontend/` confirming exit code 0 with zero TypeScript or oxlint errors (depends on T012)

---

## Dependencies & Execution Order

- **Phase 1 (Foundational)**: `T001` y `T002` en paralelo -> `T003` (`eventsApi.ts`).
- **Phase 2 (US1)**, **Phase 3 (US2)** y **T009** pueden ejecutarse en paralelo tras Phase 1.
- **Phase 4 (US3)**: `T010` integra `EventForm` y `ConfirmModal`; `T011` y `T012` conectan las rutas.
- **Phase 5 (Polish)**: `T013` valida `build` y `lint`.
