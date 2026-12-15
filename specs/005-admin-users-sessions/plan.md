# Implementation Plan: Panel de Administración de Usuarios, Roles y Sesiones

**Branch**: `005-admin-users-sessions` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-admin-users-sessions/spec.md`

## Summary

Implementar el panel `/admin/usuarios` (con redirección desde `/admin/sesiones`) dentro de `AdminLayout`, protegido exclusivamente para rol `admin` mediante `ProtectedRoute`, consumiendo directamente el plugin `admin()` de Better Auth a través de `authClient.admin.*` (`/api/auth/admin/*`) sin requerir endpoints custom en el backend. Incluye tabla de usuarios con cambio de rol `user` <-> `admin` y bloqueo de auto-degradación en UI y lógica, panel de sesiones activas del usuario seleccionado (estado, ID, IP/User-Agent, creación y expiración) y revocación puntual o masiva protegida por el componente reutilizable `ConfirmModal`.

## Technical Context

**Language/Version**: TypeScript ~6.0.2, React 19.2, ESM (`"type": "module"`)  
**Primary Dependencies**:
- `better-auth/react` + `better-auth/client/plugins` (`adminClient()`, ya configurado en `frontend/src/lib/auth-client.ts`)
- `react-router` (v7 data router)
- `tailwindcss` v4, `oxlint`, `prettier`
- Backend: `better-auth` con `plugins: [admin()]` ya montado en `app.all("/api/auth/*splat", ...)` (cero endpoints custom requeridos)

**Storage**: MongoDB Atlas gestionado por Better Auth (`user` y `session`)  
**Testing**: Compilación estricta (`npm run build`), linter (`npm run lint`), prueba en vivo de los endpoints `/api/auth/admin/list-users`, `/api/auth/admin/list-user-sessions`, `/api/auth/admin/set-role` y verificación de los flujos de UI descritos en `quickstart.md`  
**Target Platform**: Navegadores web modernos (escritorio y móvil responsivo)  
**Project Type**: Frontend SPA dentro de `frontend/` integrado con Better Auth en `backend/`  
**Performance Goals**: Listado de usuarios y sesiones con refresco inmediato tras cada mutación (< 2s)  
**Constraints**:
- Impedir en UI y lógica que el administrador autenticado se quite el rol `admin` a sí mismo
- Reutilizar `frontend/src/components/ConfirmModal.tsx` antes de toda revocación puntual o masiva
- Sin crear endpoints custom innecesarios en backend (usar `/api/auth/admin/*` nativo de Better Auth)
- Sin agregar dependencias nuevas

**Scale/Scope**: 1 nueva página (`AdminUsers.tsx`), 1 componente de panel de sesiones (`UserSessionsPanel.tsx`), actualización de `AdminLayout.tsx`, `router/index.tsx` y tipos en `types/auth.ts`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: Plantilla por defecto sin principios adicionales.
- **Compuertas aplicadas**:
  1. **Cero duplicación de backend**: Se usa el plugin `admin()` ya instalado y montado en `/api/auth/*`. -> **PASS**
  2. **Reutilización de componentes**: Se reutiliza `ConfirmModal`, `ProtectedRoute`, `AdminLayout` y `formatEventDate`. -> **PASS**
  3. **Seguridad contra auto-degradación**: Validación doble (UI deshabilitada + guarda en handler) comparando `targetUser.id === currentUser.id`. -> **PASS**
- **Re-evaluación post-Phase 1**: Todos los artefactos cumplen las compuertas sin violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/005-admin-users-sessions/
├── plan.md                             # Este archivo (/speckit-plan)
├── research.md                         # Decisiones técnicas y firmas Better Auth (Phase 0)
├── data-model.md                       # Tipos ManagedUser y UserSessionItem (Phase 1)
├── quickstart.md                       # Guía de validación E2E (Phase 1)
├── contracts/
│   └── admin-auth-api.md               # Contratos de authClient.admin.* y rutas (Phase 1)
└── checklists/
    └── requirements.md                 # Checklist de calidad de la especificación
```

### Source Code (repository root)

```text
frontend/src/
├── types/
│   └── auth.ts                         # Agrega ManagedUser y UserSessionItem
├── components/
│   ├── ConfirmModal.tsx                # Reutilizado sin cambios para revocación puntual/masiva
│   └── admin/
│       └── UserSessionsPanel.tsx       # Panel/tabla de sesiones del usuario seleccionado + acciones de revocación
├── layouts/
│   └── AdminLayout.tsx                 # Agrega enlace "Usuarios y Sesiones" -> /admin/usuarios
├── pages/
│   └── admin/
│       └── AdminUsers.tsx              # Tabla de usuarios, selector de rol con bloqueo self-demote, feedback y UserSessionsPanel
└── router/
    └── index.tsx                       # Agrega /admin/usuarios y redirect /admin/sesiones -> /admin/usuarios
```

**Structure Decision**: Toda la funcionalidad vive en `frontend/src/` aprovechando los endpoints nativos de Better Auth `admin()` ya expuestos en `backend/src/lib/auth.ts` y `backend/src/server.ts`.

## Complexity Tracking

No hay violaciones de constitución que justificar.
