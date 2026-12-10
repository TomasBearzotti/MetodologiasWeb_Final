# Implementation Plan: Template Base Limpio del Repositorio

**Branch**: `001-clean-base-template` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-clean-base-template/spec.md`

## Summary

Preparar el repositorio (`frontend` y `backend`) como un template base limpio para iniciar proyectos nuevos con Spec Kit, eliminando por completo las entidades y lógica del dominio académico anterior (`Student`, `Subject`, vistas administrativas/detalle/chat/auth acopladas, herramientas de agente del dominio viejo y scripts de demo/check) mientras se conserva intacta la infraestructura arquitectónica documentada en `mdClases`. En el backend, la infraestructura transversal (conexión a MongoDB, Better Auth y scaffolding de agente LangChain) queda desacoplada/aislada para reactivación futura, permitiendo que el servidor arranque sin credenciales externas y responda correctamente en `GET /health`. En el frontend, se conserva la configuración de Vite + React + TypeScript + Tailwind + Redux/RTK Query + Axios + React Router + Layout base, dejando activa únicamente una vista `Home` limpia y funcional junto con el manejo de `NotFound`.

## Technical Context

**Language/Version**: TypeScript ~6.0.2 (frontend) / TypeScript ^7.0.2 (backend), Node.js ESM (`"type": "module"` en ambos paquetes)  
**Primary Dependencies**:
- Frontend: React 19, Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/vite`), Axios, Redux Toolkit + RTK Query, React Hook Form, Zod 4, Better Auth client (`better-auth/react`), Oxlint, Prettier
- Backend: Express 5, Mongoose 9 / MongoDB driver 7, Zod 4, Better Auth (`better-auth`, `@better-auth/mongo-adapter`), LangChain (`langchain`, `@langchain/core`, `@langchain/groq`), `dotenv`, `tsx`

**Storage**: MongoDB vía Mongoose (módulo `backend/src/config/db.ts` conservado y desacoplado del arranque obligatorio del servidor hasta que el nuevo proyecto requiera persistencia)  
**Testing**: Validación mediante compilación estricta (`npm run build` / `tsc -b` en frontend y `tsc -p tsconfig.json` en backend), linter (`npm run lint` en frontend), verificación de arranque en desarrollo (`npm run dev`), prueba HTTP a `GET /health`, verificación visual/HTTP de la ruta raíz del frontend, búsqueda de referencias residuales y verificación de integridad de `mdClases`  
**Target Platform**: Aplicación web full-stack en entorno local de desarrollo (Windows / Linux / macOS) con soporte para despliegue estándar (Render Static Site + Web Service, según `mdClases/clase13.md`)  
**Project Type**: Web application (monorepo simple con carpetas `frontend/` y `backend/`, más documentación `mdClases/`)  
**Performance Goals**: Arranque en modo desarrollo (`dev`) de ambos servicios en menos de 15 segundos; respuesta inmediata en `GET /health`  
**Constraints**:
- `mdClases/` debe permanecer 100% intacta (sin cambios en ningún archivo)
- Cero referencias a entidades del dominio anterior (`student`/`students`/`estudiante`/`estudiantes`, `subject`/`subjects`/`materia`/`materias`) en `frontend/` y `backend/`
- Cero imports huérfanos, cero errores de TypeScript y cero errores en ejecución
- No agregar dependencias nuevas ni eliminar la arquitectura base enseñada en clase

