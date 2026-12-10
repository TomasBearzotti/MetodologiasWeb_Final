---

description: "Task list for preparing a clean base template for frontend and backend"
---

# Tasks: Template Base Limpio del Repositorio

**Input**: Design documents from `/specs/001-clean-base-template/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/health-api.md`, `quickstart.md`

**Tests**: No se solicitan tests unitarios automatizados en la especificación; la validación se realiza mediante compilación estricta (`build`), lint (`lint`), ejecución en desarrollo (`dev`), prueba de `GET /health`, verificación de Home/NotFound, búsqueda de residuos y chequeo de integridad de `mdClases`.

**Organization**: Las tareas están agrupadas por User Story para permitir implementación y verificación independiente de cada historia.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias sobre tareas incompletas)
- **[Story]**: Historia de usuario a la que pertenece (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos en el repositorio

## Path Conventions

- **Frontend**: `frontend/src/`, `frontend/index.html`, `frontend/package.json`
- **Backend**: `backend/src/`, `backend/scripts/`, `backend/package.json`, `backend/.env.example`
- **Referencia intacta**: `mdClases/` (solo lectura, prohibido modificar)

---

## Phase 1: Setup (Baseline & Verification)

**Purpose**: Confirmar el estado inicial del repositorio y asegurar la integridad de `mdClases/` antes de modificar archivos.

- [ ] T001 Verify `mdClases/` baseline status is clean and unmodified using `git status -- mdClases` in repository root

---

## Phase 2: Foundational (Neutral Template Metadata & Environment)

**Purpose**: Neutralizar metadatos y configuración de ejemplo compartidos antes de limpiar cada aplicación.

**⚠️ CRITICAL**: Completar antes de iniciar las historias de usuario para que los nombres base y variables de ejemplo queden alineados.

- [ ] T002 [P] Update page title to a neutral template title in `frontend/index.html`
- [ ] T003 [P] Remove broken `"agent:check"` script and set neutral package name `"backend"` in `backend/package.json`
- [ ] T004 [P] Update environment variable comments to neutral template descriptions (keeping DB, Better Auth, GitHub OAuth, and Groq variables documented for future reactivation) in `backend/.env.example`

**Checkpoint**: Metadatos y configuración base neutralizados; US1 y US2 pueden ejecutarse en paralelo.

---

## Phase 3: User Story 1 - Iniciar un proyecto nuevo desde un Frontend limpio (Priority: P1) 🎯 MVP

**Goal**: Eliminar todas las páginas, componentes, schemas y tipos del dominio anterior en `frontend/`, conservando la arquitectura base de `mdClases` (Vite, React, TypeScript, Tailwind, Axios, Redux Toolkit + RTK Query, React Router, Layout y utilidades base) con una única vista `Home` limpia y funcional junto a `NotFound`.

**Independent Test**: Ejecutar `npm run build`, `npm run lint` y `npm run dev` dentro de `frontend/`, verificar que `/` renderiza la vista `Home` limpia dentro de `Layout` sin errores de consola ni peticiones fallidas, y que cualquier ruta desconocida renderiza `NotFound` con enlace a `/`.

### Implementation for User Story 1

- [ ] T005 [P] [US1] Delete old-domain UI components `frontend/src/components/StudentCard.tsx` and `frontend/src/components/admin/StudentForm.tsx` (removing empty `frontend/src/components/` folders)
- [ ] T006 [P] [US1] Delete old-domain types and form schemas `frontend/src/types/student.ts`, `frontend/src/schemas/student.schema.ts`, and `frontend/src/schemas/auth.schema.ts` (removing empty `frontend/src/schemas/` folder)
- [ ] T007 [P] [US1] Delete old-domain and inactive pages `frontend/src/pages/Admin.tsx`, `frontend/src/pages/Chat.tsx`, `frontend/src/pages/Login.tsx`, `frontend/src/pages/Profile.tsx`, `frontend/src/pages/Register.tsx`, `frontend/src/pages/Sessions.tsx`, and `frontend/src/pages/StudentDetail.tsx`
- [ ] T008 [P] [US1] Refactor `frontend/src/store/api.ts` from `studentsApi` to a generic `baseApi` (`reducerPath: "api"`, `tagTypes: []`, `endpoints: () => ({})`) preserving `axiosBaseQuery` and `getErrorMessage`
- [ ] T009 [US1] Update `frontend/src/store/index.ts` to register `baseApi.reducer` and `baseApi.middleware` from `frontend/src/store/api.ts` (depends on T008)
- [ ] T010 [P] [US1] Clean `frontend/src/layouts/Layout.tsx` to render a neutral general layout header and `<Outlet />` without old-domain title ("Estudiantes"), `/chat` link, or active `useSession()` network calls
- [ ] T011 [P] [US1] Replace `frontend/src/pages/Home.tsx` with a clean, functional Home/placeholder view ready for new features without old-domain queries or components
- [ ] T012 [P] [US1] Update `frontend/src/pages/NotFound.tsx` so its return link points to `/` instead of `/home`
- [ ] T013 [P] [US1] Update default `redirectTo` prop in `frontend/src/router/ProtectedRoute.tsx` from `"/home"` to `"/"` while preserving role-based guard logic for future reactivation
- [ ] T014 [US1] Simplify `frontend/src/router/index.tsx` to mount `Layout` on `/`, render `Home` at index (`/`), and `NotFound` at `*`, removing all deleted page imports and redirects to `/login` (depends on T007, T010, T011, T012)

**Checkpoint**: User Story 1 completa y verificable de forma independiente (`frontend`: `npm run build`, `npm run lint`, `npm run dev`).

---

## Phase 4: User Story 2 - Contar con un Backend base desacoplado y verificable (Priority: P1)

**Goal**: Eliminar todos los modelos, controladores, servicios, rutas, schemas, herramientas y scripts de demo del dominio anterior en `backend/`, conservando y desacoplando la infraestructura base de `mdClases` (Express 5, MongoDB, Better Auth, middlewares, manejo de errores, utilidades y scaffolding de agente) con `GET /health` operativo sin credenciales externas.

**Independent Test**: Ejecutar `npm run build` y `npm run dev` dentro de `backend/` sin necesidad de MongoDB ni API keys activas, y confirmar que `GET http://localhost:3000/health` responde `200 OK` con `{ status: "ok", uptimeSeconds, timestamp }`.

### Implementation for User Story 2

- [ ] T015 [P] [US2] Delete old-domain models `backend/src/models/Student.ts` and `backend/src/models/Subject.ts` (removing empty `backend/src/models/` folder)
- [ ] T016 [P] [US2] Delete old-domain controllers `backend/src/controllers/students.controller.ts`, `backend/src/controllers/subjects.controller.ts`, and `backend/src/controllers/agent.controller.ts` (removing empty `backend/src/controllers/` folder)
- [ ] T017 [P] [US2] Delete old-domain services `backend/src/services/students.service.ts` and `backend/src/services/subjects.service.ts` (removing empty `backend/src/services/` folder)
- [ ] T018 [P] [US2] Delete old-domain schemas `backend/src/schemas/student.schema.ts`, `backend/src/schemas/subject.schema.ts`, and `backend/src/schemas/agent.schema.ts` (removing empty `backend/src/schemas/` folder)
- [ ] T019 [P] [US2] Delete old-domain route files `backend/src/routes/students.routes.ts`, `backend/src/routes/subjects.routes.ts`, and `backend/src/routes/agent.routes.ts`
- [ ] T020 [P] [US2] Delete old-domain agent tools and demo/check scripts `backend/src/agent/tools/students.tools.ts`, `backend/src/agent/tools/subjects.tools.ts`, `backend/src/demo.ts`, and `backend/scripts/agent-check.ts` (removing empty `backend/scripts/` folder)
- [ ] T021 [P] [US2] Refactor `backend/src/lib/auth.ts` to use lazy initialization (`getAuth()` + exported `AuthInstance` type) so importing the module does not throw when `MONGODB_URI`, `BETTER_AUTH_URL`, or GitHub OAuth env vars are unset
- [ ] T022 [US2] Update `backend/src/types/auth.types.ts` to derive `SessionUser` from `AuthInstance["$Infer"]["Session"]["user"]` exported by `backend/src/lib/auth.ts` (depends on T021)
- [ ] T023 [US2] Update `backend/src/middlewares/auth.middleware.ts` to call `getAuth().api.getSession(...)` lazily from `backend/src/lib/auth.ts` (depends on T021, T022)
- [ ] T024 [P] [US2] Create centralized Express error-handling middleware returning `{ success: false, error: { message } }` in `backend/src/middlewares/error.middleware.ts`
- [ ] T025 [P] [US2] Refactor `backend/src/agent/llm.ts` to use lazy initialization (`getLlm()`) so importing the module does not fail when `GROQ_API_KEY` is unset
- [ ] T026 [P] [US2] Replace old-domain prompt in `backend/src/agent/prompts.ts` with a neutral generic placeholder `SYSTEM_PROMPT` without references to students or subjects
- [ ] T027 [P] [US2] Clean `backend/src/agent/tools/index.ts` to export an empty typed `tools` array ready for new domain tools, removing all old-domain imports and comments (depends on T020)
- [ ] T028 [US2] Refactor `backend/src/agent/agent.ts` to initialize the LangChain agent lazily via `getLlm()` inside `streamAgent` instead of top-level eager instantiation (depends on T025, T026, T027)
- [ ] T029 [US2] Clean `backend/src/routes/index.ts` to export an empty Express `Router` ready to mount future v1 resources (depends on T019)
- [ ] T030 [US2] Update `backend/src/server.ts` to keep `express.json()`, `/api/v1`, `GET /health` (`{ status: "ok", uptimeSeconds, timestamp }`), and `errorMiddleware`, while decoupling mandatory `connectMongoDB()` and Better Auth mounting from default startup so the server starts cleanly without external credentials (depends on T021, T024, T029)

**Checkpoint**: User Story 2 completa y verificable de forma independiente (`backend`: `npm run build`, `npm run dev`, `GET /health` -> `200 OK`).

---

## Phase 5: User Story 3 - Garantizar ausencia total de referencias rotas y preservar la documentación de clase (Priority: P2)

**Goal**: Eliminar cualquier comentario, documentación interna o rastro textual residual del dominio anterior en `frontend/` y `backend/`, verificar 0 imports huérfanos y garantizar que `mdClases/` permaneció 100% intacta.

**Independent Test**: Ejecutar la búsqueda global por `student|estudiante|subject|materia` sobre `frontend/` y `backend/` (excluyendo `node_modules` y `dist`) obteniendo 0 coincidencias, y confirmar que `git status -- mdClases` no reporta cambios.

### Implementation for User Story 3

- [ ] T031 [P] [US3] Audit and remove any residual old-domain comments or text in conserved frontend files (`frontend/src/lib/api.ts`, `frontend/src/lib/auth-client.ts`, `frontend/src/lib/sse.ts`, `frontend/src/main.tsx`, `frontend/README.md`)
- [ ] T032 [P] [US3] Audit and remove any residual old-domain comments or text in conserved backend files (`backend/src/config/db.ts`, `backend/src/lib/escape-regex.ts`, `backend/src/lib/is-duplicate-key-error.ts`, `backend/src/middlewares/validate.ts`, `backend/src/agent/context.ts`, `backend/src/agent/tools/without-nulls.ts`)
- [ ] T033 [US3] Run repository-wide residual-reference scan across `frontend/` and `backend/` (excluding `node_modules/` and `dist/`) for `student|estudiante|subject|materia` and fix any remaining match (depends on T031, T032)
- [ ] T034 [US3] Verify `mdClases/` integrity via `git status -- mdClases` confirming zero modified, added, or deleted files

**Checkpoint**: Cero referencias al dominio anterior en `frontend/` y `backend/`, y `mdClases/` 100% intacta.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validación final de punta a punta según `specs/001-clean-base-template/quickstart.md`.

- [ ] T035 [P] Run `npm run build` in `backend/` and confirm exit code 0 with zero TypeScript errors
- [ ] T036 [P] Run `npm run build` and `npm run lint` in `frontend/` and confirm exit code 0 with zero TypeScript or lint errors
- [ ] T037 Start `backend/` with `npm run dev` and probe `GET http://localhost:3000/health` confirming `200 OK` and valid JSON contract (`status: "ok"`, `uptimeSeconds`, `timestamp`), then stop the dev server (depends on T035)
- [ ] T038 Start `frontend/` with `npm run dev` and verify `http://localhost:5173/` serves the clean Home view without runtime errors, then stop the dev server (depends on T036)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sin dependencias; inicia inmediatamente.
- **Phase 2 (Foundational)**: Depende de Phase 1; bloquea la limpieza específica por historia para mantener consistencia de metadatos.
- **Phase 3 (US1 - Frontend limpio)** y **Phase 4 (US2 - Backend limpio)**: Ambos son **P1**, dependen únicamente de Phase 2 y son **completamente independientes entre sí** (pueden ejecutarse en paralelo).
- **Phase 5 (US3 - Cero residuos e integridad de `mdClases`)**: Depende de la finalización de US1 y US2 para auditar el conjunto final de archivos conservados.
- **Phase 6 (Polish & Validation)**: Depende de US1, US2 y US3 para ejecutar la validación integral de `quickstart.md`.

### Parallel Opportunities

- **Phase 2**: T002, T003 y T004 modifican archivos distintos y pueden correr en paralelo.
- **Phase 3 (US1)**: Eliminaciones (T005, T006, T007) y refactorizaciones independientes (T008, T010, T011, T012, T013) corren en paralelo; luego T009 y T014 cierran la integración.
- **Phase 4 (US2)**: Eliminaciones (T015–T020) y refactorizaciones independientes (T021, T024, T025, T026, T027) corren en paralelo; luego T022, T023, T028, T029 y T030 cierran la integración del servidor.
- **Phase 5 (US3)**: T031 y T032 corren en paralelo antes del escaneo global T033 y verificación T034.
- **Phase 6**: T035 y T036 corren en paralelo antes de las pruebas en modo desarrollo T037 y T038.

---

## Parallel Example: User Story 1 & User Story 2

```text
# En paralelo dentro de US1 (Frontend):
- T005: Eliminar frontend/src/components/StudentCard.tsx y StudentForm.tsx
- T006: Eliminar frontend/src/types/student.ts, schemas/student.schema.ts y schemas/auth.schema.ts
- T007: Eliminar páginas viejas (Admin, Chat, Login, Profile, Register, Sessions, StudentDetail)
- T008: Refactorizar frontend/src/store/api.ts a baseApi
- T010: Limpiar frontend/src/layouts/Layout.tsx
- T011: Reemplazar frontend/src/pages/Home.tsx
- T012: Actualizar enlace en frontend/src/pages/NotFound.tsx
- T013: Actualizar redirectTo en frontend/src/router/ProtectedRoute.tsx

# En paralelo dentro de US2 (Backend):
- T015–T020: Eliminar modelos, controladores, servicios, schemas, rutas, tools y scripts del dominio viejo
- T021: Refactorizar backend/src/lib/auth.ts a inicialización perezosa
- T024: Crear backend/src/middlewares/error.middleware.ts
- T025–T027: Desacoplar backend/src/agent/llm.ts, prompts.ts y tools/index.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Completar Phase 1 (verificación baseline de `mdClases/`) y Phase 2 (metadatos neutros).
2. Ejecutar Phase 3 (US1 - Frontend limpio) y verificar `build` + `lint` + `dev` del frontend.
3. Ejecutar Phase 4 (US2 - Backend limpio) y verificar `build` + `dev` + `GET /health` del backend.
4. Ejecutar Phase 5 (US3 - Auditoría de cero residuos e integridad de `mdClases/`) y Phase 6 (Validación integral de `quickstart.md`).

---

## Notes

- Nunca modificar ningún archivo dentro de `mdClases/`.
- Verificar cada fase en su checkpoint antes de avanzar a la siguiente validación.
- Todas las tareas siguen el formato estricto `- [ ] T### [P?] [USx?] Descripción con ruta de archivo`.
