# EventPass — Cartelera de Eventos, Recitales y Teatros

Aplicación web full stack para explorar y administrar una **cartelera de eventos, recitales, artistas y recintos/salas**, desarrollada como Trabajo Práctico Final de la asignatura **Metodologías y Desarrollos Web** (Turno Mañana — UAI 2026, docente Tomás Arias Karle).

---

## URLs Desplegadas

| Servicio                              | URL                                               |
| ------------------------------------- | ------------------------------------------------- |
| **Frontend (Cloudflare Pages)**       | https://eventpass.zotti.com.ar                    |
| **Documentación API (Swagger 2.0)**   | https://eventpass.zotti.com.ar/api/docs           |
| **Especificación JSON (Swagger 2.0)** | https://eventpass.zotti.com.ar/api/docs.json      |
| **Backend Health Check (Render)**     | https://metodologiasweb-final.onrender.com/health |

> **Nota:** El backend corre en Render Free Tier; la primera petición tras ~15 minutos de inactividad puede demorar ~30–50 segundos en despertar.

---

## Descripción Funcional

- **Vista pública:** cualquier visitante puede recorrer la cartelera de eventos activos (`/`), artistas (`/artists`) y recintos (`/venues`) con sus vistas de detalle, imágenes alojadas en Cloudflare R2, búsqueda por texto y paginación (`?page=&limit=`), además de consultar el **Asistente IA** flotante sobre datos reales de la base.
- **Usuarios autenticados (`user`):** pueden registrarse (recibiendo automáticamente rol `user`), iniciar sesión con email/contraseña, Google o GitHub y cerrar sesión con persistencia en MongoDB. Ante intentos de escritura reciben `403` y no pueden acceder a `/admin`.
- **Administradores (`admin`):** acceden al panel protegido `/admin` para realizar el ABM completo (alta, edición, baja lógica con reactivación y baja física con modal de confirmación) sobre **Eventos**, **Artistas** y **Recintos**, subir imágenes a Cloudflare R2 (desde archivo o URL) y gestionar **Usuarios, Roles y Sesiones Activas** (`/admin/users`).

---

## Integrantes y Reparto de Modelos

| Integrante          | Modelo / Recurso               | Requisitos Opcionales Implementados                                                                                                                                                                                                               |
| ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tomás Bearzotti** | **`events`** (`/api/events`)   | Paginación + buscador (`events`), base Cloudflare R2 + `posterUrl`, base Swagger 2.0 + `events`/`uploads`/`agent`, OAuth Google/GitHub, Panel de usuarios y sesiones, base Agente LLM (LangChain + Gemini) + tools de `events` y chat en frontend |
| **Franco Rossetti** | **`artists`** (`/api/artists`) | Paginación + buscador (`artists`), integración Cloudflare R2 (`photoUrl`), Swagger 2.0 (`artists`), tools de `artists` en el Agente LLM                                                                                                           |
| **Luca Borghi**     | **`venues`** (`/api/venues`)   | Paginación + buscador (`venues`), integración Cloudflare R2 (`photoUrl`), Swagger 2.0 (`venues`), tools de `venues` en el Agente LLM                                                                                                              |

---

## Stack Tecnológico y Arquitectura

### Stack

- **Backend:** Node.js, Express 5, TypeScript, Mongoose, Zod, Better Auth, Multer, AWS SDK S3 (Cloudflare R2), LangChain + Google Gemini (`@langchain/google-genai`), Swagger UI Express (Swagger 2.0).
- **Base de Datos:** MongoDB Atlas (NoSQL en la nube).
- **Frontend:** React 19, Vite, TypeScript, React Router 7, React Hook Form + Zod, Redux Toolkit + RTK Query, Tailwind CSS, React Markdown.
- **Almacenamiento de Imágenes:** Cloudflare R2 (persistiendo únicamente la URL pública en MongoDB).
- **Despliegue:** Backend en **Render** (Web Service) y Frontend en **Cloudflare Pages** con dominio propio (`eventpass.zotti.com.ar`).

### Arquitectura

El repositorio sigue una estructura de monorepo (`backend/` + `frontend/`):

