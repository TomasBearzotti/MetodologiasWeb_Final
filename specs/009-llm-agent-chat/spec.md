# Feature Specification: Asistente Conversacional IA de la Cartelera

**Feature Branch**: `009-llm-agent-chat`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Implementar un Agente LLM conversacional integrado en el backend con herramientas de solo lectura que consulten datos reales en la base de datos (`search_events`, `get_event_details`, con registro modular preparado para `artists` y `venues`), endpoint público `POST /api/agent/chat` con validación de mensaje e historial, respuesta `{ reply, toolsUsed? }`, documentación en Swagger 2.0, e interfaz conversacional de chat en el frontend con historial visual usuario/asistente, sugerencias rápidas iniciales, envío por Enter o botón, indicador de carga ('Pensando...'), manejo de errores visibles y botón para limpiar la conversación."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar la cartelera conversando con el asistente IA (Priority: P1)

Como visitante o usuario autenticado de EventPass, quiero hacer preguntas en lenguaje natural al asistente conversacional sobre recitales, obras de teatro, precios, fechas y disponibilidad de entradas, y recibir respuestas claras basadas únicamente en los eventos reales activos de la cartelera.

**Why this priority**: Es el núcleo funcional evaluable del requisito opcional de Agente LLM (+1 punto): demuestra la conversación en el frontend conectada a un agente que consulta datos reales sin alucinar.

**Independent Test**: Abrir el asistente conversacional desde la vista pública (sin necesidad de iniciar sesión), hacer clic en una sugerencia rápida como "¿Qué eventos hay disponibles?" o escribir una consulta con filtro de precio/texto, y comprobar que el asistente devuelve eventos reales existentes en la cartelera con sus precios y fechas exactos.

**Acceptance Scenarios**:

1. **Given** un visitante abre el asistente conversacional en la aplicación, **When** visualiza el estado inicial de la conversación, **Then** ve un mensaje de bienvenida y sugerencias rápidas clicables (por ejemplo *"¿Qué eventos hay disponibles?"* y *"Mostrame eventos baratos"*).
2. **Given** el visitante escribe una pregunta (ej. *"¿Qué eventos salen menos de $15.000?"* o *"Contame más del Festival Indie"*) y presiona Enter o el botón Enviar, **Then** su mensaje aparece inmediatamente en el historial, se muestra un indicador de carga (*"Pensando..."*) y luego aparece la respuesta del asistente con datos reales obtenidos de la cartelera.
3. **Given** el visitante pregunta por un evento que no existe en la cartelera, **When** el asistente consulta los datos reales, **Then** informa honestamente que no encontró coincidencias sin inventar eventos, fechas ni precios.
4. **Given** el visitante mantiene una conversación de varios turnos, **When** hace una pregunta de seguimiento (ej. *"¿Cuántas entradas quedan para el primero?"*), **Then** el asistente utiliza el historial de conversación enviado para responder con coherencia.
5. **Given** el visitante tiene mensajes en el chat, **When** hace clic en "Limpiar conversación", **Then** el historial se reinicia y vuelven a mostrarse las sugerencias rápidas iniciales.

---

### User Story 2 - Exponer un endpoint de chat robusto, seguro y documentado (Priority: P1)

Como consumidor de la API o docente evaluador, quiero interactuar con `POST /api/agent/chat` enviando un mensaje y un historial opcional, recibiendo respuestas estructuradas `{ reply, toolsUsed }`, validación `400` ante entradas inválidas y errores controlados sin filtrar secretos ni trazas internas si el proveedor de IA falla o no está configurado.

**Why this priority**: Garantiza la confiabilidad del backend, impide que la ausencia de clave de IA bloquee el arranque del servidor y asegura que el endpoint quede documentado en Swagger 2.0.

**Independent Test**: Enviar a `POST /api/agent/chat` un mensaje vacío o mayor a 1000 caracteres (`400`), un mensaje válido consultando eventos (`200` con `{ reply, toolsUsed }`), verificar que el servidor arranca con normalidad sin la clave del proveedor LLM configurada y confirmar que `POST /agent/chat` figura en `/api/docs`.

