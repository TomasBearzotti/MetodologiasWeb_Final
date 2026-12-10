# Implementation Plan: Vistas Públicas y Administración de Eventos

**Branch**: `004-frontend-events-crud` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-frontend-events-crud/spec.md`

## Summary

Implementar el slice de RTK Query (`eventsApi`) inyectado sobre `baseApi` (`/api/events`) con invalidación automática de caché por tags (`"Eventos"`), las vistas públicas de Cartelera (`/`) y Detalle (`/events/:id`), y el módulo completo de administración (`/admin/events`, protegido para `admin`) con tabla de eventos activos/inactivos, formulario de alta y edición validado con React Hook Form + Zod (`valueAsNumber: true`), botones de baja lógica (desactivar/reactivar) y baja física, y ventana modal de confirmación obligatoria antes de toda eliminación.

## Technical Context

**Language/Version**: TypeScript ~6.0.2, React 19.2, ESM (`"type": "module"`)  
**Primary Dependencies**:
- `@reduxjs/toolkit`, `react-redux` (`baseApi.injectEndpoints`)
- `react-router` (v7 data router: `/`, `/events/:id`, `/admin/events`)
- `react-hook-form`, `@hookform/resolvers/zod`, `zod` (v4)
- `tailwindcss` v4, `oxlint`, `prettier`

**Storage**: Servidor backend `/api/events` (MongoDB Atlas) con caché sincronizada en memoria vía RTK Query (`tagTypes: ["Eventos"]`)  
**Testing**: Compilación estricta (`npm run build`), linter (`npm run lint`) y validación funcional E2E sobre `/`, `/events/:id` y `/admin/events` conectada al backend vivo (`localhost:3000`)  
**Target Platform**: Navegadores web modernos (escritorio y móvil responsivo)  
**Project Type**: Frontend SPA dentro de `frontend/`  
**Performance Goals**: Sincronización instantánea de caché entre `/admin/events`, `/` y `/events/:id` mediante invalidación de tags RTK Query sin recargas de página  
**Constraints**:
- Reutilizar `baseApi` (`baseURL: "/api"`) y `ProtectedRoute roles={["admin"]}` ya implementados
- Validación estricta en cliente con `valueAsNumber: true` para `price` y `availableTickets` (`>= 0`)
- Modal de confirmación obligatorio previo tanto a baja lógica (`soft`) como a baja física (`hard`)
- Sin dependencias nuevas

**Scale/Scope**: ~8 archivos nuevos/actualizados en `frontend/src/`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Plantilla por defecto sin principios adicionales.
- **Compuertas aplicadas**:
  1. **Reutilización de `baseApi` y arquitectura del curso**: Se inyectan endpoints sobre `baseApi` sin crear un segundo store ni duplicar Axios. -> **PASS**
  2. **Seguridad y UX destructiva**: `/admin/events` permanece bajo `ProtectedRoute roles={["admin"]}` y toda eliminación pasa por `ConfirmModal`. -> **PASS**
  3. **Consistencia de rutas**: Se expone `/events/:id` y `/admin/events` (con redirección desde `/admin` y `/admin/eventos` -> `/admin/events` para compatibilidad). -> **PASS**
- **Re-evaluación post-Phase 1**: Todos los artefactos cumplen las compuertas sin violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/004-frontend-events-crud/
├── plan.md                             # Este archivo (/speckit-plan)
├── research.md                         # Decisiones técnicas (Phase 0)
├── data-model.md                       # Tipos Event y schema Zod del formulario (Phase 1)
├── quickstart.md                       # Guía de validación E2E (Phase 1)
├── contracts/
│   └── events-frontend-api.md          # Contratos RTK Query y rutas frontend (Phase 1)
└── checklists/
    └── requirements.md                 # Checklist de calidad de la especificación
```

### Source Code (repository root)

```text
frontend/src/
├── types/
│   └── event.ts                        # Event, EventPayload, DeleteMode, ApiResponse<T>
├── lib/
│   └── format.ts                       # formatEventDate, formatPrice, toDateTimeLocalValue
├── schemas/
│   └── event.schema.ts                 # eventFormSchema (Zod 4) + EventFormValues
├── store/
│   ├── api.ts                          # baseApi (ya existente con tagTypes: ["Eventos", ...])
│   └── eventsApi.ts                    # RTK Query slice: getEvents, getEventById, create/update/delete
├── components/
│   ├── EventCard.tsx                   # Tarjeta de evento para la grilla pública (/)
│   ├── ConfirmModal.tsx                # Modal accesible de confirmación (Cancelar / Confirmar)
│   └── admin/
│       └── EventForm.tsx               # Formulario alta/edición (React Hook Form + Zod)
├── layouts/
│   └── AdminLayout.tsx                 # Actualiza enlace de Eventos a /admin/events
├── pages/
│   ├── Home.tsx                        # Grilla pública de eventos activos (/)
│   ├── EventDetail.tsx                 # Vista de detalle completo (/events/:id)
│   └── admin/
│       └── AdminEvents.tsx             # Tabla admin + form + desactivar/reactivar + eliminar con modal
└── router/
    └── index.tsx                       # Agrega /events/:id y /admin/events (redirect /admin -> /admin/events)
```

**Structure Decision**: Se mantiene la organización modular existente en `frontend/src/` (`types/`, `lib/`, `schemas/`, `store/`, `components/`, `pages/`, `router/`), inyectando `eventsApi` sobre `baseApi` para que los otros integrantes puedan seguir exactamente el mismo patrón con `artistsApi` y `venuesApi`.

## Complexity Tracking

No hay violaciones de constitución que justificar.
