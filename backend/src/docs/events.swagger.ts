import type { SwaggerResourceModule } from "./swagger.types.js";

/**
 * Módulo Swagger 2.0 del recurso Events (/api/events).
 * Cada integrante puede crear un archivo equivalente para su recurso
 * (ej. artists.swagger.ts, venues.swagger.ts) y registrarlo en docs/index.ts.
 */
export const eventsSwaggerModule: SwaggerResourceModule = {
  tags: [
    {
      name: "Events",
      description: "Gestión y consulta pública de la cartelera de eventos, recitales y obras de teatro",
    },
  ],
  paths: {
    "/events": {
      get: {
        tags: ["Events"],
        summary: "Listar eventos de la cartelera",
        description:
          "Devuelve los eventos activos ordenados por fecha ascendente. Permite incluir eventos inactivos (baja lógica) mediante `includeInactive=true` y soporta parámetros de paginación `page` y `limit`.",
        operationId: "listEvents",
        parameters: [
          {
            name: "page",
            in: "query",
            type: "integer",
            minimum: 1,
            default: 1,
            required: false,
            description: "Número de página a consultar (base 1)",
          },
          {
            name: "limit",
            in: "query",
            type: "integer",
            minimum: 1,
            maximum: 50,
            default: 6,
            required: false,
            description: "Cantidad máxima de eventos por página (1 a 50, por defecto 6)",
          },
          {
            name: "includeInactive",
            in: "query",
            type: "boolean",
            default: false,
            required: false,
            description: "Si es `true`, incluye eventos dados de baja lógica (`isActive: false`)",
          },
          {
            name: "search",
            in: "query",
            type: "string",
            required: false,
            description: "Texto de búsqueda parcial (insensible a mayúsculas) sobre título y descripción",
          },
        ],
        responses: {
          "200": {
            description: "Listado de eventos obtenido correctamente",
            schema: {
              $ref: "#/definitions/PaginatedEventsResponse",
            },
          },
          "400": {
            description: "Parámetros de consulta inválidos",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
      post: {
        tags: ["Events"],
        summary: "Crear un nuevo evento",
        description:
          "Crea un evento en la cartelera validando los campos con Zod. Requiere sesión autenticada con rol `admin`.",
        operationId: "createEvent",
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            description: "Datos del nuevo evento",
            schema: {
              $ref: "#/definitions/CreateEventInput",
            },
          },
        ],
        responses: {
          "201": {
            description: "Evento creado correctamente",
            schema: {
              $ref: "#/definitions/EventResponse",
            },
          },
          "400": {
            description: "Error de validación en los datos enviados",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "401": {
            description: "Sesión requerida (usuario no autenticado)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "403": {
            description: "Permisos insuficientes (requiere rol admin)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
    },
    "/events/{id}": {
      get: {
        tags: ["Events"],
        summary: "Obtener un evento por ID",
        description: "Devuelve el detalle completo de un evento específico según su ObjectId de MongoDB.",
        operationId: "getEventById",
        parameters: [
          {
            name: "id",
            in: "path",
            type: "string",
            required: true,
            description: "ObjectId del evento en MongoDB",
          },
        ],
        responses: {
          "200": {
            description: "Evento encontrado",
            schema: {
              $ref: "#/definitions/EventResponse",
            },
          },
          "400": {
            description: "ID de evento inválido",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "404": {
            description: "Evento no encontrado",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
      put: {
        tags: ["Events"],
        summary: "Actualizar un evento existente",
        description:
          "Actualiza uno o más campos de un evento existente (debe enviarse al menos un campo). Requiere sesión autenticada con rol `admin`.",
        operationId: "updateEvent",
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            type: "string",
            required: true,
            description: "ObjectId del evento en MongoDB",
          },
          {
            name: "body",
            in: "body",
            required: true,
            description: "Campos a actualizar (al menos uno requerido)",
            schema: {
              $ref: "#/definitions/UpdateEventInput",
            },
          },
        ],
        responses: {
          "200": {
            description: "Evento actualizado correctamente",
            schema: {
              $ref: "#/definitions/EventResponse",
            },
          },
          "400": {
            description: "ID inválido o error de validación en los datos enviados",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "401": {
            description: "Sesión requerida (usuario no autenticado)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "403": {
            description: "Permisos insuficientes (requiere rol admin)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "404": {
            description: "Evento no encontrado",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
      delete: {
        tags: ["Events"],
        summary: "Eliminar un evento (baja lógica o baja física)",
        description:
          "Elimina un evento en dos modalidades configurables mediante el parámetro `mode`: **baja lógica** (`mode=soft`, valor por defecto, establece `isActive: false` para ocultarlo de la cartelera pública conservando el registro) o **baja física** (`mode=hard`, elimina el documento definitivamente de MongoDB). Requiere sesión autenticada con rol `admin`.",
        operationId: "deleteEvent",
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            type: "string",
            required: true,
            description: "ObjectId del evento en MongoDB",
          },
          {
            name: "mode",
            in: "query",
            type: "string",
            enum: ["soft", "hard"],
            default: "soft",
            required: false,
            description:
              "Modalidad de eliminación: `soft` para baja lógica (`isActive: false`, por defecto) o `hard` para baja física definitiva",
          },
        ],
        responses: {
          "200": {
            description: "Evento desactivado (baja lógica) o eliminado definitivamente (baja física)",
            schema: {
              $ref: "#/definitions/DeleteEventResponse",
            },
          },
          "400": {
            description: "ID de evento inválido o parámetro `mode` distinto de `soft`/`hard`",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "401": {
            description: "Sesión requerida (usuario no autenticado)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "403": {
            description: "Permisos insuficientes (requiere rol admin)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "404": {
            description: "Evento no encontrado",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
    },
  },
  definitions: {
    Event: {
      type: "object",
      required: ["_id", "title", "description", "date", "price", "availableTickets", "isActive"],
      properties: {
        _id: {
          type: "string",
          example: "675f1a2b3c4d5e6f7a8b9c0d",
          description: "Identificador único ObjectId en MongoDB",
        },
        title: {
          type: "string",
          example: "Recital de Soda Stereo Sinfónico",
          description: "Título del evento",
        },
        description: {
          type: "string",
          example: "Presentación especial con orquesta en vivo en el Teatro Colón.",
          description: "Descripción detallada del evento",
        },
        date: {
          type: "string",
          format: "date-time",
          example: "2026-12-20T21:00:00.000Z",
          description: "Fecha y hora del evento en formato ISO-8601",
        },
        price: {
          type: "number",
          minimum: 0,
          example: 25000,
          description: "Precio de la entrada (mayor o igual a 0)",
        },
        availableTickets: {
          type: "integer",
          minimum: 0,
          example: 150,
          description: "Cantidad de entradas disponibles (entero mayor o igual a 0)",
        },
        posterUrl: {
          type: "string",
          format: "uri",
          example: "https://media-eventpass.zotti.com.ar/events/soda-sinfonico.jpg",
          description: "URL pública opcional de la imagen del póster",
        },
        isActive: {
          type: "boolean",
          example: true,
          description: "Indica si el evento está activo en cartelera (`false` tras baja lógica)",
        },
        createdAt: {
          type: "string",
          format: "date-time",
          example: "2026-12-10T14:30:00.000Z",
        },
        updatedAt: {
          type: "string",
          format: "date-time",
          example: "2026-12-12T18:15:00.000Z",
        },
      },
    },
    CreateEventInput: {
      type: "object",
      required: ["title", "description", "date", "price", "availableTickets"],
      properties: {
        title: {
          type: "string",
          minLength: 1,
          example: "Festival Indie Buenos Aires",
          description: "Título del evento (obligatorio)",
        },
        description: {
          type: "string",
          minLength: 1,
          example: "Tres escenarios al aire libre con bandas locales e internacionales.",
          description: "Descripción del evento (obligatoria)",
        },
        date: {
          type: "string",
          format: "date-time",
          example: "2026-12-28T19:00:00.000Z",
          description: "Fecha y hora ISO-8601 válida",
        },
        price: {
          type: "number",
          minimum: 0,
          example: 18500,
          description: "Precio de la entrada (no negativo)",
        },
        availableTickets: {
          type: "integer",
          minimum: 0,
          example: 500,
          description: "Entradas disponibles (entero no negativo)",
        },
        posterUrl: {
          type: "string",
          format: "uri",
          example: "https://media-eventpass.zotti.com.ar/events/festival-indie.jpg",
          description: "URL pública válida del póster (opcional)",
        },
        isActive: {
          type: "boolean",
          default: true,
          example: true,
          description: "Estado inicial del evento (por defecto `true`)",
        },
      },
    },
    UpdateEventInput: {
      type: "object",
      minProperties: 1,
      description: "Todos los campos son opcionales, pero debe enviarse al menos uno.",
      properties: {
        title: {
          type: "string",
          minLength: 1,
          example: "Festival Indie Buenos Aires — Edición Extendida",
        },
        description: {
          type: "string",
          minLength: 1,
          example: "Nueva grilla confirmada con cierre acústico.",
        },
        date: {
          type: "string",
          format: "date-time",
          example: "2026-12-29T20:00:00.000Z",
        },
        price: {
          type: "number",
          minimum: 0,
          example: 21000,
        },
        availableTickets: {
          type: "integer",
          minimum: 0,
          example: 320,
        },
        posterUrl: {
          type: "string",
          format: "uri",
          example: "https://media-eventpass.zotti.com.ar/events/festival-indie-v2.jpg",
        },
        isActive: {
          type: "boolean",
          example: true,
        },
      },
    },
    EventResponse: {
      type: "object",
      required: ["success", "data"],
      properties: {
        success: {
          type: "boolean",
          example: true,
        },
        data: {
          $ref: "#/definitions/Event",
        },
      },
    },
    PaginatedEventsResponse: {
      type: "object",
      required: ["success", "data", "pagination"],
      properties: {
        success: {
          type: "boolean",
          example: true,
        },
        data: {
          type: "array",
          items: {
            $ref: "#/definitions/Event",
          },
        },
        pagination: {
          $ref: "#/definitions/PaginationMeta",
        },
      },
    },
    DeleteEventResponse: {
      type: "object",
      required: ["success", "mode", "message", "data"],
      properties: {
        success: {
          type: "boolean",
          example: true,
        },
        mode: {
          type: "string",
          enum: ["soft", "hard"],
          example: "soft",
          description: "Modalidad aplicada: `soft` (baja lógica) o `hard` (baja física)",
        },
        message: {
          type: "string",
          example: "Evento desactivado correctamente",
        },
        data: {
          $ref: "#/definitions/Event",
        },
      },
    },
  },
};