**Acceptance Scenarios**:

1. **Given** un cliente envía `{ message: "" }` o un mensaje de más de 1000 caracteres a `POST /api/agent/chat`, **When** se valida la solicitud, **Then** el sistema responde `400` con un mensaje de error claro.
2. **Given** el servicio de IA está configurado y un cliente envía `{ message: "¿Qué eventos hay disponibles?" }`, **When** el agente procesa la consulta, **Then** invoca la herramienta de consulta de eventos activos y responde `200` con `{ reply: "...", toolsUsed: ["search_events"] }`.
3. **Given** el servidor arranca sin clave de API del proveedor LLM configurada, **When** se consulta `/health` o `/api/events`, **Then** la aplicación funciona normalmente; solo al invocar `POST /api/agent/chat` devuelve un error controlado sin exponer credenciales ni detalles internos.

---

### User Story 3 - Extender las herramientas del agente a futuros recursos sin conflictos (Priority: P2)

Como integrante del equipo responsable de `artists` o `venues`, quiero que las herramientas de consulta del agente estén organizadas de forma modular por recurso sobre un registro central, para sumar herramientas de lectura de artistas y recintos en futuros Pull Requests sin generar conflictos de merge con `events`.

**Why this priority**: Permite que Franco y Luca incorporen sus consultas al asistente en PRs independientes una vez que sus modelos existan en el repositorio.

**Independent Test**: Comprobar que las herramientas de eventos viven en su propio módulo separado del registro central y que el registro está preparado para incorporar módulos adicionales de artistas y recintos sin romper la compilación actual.

**Acceptance Scenarios**:

1. **Given** los modelos de artistas y recintos aún no existen en el repositorio, **When** se compila y ejecuta el backend, **Then** el agente opera con las herramientas de `events` sin errores y deja listo el punto de extensión modular para sumar `artists` y `venues`.

---

### Edge Cases

