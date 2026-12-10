# Frontend RTK Query & Routing Contracts: Eventos

**Feature**: `004-frontend-events-crud`  
**Date**: 2026-12-10

## 1. Hooks RTK Query (`frontend/src/store/eventsApi.ts`)

| Hook | Operación HTTP | Tags Provistos / Invalidados |
|------|----------------|------------------------------|
| `useGetEventsQuery({ includeInactive }?)` | `GET /api/events` o `GET /api/events?includeInactive=true` | Provee `{ type: "Eventos", id: "LIST" }` y cada `{ type: "Eventos", id: _id }` |
| `useGetEventByIdQuery(id)` | `GET /api/events/:id` | Provee `{ type: "Eventos", id }` |
| `useCreateEventMutation()` | `POST /api/events` | Invalida `{ type: "Eventos", id: "LIST" }` |
| `useUpdateEventMutation()` | `PUT /api/events/:id` | Invalida `{ type: "Eventos", id }` y `{ type: "Eventos", id: "LIST" }` |
| `useDeleteEventMutation()` | `DELETE /api/events/:id?mode=soft\|hard` | Invalida `{ type: "Eventos", id }` y `{ type: "Eventos", id: "LIST" }` |

## 2. Rutas Frontend (`frontend/src/router/index.tsx`)

| Ruta | Guard | Vista |
|------|-------|-------|
| `/` | Público | `Home` — Grilla de eventos activos |
| `/events/:id` | Público | `EventDetail` — Detalle completo del evento |
| `/admin/events` | `ProtectedRoute roles={["admin"]}` | `AdminEvents` — Tabla + Formulario + Modal de confirmación |
| `/admin` | `ProtectedRoute roles={["admin"]}` | Redirect a `/admin/events` |
| `/admin/eventos` | `ProtectedRoute roles={["admin"]}` | Redirect a `/admin/events` |
