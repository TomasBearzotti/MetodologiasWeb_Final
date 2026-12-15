# Quickstart & Validation Guide: Documentación Interactiva de la API (Swagger 2.0)

**Feature**: `006-swagger-api-docs`  
**References**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/swagger-docs-api.md](contracts/swagger-docs-api.md)

---

## Prerrequisitos

- Node.js 20+ y npm instalados.
- Variables de entorno configuradas en `backend/.env` (al menos `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`).
- Dependencias instaladas en `backend/` y `frontend/`.

---

## 1. Compilación y verificación de tipos (Backend)

Desde la raíz del repositorio:

```powershell
cd backend
npm run build
```

**Resultado esperado**: Compilación TypeScript limpia (`exit code 0`), generando `backend/dist/docs/*` sin errores de tipos ni imports faltantes.

---

## 2. Validación en entorno local directo (Backend en puerto 3000)

1. Iniciar el backend:
   ```powershell
   cd backend
   npm run dev
   ```
2. Verificar el documento Swagger 2.0 crudo:
   ```powershell
   Invoke-RestMethod http://localhost:3000/api/docs.json | Select-Object swagger, basePath
   ```
   **Resultado esperado**: `swagger: "2.0"` y `basePath: "/api"`, con las rutas `/health`, `/events` y `/events/{id}` y todas las `definitions` declaradas en [data-model.md](data-model.md).
3. Abrir `http://localhost:3000/api/docs` en el navegador:
   - Verificar que carga Swagger UI sin errores en consola.
   - Ejecutar **Try it out** en `GET /health` → responde `200` con `status: "ok"`.
   - Ejecutar **Try it out** en `GET /events` → responde `200` con la lista de eventos.
   - Ejecutar **Try it out** en `POST /events` sin sesión → responde `401` (`Sesion requerida`).

---

## 3. Validación a través del proxy de Vite (Frontend en puerto 5173)

1. Con el backend corriendo en `3000`, iniciar el frontend en otra terminal:
   ```powershell
   cd frontend
   npm run dev
   ```
2. Abrir `http://localhost:5173/api/docs` y `http://localhost:5173/api/docs.json`:
   - Confirmar que ambos cargan correctamente a través del proxy `/api` de Vite.
   - Iniciar sesión como `admin` en `http://localhost:5173/login`, volver a `http://localhost:5173/api/docs` y probar una operación protegida (`POST /events` o `DELETE /events/{id}?mode=soft`) verificando que la cookie *first-party* autentica la solicitud.

---

## 4. Validación en entorno productivo desplegado

Una vez desplegado en `dev` (Render + Cloudflare Pages):
1. Abrir `https://eventpass.zotti.com.ar/api/docs.json` → devuelve `200` con `"swagger": "2.0"`.
2. Abrir `https://eventpass.zotti.com.ar/api/docs` → carga Swagger UI y permite ejecutar `GET /health` y `GET /events` sin errores de CORS ni recursos bloqueados.