- ¿Qué ocurre si el usuario envía solo espacios en blanco en el chat? El botón Enviar debe ignorarlo o deshabilitarse en el cliente, y el backend debe rechazarlo con `400`.
- ¿Qué ocurre si el usuario intenta enviar un segundo mensaje mientras el asistente todavía está respondiendo? El envío debe permanecer deshabilitado hasta recibir la respuesta o el error para evitar respuestas desordenadas.
- ¿Qué ocurre si el proveedor LLM responde con error de cuota, timeout o clave faltante? El backend devuelve un error controlado sin exponer claves ni stack traces, y la interfaz muestra un aviso legible permitiendo reintentar.
- ¿Qué ocurre si el historial enviado desde el cliente es muy largo? El backend limita la cantidad de mensajes de historial aceptados (por ejemplo, últimos 20 mensajes) para evitar exceder el contexto del modelo o abusos de payload.
- ¿Puede el asistente modificar o eliminar eventos? No: todas las herramientas expuestas al agente son estrictamente de **solo lectura** y consultan únicamente eventos activos (`isActive: true`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST implementar un agente conversacional con inicialización perezosa de modo que la ausencia de credenciales del proveedor LLM no impida el arranque del servidor ni el resto de la aplicación.
- **FR-002**: El sistema MUST documentar las variables de entorno del proveedor LLM en la plantilla de configuración del backend sin valores reales.
- **FR-003**: El agente MUST utilizar un prompt de sistema en español que lo defina como asistente oficial de EventPass (Cartelera de Eventos, Recitales y Teatros), indicándole responder únicamente con datos reales obtenidos mediante sus herramientas, sin inventar eventos, fechas ni precios, y con formato claro y conciso.
- **FR-004**: El agente MUST contar con un registro modular de herramientas de solo lectura separado por recurso, implementando en esta iteración dos herramientas para `events`:
  - `search_events`: buscar eventos activos filtrando opcionalmente por texto (título/descripción), precio máximo, disponibilidad de entradas o rango de fechas, con límite acotado de resultados.
  - `get_event_details`: obtener el detalle completo de un evento activo específico por identificador o título.
- **FR-005**: El registro modular de herramientas MUST quedar preparado para enchufar herramientas de `artists` (`search_artists`) y `venues` (`search_venues`) en futuros PRs sin modificar las herramientas de `events`.
- **FR-006**: El sistema MUST exponer el endpoint público `POST /api/agent/chat` aceptando `{ message: string, history?: Array<{ role: "user" | "assistant", content: string }> }`, validando que `message` no esté vacío y no supere 1000 caracteres, devolviendo `400` ante entradas inválidas.
- **FR-007**: Ante una consulta exitosa, `POST /api/agent/chat` MUST responder `200` con `{ reply: string, toolsUsed?: string[] }` (indicando las herramientas invocadas si corresponde) y ante fallos del proveedor LLM MUST devolver un error controlado sin exponer secretos ni trazas internas.
- **FR-008**: El endpoint `POST /agent/chat` MUST quedar documentado en la especificación Swagger 2.0 existente (`/api/docs` y `/api/docs.json`).
- **FR-009**: El frontend MUST incluir una interfaz conversacional accesible desde toda la vista pública (mediante un botón flotante desplegable disponible en el layout público) conectada a `/api/agent/chat` por ruta relativa.
- **FR-010**: La interfaz de chat MUST mostrar historial diferenciado entre usuario y asistente (con soporte de formato enriquecido en respuestas del asistente), sugerencias rápidas clicables al inicio, envío por tecla Enter o botón, indicador de carga (*"Pensando..."*), mensajes de error visibles y botón para limpiar la conversación.

### Key Entities *(include if feature involves data)*

- **ChatMessage**: Turno individual de la conversación con `role` (`"user"` o `"assistant"`) y `content` (texto del mensaje).
- **AgentChatRequest**: Solicitud al agente compuesta por `message` (texto actual del usuario, 1–1000 caracteres) e `history` opcional (turnos previos de la conversación).
- **AgentChatResponse**: Respuesta del agente compuesta por `reply` (texto final en español) y `toolsUsed` opcional (lista de nombres de herramientas consultadas para responder).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un visitante puede abrir el chat en la vista pública, consultar sobre la cartelera real y obtener una respuesta coherente basada en los eventos activos de la base de datos en un único flujo sin iniciar sesión.
- **SC-002**: El 100% de los eventos, precios y disponibilidades mencionados por el asistente provienen de datos reales consultados mediante `search_events` o `get_event_details` (sin alucinaciones ni exposición de eventos inactivos).
- **SC-003**: El 100% de las solicitudes con mensaje vacío, solo espacios o superior a 1000 caracteres son rechazadas con código `400`, y las fallas del proveedor LLM nunca exponen credenciales ni stack traces.
- **SC-004**: El servidor arranca con normalidad y atiende todos los demás endpoints incluso cuando no hay clave de API del proveedor LLM configurada.
- **SC-005**: El endpoint `POST /agent/chat` figura documentado en `/api/docs` con sus esquemas de entrada/salida y códigos de respuesta.

## Assumptions

- El repositorio ya cuenta con configuración base de proveedor LLM compatible con tool calling (`GROQ_API_KEY` / `GROQ_MODEL`) y estructura inicial en `backend/src/agent/`, la cual se aprovechará y adaptará manteniendo la opción de configurar el modelo por variable de entorno.
- Se adopta un **widget flotante desplegable** en el layout público (`Layout.tsx`) para que el asistente esté disponible desde cualquier página de la cartelera (`/` y `/events/:id`) sin obligar al usuario a salir de lo que está explorando.
- Los modelos `Artist` y `Venue` todavía no existen en `backend/src/models/`, por lo que sus archivos de herramientas se dejarán preparados mediante comentarios/estructura modular en el registro central sin importar modelos inexistentes.
- El historial de conversación vive en memoria de sesión del componente de chat en el frontend (no se persiste en base de datos) y se envía como contexto en cada turno (acotado a los últimos 20 mensajes).
