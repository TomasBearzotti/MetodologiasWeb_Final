# Plan de Trabajo Práctico Final — Cartelera de Eventos, Recitales y Teatros

**Asignatura:** Metodologías y Desarrollos Web (Turno Mañana — UAI 2026)

**Docente:** Tomás Arias Karle

**Integrantes:** Tomás, Franco y Luca

## 1. Idea General del Proyecto

Aplicación web full stack para gestionar y explorar una **cartelera de eventos, recitales y obras de teatro**.

- **Vista pública:** Cualquier visitante puede ver la cartelera de eventos activos, explorar artistas y consultar recintos/salas con sus detalles, imágenes y paginación.

- **Usuarios autenticados (`user`):** Pueden registrarse, iniciar sesión (email/contraseña y Google) y navegar el sitio, pero no tienen acceso al panel de administración (reciben `403` ante intentos de escritura).

- **Administradores (`admin`):** Acceden al panel privado `/admin` para realizar el ABM completo (alta, modificación, baja lógica y baja física con modal de confirmación) de eventos, artistas y recintos, además de gestionar usuarios, roles y sesiones activas.

- **Asistente IA (Opcional):** Un agente LLM en el frontend capaz de responder preguntas sobre la cartelera consultando los datos reales de la aplicación mediante herramientas.

### Stack Tecnológico

- **Backend:** Node.js, Express, TypeScript, Mongoose, Zod, Better Auth.

- **Base de Datos:** MongoDB Atlas (NoSQL en la nube).

- **Frontend:** React, Vite, TypeScript, React Router, React Hook Form, Zod, Redux Toolkit + RTK Query.

- **Despliegue:** Render / Vercel (Backend Web Service + Frontend Static Site).

- **Almacenamiento de imágenes (Opcional):** Amazon S3 / Cloudflare R2 (persistiendo solo la URL en MongoDB).

## 2. Reparto de Modelos (Obligatorio — Nota base: 4)

Cada integrante es responsable de **1 modelo completo** (backend + frontend + PRs propios) con al menos 4 atributos de 3 tipos distintos, validaciones Zod y baja lógica/física:

| Integrante | Modelo / Recurso               | Atributos y Tipos                                                                                                                                                                           | Baja Lógica y Física                                                            |
| ---------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Tomás**  | **`events`** (`/api/events`)   | `title` (String), `description` (String), `date` (Date), `price` (Number), `availableTickets` (Number), `posterUrl` (String), `isActive` (Boolean), `artistId` / `venueId` (ObjectId, opc.) | Lógica: `isActive: false` (cancelar/ocultar). Física: borrado definitivo en DB. |
| **Franco** | **`artists`** (`/api/artists`) | `name` (String), `genre` (String), `country` (String), `debutDate` (Date), `monthlyListeners` (Number), `isVerified` (Boolean), `photoUrl` (String), `isActive` (Boolean)                   | Lógica: `isActive: false` (ocultar artista). Física: borrado definitivo en DB.  |
| **Luca**   | **`venues`** (`/api/venues`)   | `name` (String), `address` (String), `city` (String), `capacity` (Number), `openingDate` (Date), `isAccessible` (Boolean), `photoUrl` (String), `isActive` (Boolean)                        | Lógica: `isActive: false` (recinto inactivo). Física: borrado definitivo en DB. |

## 3. Reglas de Git, Ramas y Metodología (Obligatorio para todos)

### Estructura de ramas: `main` ← `dev` ← `ramas individuales`

- **`main` (Producción — Solo Tomás):** Protegida con **GitHub Ruleset** (_Restrict updates_, _Restrict deletions_, _Block force pushes_, _Require a pull request before merging_ y bypass únicamente para _Repository admin_). Nadie hace push directo a `main`.
- **`dev` (Integración — Todo el equipo):** Rama donde se integran los avances de Tomás, Franco y Luca antes de pasar a `main`.
- **Ramas personales:** Cada integrante trabaja en su rama (`dev-tomas`, `dev-franco`, `dev-luca` o ramas por feature `feat/...` sacadas desde `dev`).

### Reglas operativas de PRs y commits

