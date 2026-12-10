# Quickstart & Validation Guide: Vistas Públicas y Administración de Eventos

**Feature**: `004-frontend-events-crud`  
**Date**: 2026-12-10

## 1. Compilación y Lint

```powershell
cd frontend
npm run build
npm run lint
```

**Resultado esperado**: Código de salida `0`, cero errores de TypeScript y cero errores/advertencias de `oxlint`.

## 2. Validación Funcional con Backend y Frontend Activos

1. **Cartelera pública (`/`)**:
   - Abrir `http://localhost:5173/`.
   - Confirmar que se muestran las tarjetas de los 6 eventos activos sembrados (póster, título, fecha, precio/`Gratis`, entradas disponibles).
2. **Detalle de evento (`/events/:id`)**:
   - Hacer clic en una tarjeta y verificar que `/events/:id` muestra descripción completa, fecha/hora, precio, entradas disponibles y botón de regreso a `/`.
   - Probar `/events/id-inexistente`: muestra mensaje amigable y botón de regreso a `/`.
3. **Panel de administración (`/admin/events`)**:
   - Iniciar sesión como `admin@eventpass.com` / `Admin1234!` e ingresar a `/admin/events`.
   - Probar enviar el formulario vacío o con precio `-10`: confirmar mensajes de error en el cliente.
   - Crear un evento nuevo -> verificar aparición inmediata en la tabla y en `/` sin recargar.
   - Editar el evento -> verificar actualización inmediata en tabla, `/` y `/events/:id`.
   - Hacer clic en `Desactivar` -> confirmar modal -> presionar `Cancelar` (sin cambios) -> abrir nuevamente y presionar `Confirmar` -> pasa a `Inactivo` y desaparece de `/`.
   - Hacer clic en `Reactivar` -> vuelve a `Activo` y reaparece en `/`.
   - Hacer clic en `Eliminar` -> confirmar modal de baja física -> desaparece definitivamente de la tabla y de `/`.