**Scale/Scope**: Limpieza y desacoplamiento de ~34 archivos fuente actuales en `frontend/src` y `backend/src` + configuración básica (`package.json`, `index.html`, `.env.example`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Estado de `.specify/memory/constitution.md`**: El archivo contiene únicamente la plantilla por defecto sin principios ratificados específicos del proyecto.
- **Compuertas aplicadas para esta feature**:
  1. **Integridad de referencia (`mdClases`)**: Ningún archivo de `mdClases/` puede ser modificado, movido ni eliminado. -> **PASS**
  2. **Separación infraestructura vs. dominio**: Toda pieza base documentada en `mdClases` se conserva limpia y desacoplada; toda pieza del dominio anterior (`Student`, `Subject`) se elimina sin dejar residuos. -> **PASS**
  3. **Compilación y ejecución limpia**: `frontend` y `backend` deben pasar `build` y levantar en `dev` sin requerir servicios externos configurados para las rutas base (`/` y `/health`). -> **PASS**
- **Re-evaluación post-Phase 1**: Todos los artefactos de diseño (`research.md`, `data-model.md`, `contracts/health-api.md`, `quickstart.md`) cumplen con las tres compuertas sin excepciones ni violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/001-clean-base-template/
├── plan.md                  # Este archivo (/speckit-plan)
├── research.md              # Decisiones de clasificación y desacoplamiento (Phase 0)
├── data-model.md            # Inventario de tipos base conservados y entidades eliminadas (Phase 1)
├── quickstart.md            # Guía ejecutable de validación de punta a punta (Phase 1)
├── contracts/
│   └── health-api.md        # Contrato de GET /health y montaje base de /api/v1 (Phase 1)
└── checklists/
    └── requirements.md      # Checklist de calidad de la especificación
```

### Source Code (repository root)

Estructura objetivo tras la limpieza:

```text
mdClases/                        # INTACTA (referencia arquitectónica)
├── clase1.md ... clase14.md

backend/
├── .env.example                 # Variables base comentadas para reactivación futura
├── package.json                 # Nombre neutro; scripts dev/build/start (sin agent:check roto)
├── tsconfig.json                # Conservado intacto
└── src/
    ├── server.ts                # Express 5 + /health + /api/v1 + manejo de errores base (DB/Auth desacoplados)
    ├── config/
    │   └── db.ts                # Conexión/desconexión MongoDB (conservado, listo para reactivar)
    ├── lib/
    │   ├── auth.ts              # Factory/inicialización perezosa de Better Auth (aislada, sin fallar al importar)
    │   ├── escape-regex.ts      # Utilidad base conservada
    │   └── is-duplicate-key-error.ts # Utilidad base conservada
    ├── middlewares/
    │   ├── auth.middleware.ts   # authMiddleware y requireRole (actualizado a factory/instancia aislada)
    │   ├── error.middleware.ts  # Manejo centralizado de errores HTTP (nuevo/formalizado como middleware base)
    │   └── validate.ts          # validateBody con Zod (conservado)
    ├── routes/
    │   └── index.ts             # Router v1 vacío y listo para montar futuras entidades
    ├── types/
    │   ├── auth.types.ts        # Tipos base de sesión/roles (conservado)
    │   └── pagination.types.ts  # Tipos genéricos de paginación (conservado)
    └── agent/                   # Infraestructura LangChain desacoplada y sin tools de dominio viejo (opcional/aislada)
        ├── llm.ts               # Configuración perezosa del modelo Groq (sin fallar sin API key al importar)
        ├── context.ts           # Schema de contexto de usuario genérico
        ├── prompts.ts           # System prompt placeholder neutro
        ├── agent.ts             # streamAgent desacoplado (inicialización perezosa)
        └── tools/
            ├── index.ts         # Array vacío de tools tipado, listo para nuevas herramientas
            └── without-nulls.ts # Utilidad genérica conservada

frontend/
├── .oxlintrc.json               # Conservado intacto
├── .prettierrc                  # Conservado intacto
├── index.html                   # Título neutro del template
├── package.json                 # Conservado intacto (scripts dev/build/lint/preview)
├── tsconfig.json                # Conservado intacto
├── tsconfig.app.json            # Conservado intacto
├── tsconfig.node.json           # Conservado intacto
├── vite.config.ts               # Conservado intacto (proxy /api -> localhost:3000)
├── public/                      # Conservado intacto
└── src/
    ├── index.css                # Estilos base Tailwind + tema brand (conservado)
    ├── main.tsx                 # StrictMode + Redux Provider + RouterProvider (conservado)
    ├── layouts/
    │   └── Layout.tsx           # Layout general limpio y neutro (sin enlaces ni título del dominio viejo)
    ├── lib/
    │   ├── api.ts               # Cliente Axios /api/v1 + getErrorMessage (conservado)
    │   ├── auth-client.ts       # Cliente Better Auth listo para reactivar (conservado)
    │   └── sse.ts               # Utilidad de streaming SSE genérica (conservada)
    ├── pages/
    │   ├── Home.tsx             # Única vista Home/placeholder limpia y funcional
    │   └── NotFound.tsx         # Manejo limpio de ruta no encontrada (sin referencia a dominio viejo)
    ├── router/
    │   ├── index.tsx            # Rutas limpias: `/` -> Home dentro de Layout, `*` -> NotFound
    │   └── ProtectedRoute.tsx   # Guard genérico conservado y listo para reactivar rutas privadas
    ├── store/
    │   ├── api.ts               # baseApi de RTK Query con axiosBaseQuery sin endpoints de dominio viejo
    │   └── index.ts             # configureStore + hooks tipados useAppSelector/useAppDispatch
    └── types/
        └── auth.ts              # Tipos genéricos de rol/usuario base (conservado para ProtectedRoute)
```

**Structure Decision**: Se mantiene la arquitectura de dos aplicaciones independientes (`frontend/` y `backend/`) más la carpeta de referencia `mdClases/`, exactamente como fue construida durante el curso. Se eliminan por completo los directorios y archivos de dominio anterior (`backend/src/models/`, `backend/src/controllers/`, `backend/src/services/`, `backend/src/schemas/`, `backend/src/routes/students.routes.ts`, `backend/src/routes/subjects.routes.ts`, `backend/src/routes/agent.routes.ts`, `backend/src/agent/tools/students.tools.ts`, `backend/src/agent/tools/subjects.tools.ts`, `backend/src/demo.ts`, `backend/scripts/agent-check.ts`, `frontend/src/components/`, `frontend/src/schemas/`, `frontend/src/types/student.ts`, y las páginas `Admin.tsx`, `Chat.tsx`, `Login.tsx`, `Profile.tsx`, `Register.tsx`, `Sessions.tsx`, `StudentDetail.tsx`).

## Complexity Tracking

No hay violaciones de constitución que justificar. Todas las decisiones reducen complejidad y acoplamiento respecto al estado actual del repositorio.