- Repositorio en GitHub creado con Tomás, Franco y Luca registrados como colaboradores.
- Configurar Ruleset en GitHub protegiendo `main` (solo Tomás puede aprobar/mergear en `main`).
- **Flujo hacia `dev`:** Cada integrante abre **Pull Requests propios** desde su rama hacia `dev` con descripción de qué se agregó/modificó y cómo verificarlo (para acreditar autoría de PRs en la nota).
- **Flujo hacia `main`:** Tomás abre el PR de `dev` → `main` y mergea usando siempre **"Create a merge commit"** (**NUNCA** _Squash and merge_, para conservar el historial de commits de Franco y Luca intacto en `main`).
- Commits chicos y descriptivos (`feat:`, `fix:`, `docs:`, `chore:`), nunca un único commit final.
- **Cero secretos versionados:** Nunca subir `.env`, credenciales de Mongo, `BETTER_AUTH_SECRET` ni claves de OAuth/S3/LLM.
- Mantener `backend/.env.example` actualizado con todas las variables sin valores reales.

## 4. Fase 0 — Base Compartida (Antes de dividir ramas)

_Responsable sugerido: Coordinado entre los 3 en un PR inicial (`chore/setup-base` → `dev` → `main`)._

- [x] Limpiar el repositorio de clase (eliminar entidades legadas como `students`/`subjects`, conservando `mdClases` e infraestructura base).
- [x] Verificar conexión a MongoDB Atlas y servidor Express + TypeScript levantando con `/health`.
- [x] Configurar Better Auth con persistencia en MongoDB (registro, login, logout y roles `user` por defecto / `admin`).
- [x] Verificar middlewares compartidos: `authMiddleware`, `requireRole("admin")` y `validateBody` (Zod).
- [x] Verificar en frontend: React Router, Redux Toolkit + RTK Query, rutas protegidas (redirección a `/login` sin sesión; bloqueo a `/admin` para rol `user`).
- [x] Implementar vistas de Login y Registro con React Hook Form + Zod (validación de campos vacíos y credenciales inválidas) y Logout con redirección a Home.
- [x] Crear componente reutilizable de **Modal de Confirmación** para eliminaciones (botones Cancelar y Confirmar).
- [x] Dejar `backend/.env.example` completo, crear la rama `dev` desde `main` y avisar al equipo para que saquen sus ramas desde `dev`.

## 5. Tareas Individuales — Núcleo Obligatorio (Base 4)

### Tomás — Modelo `events` (`/api/events`)

_Rama sugerida: `dev-tomas` (o `feat/tomas-events` → `dev`)_

**Backend:**

- [x] Crear modelo Mongoose `Event` con sus atributos y tipos (`String`, `Number`, `Date`, `Boolean`).
- [x] Crear esquemas Zod para creación y modificación (errores `400` claros).
- [x] Implementar controlador y rutas REST: `GET /api/events`, `GET /api/events/:id`, `POST /api/events`, `PUT/PATCH /api/events/:id`, `DELETE /api/events/:id`.
- [x] Implementar baja lógica (`isActive: false`) y baja física (borrado definitivo).
- [x] Proteger rutas de escritura con `authMiddleware` + `requireRole("admin")` y respetar códigos HTTP (`201`, `400`, `401`, `403`, `404`).
- [x] Agregar datos de ejemplo (seed) de eventos para que la cartelera pública nunca esté vacía.

**Frontend:**

- [x] Configurar endpoints de `events` en RTK Query.
- [x] Crear vista pública de cartelera de eventos y vista de detalle.
- [x] Crear sección de `events` en el panel `/admin` (listado, alta, edición, baja lógica y baja física con modal de confirmación).
- [x] Validar formularios de alta/edición con React Hook Form + Zod.
- [x] Verificar que los cambios del CRUD impacten inmediatamente en la vista pública.
- [x] Abrir Pull Request propio hacia `dev` con descripción y pasos de prueba (y luego integrar `dev` → `main` con merge commit).

### Franco — Modelo `artists` (`/api/artists`)

_Rama sugerida: `dev-franco` (o `feat/franco-artists` → `dev`)_

**Backend:**

