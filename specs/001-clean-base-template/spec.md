# Feature Specification: Template Base Limpio del Repositorio

**Feature Branch**: `001-clean-base-template`  
**Created**: 2026-12-10  
**Status**: Draft  
**Input**: User description: "Preparar este repositorio (carpetas `frontend` con Vite + React + TypeScript y `backend`) como un template base limpio para iniciar un proyecto nuevo con Spec Kit, eliminando toda la lógica de negocio y entidades del dominio anterior pero conservando intacta la arquitectura, configuraciones y patrones construidos en clase. Usar la carpeta `mdClases` como referencia para distinguir qué corresponde a infraestructura base y qué corresponde al dominio viejo. La carpeta `mdClases` debe mantenerse intacta."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Iniciar un proyecto nuevo desde un Frontend limpio (Priority: P1)

Como desarrollador que comienza un proyecto nuevo a partir de este repositorio, quiero abrir y ejecutar la aplicación de cliente (`frontend`) encontrando únicamente una pantalla de inicio (Home) limpia y funcional montada sobre la estructura base aprendida en clase, sin vistas, componentes ni datos del dominio académico anterior, para poder construir nuevas funcionalidades desde cero sin arrastrar código ajeno.

**Why this priority**: El cliente web es la cara visible del proyecto; contar con una base compilable, limpia y con navegación/layout listos permite arrancar de inmediato el desarrollo del nuevo dominio.

**Independent Test**: Se puede verificar de forma independiente compilando y levantando el entorno de desarrollo del `frontend`, abriendo la aplicación en el navegador y comprobando que muestra la vista inicial limpia sin errores en consola ni referencias al dominio anterior.

**Acceptance Scenarios**:

1. **Given** el repositorio limpio, **When** el desarrollador ejecuta el proceso de compilación (`build`) del `frontend`, **Then** la compilación finaliza exitosamente sin errores de tipado ni de empaquetado.
2. **Given** el repositorio limpio, **When** el desarrollador inicia el servidor de desarrollo (`dev`) del `frontend` y accede a la ruta raíz, **Then** se renderiza una vista Home/placeholder limpia dentro del layout general, sin errores en ejecución ni menciones a entidades del dominio anterior.
3. **Given** el código fuente del `frontend`, **When** se inspecciona su estructura y archivos, **Then** se conservan las configuraciones base, estilos generales, cliente de comunicación, enrutamiento y layout general, mientras que todas las páginas, componentes, servicios, esquemas y tipos específicos del dominio anterior fueron eliminados.

---

### User Story 2 - Contar con un Backend base desacoplado y verificable (Priority: P1)

Como desarrollador que comienza un proyecto nuevo, quiero iniciar el servicio de servidor (`backend`) y verificar su disponibilidad a través de un endpoint de estado `/health`, manteniendo intactas la configuración base, el manejo de errores, los middlewares y las utilidades construidas en clase, con la infraestructura avanzada desacoplada y lista para reactivarse en iteraciones futuras.

**Why this priority**: Al igual que el cliente, el servidor debe estar operativo y compilable desde el primer día, libre de entidades heredadas pero conservando los patrones base que evitan rehacer la arquitectura desde cero.

**Independent Test**: Se puede verificar de forma independiente compilando el `backend`, levantándolo en modo desarrollo y realizando una consulta al endpoint `/health`, confirmando una respuesta exitosa sin necesidad de lógica de negocio previa.

**Acceptance Scenarios**:

1. **Given** el repositorio limpio, **When** el desarrollador ejecuta el proceso de compilación (`build`) del `backend`, **Then** el proyecto compila sin errores de tipado ni referencias faltantes.
2. **Given** el servidor del `backend` levantado en modo desarrollo (`dev`), **When** un cliente consulta el endpoint `/health`, **Then** recibe una respuesta exitosa indicando que el servicio está operativo.
3. **Given** el código fuente del `backend`, **When** se inspeccionan sus módulos, **Then** no existen modelos, controladores, servicios, rutas, validaciones ni datos de prueba del dominio anterior, y la infraestructura base documentada en `mdClases` permanece conservada y desacoplada para su futura reactivación.

---

### User Story 3 - Garantizar ausencia total de referencias rotas y preservar la documentación de clase (Priority: P2)

Como desarrollador o docente que revisa y reutiliza el template, quiero tener la certeza de que no quedaron importaciones huérfanas, definiciones sin usar ni rastros textuales de las entidades del proyecto anterior en el código activo, mientras que la carpeta `mdClases` permanece completamente intacta como referencia arquitectónica.

**Why this priority**: Los residuos del dominio viejo generan confusión, deuda técnica inmediata y fallos silenciosos al comenzar nuevas especificaciones con Spec Kit; además, `mdClases` es la fuente de verdad de los patrones vistos en clase.

**Independent Test**: Se puede verificar mediante una búsqueda global en `frontend` y `backend` buscando términos del dominio anterior e importaciones inválidas, y comprobando que ningún archivo dentro de `mdClases` fue modificado, movido ni eliminado.

**Acceptance Scenarios**:

1. **Given** el repositorio limpio, **When** se realiza una búsqueda en `frontend` y `backend` por los nombres de las entidades del dominio anterior (en singular, plural y en distintos idiomas), **Then** no aparece ninguna coincidencia en el código fuente ni en las configuraciones del proyecto.
2. **Given** el repositorio limpio, **When** se verifica el estado de la carpeta `mdClases`, **Then** todos sus archivos existen con su contenido original sin alteraciones.
3. **Given** el repositorio limpio, **When** se navega en el `frontend` a una ruta inexistente, **Then** el enrutador maneja la situación de forma controlada sin errores no capturados ni referencias a páginas eliminadas.