```text
MetodologiasWeb_Final/
├── backend/
│   ├── scripts/           # Seed idempotente (usuarios + 3 modelos) y migración de imágenes a R2
│   └── src/
│       ├── agent/         # Agente LangChain + Gemini (llm, prompts y tools modulares)
│       ├── config/        # Conexión a MongoDB Atlas
│       ├── controllers/   # Controladores REST (events, artists, venues, uploads, agent)
│       ├── docs/          # Especificación modular Swagger 2.0 (/api/docs)
│       ├── lib/           # Better Auth y utilidades compartidas
│       ├── middlewares/   # authMiddleware, optionalAuthMiddleware, requireRole, validateBody, errorMiddleware
│       ├── models/        # Modelos Mongoose (Event, Artist, Venue)
│       ├── routes/        # Routers montados bajo /api
│       ├── schemas/       # Esquemas Zod de validación (body y query)
│       └── services/      # Lógica de negocio y servicio Cloudflare R2
└── frontend/
    ├── functions/api/     # Cloudflare Pages Function proxy (/api/* -> Render, mismo origen sin CORS)
    └── src/
        ├── components/    # Componentes reutilizables (Pagination, ListControlsBar, ImageUpload, ConfirmModal, AgentChatWidget)
        ├── layouts/       # Layout público (Navbar + Chat) y AdminLayout
        ├── pages/         # Vistas públicas (Home, Artists, Venues, detalles, Auth) y panel /admin/*
        ├── router/        # React Router + ProtectedRoute (auth y rol admin)
        ├── schemas/       # Esquemas Zod para React Hook Form
        └── store/         # Redux Toolkit + RTK Query (eventsApi, artistsApi, venuesApi, uploadsApi, agentApi)
```

Tanto en desarrollo (proxy de Vite en `frontend/vite.config.ts`) como en producción (Cloudflare Pages Function en `frontend/functions/api/[[path]].ts`), todas las llamadas `/api/*` se proxean bajo el **mismo origen** del frontend, manteniendo las cookies de sesión de Better Auth como _first-party_ sin necesidad de CORS.

---

## Requisitos Previos e Instalación Local

### Requisitos

- **Node.js** v20 o superior (desarrollado con Node.js 24) y **npm**.
- Una instancia de **MongoDB Atlas** (o MongoDB local).
- Opcional según módulos a probar: credenciales de **Google/GitHub OAuth**, bucket **Cloudflare R2** y clave **Gemini API**.

### Pasos de instalación

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/TomasBearzotti/MetodologiasWeb_Final.git
   cd MetodologiasWeb_Final
   ```

2. **Configurar variables de entorno del backend:**

   ```bash
   cp backend/.env.example backend/.env
   ```

   Completar en `backend/.env` al menos `MONGODB_URI`, `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL=http://localhost:5173`.
   Para generar un `BETTER_AUTH_SECRET` seguro:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

3. **Instalar dependencias:**

   ```bash
   npm install --prefix backend
   npm install --prefix frontend
   ```

4. **Cargar datos de ejemplo y usuarios de prueba (idempotente):**

   ```bash
   npm run --prefix backend seed
   ```

5. **Ejecutar en modo desarrollo (en dos terminales):**

   ```bash
   # Terminal 1 — Backend (http://localhost:3000)
   npm run --prefix backend dev

   # Terminal 2 — Frontend (http://localhost:5173, proxea /api -> :3000)
   npm run --prefix frontend dev
   ```

### Scripts útiles

- `npm run --prefix backend build` / `npm run --prefix frontend build`: compilan ambos proyectos para producción.
- `npm run --prefix backend seed`: crea los usuarios de prueba (`admin` y `user`) y siembra eventos, artistas y recintos sin duplicar registros existentes.
- `npm run --prefix backend migrate:images`: migra pósters de eventos con URLs externas al bucket de Cloudflare R2.

---

## Variables de Entorno

### Backend (`backend/.env` / Render Environment)

| Variable                      | Obligatoria | Descripción                                                                                       |
| ----------------------------- | ----------- | ------------------------------------------------------------------------------------------------- |
| `PORT`                        | No          | Puerto HTTP del backend (default `3000`; en Render se inyecta automáticamente)                    |
| `NODE_ENV`                    | No          | Entorno de ejecución (`development` \| `production`)                                              |
| `MONGODB_URI`                 | Sí          | Cadena de conexión a MongoDB Atlas                                                                |
| `BETTER_AUTH_SECRET`          | Sí          | Clave secreta para firmar cookies/sesiones de Better Auth                                         |
| `BETTER_AUTH_URL`             | Sí          | URL pública del frontend (local: `http://localhost:5173`; prod: `https://eventpass.zotti.com.ar`) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No          | Orígenes adicionales permitidos separados por coma (ej. previews de Cloudflare Pages)             |
| `GOOGLE_CLIENT_ID`            | Opcional    | Client ID de OAuth 2.0 de Google Cloud Console                                                    |
| `GOOGLE_CLIENT_SECRET`        | Opcional    | Client Secret de OAuth 2.0 de Google Cloud Console                                                |
| `GITHUB_CLIENT_ID`            | Opcional    | Client ID de GitHub OAuth App                                                                     |
| `GITHUB_CLIENT_SECRET`        | Opcional    | Client Secret de GitHub OAuth App                                                                 |
| `GEMINI_API_KEY`              | Opcional    | API key de Google AI Studio para el Agente LLM (inicialización perezosa)                          |
| `LLM_MODEL`                   | No          | Modelo Gemini con tool calling (default `gemini-2.5-flash`)                                       |
| `R2_ACCOUNT_ID`               | Opcional    | Account ID de Cloudflare para el endpoint S3 de R2 (inicialización perezosa)                      |
| `R2_ACCESS_KEY_ID`            | Opcional    | Access Key ID del token R2 con permisos _Object Read & Write_                                     |
| `R2_SECRET_ACCESS_KEY`        | Opcional    | Secret Access Key del token R2                                                                    |
| `R2_BUCKET_NAME`              | Opcional    | Nombre del bucket en Cloudflare R2                                                                |
| `R2_PUBLIC_URL`               | Opcional    | URL pública base del bucket (ej. `https://media.eventpass.zotti.com.ar`)                          |