- [x] Crear modelo Mongoose `Artist` con sus atributos y tipos (`String`, `Number`, `Date`, `Boolean`).
- [x] Crear esquemas Zod para creación y modificación (errores `400` claros).
- [x] Implementar controlador y rutas REST: `GET /api/artists`, `GET /api/artists/:id`, `POST /api/artists`, `PUT/PATCH /api/artists/:id`, `DELETE /api/artists/:id`.
- [x] Implementar baja lógica (`isActive: false`) y baja física (borrado definitivo).
- [x] Proteger rutas de escritura con `authMiddleware` + `requireRole("admin")` y respetar códigos HTTP (`201`, `400`, `401`, `403`, `404`).
- [x] Agregar datos de ejemplo (seed) de artistas para que la cartelera pública nunca esté vacía.

**Frontend:**

- [x] Configurar endpoints de `artists` en RTK Query.
- [x] Crear vista pública de listado de artistas y vista de detalle.
- [x] Crear sección de `artists` en el panel `/admin` (listado, alta, edición, baja lógica y baja física con modal de confirmación).
- [x] Validar formularios de alta/edición con React Hook Form + Zod.
- [x] Verificar que los cambios del CRUD impacten inmediatamente en la vista pública.
- [ ] Abrir Pull Request propio hacia `dev` con descripción y pasos de prueba.

### Luca — Modelo `venues` (`/api/venues`)

_Rama sugerida: `dev-luca` (o `feat/luca-venues` → `dev`)_

**Backend:**

- [ ] Crear modelo Mongoose `Venue` con sus atributos y tipos (`String`, `Number`, `Date`, `Boolean`).
- [ ] Crear esquemas Zod para creación y modificación (errores `400` claros).
- [ ] Implementar controlador y rutas REST: `GET /api/venues`, `GET /api/venues/:id`, `POST /api/venues`, `PUT/PATCH /api/venues/:id`, `DELETE /api/venues/:id`.
- [ ] Implementar baja lógica (`isActive: false`) y baja física (borrado definitivo).
- [ ] Proteger rutas de escritura con `authMiddleware` + `requireRole("admin")` y respetar códigos HTTP (`201`, `400`, `401`, `403`, `404`).
- [ ] Agregar datos de ejemplo (seed) de recintos/salas para que la vista pública nunca esté vacía.

**Frontend:**

- [ ] Configurar endpoints de `venues` en RTK Query.
- [ ] Crear vista pública de listado de recintos y vista de detalle.
- [ ] Crear sección de `venues` en el panel `/admin` (listado, alta, edición, baja lógica y baja física con modal de confirmación).
- [ ] Validar formularios de alta/edición con React Hook Form + Zod.
- [ ] Verificar que los cambios del CRUD impacten inmediatamente en la vista pública.
- [ ] Abrir Pull Request propio hacia `dev` con descripción y pasos de prueba.

## 6. Requisitos Opcionales (Suman +1 punto cada uno — Máximo 10)

> **Importante:** Cada punto se acredita por **autoría de Pull Requests**. En los opcionales grupales, cada integrante que quiera el punto debe tener PRs propios en su implementación.

### 1. Paginación (`?page=&limit=`) — [+1 pt Individual]

- [x] **Tomás:** Paginación en backend y frontend para `events` (PR propio).
- [x] **Franco:** Paginación en backend y frontend para `artists` (PR propio).
- [ ] **Luca:** Paginación en backend y frontend para `venues` (PR propio).

### 2. Imágenes en Almacenamiento Externo (S3 / Cloudflare R2) — [+1 pt]

- [x] Configurar bucket en S3 o Cloudflare R2 y endpoint base de subida en backend (persistiendo solo la URL en Mongo).
- [x] **Tomás:** Integrar subida de `posterUrl` en el formulario de `events` (PR propio).
- [x] **Franco:** Integrar subida de `photoUrl` en el formulario de `artists` (PR propio).
- [ ] **Luca:** Integrar subida de `photoUrl` en el formulario de `venues` (PR propio).

### 3. API Documentada con Swagger 2.0 (`/api/docs`) — [+1 pt]

