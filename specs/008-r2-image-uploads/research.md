# Research & Technical Decisions: Carga de Imágenes en Cloudflare R2

**Feature**: `008-r2-image-uploads`  
**Date**: 2026-12-15

## 1. Cliente S3-compatible para Cloudflare R2 con inicialización perezosa

- **Decision**: Usar `@aws-sdk/client-s3` (`S3Client` + `PutObjectCommand`) en `backend/src/services/storage.service.ts` apuntando a `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` con `region: "auto"`, inicializado de forma perezosa (`getR2Client()`).
- **Rationale**:
  - Cloudflare R2 expone una API S3-compatible estándar; `@aws-sdk/client-s3` es el SDK oficial recomendado por Cloudflare.
  - La inicialización perezosa replica el patrón ya usado en `backend/src/lib/auth.ts`: el backend arranca normalmente aunque `R2_*` no esté configurado en local o en entornos de prueba, fallando con un error HTTP `503` descriptivo únicamente cuando se intenta subir una imagen sin credenciales.
  - Se utiliza `crypto.randomUUID()` nativo de Node.js para nombrar objetos `<folder>/<uuid>.<ext>` sin agregar dependencias externas.
- **Alternatives considered**:
  - Presigned URLs desde el frontend directo a R2: descartado porque el requisito pide explícitamente `POST /api/uploads` con `multer` (`memoryStorage()`) subiendo el buffer desde el backend y devolviendo `{ url, key }`.

## 2. Manejo de `multipart/form-data` y errores de validación con `multer`

- **Decision**: Instalar `multer` + `@types/multer` y configurar `multer.memoryStorage()` con `limits: { fileSize: 5 * 1024 * 1024 }` y `fileFilter` estricto (`image/jpeg`, `image/png`, `image/webp`), envuelto en un middleware que traduce `MulterError` (`LIMIT_FILE_SIZE`, etc.) y errores de tipo MIME a respuestas HTTP `400` con `{ success: false, error: { message } }`.
- **Rationale**:
  - `memoryStorage()` evita escribir archivos temporales en disco (ideal para Render, cuyo filesystem es efímero).
  - Envolver el callback de `upload.single("file")(req, res, err => ...)` garantiza que archivos mayores a 5 MB o formatos no permitidos respondan `400` (y nunca `500`), manteniendo el formato de error homogéneo del backend.
  - La carpeta `folder` se acepta en `req.body.folder` (campo de `FormData`) o `req.query.folder`, validada contra la whitelist `["events", "artists", "venues"]` con default `"events"`.
- **Alternatives considered**:
  - Dejar que `errorMiddleware` capture `MulterError`: descartado porque `MulterError` no define `statusCode = 400` y terminaría respondiendo `500`.

## 3. Envío de `FormData` vía RTK Query y Axios

- **Decision**: Crear `frontend/src/store/uploadsApi.ts` usando `baseApi.injectEndpoints` con `method: "POST"`, `url: "/uploads"` y `data: formData`.
- **Rationale**:
  - Verificado en `frontend/src/lib/api.ts`: la instancia de Axios (`baseURL: "/api"`, `withCredentials: true`) no fija `Content-Type: application/json`, por lo que al pasar `FormData` Axios genera automáticamente `multipart/form-data; boundary=...` y el navegador adjunta la cookie *first-party* de Better Auth tanto en local (proxy Vite) como en producción (`eventpass.zotti.com.ar` vía Cloudflare Pages Function).
- **Alternatives considered**:
  - Usar `fetch` directo fuera de RTK Query: descartado porque el requisito solicita integrarlo en RTK Query y así se reutiliza el manejo centralizado de errores (`getErrorMessage`).

## 4. Documentación Swagger 2.0 de `POST /uploads`

- **Decision**: Crear `backend/src/docs/uploads.swagger.ts` (`uploadsSwaggerModule`) y registrarlo en `backend/src/docs/index.ts`, extendiendo `SwaggerParameter.type` en `backend/src/docs/swagger.types.ts` para admitir `"file"` (tipo estándar Swagger 2.0 para `in: "formData"`).
- **Rationale**:
  - Aprovecha directamente la arquitectura modular creada en `006-swagger-api-docs` sin generar conflictos con `events.swagger.ts`.
- **Alternatives considered**:
  - Agregar `/uploads` dentro de `base.swagger.ts`: descartado para mantener cada dominio en su propio módulo.