### Frontend (Cloudflare Pages Environment)

| Variable      | Obligatoria  | Descripción                                                                                                                      |
| ------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_URL` | Sí (en prod) | URL base del backend en Render usada por `frontend/functions/api/[[path]].ts` (ej. `https://metodologiasweb-final.onrender.com`) |

---

## Usuarios de Prueba

Cargados mediante `npm run --prefix backend seed` tanto en local como en producción:

| Rol         | Email                 | Contraseña   | Acceso                                                                               |
| ----------- | --------------------- | ------------ | ------------------------------------------------------------------------------------ |
| **`admin`** | `admin@eventpass.com` | `Admin1234!` | Acceso completo a `/admin` (ABM de eventos, artistas, recintos, usuarios y sesiones) |
| **`user`**  | `user@eventpass.com`  | `User1234!`  | Solo vista pública; recibe `403` ante escritura y no accede a `/admin`               |

---

## Tabla de Endpoints Principales

La especificación interactiva completa en **Swagger 2.0** está disponible en `/api/docs`.

| Recurso      | Método                    | Ruta                                | Acceso                                   | Descripción                                                                                                        |
| ------------ | ------------------------- | ----------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Health**   | `GET`                     | `/health` y `/api/health`           | Público                                  | Estado operativo del servidor, uptime y timestamp                                                                  |
| **Docs**     | `GET`                     | `/api/docs` y `/api/docs.json`      | Público                                  | Interfaz Swagger UI y especificación Swagger 2.0 cruda                                                             |
| **Auth**     | `ALL`                     | `/api/auth/*`                       | Público / Sesión                         | Registro, login email/password, OAuth Google/GitHub, logout y gestión admin de usuarios/sesiones (Better Auth)     |
| **Events**   | `GET`                     | `/api/events`                       | Público                                  | Listado paginado (`?page=&limit=&search=&includeInactive=`)                                                        |
| **Events**   | `GET`                     | `/api/events/:id`                   | Público                                  | Detalle de un evento                                                                                               |
| **Events**   | `POST` / `PUT` / `DELETE` | `/api/events` y `/api/events/:id`   | `admin`                                  | Alta, edición y baja lógica (`?mode=soft`) o física (`?mode=hard`)                                                 |
| **Artists**  | `GET`                     | `/api/artists` y `/api/artists/:id` | Público                                  | Listado paginado con filtros (`page`, `limit`, `search`, `genre`, `verified`, `sort`, `includeInactive`) y detalle |
| **Artists**  | `POST` / `PUT` / `DELETE` | `/api/artists` y `/api/artists/:id` | `admin`                                  | Alta, edición y baja lógica (`?mode=soft`) o física (`?mode=hard`)                                                 |
| **Venues**   | `GET`                     | `/api/venues` y `/api/venues/:id`   | Público (`includeInactive` solo `admin`) | Listado paginado (`page`, `limit`, `search`, `includeInactive`) y detalle                                          |
| **Venues**   | `POST` / `PUT` / `DELETE` | `/api/venues` y `/api/venues/:id`   | `admin`                                  | Alta, edición y baja lógica (`?mode=soft`) o física (`?mode=hard`)                                                 |
| **Uploads**  | `POST`                    | `/api/uploads`                      | `admin`                                  | Subida de imagen `multipart/form-data` (JPG/PNG/WebP, máx. 5 MB) a Cloudflare R2                                   |
| **Uploads**  | `POST`                    | `/api/uploads/from-url`             | `admin`                                  | Importación de imagen desde URL pública hacia Cloudflare R2                                                        |
| **Agent IA** | `POST`                    | `/api/agent/chat`                   | Público                                  | Consulta conversacional con LangChain + Gemini y tools de solo lectura (`events`, `artists`, `venues`)             |
