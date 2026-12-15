# Implementation Plan: Carga de Imágenes en Almacenamiento Externo (Cloudflare R2)

**Branch**: `008-r2-image-uploads` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-r2-image-uploads/spec.md`

## Summary

Implementar el servicio reutilizable de almacenamiento externo en **Cloudflare R2** (vía `@aws-sdk/client-s3` con inicialización perezosa) y el endpoint protegido `POST /api/uploads` (`authMiddleware` + `requireRole("admin")` + `multer.memoryStorage()`), validando tipo MIME (`image/jpeg`, `image/png`, `image/webp`), tamaño máximo (`5 MB`) y carpeta destino por whitelist (`events`, `artists`, `venues`, default `events`), respondiendo `201` con `{ url, key }` y documentándolo en Swagger 2.0. En el frontend, agregar la mutación `uploadImage` en RTK Query (`uploadsApi.ts`), crear el componente reutilizable `ImageUpload.tsx` (`folder`, `value`, `onChange`) e integrarlo en `EventForm.tsx` y en la tabla de `AdminEvents.tsx` para gestionar `posterUrl` persistiendo solo la URL pública en MongoDB.

## Technical Context

**Language/Version**: TypeScript 6 (Node.js 24 backend ESM + React 19 / Vite 8 frontend)

**Primary Dependencies**: Backend: `@aws-sdk/client-s3` (a instalar), `multer` (a instalar), `@types/multer` (devDependency a instalar), `express` 5.2.1, `swagger-ui-express`; Frontend: `@reduxjs/toolkit` 2.13.0 (RTK Query + Axios), `react-hook-form`, `zod`, `tailwindcss` 4.3.3

**Storage**: Cloudflare R2 (almacenamiento de objetos S3-compatible) para archivos binarios + MongoDB Atlas persistiendo únicamente la URL pública (`posterUrl`)

**Testing**: Compilación estricta TypeScript en `backend` y `frontend` (`npm run build`), verificación de arranque perezoso sin variables `R2_*`, validación de helpers de carpeta/MIME/tamaño y validación del documento Swagger 2.0

**Target Platform**: Render Web Service + Cloudflare Pages (`eventpass.zotti.com.ar`) + Cloudflare R2 y entorno local

**Project Type**: Full-stack web application (`backend/` + `frontend/`)

**Performance Goals**: Subida directa desde memoria (`memoryStorage()`) sin E/S en disco; validación instantánea en cliente antes de enviar archivos inválidos

**Constraints**: Tamaño máximo `5 MB`, solo `image/jpeg`, `image/png`, `image/webp`, solo `admin` (`401`/`403`), inicialización perezosa para no bloquear arranque sin env vars, cero secretos versionados, componente y endpoint reutilizables para `artists` y `venues`

**Scale/Scope**: 1 servicio R2 + 1 endpoint `/api/uploads` + 1 módulo Swagger + 1 mutación RTK Query + 1 componente reutilizable `ImageUpload` + integración en `EventForm` y `AdminEvents`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Plantilla base sin principios adicionales ratificados.
- **Principios operativos del proyecto verificados**:
  - **Cero secretos versionados**: APROBADO — las 5 variables `R2_*` se documentan vacías en `backend/.env.example`.
  - **Modularidad para futuros PRs (`artists`, `venues`)**: APROBADO — `POST /api/uploads` soporta `folder` whitelist, Swagger vive en `uploads.swagger.ts`, y `ImageUpload.tsx` está completamente desacoplado de `events`.
  - **Compatibilidad de build en Render (`npm ci --include=dev && npm run build`)**: APROBADO — `@types/multer` en `devDependencies`, `@aws-sdk/client-s3` y `multer` en `dependencies`.
  - **Re-evaluación post-diseño (Phase 1)**: APROBADO — sin desviaciones ni complejidad innecesaria.

## Project Structure

### Documentation (this feature)

```text
specs/008-r2-image-uploads/
├── plan.md                        # Este archivo (/speckit-plan)
├── research.md                    # Decisiones técnicas y alternativas
├── data-model.md                  # Tipos, constantes y variables de entorno
├── quickstart.md                  # Guía de configuración y validación
├── contracts/
│   └── uploads-api.md             # Contrato HTTP POST /api/uploads
└── checklists/
    └── requirements.md            # Checklist de calidad de la spec
```

### Source Code (repository root)

```text
backend/
├── .env.example                   # Agregar R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL
├── package.json                   # Instalar @aws-sdk/client-s3, multer y @types/multer
└── src/
    ├── services/
    │   └── storage.service.ts     # Cliente R2 perezoso, constantes MIME/tamaño/folders y uploadImageToR2()
    ├── controllers/
    │   └── uploads.controller.ts  # Middleware multer memoryStorage (400 en errores) + handler uploadImage (201 { url, key })
    ├── routes/
    │   ├── uploads.routes.ts      # POST / protegido con authMiddleware + requireRole("admin")
    │   └── index.ts               # Montar router.use("/uploads", uploadsRouter)
    └── docs/
        ├── swagger.types.ts       # Permitir type: "file" en SwaggerParameter
        ├── uploads.swagger.ts     # Módulo Swagger 2.0 para POST /uploads
        └── index.ts               # Registrar uploadsSwaggerModule

frontend/
└── src/
    ├── store/
    │   └── uploadsApi.ts          # Mutación uploadImage (FormData → POST /uploads) en RTK Query
    ├── components/
    │   ├── ImageUpload.tsx        # Componente reutilizable (folder, value, onChange, preview, validación cliente, loading, errores)
    │   └── admin/
    │       └── EventForm.tsx      # Integrar <ImageUpload folder="events" /> para posterUrl y bloquear submit durante carga
    └── pages/
        └── admin/
            └── AdminEvents.tsx    # Mostrar miniatura del póster en la tabla cuando posterUrl existe
```

**Structure Decision**: Se mantiene el layout existente `backend/` + `frontend/`. El servicio R2 vive en `backend/src/services/storage.service.ts` con su propio controlador, router y módulo Swagger; en frontend, `uploadsApi.ts` e `ImageUpload.tsx` quedan completamente independientes de `events` para que `artists` y `venues` los reutilicen sin cambios.

## Complexity Tracking

No se identificaron violaciones ni desvíos que requieran justificación.