---

### Edge Cases

- ¿Qué ocurre si el `backend` se levanta en modo desarrollo sin variables de entorno o servicios externos (como base de datos o proveedores externos) configurados? El servidor debe poder arrancar y responder correctamente en `/health` sin abortar por dependencias desacopladas o no activadas aún.
- ¿Qué ocurre si existen scripts auxiliares, archivos de demostración o semillas de datos que importaban entidades eliminadas? Deben eliminarse o limpiarse para evitar que rompan la compilación o dejen código muerto.
- ¿Qué ocurre con archivos de configuración de ejemplo (como plantillas de variables de entorno) o documentación interna de `frontend`/`backend` que mencionan el dominio anterior? Deben actualizarse para reflejar un proyecto base genérico, manteniendo intacta únicamente la carpeta `mdClases`.
- ¿Qué ocurre con módulos transversales vistos en clase (como autenticación o capacidades de agente) que contenían herramientas o vistas acopladas al dominio anterior? Las piezas específicas del dominio anterior deben eliminarse, conservando las utilidades o piezas base desacopladas y sin errores de compilación para reactivarlas cuando el nuevo proyecto las requiera.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El repositorio DEBE conservar la carpeta `mdClases` completamente intacta (sin crear, modificar, renombrar ni eliminar ninguno de sus archivos) y utilizarla como criterio de referencia para distinguir infraestructura base de lógica del dominio anterior.
- **FR-002**: El `frontend` DEBE eliminar todas las páginas, componentes, servicios, esquemas de validación y tipos específicos del dominio anterior.
- **FR-003**: El `frontend` DEBE conservar intacta su arquitectura base documentada en `mdClases`: configuración del proyecto, estilos base, cliente de comunicación, gestor de estado base, enrutador y layout general.
- **FR-004**: El `frontend` DEBE exponer únicamente una vista Home/placeholder limpia y funcional (junto con el manejo de ruta no encontrada propio del enrutador), sin enlaces ni referencias a vistas eliminadas.
- **FR-005**: El `backend` DEBE eliminar todos los modelos, controladores, servicios, rutas, esquemas de validación, herramientas y scripts de demostración o carga inicial (seeds) específicos del dominio anterior.
- **FR-006**: El `backend` DEBE conservar su arquitectura y patrones base documentados en `mdClases`: configuración del servidor, módulo de conexión a base de datos, middlewares genéricos, manejo de errores y utilidades base.
- **FR-007**: El `backend` DEBE dejar la infraestructura transversal (como conexión a base de datos, autenticación o integraciones externas) desacoplada o aislada de modo que esté lista para reactivarse en iteraciones futuras sin impedir el arranque limpio del servidor base.
- **FR-008**: El `backend` DEBE exponer un endpoint base `/health` operativo que confirme el estado activo del servicio.
- **FR-009**: El código fuente de `frontend` y `backend` NO DEBE contener importaciones huérfanas, símbolos o tipos sin usar derivados del dominio anterior, ni menciones a las entidades del proyecto previo.
- **FR-010**: Tanto `frontend` como `backend` DEBEN completar exitosamente sus respectivos comandos de compilación (`build`) sin errores ni advertencias críticas de tipado.
- **FR-011**: Tanto `frontend` como `backend` DEBEN iniciar correctamente en modo desarrollo (`dev`) sin errores en tiempo de ejecución.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los procesos de compilación (`build`) de `frontend` y `backend` finalizan con código de salida exitoso y cero errores de tipado.
- **SC-002**: Tanto `frontend` como `backend` inician en modo desarrollo (`dev`) en menos de 15 segundos sin errores de ejecución, permitiendo visualizar la página Home limpia en el cliente y recibir respuesta satisfactoria en `/health` desde el servidor.
- **SC-003**: Una inspección automatizada sobre `frontend` y `backend` arroja 0 referencias residuales a entidades del dominio anterior y 0 importaciones rotas.
- **SC-004**: El 100% de los archivos dentro de `mdClases` mantienen integridad exacta respecto al estado previo a la limpieza (0 archivos modificados, agregados o eliminados).
- **SC-005**: Un desarrollador que clona el repositorio puede comenzar a especificar e implementar un dominio nuevo inmediatamente sin necesitar eliminar archivos heredados ni corregir configuraciones base.

## Assumptions

- El dominio anterior del repositorio corresponde a la gestión académica construida durante las clases (entidades de estudiantes y materias, junto con sus vistas administrativas, detalles, herramientas de agente y scripts de prueba asociados).
- Las capacidades transversales documentadas en `mdClases` (enrutamiento protegido, formularios con validación, estado global, autenticación, utilidades de servidor, conexión a base de datos y base de agente) se consideran parte del patrimonio arquitectónico del curso y deben conservarse limpias y desacopladas (o aisladas) sin dependencias del dominio anterior, en lugar de descartar la arquitectura que las soporta.
- En el `frontend`, las páginas ligadas a flujos no activos en el template inicial (como administración del dominio viejo, detalle de entidades, chat del dominio viejo o pantallas de sesión acopladas) se eliminan para cumplir estrictamente con dejar una única vista Home/placeholder limpia y funcional (más la vista de ruta no encontrada), conservando los clientes y utilidades base listos para reutilizar.
- Los archivos de configuración del entorno de desarrollo local (`.env.example`, metadatos del proyecto como títulos en HTML o nombres genéricos en documentación de `frontend`/`backend`) pueden ajustarse a nombres neutros del template sin alterar las dependencias ni configuraciones técnicas base.
- No se requiere agregar nuevas dependencias ni actualizar versiones de las librerías existentes durante esta limpieza; el objetivo es depurar y dejar operativo lo ya construido.
