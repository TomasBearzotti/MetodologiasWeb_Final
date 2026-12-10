# Quickstart & Validation Guide: Base del Frontend, Autenticación y Autorización

**Feature**: `002-frontend-auth-shell`  
**Date**: 2026-12-10

## 1. Compilación y Lint del Frontend

```powershell
cd frontend
npm run build
npm run lint
```

**Resultado esperado**: Código de salida `0` en ambos comandos, cero errores de TypeScript (`tsc -b`), empaquetado exitoso de Vite y cero errores/advertencias de `oxlint`.

## 2. Validación de Flujos en Desarrollo

Levantar backend (con Better Auth y MongoDB activos en `.env`) y frontend:

```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

### Escenario A — Visitante sin sesión
1. Abrir `http://localhost:5173/`.
2. Verificar en el Navbar: visible `Inicio / Cartelera`, `Iniciar Sesión` y `Registrarse`; ocultos `Panel Admin` y `Cerrar Sesión`.
3. Redimensionar la ventana a ancho móvil (<768px) y verificar el botón de menú hamburguesa y el menú desplegable sin desbordamiento.
4. Navegar directamente a `http://localhost:5173/admin` y `http://localhost:5173/admin/eventos`: verificar redirección automática a `/login`.

### Escenario B — Registro y Login con validación
1. Ir a `/register` y enviar vacío: verificar errores visibles en `Nombre`, `Email`, `Contraseña` y `Confirmar contraseña`.
2. Registrar un usuario válido: verificar creación con rol `user` por defecto y redirección a `/`.
3. Cerrar sesión (`Cerrar Sesión`): verificar redirección automática a `/`.
4. Intentar registrarse nuevamente con el mismo email: verificar mensaje visible de email ya registrado.
5. Ir a `/login`, ingresar contraseña incorrecta: verificar mensaje visible de credenciales inválidas.
6. Iniciar sesión con credenciales válidas y recargar la página (`F5`): verificar que la sesión persiste.

### Escenario C — Autorización por rol y Shell de `/admin`
1. Con sesión de rol `user`: verificar que `Panel Admin` NO aparece en el Navbar y que ingresar manualmente a `/admin` o `/admin/artistas` redirige automáticamente a `/`.
2. Con sesión de rol `admin`: verificar que `Panel Admin` SÍ aparece en el Navbar.
3. Ingresar a `/admin`: verificar redirección a `/admin/eventos` dentro de `AdminLayout` y navegación fluida entre `Eventos` (`/admin/eventos`), `Artistas` (`/admin/artistas`) y `Recintos` (`/admin/recintos`) con estado activo resaltado.
4. Recargar (`F5`) estando en `/admin/recintos`: verificar indicador temporal de carga sin rebote erróneo a `/login` y permanencia en `/admin/recintos`.
