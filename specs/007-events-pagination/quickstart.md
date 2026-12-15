# Quickstart & Validation Guide: Paginación de Eventos

**Feature**: `007-events-pagination`  
**References**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/events-pagination-api.md](contracts/events-pagination-api.md)

---

## 1. Compilación de Backend y Frontend

```powershell
npm run --prefix backend build
npm run --prefix frontend build
```

**Resultado esperado**: ambos builds finalizan con `exit code 0` y sin errores de TypeScript.

---

## 2. Cargar los 24 eventos de ejemplo (Seed)

```powershell
cd backend
npm run seed
```

**Resultado esperado**: el log informa la inserción idempotente y al menos 22 eventos activos + 2 inactivos (24 totales).

---

## 3. Validar la API paginada (`GET /api/events`)

Con el backend corriendo (`npm run dev` en `backend/`):

1. **Defaults (`page=1`, `limit=6`)**:
   ```powershell
   Invoke-RestMethod "http://localhost:3000/api/events" | Select-Object success, @{N='count';E={$_.data.Count}}, pagination
   ```
   Esperado: `count: 6`, `pagination.page: 1`, `pagination.limit: 6`, `pagination.hasPrevPage: false`, `pagination.hasNextPage: true`.
2. **Página 2 pública vs admin**:
   - `GET /api/events?page=2&limit=6` → `hasPrevPage: true`, `total` cuenta solo activos.
   - `GET /api/events?page=1&limit=6&includeInactive=true` → `total` incluye activos + inactivos.
3. **Validación `400`**:
   - `GET /api/events?page=0` → `400`
   - `GET /api/events?page=abc` → `400`
   - `GET /api/events?limit=51` → `400`
   - `GET /api/events?limit=2.5` → `400`
4. **Swagger 2.0**:
   - Abrir `http://localhost:3000/api/docs` y comprobar que `GET /events` documenta `limit` (1–50, default 6) y `PaginatedEventsResponse` con el objeto `pagination`.

---

## 4. Validar en Frontend (`/` y `/admin/events`)

Con frontend corriendo (`npm run dev` en `frontend/`):
1. Abrir `http://localhost:5173/`:
   - Se muestran 6 eventos, el contador superior refleja el total real de eventos activos y aparecen los controles de paginación ("Página 1 de 4").
   - Navegar a Página 2, 3, 4 y volver; cambiar el selector de límite (ej. de 6 a 12) y comprobar que reinicia a Página 1.
2. Iniciar sesión como `admin@eventpass.com` / `Admin1234!` y abrir `http://localhost:5173/admin/events`:
   - Verificar que el listado incluye eventos activos e inactivos paginados con los controles reutilizables.
   - Ir a la última página y probar baja lógica/física comprobando que el conteo y la página actual se mantienen consistentes.
