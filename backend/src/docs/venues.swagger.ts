import type { SwaggerResourceModule, SwaggerSchema } from "./swagger.types.js";

const errorResponse = {
  description: "Error de la solicitud",
  schema: { $ref: "#/definitions/ErrorResponse" },
};

const venueFields: Record<string, SwaggerSchema> = {
  name: { type: "string", example: "Teatro Central" },
  address: { type: "string", example: "Av. Corrientes 1234" },
  city: { type: "string", example: "Buenos Aires" },
  capacity: { type: "integer", minimum: 1, example: 1800 },
  openingDate: {
    type: "string",
    format: "date-time",
    example: "2000-06-15T00:00:00.000Z",
  },
  isAccessible: { type: "boolean", default: false, example: true },
  photoUrl: {
    type: "string",
    format: "uri",
    example: "https://media-eventpass.zotti.com.ar/venues/teatro-central.jpg",
  },
  isActive: { type: "boolean", default: true, example: true },
};

const idParameter = {
  name: "id",
  in: "path" as const,
  type: "string" as const,
  required: true,
  description: "ObjectId del recinto en MongoDB",
};

const sessionSecurity = [{ sessionCookie: [] }];

export const venuesSwaggerModule: SwaggerResourceModule = {
  tags: [{ name: "Venues", description: "Gestión y consulta de recintos" }],
  paths: {
    "/venues": {
      get: {
        tags: ["Venues"],
        summary: "Listar recintos",
        description:
          "Lista recintos activos ordenados por fecha de apertura. `includeInactive=true` requiere una sesión de administrador.",
        operationId: "listVenues",
        parameters: [
          {
            name: "page",
            in: "query",
            type: "integer",
            minimum: 1,
            default: 1,
          },
          {
            name: "limit",
            in: "query",
            type: "integer",
            minimum: 1,
            maximum: 50,
            default: 6,
          },
          {
            name: "includeInactive",
            in: "query",
            type: "boolean",
            default: false,
          },
          {
            name: "search",
            in: "query",
            type: "string",
            description: "Busca por nombre, dirección o ciudad",
          },
        ],
        responses: {
          "200": {
            description: "Listado paginado obtenido correctamente",
            schema: { $ref: "#/definitions/PaginatedVenuesResponse" },
          },
          "400": errorResponse,
          "403": {
            description: "La consulta de recintos inactivos requiere rol admin",
            schema: { $ref: "#/definitions/ErrorResponse" },
          },
        },
      },
      post: {
        tags: ["Venues"],
        summary: "Crear recinto",
        operationId: "createVenue",
        security: sessionSecurity,
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: { $ref: "#/definitions/CreateVenueInput" },
          },
        ],
        responses: {
          "201": {
            description: "Recinto creado",
            schema: { $ref: "#/definitions/VenueResponse" },
          },
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
        },
      },
    },
    "/venues/{id}": {
      get: {
        tags: ["Venues"],
        summary: "Consultar recinto por ID",
        operationId: "getVenueById",
        parameters: [idParameter],
        responses: {
          "200": {
            description: "Recinto encontrado",
            schema: { $ref: "#/definitions/VenueResponse" },
          },
          "400": errorResponse,
          "404": {
            description: "Recinto inexistente o inactivo para usuarios públicos",
            schema: { $ref: "#/definitions/ErrorResponse" },
          },
        },
      },
      put: {
        tags: ["Venues"],
        summary: "Actualizar o reactivar recinto",
        description: "Enviar `isActive: true` reactiva un recinto dado de baja.",
        operationId: "updateVenue",
        security: sessionSecurity,
        parameters: [
          idParameter,
          {
            name: "body",
            in: "body",
            required: true,
            schema: { $ref: "#/definitions/UpdateVenueInput" },
          },
        ],
        responses: {
          "200": {
            description: "Recinto actualizado",
            schema: { $ref: "#/definitions/VenueResponse" },
          },
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
        },
      },
      delete: {
        tags: ["Venues"],
        summary: "Desactivar o eliminar definitivamente un recinto",
        operationId: "deleteVenue",
        security: sessionSecurity,
        parameters: [
          idParameter,
          {
            name: "mode",
            in: "query",
            type: "string",
            enum: ["soft", "hard"],
            default: "soft",
          },
        ],
        responses: {
          "200": {
            description: "Eliminación completada",
            schema: { $ref: "#/definitions/DeleteVenueResponse" },
          },
          "400": errorResponse,
          "401": errorResponse,
          "403": errorResponse,
          "404": errorResponse,
        },
      },
    },
  },
  definitions: {
    Venue: {
      type: "object",
      required: [
        "_id",
        "name",
        "address",
        "city",
        "capacity",
        "openingDate",
        "isAccessible",
        "isActive",
      ],
      properties: {
        _id: { type: "string", example: "675f1a2b3c4d5e6f7a8b9c0d" },
        ...venueFields,
      },
    },
    CreateVenueInput: {
      type: "object",
      required: ["name", "address", "city", "capacity", "openingDate"],
      properties: venueFields,
    },
    UpdateVenueInput: {
      type: "object",
      minProperties: 1,
      properties: venueFields,
    },
    VenueResponse: {
      type: "object",
      required: ["success", "data"],
      properties: {
        success: { type: "boolean", example: true },
        data: { $ref: "#/definitions/Venue" },
      },
    },
    PaginatedVenuesResponse: {
      type: "object",
      required: ["success", "data", "pagination"],
      properties: {
        success: { type: "boolean", example: true },
        data: { type: "array", items: { $ref: "#/definitions/Venue" } },
        pagination: { $ref: "#/definitions/PaginationMeta" },
      },
    },
    DeleteVenueResponse: {
      type: "object",
      required: ["success", "mode", "message", "data"],
      properties: {
        success: { type: "boolean", example: true },
        mode: { type: "string", enum: ["soft", "hard"] },
        message: { type: "string", example: "Recinto desactivado correctamente" },
        data: { $ref: "#/definitions/Venue" },
      },
    },
  },
};
