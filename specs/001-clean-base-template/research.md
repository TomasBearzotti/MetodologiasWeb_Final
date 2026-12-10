# Research & Architectural Decisions: Template Base Limpio del Repositorio

**Feature**: `001-clean-base-template`  
**Date**: 2026-12-10

## 1. Clasificación de infraestructura base vs. dominio anterior usando `mdClases`

- **Decision**: Tomar `mdClases/clase1.md` a `mdClases/clase14.md` como mapa de arquitectura base y eliminar todo artefacto perteneciente al dominio académico (`Student` / `Subject`), conservando únicamente las piezas de infraestructura reutilizables.
- **Rationale**:
  - `clase1`–`clase3` establecen TypeScript, Express, MongoDB/Mongoose, middlewares y utilidades base.
  - `clase7` establece el setup del frontend (Vite + React + TypeScript + Tailwind + Axios).
  - `clase9` establece React Router (`createBrowserRouter`, `Layout`, `ProtectedRoute`, `NotFound`).
  - `clase10` establece formularios con React Hook Form + Zod y validación en backend (`validateBody`).
  - `clase11` establece estado global con Redux Toolkit + RTK Query (`axiosBaseQuery`, `configureStore`, hooks tipados).
  - `clase13` establece Better Auth (`lib/auth.ts`, `auth.middleware.ts`, `auth-client.ts`, proxy de Vite `/api`).
  - `clase14` establece el scaffolding de agente LLM con LangChain + Groq + SSE (`agent/`, `lib/sse.ts`).
  - En cambio, `Student`, `Subject`, sus modelos, servicios, controladores, rutas, schemas, componentes (`StudentCard`, `StudentForm`), herramientas (`students.tools.ts`, `subjects.tools.ts`), vistas específicas (`StudentDetail`, `Admin`, `Chat`, `Login`, `Register`, `Profile`, `Sessions`) y scripts de prueba (`demo.ts`, `scripts/agent-check.ts`) pertenecen al caso de estudio anterior o a pantallas que exceden la única vista `Home` limpia solicitada.
- **Alternatives considered**:
  - *Eliminar también Better Auth, Redux y LangChain*: Rechazado porque la especificación exige conservar intacta la arquitectura, configuraciones y patrones construidos en clase y dejar la infraestructura desacoplada lista para reactivar.
  - *Conservar páginas de Login/Register/Profile/Chat*: Rechazado porque el requisito explícito del frontend indica dejar únicamente una vista Home/placeholder limpia y funcional (más `NotFound` del enrutador), eliminando el resto de las páginas.

## 2. Desacoplamiento del arranque del Backend para que `/health` funcione sin credenciales externas

- **Decision**:
  - En `backend/src/server.ts`, desacoplar la llamada obligatoria a `connectMongoDB()` y el montaje automático de `auth` en el arranque por defecto, dejando un punto claro y documentado (o activación condicional por configuración) para reactivar MongoDB y Better Auth cuando el nuevo proyecto los necesite.
  - Refactorizar `backend/src/lib/auth.ts` y `backend/src/agent/llm.ts` / `backend/src/agent/agent.ts` para usar inicialización perezosa (`getAuth()`, `getLlm()`, `getAgent()`) en lugar de ejecutar `requireEnv(...)` o `new MongoClient(...)` / `new ChatGroq(...)` al nivel superior del módulo.
  - Agregar un middleware base de manejo de errores (`backend/src/middlewares/error.middleware.ts`) y montarlo en `server.ts` junto con `GET /health` y `/api/v1`.
- **Rationale**:
  - Actualmente, `lib/auth.ts` lanza una excepción apenas se importa si falta `MONGODB_URI`, `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID` o `GITHUB_CLIENT_SECRET`, y `server.ts` aborta el proceso si `connectMongoDB()` falla.
  - Con inicialización perezosa y arranque desacoplado, `npm run build` y `npm run dev` en `backend` funcionan inmediatamente en cualquier máquina limpia (incluso sin `.env` completo ni MongoDB levantado), `GET /health` responde `200 OK`, y toda la infraestructura de MongoDB, Better Auth y LangChain sigue compilando y lista para reactivarse en futuras iteraciones.
