# Quickstart & Validation Guide: Carga de Imágenes en Cloudflare R2

**Feature**: `008-r2-image-uploads`  
**References**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/uploads-api.md](contracts/uploads-api.md)

---

## 1. Configuración de variables de entorno (Local y Render)

Cargar en `backend/.env` (y en Environment Variables de Render para producción):

```env
R2_ACCOUNT_ID=tu_account_id
R2_ACCESS_KEY_ID=tu_access_key_id
R2_SECRET_ACCESS_KEY=tu_secret_access_key
R2_BUCKET_NAME=eventpass-media
R2_PUBLIC_URL=https://media-eventpass.zotti.com.ar
```

---

## 2. Compilación de Backend y Frontend

```powershell
npm run --prefix backend build
npm run --prefix frontend build
```

**Resultado esperado**: ambos builds finalizan con `exit code 0`.

---

## 3. Verificación de arranque perezoso (sin variables R2)

Iniciar `node backend/dist/server.js` sin `R2_*` definidas y confirmar que el servidor arranca y responde `/health` con `200`.

---

## 4. Verificación de `POST /api/uploads` y Swagger 2.0

1. Abrir `http://localhost:3000/api/docs` y comprobar la tag `Uploads` con `POST /uploads` (`201`, `400`, `401`, `403`).
2. Sin sesión → `POST /api/uploads` devuelve `401`.
3. Con sesión `user` → `POST /api/uploads` devuelve `403`.
4. Con sesión `admin`:
   - Sin archivo / formato PDF / > 5 MB / `folder=invalid` → `400`.
   - Con imagen JPG/PNG/WebP <= 5 MB y `folder=events` → `201` con `{ url, key }`.

---

## 5. Verificación en Frontend (`/admin/events`, `/` y `/events/:id`)

1. Iniciar sesión como `admin@eventpass.com` y abrir `/admin/events`.
2. Crear un evento subiendo un póster con `<ImageUpload />`:
   - Verificar vista previa inmediata e indicador de carga.
   - Guardar y comprobar que el póster se visualiza en la tabla de `/admin/events`, en la tarjeta de `/` y en `/events/:id`.
3. Editar el evento, verificar que aparece el póster actual, reemplazarlo por otra imagen y guardar comprobando la actualización en las tres vistas.
