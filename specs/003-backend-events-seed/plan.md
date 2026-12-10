# Implementation Plan: Módulo Backend de Eventos y Carga Inicial (Seed)

**Branch**: `003-backend-events-seed` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-backend-events-seed/spec.md`

## Summary

Implementar el módulo completo de backend para la entidad `Event` bajo `/api/events` siguiendo la arquitectura en capas del curso (`models` -> `schemas` -> `services` -> `controllers` -> `routes`) con Mongoose 9, validación Zod 4 (`validateBody`), protección de escritura con `authMiddleware` + `requireRole("admin")`, soporte de baja lógica (`isActive: false`, por defecto / `?mode=soft`) y baja física (`?mode=hard`), y un script idempotente `npm run seed` (`backend/scripts/seed.ts`) que crea `admin@eventpass.com`, `user@eventpass.com` mediante la API de Better Auth y al menos 5 eventos activos de ejemplo.

## Technical Context

**Language/Version**: TypeScript ^7.0.2, Node.js 20+ ESM (`"type": "module"`)  
**Primary Dependencies**:
- `express` ^5.2.1
- `mongoose` ^9.9.3 / `mongodb` ^7.5.0
- `zod` ^4.4.3
- `better-auth` ^1.7.15 + `@better-auth/mongo-adapter`
- `dotenv` ^17.4.2, `tsx` ^4.23.12

**Storage**: MongoDB Atlas vía Mongoose (`Event` en colección `events`, usuarios y sesiones en colecciones de Better Auth `user`, `account`, `session`)  
**Testing**: Compilación estricta (`npm run build`), ejecución real de `npm run seed` (idempotente), y pruebas HTTP end-to-end contra `/api/events` cubriendo lectura pública, validación `400`, `404`, `401`, `403`, `POST` (`201`), `PUT` (`200`), `DELETE` soft y hard  
**Target Platform**: Node.js Web Service (local en puerto `3000` detrás del proxy de Vite `/api`, y despliegue en Render)  
**Project Type**: Backend REST API dentro de `backend/`  
**Performance Goals**: Respuestas REST < 200ms en operaciones CRUD estándar; ejecución completa de `npm run seed` en < 15s  
**Constraints**:
- Rutas expuestas en `/api/events` (alineado con `frontend` `baseURL: "/api"` y `plan_de_trabajo_final.md`)
- Validación Zod devolviendo HTTP `400` con mensajes claros por campo (`details`)
- Protección `authMiddleware` (`401`) + `requireRole("admin")` (`403`) en `POST`, `PUT` y `DELETE`
- `mdClases/` permanece intacta; sin dependencias externas nuevas

**Scale/Scope**: 6 archivos nuevos en `backend/src/` + 1 script `backend/scripts/seed.ts` + actualización de `backend/src/routes/index.ts`, `backend/src/server.ts` y `backend/package.json`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Contiene la plantilla por defecto sin principios ratificados adicionales.
- **Compuertas aplicadas**:
  1. **Arquitectura en capas (`mdClases`)**: Separación estricta entre `models/Event.ts`, `schemas/event.schema.ts`, `services/events.service.ts`, `controllers/events.controller.ts` y `routes/events.routes.ts`. -> **PASS**
  2. **Seguridad y validación**: `validateBody` con Zod antes de los controladores de escritura; `authMiddleware` + `requireRole("admin")` en todas las mutaciones. -> **PASS**
  3. **Idempotencia del seed**: `npm run seed` usa la API oficial de Better Auth para contraseñas válidas y puede re-ejecutarse sin duplicar datos. -> **PASS**
- **Re-evaluación post-Phase 1**: Todos los artefactos (`research.md`, `data-model.md`, `contracts/events-api.md`, `quickstart.md`) cumplen las compuertas sin violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/003-backend-events-seed/
├── plan.md                  # Este archivo (/speckit-plan)
├── research.md              # Decisiones técnicas (Phase 0)
├── data-model.md            # Esquema Mongoose y schemas Zod de Event (Phase 1)
├── quickstart.md            # Guía de pruebas y validación (Phase 1)
├── contracts/
│   └── events-api.md        # Contrato REST completo de /api/events (Phase 1)
└── checklists/
    └── requirements.md      # Checklist de calidad de la especificación
```

### Source Code (repository root)

```text
backend/
├── package.json                         # Agrega script "seed": "tsx scripts/seed.ts"
├── scripts/
│   └── seed.ts                          # Script idempotente: Better Auth users (admin/user) + 6 eventos activos
└── src/
    ├── server.ts                        # Monta apiRouter en /api (después de /api/auth/*splat)
    ├── models/
    │   └── Event.ts                     # Modelo Mongoose Event con timestamps e índices
    ├── schemas/
    │   └── event.schema.ts              # createEventSchema, updateEventSchema y tipos inferidos (Zod 4)
    ├── services/
    │   └── events.service.ts            # Lógica de negocio CRUD + baja lógica/física
    ├── controllers/
    │   └── events.controller.ts         # Handlers HTTP (400, 404, 200, 201) delegando al service
    └── routes/
        ├── index.ts                     # Monta router.use("/events", eventsRouter)
        └── events.routes.ts             # GET públicos y POST/PUT/DELETE protegidos (admin)
```

**Structure Decision**: Se adopta exactamente la arquitectura modular del backend del curso (`models`, `schemas`, `services`, `controllers`, `routes`, `scripts`), montando `routes/index.ts` en `/api` para exponer `/api/events` (y dejar listo `/api/artists` y `/api/venues` para los demás integrantes del equipo).

## Complexity Tracking

No hay violaciones de constitución que justificar.
