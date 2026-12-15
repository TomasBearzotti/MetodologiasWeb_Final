---
description: "Task list for Carga de Imágenes en Almacenamiento Externo (Cloudflare R2)"
---

# Tasks: Carga de Imágenes en Almacenamiento Externo (Cloudflare R2)

**Input**: Design documents from `/specs/008-r2-image-uploads/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/uploads-api.md](contracts/uploads-api.md), [quickstart.md](quickstart.md)

**Tests**: No se solicitaron suites de tests automatizados; se valida mediante builds TypeScript (`backend` y `frontend`), verificación de arranque perezoso sin `R2_*`, validación de helpers y comprobación del documento Swagger 2.0 compilado.

**Organization**: Tasks are grouped by setup, foundational R2 service, user stories, and final verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar dependencias S3/multipart en backend y documentar variables de entorno de Cloudflare R2.

- [X] T001 Install `@aws-sdk/client-s3` and `multer` (dependencies) and `@types/multer` (devDependency) in `backend/package.json`
- [X] T002 [P] Document `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_URL` (without real values) in `backend/.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar el servicio perezoso de Cloudflare R2 con validaciones de carpeta, tipo MIME y tamaño.

**⚠️ CRITICAL**: No upload endpoint work can begin until this phase is complete.

- [X] T003 Create lazy-initialized Cloudflare R2 storage service (`S3Client` pointing to `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, `region: "auto"`, throwing HTTP `503` if `R2_*` vars are missing on upload), `ALLOWED_UPLOAD_FOLDERS` (`events`, `artists`, `venues`), `ALLOWED_IMAGE_MIME_TYPES` (`image/jpeg`→`jpg`, `image/png`→`png`, `image/webp`→`webp`), `MAX_UPLOAD_SIZE_BYTES` (`5 * 1024 * 1024`), `resolveUploadFolder`, and `uploadImageToR2()` generating `<folder>/<uuid>.<ext>` and returning `{ url, key }` in `backend/src/services/storage.service.ts`

**Checkpoint**: Foundation ready — Cloudflare R2 client and storage helpers are available.

---

## Phase 3: User Story 2 - Proteger y validar `POST /api/uploads` (Priority: P1)

**Goal**: Exponer `POST /api/uploads` protegido solo para `admin` (`401`/`403`), con `multer.memoryStorage()`, validación de archivo/formato/tamaño/carpeta (`400`) y respuesta `201` con `{ url, key }`.

**Independent Test**: Verificar `POST /api/uploads` sin sesión (`401`), con rol `user` (`403`), sin archivo o con archivo inválido/>5 MB/carpeta fuera de whitelist (`400`), y con imagen válida (`201 { url, key }`).

### Implementation for User Story 2

- [X] T004 [US2] Implement `uploadSingleImageMiddleware` (`multer.memoryStorage()`, `fileSize: 5 MB`, MIME `fileFilter` translating `MulterError` and unsupported formats to HTTP `400`) and `uploadImage` controller (validating missing `req.file` and `folder` whitelist with default `"events"`, calling `uploadImageToR2`, responding `201` with `{ url, key }`) in `backend/src/controllers/uploads.controller.ts`
- [X] T005 [US2] Create `uploadsRouter` (`POST /` with `authMiddleware`, `requireRole("admin")`, `uploadSingleImageMiddleware`, `uploadImage`) in `backend/src/routes/uploads.routes.ts` and mount `router.use("/uploads", uploadsRouter)` in `backend/src/routes/index.ts`

**Checkpoint**: Backend upload API is protected, validated, and mounted at `POST /api/uploads`.

---

## Phase 4: User Story 1 - Subir un póster al crear o editar un evento desde el panel admin (Priority: P1) 🎯 MVP

**Goal**: Conectar RTK Query a `/api/uploads`, crear el componente reutilizable `<ImageUpload />` e integrarlo en `EventForm.tsx` y `AdminEvents.tsx` para gestionar `posterUrl`.

**Independent Test**: En `/admin/events`, subir una imagen JPG/PNG/WebP <= 5 MB en creación y edición de evento, verificar vista previa, guardar solo la URL pública en MongoDB y comprobar su visualización en `/admin/events`, `/` y `/events/:id`.

### Implementation for User Story 1

- [X] T006 [P] [US1] Create `uploadsApi` RTK Query endpoint (`uploadImage` mutation sending `FormData` with `file` and `folder` to `POST /uploads`, returning `{ url, key }`) in `frontend/src/store/uploadsApi.ts`
- [X] T007 [US1] Create reusable `<ImageUpload />` component (`folder`, `value`, `onChange`, `label`, `error`, `disabled`, `onUploadingChange`; `accept="image/jpeg,image/png,image/webp"`; client-side MIME & 5 MB validation; image preview; loading spinner; replace/remove actions; clear error messages) in `frontend/src/components/ImageUpload.tsx`
- [X] T008 [US1] Integrate `<ImageUpload folder="events" />` for `posterUrl` in `frontend/src/components/admin/EventForm.tsx` (synced with React Hook Form + Zod via `watch`/`setValue`, disabling submit while uploading)
- [X] T009 [US1] Display event poster thumbnail next to the event title in `/admin/events` table when `event.posterUrl` is present in `frontend/src/pages/admin/AdminEvents.tsx`

**Checkpoint**: Full upload flow works end-to-end for `events` with reusable components ready for `artists` and `venues`.

---

## Phase 5: User Story 3 - Reutilización y Documentación Swagger 2.0 (Priority: P2)

**Goal**: Documentar `POST /uploads` en Swagger 2.0 (`/api/docs`) de forma modular.

**Independent Test**: Consultar `/api/docs.json` y `/api/docs` comprobando la tag `Uploads`, operación `POST /uploads` con `consumes: ["multipart/form-data"]`, parámetros `file` y `folder`, `security: [{ sessionCookie: [] }]` y respuestas `201`, `400`, `401`, `403`.

### Implementation for User Story 3

- [X] T010 [P] [US3] Allow `type: "file"` on `SwaggerParameter` in `backend/src/docs/swagger.types.ts` and create `uploadsSwaggerModule` documenting `POST /uploads` and `UploadImageResponse` in `backend/src/docs/uploads.swagger.ts`
- [X] T011 [US3] Register `uploadsSwaggerModule` in `resourceModules` inside `backend/src/docs/index.ts`

**Checkpoint**: Swagger 2.0 reflects `POST /uploads` cleanly without touching `events.swagger.ts`.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificar compilación de ambos proyectos, arranque perezoso sin `R2_*` y contratos compilados.

- [X] T012 Run `npm run --prefix backend build` and `npm run --prefix frontend build` verifying zero TypeScript/Vite errors
- [X] T013 Validate lazy startup without `R2_*` env vars, folder/MIME helpers in `backend/dist/services/storage.service.js`, and `POST /uploads` in compiled `backend/dist/docs/index.js` per `specs/008-r2-image-uploads/quickstart.md`

---

## Phase 7: URL Import to R2 & Existing Posters Migration

- [X] T014 Add SSRF-safe `downloadImageFromUrl`, `uploadImageFromUrl`, and `getR2PublicUrl` in `backend/src/services/storage.service.ts`
- [X] T015 Add admin-only `POST /api/uploads/from-url` controller and route in `backend/src/controllers/uploads.controller.ts` and `backend/src/routes/uploads.routes.ts`, plus Swagger 2.0 documentation in `backend/src/docs/uploads.swagger.ts`
- [X] T016 Create `backend/scripts/migrate-images.ts` and add `"migrate:images"` script to `backend/package.json` to migrate external event poster URLs to Cloudflare R2
- [X] T017 Add `uploadImageFromUrl` mutation in `frontend/src/store/uploadsApi.ts` and `"Subir archivo"` / `"Desde URL"` tabs in `frontend/src/components/ImageUpload.tsx`
- [X] T018 Verify `backend` and `frontend` builds pass with zero errors

---

## Dependencies & Execution Order

- **Phase 1**: `T001` and `T002` can run in parallel.
- **Phase 2**: `T003` depends on `T001`.
- **Phase 3 (US2)**: `T004` depends on `T001`, `T003`; `T005` depends on `T004`.
- **Phase 4 (US1)**: `T006` can run in parallel with Phase 2/3; `T007` depends on `T006`; `T008` and `T009` depend on `T007` (and can run in parallel).
- **Phase 5 (US3)**: `T010` → `T011` can run in parallel with Phase 4.
- **Phase 6**: `T012` → `T013` depend on all previous phases.
