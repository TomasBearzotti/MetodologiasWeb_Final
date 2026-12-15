# Implementation Plan: Documentación Interactiva de la API (Swagger 2.0)

**Branch**: `006-swagger-api-docs` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-swagger-api-docs/spec.md`

## Summary

Exponer la documentación interactiva de la API de EventPass usando estrictamente **Swagger 2.0 (`swagger: "2.0"`)** servida desde el backend Express 5 + TypeScript en `GET /api/docs` (Swagger UI mediante `swagger-ui-express`) y `GET /api/docs.json` (especificación JSON cruda). La especificación se estructurará de forma modular en `backend/src/docs/` separando una configuración base (`base.swagger.ts`) de los módulos por recurso (`events.swagger.ts`, extensible a `artists.swagger.ts` y `venues.swagger.ts` en futuros PRs sin conflictos de merge), e incluirá un alias `GET /api/health` junto a `GET /health` para mantener `basePath: "/api"` completamente operativo tanto en acceso directo como detrás de proxies (Vite y Cloudflare Pages).

## Technical Context

**Language/Version**: TypeScript 6 / Node.js 24 (ESM `"type": "module"`, `moduleResolution: "nodenext"`)

**Primary Dependencies**: `express` 5.2.1, `swagger-ui-express` (a instalar), `@types/swagger-ui-express` (devDependency a instalar), `mongoose` 9.9.3, `zod` 4.4.3, `better-auth` 1.7.15

**Storage**: N/A para la documentación (especificación declarativa en memoria compilada desde módulos TypeScript)

**Testing**: Verificación de compilación TypeScript (`npm run build`), validación del contrato JSON Swagger 2.0 en `GET /api/docs.json` y pruebas funcionales interactivas en `/api/docs` (puerto 3000 directo y puerto 5173 vía proxy de Vite)

**Target Platform**: Linux server en Render (`node dist/server.js`) detrás de Cloudflare Pages Function proxy (`eventpass.zotti.com.ar/api/*`) y desarrollo local en Windows/macOS/Linux

**Project Type**: Web application (backend REST API en `backend/` + SPA React/Vite en `frontend/`)

**Performance Goals**: Respuesta inmediata (<100ms local) para `GET /api/docs.json` y carga estática directa de Swagger UI desde el backend sin dependencias de CDN externos

**Constraints**: Cumplimiento estricto de Swagger 2.0 (`"swagger": "2.0"`, prohibido usar OpenAPI 3.x), `basePath: "/api"`, compatibilidad con proxy `/api/*` de Vite y Cloudflare Pages, y modularidad por recurso para evitar conflictos de merge en PRs paralelos

**Scale/Scope**: 1 módulo base + 1 módulo inicial de recurso (`events`, 5 endpoints) + `/health`, diseñado para escalar limpiamente a 3+ recursos (`events`, `artists`, `venues`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: El archivo contiene la plantilla base sin principios específicos ratificados aún.
- **Principios operativos del proyecto verificados** (desde `plan_de_trabajo_final.md` y la arquitectura existente):
  - **Cero conflictos entre integrantes**: APROBADO — la especificación se divide en `base.swagger.ts` + módulos por recurso (`events.swagger.ts`) registrados en `backend/src/docs/index.ts`.
  - **Cero secretos versionados**: APROBADO — Swagger 2.0 solo documenta contratos públicos y `securityDefinitions` genéricos sin credenciales reales.
  - **Compatibilidad de build en Render (`tsc -p tsconfig.json`)**: APROBADO — al usar módulos `.ts` compilados a `dist/docs/*.js` (sin archivos `.yaml` sueltos), `npm run build` y `npm start` funcionan sin pasos extra de copia.
  - **Re-evaluación post-diseño (Phase 1)**: APROBADO — todos los contratos en `data-model.md` y `contracts/swagger-docs-api.md` respetan estrictamente Swagger 2.0 y reflejan las rutas y respuestas reales del backend.

## Project Structure

### Documentation (this feature)

```text
specs/006-swagger-api-docs/
├── plan.md                        # Este archivo (/speckit-plan)
├── research.md                    # Decisiones técnicas y alternativas evaluadas
├── data-model.md                  # Definiciones de modelos Swagger 2.0
├── quickstart.md                  # Guía de validación local y productiva
├── contracts/
│   └── swagger-docs-api.md        # Contrato de endpoints de docs y rutas documentadas
└── checklists/
    └── requirements.md            # Checklist de calidad de la spec
```

### Source Code (repository root)

```text
backend/
├── package.json                   # Agregar swagger-ui-express y @types/swagger-ui-express
└── src/
    ├── server.ts                  # Compartir healthHandler en GET /health y GET /api/health; montar /api/docs.json y /api/docs
    ├── routes/
    │   └── index.ts               # Router de recursos bajo /api (sin cambios destructivos)
    └── docs/
        ├── swagger.types.ts       # Tipos TypeScript para Swagger 2.0 y SwaggerResourceModule
        ├── base.swagger.ts        # Spec base ("swagger": "2.0", info, basePath: "/api", securityDefinitions, Health, ErrorResponse, PaginationMeta)
        ├── events.swagger.ts      # Módulo de paths, tags y definitions para /events y /events/{id}
        └── index.ts               # Ensamblador modular que combina baseSwagger + resourceModules[]
```

**Structure Decision**: Se utiliza el layout existente de aplicación web (`backend/` + `frontend/`), limitando todos los cambios de código exclusivamente a `backend/`. Dentro de `backend/src/`, se introduce la carpeta dedicada `docs/` para aislar la especificación Swagger 2.0 de la lógica de controladores y rutas, y se monta Swagger UI y `/api/docs.json` en `backend/src/server.ts` junto con el alias `GET /api/health`. No se requieren modificaciones en `frontend/` porque tanto `vite.config.ts` como `frontend/functions/api/[[path]].ts` ya proxean `/api/*` hacia el backend.

## Complexity Tracking

No se identificaron violaciones ni desvíos que requieran justificación.
