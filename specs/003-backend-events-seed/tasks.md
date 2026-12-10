---

description: "Task list for backend events module (/api/events) and initial seed script"
---

# Tasks: Módulo Backend de Eventos y Carga Inicial (Seed)

**Input**: Design documents from `/specs/003-backend-events-seed/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/events-api.md`, `quickstart.md`

**Tests**: No se solicitan tests unitarios automatizados en la especificación; la validación se realiza mediante `npm run build`, doble ejecución de `npm run seed` (idempotencia) y pruebas HTTP E2E contra `/api/events` según `quickstart.md`.

**Organization**: Las tareas están agrupadas por User Story en orden de prioridad.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos en el repositorio

## Path Conventions

- **Backend**: `backend/src/`, `backend/scripts/`, `backend/package.json`

---

## Phase 1: Setup

**Purpose**: Registrar el comando de seed en el proyecto backend.

- [X] T001 Add `"seed": "tsx scripts/seed.ts"` script to `backend/package.json`

---

## Phase 2: Foundational (Model, Schemas & API Prefix)

**Purpose**: Crear el modelo `Event`, los esquemas de validación Zod y montar el router base en `/api`.

**⚠️ CRITICAL**: Completar antes de las historias de usuario.

- [X] T002 [P] Create Mongoose `Event` model (`title` required String, `description` required String, `date` required Date, `price` required Number `min: 0`, `availableTickets` required Number `min: 0`, `posterUrl` optional String, `isActive` Boolean `default: true`, `timestamps: true`, index `{ isActive: 1, date: 1 }`) in `backend/src/models/Event.ts`
- [X] T003 [P] Create Zod schemas `createEventSchema` (`title`, `description`, `date`, `price >= 0`, `availableTickets` int `>= 0`, optional `posterUrl` normalizing empty string to `undefined`, optional `isActive` default `true`) and `updateEventSchema` (`.partial()` requiring at least one field) plus inferred types in `backend/src/schemas/event.schema.ts`
- [X] T004 [P] Update `backend/src/server.ts` to mount `apiRouter` on `"/api"` (after `/api/auth/*splat` and `express.json()`) so `/api/events` is served directly

**Checkpoint**: Modelo, validaciones Zod y prefijo `/api` listos para implementar las historias.

---

## Phase 3: User Story 1 - Explorar la Cartelera Pública de Eventos (Priority: P1) 🎯 MVP

**Goal**: Permitir consultas públicas al listado de eventos activos (con soporte de `?includeInactive=true`) y al detalle individual por ID (`400`/`404`).

**Independent Test**: Consultar `GET /api/events`, `GET /api/events?includeInactive=true`, `GET /api/events/:id` con ID válido, inválido (`400`) e inexistente (`404`).

### Implementation for User Story 1

- [X] T005 [US1] Implement `listEvents(includeInactive)` (filtering `isActive: true` by default, sorted by `date: 1`) and `getEventById(id)` in `backend/src/services/events.service.ts` (depends on T002)
- [X] T006 [US1] Implement public HTTP handlers `getEvents` (supporting `?includeInactive=true`) and `getEventById` (`400` on invalid ObjectId, `404` when not found, `200` on success) in `backend/src/controllers/events.controller.ts` (depends on T005)

**Checkpoint**: Consultas públicas de listado y detalle listas en service y controller.

---

## Phase 4: User Story 2 - Gestionar Eventos desde el Rol Administrador (Priority: P1)

**Goal**: Habilitar `POST`, `PUT` y `DELETE` (baja lógica por defecto / `?mode=soft` y baja física `?mode=hard`) protegidos con `authMiddleware` (`401`) y `requireRole("admin")` (`403`) y validados con Zod (`400`).

**Independent Test**: Verificar `401` sin sesión, `403` con rol `user`, `400` con payload inválido y flujo completo `POST` (`201`) -> `PUT` (`200`) -> `DELETE` soft (`isActive: false`) -> `DELETE` hard (`404` posterior) con sesión `admin`.

### Implementation for User Story 2

- [X] T007 [US2] Add `createEvent`, `updateEvent`, `softDeleteEvent` (`isActive: false`), and `hardDeleteEvent` (permanent removal) to `backend/src/services/events.service.ts` (depends on T002, T003, T005)
- [X] T008 [US2] Add admin HTTP handlers `createEvent` (`201`), `updateEvent` (`200`, `400`/`404`), and `deleteEvent` supporting `?mode=soft` (default) and `?mode=hard` (`200`, `400` on invalid id or mode, `404` when not found) to `backend/src/controllers/events.controller.ts` (depends on T006, T007)
- [X] T009 [US2] Create Express router wiring public `GET /` and `GET /:id` plus admin-protected (`authMiddleware`, `requireRole("admin")`) `POST /` (`validateBody(createEventSchema)`), `PUT /:id` (`validateBody(updateEventSchema)`), and `DELETE /:id` in `backend/src/routes/events.routes.ts` (depends on T003, T008)
- [X] T010 [US2] Mount `eventsRouter` at `"/events"` in `backend/src/routes/index.ts` (depends on T004, T009)

**Checkpoint**: API REST `/api/events` completa con lectura pública y ABM protegido para administradores.

---

## Phase 5: User Story 3 - Inicializar el Entorno con Datos y Usuarios de Prueba (Priority: P2)

**Goal**: Crear un script idempotente `npm run seed` que genere los usuarios de prueba (`admin@eventpass.com` y `user@eventpass.com`) vía Better Auth y al menos 5 eventos activos de ejemplo.

**Independent Test**: Ejecutar `npm run seed` dos veces seguidas verificando idempotencia, login exitoso con ambos usuarios y >= 5 eventos activos en `GET /api/events`.

### Implementation for User Story 3

- [X] T011 [P] [US3] Implement idempotent seed script creating `admin@eventpass.com` (`role: "admin"`) and `user@eventpass.com` (`role: "user"`) using Better Auth `getAuth().api.signUpEmail` plus 6 realistic active events in `backend/scripts/seed.ts` (depends on T001, T002)

**Checkpoint**: Script `npm run seed` listo y seguro ante ejecuciones repetidas.

---

## Phase 6: Polish & Validation

**Purpose**: Validar compilación, seed idempotente y pruebas E2E de todos los endpoints.

- [X] T012 Run `npm run build` in `backend/` and confirm exit code 0 with zero TypeScript errors (depends on T010, T011)
- [X] T013 Execute `npm run seed` twice (verifying idempotency) and run E2E HTTP checks against `/api/events` covering public GET, 400/404, 401/403, admin POST/PUT/DELETE soft & hard per `specs/003-backend-events-seed/quickstart.md` (depends on T012)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** -> **Phase 2 (Foundational)**: `T002`, `T003`, `T004` corren en paralelo.
- **Phase 3 (US1)** -> **Phase 4 (US2)**: `events.service.ts` y `events.controller.ts` se construyen incrementalmente y luego se conectan en `events.routes.ts` y `routes/index.ts`.
- **Phase 5 (US3)**: `T011` depende solo de `T001` y `T002` (puede implementarse en paralelo con US1/US2).
- **Phase 6 (Polish)**: `T012` y `T013` validan todo de punta a punta.
