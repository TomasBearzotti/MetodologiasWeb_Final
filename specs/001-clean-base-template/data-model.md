# Data Model & Type Inventory: Template Base Limpio del Repositorio

**Feature**: `001-clean-base-template`  
**Date**: 2026-12-10

## Resumen

Esta feature **no introduce nuevas entidades de negocio persistidas**; su objetivo es precisamente remover las entidades del dominio anterior y dejar únicamente los contratos de tipos genéricos y de infraestructura base listos para un nuevo dominio.

## Entidades eliminadas (Dominio anterior)

| Entidad | Ubicación eliminada (Backend) | Ubicación eliminada (Frontend) | Motivo |
|---------|--------------------------------|--------------------------------|--------|
| `Student` | `models/Student.ts`, `controllers/students.controller.ts`, `services/students.service.ts`, `routes/students.routes.ts`, `schemas/student.schema.ts`, `agent/tools/students.tools.ts` | `types/student.ts`, `schemas/student.schema.ts`, `components/StudentCard.tsx`, `components/admin/StudentForm.tsx`, `pages/StudentDetail.tsx`, `pages/Admin.tsx` | Pertenece al dominio académico anterior |
| `Subject` | `models/Subject.ts`, `controllers/subjects.controller.ts`, `services/subjects.service.ts`, `routes/subjects.routes.ts`, `schemas/subject.schema.ts`, `agent/tools/subjects.tools.ts` | — | Pertenece al dominio académico anterior |
| Flujos de páginas acopladas | `controllers/agent.controller.ts`, `routes/agent.routes.ts`, `schemas/agent.schema.ts`, `demo.ts`, `scripts/agent-check.ts` | `pages/Chat.tsx`, `pages/Login.tsx`, `pages/Register.tsx`, `pages/Profile.tsx`, `pages/Sessions.tsx`, `schemas/auth.schema.ts` | Vistas y endpoints activos del proyecto anterior que no forman parte de la vista Home limpia inicial |

## Tipos e Interfaces Base Conservados (Infraestructura)

### 1. `HealthResponse` (Backend — `GET /health`)
- `status`: `"ok"`
- `uptimeSeconds`: `number` (tiempo activo del proceso en segundos)
- `timestamp`: `string` (ISO-8601)

### 2. `PaginatedResult<T>` / `PaginationParams` (Backend — `src/types/pagination.types.ts`)
- Tipos genéricos reutilizables para listados paginados de futuras entidades de negocio.
- Sin acoplamiento a ningún modelo concreto.

### 3. `UserRole` y extensión de `Express.Request` (Backend — `src/types/auth.types.ts`; Frontend — `src/types/auth.ts`)
- `UserRole`: roles genéricos base (`"user" | "admin"`) utilizados por `authMiddleware`, `requireRole` y `ProtectedRoute`.
- Conservados para reactivar autenticación y autorización sin redefinir contratos base.

### 4. `AgentContext` / `AgentEvent` (Backend — `src/agent/context.ts`, `src/agent/agent.ts`)
- Contrato genérico de contexto de usuario (`id`, `email`, `role`) y eventos de streaming (`token`, `tool`) desacoplado de herramientas específicas del dominio anterior.
