# Data Model & Form Schema: Vistas Públicas y Administración de Eventos

**Feature**: `004-frontend-events-crud`  
**Date**: 2026-12-10

## 1. Tipos Frontend (`frontend/src/types/event.ts`)

| Tipo | Campos |
|------|--------|
| `Event` | `_id: string`, `title: string`, `description: string`, `date: string`, `price: number`, `availableTickets: number`, `posterUrl?: string`, `isActive: boolean`, `createdAt: string`, `updatedAt: string` |
| `EventPayload` | `title: string`, `description: string`, `date: string`, `price: number`, `availableTickets: number`, `posterUrl?: string`, `isActive?: boolean` |
| `DeleteMode` | `"soft" \| "hard"` |
| `ApiResponse<T>` | `{ success: boolean; data: T; message?: string; mode?: DeleteMode }` |

## 2. Schema de Formulario (`frontend/src/schemas/event.schema.ts`)

| Campo | Validación Zod | Mensaje de error |
|-------|----------------|------------------|
| `title` | `z.string().trim().min(1, ...)` | `"El título es obligatorio"` |
| `description` | `z.string().trim().min(1, ...)` | `"La descripción es obligatoria"` |
| `date` | `z.string().min(1, ...).refine(validDate)` | `"La fecha es obligatoria"` / `"Ingresá una fecha válida"` |
| `price` | `z.number({ message: ... }).min(0, ...)` | `"Ingresá un precio válido"` / `"El precio no puede ser negativo"` |
| `availableTickets` | `z.number({ message: ... }).int(...).min(0, ...)` | `"Ingresá una cantidad válida"` / `"Debe ser un número entero"` / `"No puede ser negativo"` |
| `posterUrl` | `z.string().trim().refine(emptyOrValidUrl)` | `"Ingresá una URL válida (ej. https://...)"` |
