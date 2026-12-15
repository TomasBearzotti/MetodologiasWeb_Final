# Research & Technical Decisions: Documentación Interactiva de la API (Swagger 2.0)

**Feature**: `006-swagger-api-docs`  
**Date**: 2026-12-15

## 1. Librería para servir Swagger UI en Express 5 + TypeScript ESM

- **Decision**: Instalar `swagger-ui-express` (dependencia de producción) y `@types/swagger-ui-express` (dependencia de desarrollo), y montar el middleware en Express 5 (`app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument, options))`) junto con un endpoint explícito `GET /api/docs.json`.
- **Rationale**:
  - `swagger-ui-express` es el estándar de facto para Express, soporta nativamente documentos Swagger 2.0 (`swagger: "2.0"`) y sirve los assets estáticos de Swagger UI desde el propio backend sin depender de CDN externos.
  - Al pasar el objeto `swaggerDocument` directamente a `swaggerUi.setup(swaggerDocument)`, Swagger UI no falla por rutas relativas o bloqueos de proxy cuando se accede desde `http://localhost:3000/api/docs`, `http://localhost:5173/api/docs` (proxy de Vite) o `https://eventpass.zotti.com.ar/api/docs` (Cloudflare Pages Function).
  - Exponer además `GET /api/docs.json` permite a evaluadores, clientes y validadores de esquema descargar la especificación Swagger 2.0 cruda directamente.
  - Recordatorio de despliegue: Render compila con `npm ci --include=dev && npm run build`, por lo que `@types/swagger-ui-express` en `devDependencies` compilará correctamente tanto en local como en producción.
- **Alternatives considered**:
  - `swagger-jsdoc` con comentarios JSDoc en los archivos de rutas: descartado porque obliga a mantener bloques YAML embebidos en comentarios sin tipado TypeScript, es más propenso a errores de indentación y suele mezclar la documentación con el código de rutas.
  - Archivo `swagger.json` / `swagger.yaml` monolítico: descartado porque provoca conflictos de merge frecuentes cuando Tomás (`events`), Franco (`artists`) y Luca (`venues`) abran sus PRs en paralelo.

## 2. Arquitectura modular de la especificación Swagger 2.0

- **Decision**: Crear la carpeta `backend/src/docs/` con:
  - `swagger.types.ts`: tipos TypeScript ligeros que describen un módulo de recurso Swagger 2.0 (`SwaggerResourceModule` con `tags`, `paths`, `definitions`) y el documento completo (`Swagger2Document`).
  - `base.swagger.ts`: metadata base (`swagger: "2.0"`, `info`, `basePath: "/api"`, `consumes`, `produces`, `securityDefinitions`), definiciones compartidas (`ErrorResponse`, `HealthResponse`, `PaginationMeta`) y la ruta `/health`.
  - `events.swagger.ts`: módulo autocontenido con las `tags`, `paths` y `definitions` del recurso `events`.
  - `index.ts`: ensamblador puro que fusiona `baseSwagger` con un arreglo ordenado de módulos de recursos (`[eventsSwaggerModule]`) y exporta `swaggerDocument`.
- **Rationale**:
  - Permite que cada integrante agregue su documentación creando un único archivo nuevo (`artists.swagger.ts`, `venues.swagger.ts`) y sumando una línea de importación/registro en `backend/src/docs/index.ts`.
  - Al estar escrito en TypeScript compilado por `tsc`, cualquier error de sintaxis o referencia mal formada se detecta en `npm run build` antes de desplegar.
  - No requiere archivos estáticos extra que `tsc` no copie a `dist/` (evitando bugs de rutas relativas en `node dist/server.js`).
- **Alternatives considered**:
  - Cargar archivos `.yaml` desde disco en runtime con `js-yaml`: descartado porque `tsc` no copia archivos `.yaml` a `dist/` automáticamente, lo que exigiría scripts adicionales de build y añadiría una dependencia innecesaria.

## 3. Coherencia de `/health` con `basePath: "/api"` y proxies

- **Decision**: Mantener `basePath: "/api"` en la especificación Swagger 2.0, documentar la ruta `"/health"` dentro de `paths`, y montar el mismo handler de salud tanto en `GET /health` (raíz, ya usado por el Health Check de Render) como en `GET /api/health` (dentro de `apiRouter` o `server.ts`).
- **Rationale**:
  - En Swagger 2.0, todas las entradas de `paths` se resuelven concatenadas a `basePath`. Con `basePath: "/api"`, probar `"/health"` desde Swagger UI dispara `GET /api/health`.
  - Tanto el proxy local de Vite (`proxy: { "/api": "http://localhost:3000" }`) como la Cloudflare Pages Function (`frontend/functions/api/[[path]].ts`) reenvían únicamente rutas `/api/*`. Exponer el alias `GET /api/health` garantiza que el botón "Try it out" de `/health` funcione en `localhost:3000`, `localhost:5173` y `eventpass.zotti.com.ar` sin romper el Health Check de Render en `/health`.
- **Alternatives considered**:
  - Usar `basePath: "/"` y prefijar todas las rutas con `/api/events`: descartado porque el usuario solicitó explícitamente `basePath: "/api"` y porque el prefijo `/api` en cada ruta complica la lectura y el agregado de futuros recursos.
  - Documentar `/health` sin exponer `/api/health`: descartado porque "Try it out" devolvería `404` en Swagger UI.

## 4. Seguridad (Better Auth por cookie) en Swagger 2.0

- **Decision**: Declarar `securityDefinitions.sessionCookie` usando `type: "apiKey"`, `in: "header"`, `name: "Cookie"` (formato válido en Swagger 2.0) y documentar en la descripción que las operaciones de escritura (`POST`, `PUT`, `DELETE`) requieren sesión activa con rol `admin`, enviándose la cookie automáticamente desde el navegador cuando el usuario ya inició sesión en el mismo origen.
- **Rationale**:
  - Swagger 2.0 solo admite los tipos `basic`, `apiKey` y `oauth2` en `securityDefinitions` (no existe `in: "cookie"` hasta OpenAPI 3.0). Usar `apiKey` en `header` con nombre `Cookie` mantiene compatibilidad estricta con el validador de Swagger 2.0 y refleja fielmente el mecanismo de autenticación de Better Auth.
- **Alternatives considered**:
  - Omitir `securityDefinitions`: descartado porque impide mostrar el candado de seguridad en las rutas protegidas de `events`.
  - Usar `in: "cookie"` (OpenAPI 3.0): descartado porque viola la especificación estricta Swagger 2.0.

## 5. Alineación con paginación de `GET /api/events`

- **Decision**: Documentar en `GET /events` los query params `page`, `limit` e `includeInactive`, y definir el esquema `PaginatedEventsResponse` alineado con `backend/src/types/pagination.types.ts` (`data` + `meta: { total, page, limit, totalPages }`) junto con la nota de compatibilidad con la respuesta actual (`{ success, data }`) hasta que se integre el PR de paginación.
- **Rationale**:
  - Cumple explícitamente el requisito del usuario de incluir `page`, `limit`, filtros y `PaginatedEventsResponse` desde esta iteración sin modificar la lógica de negocio de `events.controller.ts` fuera del alcance de esta feature.
- **Alternatives considered**:
  - Implementar paginación real dentro de este PR: descartado porque paginación tiene su propio PR independiente en `plan_de_trabajo_final.md` (+1 punto separado).
