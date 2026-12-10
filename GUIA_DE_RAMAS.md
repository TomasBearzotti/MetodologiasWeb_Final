# Guía de ramas y Pull Requests

Esta guía explica cómo trabajar en equipo usando Git y GitHub, sin subir cambios directamente a las ramas compartidas.

## Cómo se organiza el repositorio

- **`main`**: versión estable del proyecto.
- **`dev`**: rama compartida para integrar y probar el trabajo del equipo.
- **Una rama por integrante**: cada persona desarrolla en su propia rama y propone sus cambios a `dev`.

El flujo es:

```text
rama de cada integrante → dev → main
```

Los cambios llegan a las ramas compartidas mediante Pull Requests (PRs) en GitHub:

1. Cada integrante crea un PR desde su rama hacia `dev`.
2. El equipo revisa e integra los cambios en `dev`.
3. Cuando `dev` está listo, se crea un PR desde `dev` hacia `main`.

No hagan commits directamente en `main` ni en `dev`.

## Antes de empezar

Necesitás tener Git instalado y acceso al repositorio de GitHub. Si todavía no tenés una copia del proyecto en tu computadora, clonalo:

```bash
git clone URL_DEL_REPOSITORIO
cd NOMBRE_DEL_REPOSITORIO
```

Reemplazá `URL_DEL_REPOSITORIO` por la URL del repositorio y `NOMBRE_DEL_REPOSITORIO` por la carpeta que se creó.

## Preparación inicial de `dev`

Este paso se hace **una sola vez**. Una persona del equipo crea `dev` a partir de `main` y la publica:

```bash
git switch main
git pull origin main
git switch -c dev
git push -u origin dev
```

El resto del equipo obtiene la rama remota `dev` con:

```bash
git fetch origin
git switch --track origin/dev
```

Si ya tenés `dev` creada localmente, actualizala en lugar de volver a crearla:

```bash
git switch dev
git pull origin dev
```

## Crear la rama de cada integrante

Cada integrante crea su rama a partir de la versión más reciente de `dev`. Usen nombres simples, sin espacios, por ejemplo `ana`, `bruno` o `carla`.

```bash
git switch dev
git pull origin dev
git switch -c NOMBRE-DE-TU-RAMA
git push -u origin NOMBRE-DE-TU-RAMA
```

Reemplazá `NOMBRE-DE-TU-RAMA` por el nombre que acuerde el equipo. La opción `-u` configura la conexión con GitHub para que los siguientes `git push` y `git pull` no necesiten indicar la rama.

Cada integrante hace esta creación una sola vez. Para volver a su rama en sesiones posteriores:

```bash
git switch NOMBRE-DE-TU-RAMA
```

## Trabajar, hacer commits y subir cambios

Antes de empezar a trabajar, asegurate de estar en tu rama:

```bash
git switch NOMBRE-DE-TU-RAMA
```

Después de hacer cambios, podés revisar qué archivos modificaste y guardarlos en un commit. Usen el formato **`tipo: descripción breve`**:

```bash
git status
git add .
git commit -m "feat: agrega validación al formulario"
git push
```

El prefijo indica qué tipo de cambio contiene el commit. Usen estos tipos:

- **`feat`**: agrega una funcionalidad.
- **`fix`**: corrige un error.
- **`docs`**: modifica documentación.
- **`refactor`**: reorganiza o mejora el código sin cambiar su comportamiento.
- **`test`**: agrega o modifica pruebas.
- **`chore`**: tareas de mantenimiento que no cambian la funcionalidad.

Ejemplos:

```text
feat: agrega validación al formulario
fix: corrige el cálculo del total
docs: actualiza la guía de instalación
refactor: simplifica la búsqueda de productos
test: agrega pruebas para el inicio de sesión
chore: actualiza las dependencias
```

Escriban la descripción de forma breve y clara, empezando con un verbo. `change` no es un tipo estándar de Conventional Commits; para una nueva funcionalidad usen `feat`, para corregir un error `fix` y para otros cambios el tipo específico que corresponda.

`git add .` agrega todos los archivos modificados de la carpeta actual. Si querés agregar solo algunos, indicá sus nombres en vez de usar el punto:

```bash
git add src/archivo-modificado.js
```

Repetí estos pasos cada vez que quieras guardar y subir nuevos cambios.

## Mantener tu rama al día con `dev`

Mientras trabajás, otras personas pueden integrar cambios en `dev`. Actualizá tu rama antes de seguir o antes de crear el PR:

```bash
git switch dev
git pull origin dev
git switch NOMBRE-DE-TU-RAMA
git merge dev
git push
```

Si aparecen conflictos, Git indicará qué archivos hay que resolver. Abrí esos archivos, elegí cómo combinar los cambios y después ejecutá:

```bash
git add .
git commit
git push
```

Si no sabés cómo resolver un conflicto, no borres los cambios: pedí ayuda a tu equipo. Para cancelar la integración en curso y volver al estado anterior, ejecutá:

```bash
git merge --abort
```

## Crear un Pull Request hacia `dev`

Cuando quieras compartir tus cambios:

1. Subí los commits con `git push`.
2. Abrí el repositorio en GitHub.
3. Creá un Pull Request con:
   - **base** (destino): `dev`
   - **compare** (origen): tu rama
4. Explicá brevemente qué cambiaste y pedí una revisión.
5. Después de que el equipo revise y apruebe el PR, intégrenlo en `dev` siguiendo el criterio acordado por el equipo.

Si seguís trabajando en la misma rama después de abrir el PR, los commits que subas aparecerán en ese mismo PR.

## Pasar `dev` a `main`

Cuando el equipo haya probado los cambios integrados en `dev`:

1. En GitHub, creá un Pull Request con:
   - **base** (destino): `main`
   - **compare** (origen): `dev`
2. Revisen el PR y confirmen que el proyecto está listo.
3. Integren el PR en `main`.

## Resumen de comandos habituales

```bash
# Actualizar dev
git switch dev
git pull origin dev

# Volver a tu rama
git switch NOMBRE-DE-TU-RAMA

# Guardar y subir cambios
git add .
git commit -m "tipo: describe brevemente el cambio"
git push

# Incorporar a tu rama los cambios recientes de dev
git switch dev
git pull origin dev
git switch NOMBRE-DE-TU-RAMA
git merge dev
git push
```

Los nombres en mayúsculas son marcadores: reemplazalos por el nombre real de tu rama antes de ejecutar los comandos.
