# Research & Architectural Decisions: Módulo Backend de Eventos y Seed

**Feature**: `003-backend-events-seed`  
**Date**: 2026-12-10

## 1. Prefijo de montaje `/api` para `/api/events`

- **Decision**: Montar `routes/index.ts` en `/api` dentro de `backend/src/server.ts` (después de `app.all("/api/auth/*splat", ...)` y `app.use(express.json())`), y montar `eventsRouter` en `/events` dentro de `routes/index.ts`, exponiendo `/api/events`.
- **Rationale**:
  - La especificación y `plan_de_trabajo_final.md` definen `/api/events`, `/api/artists` y `/api/venues`.
  - El frontend (`002-frontend-auth-shell`) ya tiene `api = axios.create({ baseURL: "/api" })` y proxy de Vite `/api -> http://localhost:3000`.
  - Better Auth está registrado antes con `/api/auth/*splat`, por lo que Express resuelve primero `/api/auth/*` y luego `/api/events` sin colisiones.
- **Alternatives considered**:
  - *Mantener solo `/api/v1/events`*: Rechazado porque el requisito pide explícitamente `/api/events`.

## 2. Validación de `createEventSchema` y `updateEventSchema` con Zod 4

- **Decision**:
  - `createEventSchema`:
    - `title`: `z.string().trim().min(1, "El título es obligatorio")`
    - `description`: `z.string().trim().min(1, "La descripción es obligatoria")`
    - `date`: `z.coerce.date()` con validación de fecha válida (`!Number.isNaN(d.getTime())`)
    - `price`: `z.coerce.number().min(0, "El precio no puede ser negativo")`
    - `availableTickets`: `z.coerce.number().int("Las entradas disponibles deben ser un número entero").min(0, "Las entradas disponibles no pueden ser negativas")`
    - `posterUrl`: opcional; acepta `undefined`, cadena vacía `""` (normalizada a `undefined`) o URL HTTP(S) válida.
    - `isActive`: `z.boolean().optional().default(true)`
  - `updateEventSchema`: versión `.partial()` de los campos editables (`title`, `description`, `date`, `price`, `availableTickets`, `posterUrl`, `isActive`) exigiendo al menos un campo definido (`refine`), devolviendo `400` vía `validateBody` con `error.details` por campo.
- **Rationale**: Permite recibir fechas ISO string y números desde JSON o formularios con mensajes de error legibles en español, aceptando `price: 0`, `availableTickets: 0` y `posterUrl` vacío/omitido.
- **Alternatives considered**:
  - *Confiar únicamente en validaciones de Mongoose*: Rechazado porque la especificación exige esquemas Zod explícitos (`createEventSchema`, `updateEventSchema`) con HTTP `400` estructurado por campo.

## 3. Consulta de eventos activos vs. inactivos y baja lógica/física

- **Decision**:
  - `GET /api/events`: por defecto filtra `{ isActive: true }` ordenado por `date: 1` (próximos eventos primero). Si se envía `?includeInactive=true` (o `?all=true`), devuelve todos los eventos (activos e inactivos) para el panel de administración.
  - `DELETE /api/events/:id`: lee `req.query.mode`:
    - Ausente o `"soft"` -> baja lógica (`findByIdAndUpdate(id, { isActive: false }, { new: true })`), devolviendo `200` con el evento desactivado y `{ mode: "soft" }`.
    - `"hard"` -> baja física (`findByIdAndDelete(id)`), devolviendo `200` confirmando la eliminación definitiva (`{ mode: "hard" }`).
    - Cualquier otro valor de `mode` -> `400 Bad Request` con mensaje claro.
  - Validación de `ObjectId` (`mongoose.isValidObjectId(id)`) en `GET /:id`, `PUT /:id` y `DELETE /:id` devolviendo `400` si el formato es inválido y `404` si no existe.
- **Rationale**: Cumple exactamente con los requisitos funcionales de cartelera pública, vista admin y ambos modos de eliminación sin ambigüedad.

## 4. Script de Seed idempotente con Better Auth (`npm run seed`)

- **Decision**: Crear `backend/scripts/seed.ts` ejecutado con `"seed": "tsx scripts/seed.ts"`:
  - Carga `dotenv/config` y conecta Mongoose (`connectMongoDB()`).
  - Crea `admin@eventpass.com` (`Admin1234!`) y `user@eventpass.com` (`User1234!`) llamando a `getAuth().api.signUpEmail({ body: { name, email, password } })` solo si no existen aún en la colección `user`.
  - Actualiza `role: "admin"` en el documento de `admin@eventpass.com` en la colección `user` de MongoDB (asegurando que incluso si ya existía, conserve rol `admin`).
  - Inserta 6 eventos activos variados (recitales, teatro, stand-up/festival) usando verificación por `title` (o `updateOne` con `$setOnInsert` y `upsert: true`) para que re-ejecutar `npm run seed` nunca duplique documentos.
  - Cierra la conexión (`disconnectMongoDB()`) y termina limpiamente.
- **Rationale**: Usar `getAuth().api.signUpEmail` genera el hash `scrypt` y el registro `account` exactamente como espera Better Auth, garantizando que el inicio de sesión en `/login` funcione al 100% con ambos usuarios.
- **Alternatives considered**:
  - *Insertar usuarios manualmente en MongoDB con `bcrypt`*: Rechazado porque Better Auth usa `scrypt` y su propio esquema de colecciones `user` + `account`.