- **Alternatives considered**:
  - *Comentar todo el código de `auth.ts` y `db.ts`*: Rechazado porque el código comentado deja de ser verificado por el compilador TypeScript y puede quedar obsoleto o roto silenciosamente.
  - *Exigir `.env` y MongoDB activos para levantar `dev`*: Rechazado porque incumple el requisito de dejar la infraestructura desacoplada/aislada con `/health` funcionando desde el inicio.

## 3. Limpieza de RTK Query y Redux Store en Frontend

- **Decision**: Renombrar/refactorizar `frontend/src/store/api.ts` de `studentsApi` a una `baseApi` genérica (`reducerPath: "api"`, `tagTypes: []`, `endpoints: () => ({})`) conservando `axiosBaseQuery` y el patrón de `injectEndpoints` de RTK Query, y actualizar `frontend/src/store/index.ts` para registrar `baseApi`.
- **Rationale**: Mantiene 100% operativa la arquitectura de Redux Toolkit + RTK Query vista en `clase11.md` (incluyendo el adaptador `axiosBaseQuery` que reutiliza la instancia `api` de Axios y `getErrorMessage`) sin ninguna referencia a estudiantes ni endpoints del dominio anterior.
- **Alternatives considered**:
  - *Eliminar `store/` completo*: Rechazado porque se perdería el setup de estado global y RTK Query documentado en `clase11.md`.

## 4. Limpieza de Layout, Router y Páginas en Frontend

- **Decision**:
  - `frontend/src/router/index.tsx`: Montar `Layout` en `/`, con `index: true` renderizando `<Home />` directamente (eliminando la redirección obligatoria a `/login`) y `{ path: "*", element: <NotFound /> }`.
  - `frontend/src/layouts/Layout.tsx`: Dejar un layout general limpio con cabecera neutra (sin título "Estudiantes", sin enlace a `/chat` ni llamada activa a `useSession()`/`/api/auth/get-session` que generaría errores de red cuando Better Auth está desacoplado en backend).
  - `frontend/src/pages/Home.tsx`: Reemplazar por una vista Home/placeholder limpia y funcional lista para comenzar el nuevo proyecto.
  - `frontend/src/pages/NotFound.tsx`: Asegurar que el enlace de regreso apunte a `/` (en lugar de `/home` o rutas eliminadas) y no mencione entidades anteriores.
  - Conservar `frontend/src/router/ProtectedRoute.tsx`, `frontend/src/lib/auth-client.ts`, `frontend/src/lib/sse.ts` y `frontend/src/types/auth.ts` limpios y compilando sin errores para reactivación futura.
- **Rationale**: Evita requests fallidos a `/api/auth/get-session` o `/api/v1/students` al abrir el frontend limpio, ofrece una experiencia impecable desde el primer segundo y preserva todas las piezas reutilizables de `mdClases`.
- **Alternatives considered**:
  - *Dejar `useSession()` montado en `Layout.tsx`*: Rechazado porque, con Better Auth desacoplado en el backend, generaría errores HTTP 404/500 en consola del navegador al cargar la página Home.

## 5. Limpieza de Scripts, Metadatos y Configuración

- **Decision**:
  - Eliminar `backend/src/demo.ts` y `backend/scripts/agent-check.ts`, y remover el script `"agent:check"` de `backend/package.json`.
  - Actualizar `"name"` en `backend/package.json` a `"backend"` (en lugar de `"daw"`) si no rompe nada, y mantener `frontend/index.html` con un título neutro (por ejemplo `"App Template"` o `"Proyecto Base"`).
  - Limpiar comentarios específicos de "estudiantes/materias" en archivos conservados (`Layout.tsx`, `store/api.ts`, `agent/prompts.ts`, `agent/tools/index.ts`, `backend/.env.example`) sin tocar `mdClases/`.
- **Rationale**: Garantiza cumplimiento estricto de FR-009 (cero referencias residuales al dominio anterior ni scripts rotos).
- **Alternatives considered**:
  - *Dejar `scripts/agent-check.ts`*: Rechazado porque depende del agente y preguntas hardcodeadas sobre estudiantes y materias.
