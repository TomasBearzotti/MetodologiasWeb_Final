# Data Model & Contracts: Carga de Imágenes en Cloudflare R2

**Feature**: `008-r2-image-uploads`  
**Date**: 2026-12-15

## 1. Backend Storage Types (`backend/src/services/storage.service.ts`)

### `UploadFolder`
Whitelist estricta de carpetas en el bucket R2:
- `"events"` (valor por defecto)
- `"artists"`
- `"venues"`

### `ALLOWED_IMAGE_MIME_TYPES`
Mapa de tipos MIME permitidos a extensión normalizada:
- `"image/jpeg"` → `"jpg"`
- `"image/png"` → `"png"`
- `"image/webp"` → `"webp"`

### `MAX_UPLOAD_SIZE_BYTES`
- `5 * 1024 * 1024` (5 MB = 5,242,880 bytes)

### `UploadedImageResult`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `url` | `string` | URL pública completa (`${R2_PUBLIC_URL}/${key}`) |
| `key` | `string` | Clave del objeto en R2 (`<folder>/<uuid>.<ext>`) |

---

## 2. Variables de Entorno (`backend/.env.example`)

| Variable | Uso |
|----------|-----|
| `R2_ACCOUNT_ID` | ID de cuenta Cloudflare para el endpoint `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | Clave de acceso del token API de R2 |
| `R2_SECRET_ACCESS_KEY` | Secreto del token API de R2 |
| `R2_BUCKET_NAME` | Nombre del bucket de Cloudflare R2 |
| `R2_PUBLIC_URL` | URL pública base del bucket (ej. `https://media-eventpass.zotti.com.ar` o `https://pub-xxx.r2.dev`) |

---

## 3. Frontend Types & Component Props

### `UploadFolder` (`frontend/src/store/uploadsApi.ts`)
`"events" | "artists" | "venues"`

### `UploadImageResponse`
`{ url: string; key: string }`

### `ImageUploadProps` (`frontend/src/components/ImageUpload.tsx`)

| Prop | Tipo | Requerida | Descripción |
|------|------|-----------|-------------|
| `folder` | `UploadFolder` | Sí | Carpeta destino en R2 (`"events"`, `"artists"`, `"venues"`) |
| `value` | `string` | Sí | URL actual de la imagen (vacío si no hay) |
| `onChange` | `(url: string) => void` | Sí | Callback que recibe la nueva URL pública o `""` al quitar |
| `label` | `string` | No | Etiqueta visible del campo (default `"Imagen (opcional)"`) |
| `error` | `string` | No | Mensaje de error externo (ej. validación Zod del formulario) |
| `disabled` | `boolean` | No | Deshabilita selección mientras el formulario guarda |
| `onUploadingChange` | `(isUploading: boolean) => void` | No | Notifica al formulario padre si hay una subida en curso |
