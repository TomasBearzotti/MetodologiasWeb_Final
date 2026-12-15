# Implementation Plan: Paginación de Eventos (`?page=&limit=`)

**Branch**: `007-events-pagination` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-events-pagination/spec.md`

## Summary

Implementar paginación real de punta a punta para el recurso `events` siguiendo el formato `?page=&limit=`. En el backend se validarán `page` (entero `>= 1`, default `1`), `limit` (entero `1..50`, default `6`) e `includeInactive` con Zod devolviendo `400` ante parámetros inválidos, se aplicará `.skip((page - 1) * limit).limit(limit)` en MongoDB junto a `countDocuments(filter)` en paralelo y se responderá `{ success: true, data: Event[], pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage } }` (actualizando también los esquemas de Swagger 2.0 y ampliando el seed a 24 eventos). En el frontend se actualizará `getEvents` en RTK Query para enviar `{ page, limit, includeInactive }` y tipar la respuesta paginada, y se creará un componente reutilizable `<Pagination />` integrado en `/` (`Home.tsx`) y `/admin/events` (`AdminEvents.tsx`).

## Technical Context

**Language/Version**: TypeScript 6 (Node.js 24 backend ESM + React 19 / Vite 8 frontend)

**Primary Dependencies**: Backend: `express` 5.2.1, `mongoose` 9.9.3, `zod` 4.4.3, `swagger-ui-express`; Frontend: `react` 19.2.8, `@reduxjs/toolkit` 2.13.0 (RTK Query), `tailwindcss` 4.3.3

**Storage**: MongoDB Atlas vía Mongoose (`Event` collection con índice compuesto `{ isActive: 1, date: 1 }`)

**Testing**: Compilación estricta TypeScript en `backend` y `frontend` (`npm run build`), validación unitaria del esquema Zod `listEventsQuerySchema` y pruebas funcionales contra `GET /api/events` y vistas `/` y `/admin/events`

**Target Platform**: Web application (Render Web Service + Cloudflare Pages `eventpass.zotti.com.ar` y entorno local)

**Project Type**: Full-stack web application (`backend/` + `frontend/`)

**Performance Goals**: Consultas paginadas ejecutadas en paralelo (`find` + `countDocuments`) aprovechando el índice `{ isActive: 1, date: 1 }`, limitando el payload a máximo 50 documentos por request

**Constraints**: Validación estricta `400` ante `page`/`limit` inválidos, orden determinista entre páginas (`sort({ date: 1, _id: 1 })`), componente de paginación reutilizable para `artists` y `venues`, compatibilidad con Swagger 2.0 (`/api/docs`)

**Scale/Scope**: 1 recurso (`events`) en backend + seed de 24 eventos + 1 componente reutilizable + 2 vistas en frontend (`Home` y `AdminEvents`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Plantilla base sin principios adicionales ratificados.
- **Principios operativos del proyecto verificados**:
  - **PR autocontenido del recurso `events`**: APROBADO — todos los cambios de dominio se acotan a `events` y el componente `<Pagination />` queda genérico y reutilizable para futuros PRs de `artists` y `venues`.
  - **Validación Zod + códigos HTTP consistentes (`400`, `200`)**: APROBADO — se reutiliza el formato de error `{ success: false, error: { message, details } }`.
  - **Cero regresiones en builds de producción**: APROBADO — ambos `npm run build` (`backend` y `frontend`) deben pasar con 0 errores.
  - **Re-evaluación post-diseño (Phase 1)**: APROBADO — contratos de backend, frontend y Swagger 2.0 completamente alineados.

## Project Structure

### Documentation (this feature)

```text
specs/007-events-pagination/
├── plan.md                             # Este archivo (/speckit-plan)
├── research.md                         # Decisiones técnicas y alternativas
├── data-model.md                       # Tipos de paginación backend/frontend y reglas Zod
├── quickstart.md                       # Guía de validación end-to-end
├── contracts/
│   └── events-pagination-api.md        # Contrato GET /api/events y props de Pagination.tsx
└── checklists/
    └── requirements.md                 # Checklist de calidad de la spec
```

### Source Code (repository root)

```text
backend/
├── scripts/
│   └── seed.ts                         # Ampliar SEED_EVENTS a 24 eventos (22 activos + 2 inactivos)
└── src/
    ├── types/
    │   └── pagination.types.ts         # Actualizar PaginationMeta y PaginatedResult<T>
    ├── schemas/
    │   └── event.schema.ts             # Agregar listEventsQuerySchema (page, limit, includeInactive)
    ├── services/
    │   └── events.service.ts           # Actualizar listEvents con skip/limit + countDocuments en paralelo
    ├── controllers/
    │   └── events.controller.ts        # Validar req.query con listEventsQuerySchema y responder { success, data, pagination }
    └── docs/
        ├── base.swagger.ts             # Agregar hasNextPage y hasPrevPage a PaginationMeta
        └── events.swagger.ts           # Actualizar limit (default 6, max 50) y PaginatedEventsResponse.pagination

frontend/
└── src/
    ├── types/
    │   └── event.ts                    # Agregar PaginationMeta, EventsQueryParams y PaginatedEventsResponse
    ├── store/
    │   └── eventsApi.ts                # Actualizar getEvents para enviar { page, limit, includeInactive } y devolver { data, pagination }
    ├── components/
    │   └── Pagination.tsx              # Nuevo componente reutilizable (Anterior, páginas / "Página X de Y", Siguiente, selector de límite)
    └── pages/
        ├── Home.tsx                    # Integrar estado page/limit y <Pagination /> en la Cartelera Pública
        └── admin/
            └── AdminEvents.tsx         # Integrar estado page/limit, <Pagination /> y ajuste de página al eliminar último ítem
```

**Structure Decision**: Se mantiene el layout existente de monorepo `backend/` + `frontend/`. La paginación en backend se integra en las capas existentes (`types`, `schemas`, `services`, `controllers`, `docs`, `scripts/seed.ts`), y en frontend se introduce un único componente genérico `frontend/src/components/Pagination.tsx` consumido por `Home.tsx` y `AdminEvents.tsx`.

## Complexity Tracking

No se identificaron violaciones ni desvíos que requieran justificación.
