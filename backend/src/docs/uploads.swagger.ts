import type { SwaggerResourceModule } from "./swagger.types.js";

/**
 * Módulo Swagger 2.0 para el servicio reutilizable de carga de imágenes en Cloudflare R2.
 */
export const uploadsSwaggerModule: SwaggerResourceModule = {
  tags: [
    {
      name: "Uploads",
      description: "Carga de imágenes al almacenamiento externo (Cloudflare R2)",
    },
  ],
  paths: {
    "/uploads": {
      post: {
        tags: ["Uploads"],
        summary: "Subir una imagen a Cloudflare R2",
        description:
          "Recibe una imagen vía `multipart/form-data` en memoria (JPEG, PNG o WebP, máximo 5 MB), la sube a Cloudflare R2 bajo `<folder>/<uuid>.<ext>` y devuelve la URL pública lista para persistir en MongoDB. Requiere sesión autenticada con rol `admin`.",
        operationId: "uploadImage",
        consumes: ["multipart/form-data"],
        produces: ["application/json"],
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "file",
            in: "formData",
            type: "file",
            required: true,
            description: "Archivo de imagen (image/jpeg, image/png o image/webp; máx. 5 MB)",
          },
          {
            name: "folder",
            in: "formData",
            type: "string",
            enum: ["events", "artists", "venues"],
            default: "events",
            required: false,
            description: "Carpeta destino dentro del bucket R2 (por defecto `events`)",
          },
        ],
        responses: {
          "201": {
            description: "Imagen subida correctamente a Cloudflare R2",
            schema: {
              $ref: "#/definitions/UploadImageResponse",
            },
          },
          "400": {
            description:
              "Falta el archivo, formato no permitido, tamaño superior a 5 MB o carpeta fuera de whitelist",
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
    "/uploads/from-url": {
      post: {
        tags: ["Uploads"],
        summary: "Importar una imagen desde una URL externa a Cloudflare R2",
        description:
          "Descarga una imagen desde una URL pública `http(s)` (validando formato JPEG/PNG/WebP, máximo 5 MB y bloqueando redes privadas), la guarda en Cloudflare R2 bajo `<folder>/<uuid>.<ext>` y devuelve la URL pública de R2. Requiere sesión autenticada con rol `admin`.",
        operationId: "uploadImageFromUrl",
        consumes: ["application/json"],
        produces: ["application/json"],
        security: [{ sessionCookie: [] }],
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            description: "URL externa de la imagen y carpeta destino opcional",
            schema: {
              $ref: "#/definitions/UploadImageFromUrlInput",
            },
          },
        ],
        responses: {
          "201": {
            description: "Imagen importada y almacenada correctamente en Cloudflare R2",
            schema: {
              $ref: "#/definitions/UploadImageResponse",
            },
          },
          "400": {
            description:
              "URL inválida, host privado bloqueado, formato no permitido, tamaño superior a 5 MB o carpeta fuera de whitelist",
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
  },
  definitions: {
    UploadImageFromUrlInput: {
      type: "object",
      required: ["url"],
      properties: {
        url: {
          type: "string",
          format: "uri",
          example: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800",
          description: "URL pública http/https de la imagen a importar en R2",
        },
        folder: {
          type: "string",
          enum: ["events", "artists", "venues"],
          default: "events",
          description: "Carpeta destino dentro del bucket R2 (por defecto `events`)",
        },
      },
    },
    UploadImageResponse: {
      type: "object",
      required: ["url", "key"],
      properties: {
        url: {
          type: "string",
          format: "uri",
          example: "https://media-eventpass.zotti.com.ar/events/550e8400-e29b-41d4-a716-446655440000.webp",
          description: "URL pública accesible de la imagen almacenada en Cloudflare R2",
        },
        key: {
          type: "string",
          example: "events/550e8400-e29b-41d4-a716-446655440000.webp",
          description: "Clave única del objeto dentro del bucket R2",
        },
      },
    },
  },
};
