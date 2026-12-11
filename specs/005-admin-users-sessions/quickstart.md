# Quickstart & Validation Guide: Panel de Administración de Usuarios y Sesiones

**Feature**: `005-admin-users-sessions`  
**Date**: 2026-12-11

## 1. Compilación y Lint

```powershell
cd frontend
npm run build
npm run lint
```

**Resultado esperado**: Código de salida `0`, cero errores de TypeScript y cero errores/advertencias de `oxlint`.

## 2. Validación Funcional

1. Iniciar sesión como `admin@eventpass.com` / `Admin1234!` e ingresar a `/admin/usuarios` desde el menú de `/admin` (y verificar que `/admin/sesiones` redirige a `/admin/usuarios`).
2. Confirmar que se listan todos los usuarios registrados (`admin@eventpass.com`, `user@eventpass.com`, etc.) con nombre, email, rol actual y fecha de registro.
3. Confirmar que en la fila de `admin@eventpass.com` (tu propia sesión), el selector de rol está deshabilitado con el aviso correspondiente.
4. Cambiar el rol de `user@eventpass.com` a `admin`, verificar feedback de éxito y refresco automático; luego volverlo a `user`.
5. Hacer clic en `Ver sesiones` sobre un usuario -> verificar tabla de sesiones (estado, ID, IP, User-Agent, creación y expiración).
6. Probar `Revocar` sobre una sesión y `Revocar todas las sesiones`:
   - Verificar que ambos abren `ConfirmModal`.
   - Presionar `Cancelar` y confirmar que no se revoca nada.
   - Confirmar revocación y verificar feedback de éxito y actualización inmediata de la lista.
7. Verificar que un usuario `user` o visitante sin sesión no puede acceder a `/admin/usuarios` ni `/admin/sesiones`.
