import { ARTIST_GENRES } from "../models/Artist.js";
import { ARTIST_SORT_OPTIONS } from "../schemas/artist.schema.js";
import type {
  SwaggerParameter,
  SwaggerResourceModule,
  SwaggerResponse,
  SwaggerSchema,
} from "./swagger.types.js";

const errorResponse = (description: string): SwaggerResponse => ({
  description,
  schema: { $ref: "#/definitions/ErrorResponse" },
});

const artistResponse = (description: string): SwaggerResponse => ({
  description,
  schema: { $ref: "#/definitions/ArtistResponse" },
});

const unauthorized = errorResponse("Sesión requerida (usuario no autenticado)");
const forbidden = errorResponse("Permisos insuficientes (requiere rol admin)");
const notFound = errorResponse("Artista no encontrado");

const idParameter: SwaggerParameter = {
  name: "id",
  in: "path",
  type: "string",
  required: true,
  description: "ObjectId del artista en MongoDB",
};

// Campos editables, compartidos por las definiciones de alta, modificación y respuesta.
const artistFields: Record<string, SwaggerSchema> = {
  name: {
    type: "string",
    minLength: 1,
    maxLength: 100,
    example: "Los Faroles del Sur",
    description: "Nombre del artista, banda o compañía",
  },
  genre: {
    type: "string",
    enum: ARTIST_GENRES,
    example: "Rock",
    description: "Género artístico",
  },
  country: {
    type: "string",
    minLength: 1,
    maxLength: 60,
    example: "Argentina",
    description: "País de origen",
  },
  debutDate: {
    type: "string",
    format: "date",
    example: "2004-05-14",
    description: "Fecha de debut en formato ISO-8601 (no puede ser futura)",
  },
  monthlyListeners: {
    type: "integer",
    minimum: 0,
    example: 1250000,
    description: "Oyentes mensuales (entero mayor o igual a 0)",
  },
  isVerified: {
    type: "boolean",
    default: false,
    example: true,
    description: "Indica si el artista está verificado",
  },
  photoUrl: {
    type: "string",
    example: "https://media-eventpass.zotti.com.ar/artists/los-faroles.jpg",
    description: "URL pública de la foto (opcional; una cadena vacía la quita)",
  },
  isActive: {
    type: "boolean",
    default: true,
    example: true,
    description: "Visibilidad en la vista pública (`false` tras una baja lógica)",
  },
};

const requiredFields = ["name", "genre", "country", "debutDate", "monthlyListeners"];

