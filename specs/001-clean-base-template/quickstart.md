# Quickstart & Validation Guide: Template Base Limpio del Repositorio

**Feature**: `001-clean-base-template`  
**Date**: 2026-12-10

Esta guía describe los pasos verificables para confirmar que el template base limpio cumple todos los criterios de aceptación definidos en [spec.md](./spec.md) y los contratos de [contracts/health-api.md](./contracts/health-api.md).

## Prerrequisitos

- Node.js 20+ y npm instalados.
- Dependencias ya instaladas en `frontend/` y `backend/` (si no lo están, ejecutar `npm install` en cada carpeta).
- No se requiere MongoDB ni API keys externas configuradas para validar el arranque base y `/health`.

## 1. Validar compilación (`build`) y lint

### Backend

```powershell
cd backend
npm run build
```

**Resultado esperado**: Código de salida `0`, cero errores de TypeScript, artefactos generados en `backend/dist/`.

### Frontend

```powershell
cd frontend
npm run build
npm run lint
```

**Resultado esperado**: Código de salida `0` en ambos comandos, cero errores de TypeScript (`tsc -b`), empaquetado exitoso de Vite en `frontend/dist/` y cero errores de lint.

## 2. Validar ejecución en desarrollo (`dev`)

### Backend + Endpoint `/health`

```powershell
cd backend
npm run dev
```

Con el servidor levantado (puerto `3000` por defecto), verificar:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/health
```

**Resultado esperado**: Respuesta `200 OK` con `{ status: "ok", uptimeSeconds: <number>, timestamp: <iso-string> }` sin errores en consola ni necesidad de conexión activa a base de datos.

### Frontend + Vista Home limpia

```powershell
cd frontend
npm run dev
```

Abrir `http://localhost:5173/` en el navegador (o verificar respuesta HTTP `200 OK`):
- Se renderiza la vista `Home` limpia dentro del `Layout` general.
- Navegar a una ruta inexistente (ej. `http://localhost:5173/ruta-inexistente`) muestra `NotFound` con enlace funcional de regreso a `/`.
- Cero errores en la consola del navegador y cero peticiones fallidas a endpoints eliminados.

## 3. Validar cero referencias al dominio anterior

Desde la raíz del repositorio, buscar términos del dominio anterior en `frontend/` y `backend/` (excluyendo `node_modules` y `dist`):

```powershell
Get-ChildItem -Path frontend, backend -Recurse -File |
  Where-Object { $_.FullName -notmatch '\\(node_modules|dist)\\' } |
  Select-String -Pattern 'student|estudiante|subject|materia' -CaseSensitive:$false
```

**Resultado esperado**: 0 coincidencias.

## 4. Validar integridad de `mdClases`

```powershell
git status -- mdClases
```

**Resultado esperado**: Sin modificaciones, archivos agregados ni eliminados dentro de `mdClases/`.