- [x] Configurar Swagger 2.0 servido desde el backend en `/api/docs`.
- [x] **Tomás:** Documentar todos los endpoints de `events` (PR propio).
- [x] **Franco:** Documentar todos los endpoints de `artists` (PR propio).
- [ ] **Luca:** Documentar todos los endpoints de `venues` (PR propio).

### 4. Inicio de Sesión con Google — [+1 pt Grupal]

- [x] Configurar proveedor `google` en Better Auth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
- [x] Agregar botón "Continuar con Google" en Login/Registro en frontend.
- [x] Configurar URL de callback de producción en Google Cloud Console y verificar en entorno desplegado.

### 5. Panel de Administración de Sesiones y Permisos — [+1 pt Grupal]

- [x] Listar usuarios registrados en `/admin/usuarios` (o `/admin/sesiones`).
- [x] Permitir cambiar roles entre `user` y `admin` (evitando que el admin se quite el rol a sí mismo).
- [x] Permitir consultar y revocar sesiones activas.

### 6. Agente LLM Integrado — [+1 pt Grupal]

- [x] Configurar agente base en backend (LangChain + endpoint `POST /api/agent/chat`) e interfaz conversacional (chat) en frontend.
- [x] **Tomás:** Implementar _tools_ de consulta para `events` (`events.tools.ts`) e integrar el flujo completo con el chat (PR propio).
- [x] **Franco:** Implementar _tools_ de consulta para `artists` (`artists.tools.ts`) y registrarlas en el agente (PR propio).
- [ ] **Luca:** Implementar _tools_ de consulta para `venues` (`venues.tools.ts`) y registrarlas en el agente (PR propio).

## 7. Despliegue, Documentación y Entrega Final

### Despliegue en la Nube

- [x] Desplegar Backend en la nube conectado a MongoDB Atlas. https://metodologiasweb-final.onrender.com/health
- [x] Desplegar Frontend en la nube con rewrites `/api/*` al backend y `/* -> /index.html`. https://eventpass.zotti.com.ar
- [x] Cargar datos de ejemplo (seeds) en producción para los 3 modelos (`events`, `artists`, `venues`).
- [x] Crear los 2 usuarios de prueba en producción: uno `admin` y uno `user`.

### README.md Profesional

- [ ] Nombre del proyecto y descripción funcional.
- [ ] Integrantes del grupo y modelo a cargo de cada uno.
- [ ] Stack tecnológico y breve descripción de la arquitectura.
- [ ] Requisitos previos e instrucciones de instalación y ejecución local.
- [ ] Descripción de todas las variables de entorno.
- [ ] URLs desplegadas y tabla de endpoints / usuarios de prueba.

### Lista de Verificación Previa a la Entrega (Obligatoria)

- [ ] Registro, inicio y cierre de sesión funcionan en producción (incluyendo Google OAuth si se implementó).
- [ ] Un usuario recién registrado recibe automáticamente el rol `user`.
- [ ] El usuario `admin` de prueba puede crear, modificar y eliminar (lógica y física con modal) en los 3 modelos y se refleja en la vista pública.
- [ ] El usuario `user` de prueba recibe `403` al intentar escritura y no puede acceder a `/admin`.
- [ ] El acceso por URL a `/admin` sin sesión redirige a `/login`.
- [ ] Todos los cambios entraron por Pull Request con descripción y `dev` → `main` se integró con _merge commit_.
- [ ] Verificar que `git log --all "*.env"` **no devuelve resultados**.

### Correo de Entrega (Hasta 1 semana antes de la mesa de examen)

- **Para:** `tomas.ariaskarle@uai.edu.ar`
- **CC:** `tomas.arias2001@gmail.com`
- **Asunto:** `TP Final MDW TM - <Apellido y nombre de Tomás, Franco y Luca>`
- [ ] Incluir en el cuerpo: nombres y apellidos, link al repo, URL del frontend desplegado, credenciales de prueba (`admin` y `user`), y detalle del modelo + opcionales implementados por cada integrante.

### Preparación para el Coloquio

- [ ] **Franco:** Preparar explicación end-to-end de `artists` y repasar `events`/`venues`.