/** Módulo Swagger 2.0 del recurso Artists (/api/artists). */
export const artistsSwaggerModule: SwaggerResourceModule = {
  tags: [{ name: "Artists", description: "Gestión y consulta pública del catálogo de artistas" }],
  paths: {
    "/artists": {
      get: {
        tags: ["Artists"],
        summary: "Listar artistas",
        description:
          "Devuelve los artistas activos de forma paginada. Permite buscar por texto, filtrar por género o verificación y elegir el orden. Con `includeInactive=true` incluye las bajas lógicas.",
        operationId: "listArtists",
        parameters: [
          {
            name: "page",
            in: "query",
            type: "integer",
            minimum: 1,
            default: 1,
            description: "Número de página (base 1)",
          },
          {
            name: "limit",
            in: "query",
            type: "integer",
            minimum: 1,
            maximum: 50,
            default: 6,
            description: "Cantidad máxima de artistas por página",
          },
          {
            name: "search",
            in: "query",
            type: "string",
            description: "Búsqueda parcial por nombre o país, sin distinguir mayúsculas",
          },
          {
            name: "genre",
            in: "query",
            type: "string",
            enum: ARTIST_GENRES,
            description: "Filtra por género",
          },
          {
            name: "verified",
            in: "query",
            type: "boolean",
            description: "Filtra por artistas verificados (`true`) o no verificados (`false`)",
          },
          {
            name: "sort",
            in: "query",
            type: "string",
            enum: ARTIST_SORT_OPTIONS,
            default: "name",
            description:
              "`name`: alfabético · `listeners`: más escuchados primero · `debut`: mayor trayectoria primero",
          },
          {
            name: "includeInactive",
            in: "query",
            type: "boolean",
            default: false,
            description: "Si es `true`, incluye artistas con `isActive: false`",
          },
        ],
        responses: {
          "200": {
            description: "Listado obtenido correctamente",
            schema: { $ref: "#/definitions/PaginatedArtistsResponse" },
          },
          "400": errorResponse("Parámetros de consulta inválidos"),
        },
      },
      post: {
        tags: ["Artists"],
        summary: "Crear un artista",
        description: "Crea un artista validando los datos con Zod. Requiere rol `admin`.",
        operationId: "createArtist",
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: { $ref: "#/definitions/CreateArtistInput" },
          },
        ],
        responses: {
          "201": artistResponse("Artista creado correctamente"),
          "400": errorResponse("Error de validación en los datos enviados"),
          "401": unauthorized,
          "403": forbidden,
        },
      },
    },
    "/artists/{id}": {
      get: {
        tags: ["Artists"],
        summary: "Obtener un artista por ID",
        operationId: "getArtistById",
        parameters: [idParameter],
        responses: {
          "200": artistResponse("Artista encontrado"),
          "400": errorResponse("ID de artista inválido"),
          "404": notFound,
        },
      },
      put: {
        tags: ["Artists"],
        summary: "Actualizar un artista",
        description: "Actualiza uno o más campos del artista. Requiere rol `admin`.",
        operationId: "updateArtist",
        security: [{ sessionCookie: [] }],
        parameters: [
          idParameter,
          {
            name: "body",
            in: "body",
            required: true,
            schema: { $ref: "#/definitions/UpdateArtistInput" },
          },
        ],
        responses: {
          "200": artistResponse("Artista actualizado correctamente"),
          "400": errorResponse("ID inválido o error de validación en los datos enviados"),
          "401": unauthorized,
          "403": forbidden,
          "404": notFound,
        },
      },
      delete: {
        tags: ["Artists"],
        summary: "Eliminar un artista (baja lógica o física)",
        description:
          "`mode=soft` (por defecto) establece `isActive: false` y conserva el registro; `mode=hard` borra el documento de MongoDB. Requiere rol `admin`.",
        operationId: "deleteArtist",
        security: [{ sessionCookie: [] }],
        parameters: [
          idParameter,
          {
            name: "mode",
            in: "query",
            type: "string",
            enum: ["soft", "hard"],
            default: "soft",
            description: "Modalidad de eliminación",
          },
        ],
        responses: {
          "200": {
            description: "Artista desactivado o eliminado definitivamente",
            schema: { $ref: "#/definitions/DeleteArtistResponse" },
          },
          "400": errorResponse("ID inválido o `mode` distinto de `soft`/`hard`"),
          "401": unauthorized,
          "403": forbidden,
          "404": notFound,
        },
      },
    },
  },
  definitions: {
    Artist: {
      type: "object",
      required: ["_id", ...requiredFields, "isVerified", "isActive"],
      properties: {
        _id: { type: "string", example: "675f1a2b3c4d5e6f7a8b9c0e" },
        ...artistFields,
        debutDate: {
          type: "string",
          format: "date-time",
          example: "2004-05-14T00:00:00.000Z",
          description: "Fecha de debut",
        },
        createdAt: { type: "string", format: "date-time", example: "2026-12-15T14:30:00.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2026-12-15T14:30:00.000Z" },
      },
    },
    CreateArtistInput: {
      type: "object",
      required: requiredFields,
      properties: artistFields,
    },
    UpdateArtistInput: {
      type: "object",
      minProperties: 1,
      description: "Todos los campos son opcionales, pero debe enviarse al menos uno.",
      properties: artistFields,
    },
    ArtistResponse: {
      type: "object",
      required: ["success", "data"],
      properties: {
        success: { type: "boolean", example: true },
        data: { $ref: "#/definitions/Artist" },
      },
    },
    PaginatedArtistsResponse: {
      type: "object",
      required: ["success", "data", "pagination"],
      properties: {
        success: { type: "boolean", example: true },
        data: { type: "array", items: { $ref: "#/definitions/Artist" } },
        pagination: { $ref: "#/definitions/PaginationMeta" },
      },
    },
    DeleteArtistResponse: {
      type: "object",
      required: ["success", "mode", "message", "data"],
      properties: {
        success: { type: "boolean", example: true },
        mode: { type: "string", enum: ["soft", "hard"], example: "soft" },
        message: { type: "string", example: "Artista desactivado correctamente" },
        data: { $ref: "#/definitions/Artist" },
      },
    },
  },
};
