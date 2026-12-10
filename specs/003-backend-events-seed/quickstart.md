# Quickstart & Validation Guide: Módulo Backend de Eventos y Seed

**Feature**: `003-backend-events-seed`  
**Date**: 2026-12-10

## 1. Compilar el Backend

```powershell
cd backend
npm run build
```

**Resultado esperado**: Código de salida `0`, cero errores de TypeScript.

## 2. Ejecutar el Seed Inicial (e Idempotencia)

```powershell
cd backend
npm run seed
# Re-ejecutar para confirmar idempotencia:
npm run seed
```

**Resultado esperado**:
- Usuarios creados/verificados: `admin@eventpass.com` (`admin`) y `user@eventpass.com` (`user`).
- Al menos 5 eventos activos creados sin duplicados al repetir el comando.

## 3. Validar Endpoints Públicos y Protegidos

Con el backend levantado (`npm run dev` en `backend/`):

1. `GET http://localhost:3000/api/events` -> `200 OK` con al menos 5 eventos activos (`isActive: true`).
2. `GET http://localhost:3000/api/events/id-invalido` -> `400 Bad Request`.
3. `GET http://localhost:3000/api/events/000000000000000000000000` -> `404 Not Found`.
4. `POST http://localhost:3000/api/events` sin cookie -> `401 Unauthorized`.
5. Iniciar sesión con `user@eventpass.com` y enviar `POST /api/events` -> `403 Forbidden`.
6. Iniciar sesión con `admin@eventpass.com`:
   - `POST /api/events` con body inválido -> `400 Bad Request` con `details` por campo.
   - `POST /api/events` válido -> `201 Created`.
   - `PUT /api/events/:id` válido -> `200 OK` con datos actualizados.
   - `DELETE /api/events/:id` (o `?mode=soft`) -> `200 OK` con `isActive: false`; desaparece de `GET /api/events` pero aparece en `GET /api/events?includeInactive=true`.
   - `DELETE /api/events/:id?mode=hard` -> `200 OK` y `GET /api/events/:id` posterior devuelve `404 Not Found`.
