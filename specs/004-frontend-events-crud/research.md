# Research & Architectural Decisions: Vistas Públicas y Administración de Eventos

**Feature**: `004-frontend-events-crud`  
**Date**: 2026-12-10

## 1. Slice RTK Query con `baseApi.injectEndpoints` e invalidación granular

- **Decision**: Crear `frontend/src/store/eventsApi.ts` usando `baseApi.injectEndpoints` con tags `{ type: "Eventos", id: "LIST" }` y `{ type: "Eventos", id }`.
- **Rationale**:
  - `getEvents` (tanto público como `includeInactive: true`) provee `{ type: "Eventos", id: "LIST" }` y los IDs individuales.
  - `createEvent` invalida `{ type: "Eventos", id: "LIST" }`.
  - `updateEvent` y `deleteEvent` (soft y hard) invalidan `{ type: "Eventos", id }` y `{ type: "Eventos", id: "LIST" }`.
  - Así, cualquier cambio hecho en `/admin/events` actualiza automáticamente `/` y `/events/:id` al instante sin recargar la página.
- **Alternatives considered**:
  - *Agregar endpoints de eventos directamente dentro de `store/api.ts`*: Rechazado porque causaría conflictos de merge cuando los 3 integrantes agreguen `events`, `artists` y `venues`.

## 2. Manejo numérico en React Hook Form + Zod 4 (`valueAsNumber: true`)

- **Decision**: Usar `{ valueAsNumber: true }` en `register("price", { valueAsNumber: true })` y `register("availableTickets", { valueAsNumber: true })` combinado con `z.number({ message: "..." }).min(0, ...)` en `frontend/src/schemas/event.schema.ts`.
- **Rationale**:
  - En Zod 4 + `@hookform/resolvers/zod`, `z.coerce.number()` infiere `unknown` como tipo de entrada y puede generar fricción de tipos con `useForm<EventFormValues>()`. Con `{ valueAsNumber: true }` y `z.number(...)`, el input y output son `number`, `NaN` (campo vacío) dispara el mensaje claro `"Ingresá un número válido"`, y `0` pasa sin problemas.
  - Para `date`, se usa `<input type="datetime-local" />` validado como string no vacío convertible a fecha válida y convertido a ISO string (`new Date(values.date).toISOString()`) al enviar al backend.
- **Alternatives considered**:
  - *Convertir strings manualmente en `onSubmit`*: Rechazado porque impide que Zod valide `>= 0` y enteros antes del envío.

## 3. Modal de confirmación accesible y reutilizable (`ConfirmModal.tsx`)

- **Decision**: Crear `frontend/src/components/ConfirmModal.tsx` con `role="dialog"`, `aria-modal="true"`, soporte de tecla `Escape`, cierre por backdrop (deshabilitado mientras procesa), variante visual `warning` (baja lógica reversible) y `danger` (baja física irreversible), y botones explícitos `Cancelar` y `Confirmar` (con estado `isLoading` deshabilitado).
- **Rationale**: Garantiza confirmación obligatoria y clara antes de cualquier eliminación, previniendo doble envío y diferenciando visualmente desactivación vs. borrado definitivo.

## 4. Ruta `/admin/events` y compatibilidad

- **Decision**: Actualizar el enlace de `Eventos` en `AdminLayout.tsx` y el redirect índice de `/admin` a `/admin/events`, manteniendo un redirect de respaldo `/admin/eventos` -> `/admin/events` en `router/index.tsx`.
- **Rationale**: Cumple literalmente con la ruta solicitada `/admin/events` sin romper enlaces previos.
