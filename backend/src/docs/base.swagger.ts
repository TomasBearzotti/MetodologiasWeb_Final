import type { Swagger2Document } from "./swagger.types.js";

/**
 * Especificación base Swagger 2.0 compartida por toda la API de EventPass.
 * Incluye metadata general, seguridad por cookie de sesión, definiciones comunes
 * y el endpoint de salud del servicio (/health bajo basePath /api).
 */
export const baseSwagger: Swagger2Document = {
  swagger: "2.0",
  info: {
    title: "EventPass API",
    version: "1.0.0",
    description:
      "Documentación interactiva (Swagger 2.0) de la API REST de EventPass — Cartelera de eventos, recitales y obras de teatro. Las operaciones de escritura requieren una sesión autenticada con rol `admin` mediante cookie de Better Auth (en el navegador se envía automáticamente en el mismo origen).",
  },
  basePath: "/api",
  consumes: ["application/json"],
  produces: ["application/json"],
  tags: [
    {
      name: "Health",
      description: "Verificación del estado operativo del backend",
    },
  ],
  securityDefinitions: {
    sessionCookie: {
      type: "apiKey",
      in: "header",
      name: "Cookie",
      description:
        "Cookie de sesión emitida por Better Auth al iniciar sesión. Requiere rol `admin` para operaciones de escritura (POST, PUT, DELETE).",
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verificar estado del servidor",
        description:
          "Devuelve el estado operativo actual del backend, el tiempo activo en segundos y la marca temporal ISO-8601. También disponible en la raíz `/health` para health checks de infraestructura.",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Servidor operativo",
            schema: {
              $ref: "#/definitions/HealthResponse",
            },
          },
        },
      },
    },
  },
  definitions: {
    HealthResponse: {
      type: "object",
      required: ["status", "uptimeSeconds", "timestamp"],
      properties: {
        status: {
          type: "string",
          example: "ok",
          description: "Estado operativo del servicio",
        },
        uptimeSeconds: {
          type: "number",
          example: 124.53,
          description: "Tiempo de actividad del proceso en segundos",
        },
        timestamp: {
          type: "string",
          format: "date-time",
          example: "2026-12-15T12:00:00.000Z",
          description: "Marca temporal actual en formato ISO-8601",
        },
      },
    },
    PaginationMeta: {
      type: "object",
      required: ["total", "page", "limit", "totalPages", "hasNextPage", "hasPrevPage"],
      properties: {
        total: {
          type: "integer",
          minimum: 0,
          example: 22,
          description: "Cantidad total de registros que cumplen el filtro",
        },
        page: {
          type: "integer",
          minimum: 1,
          example: 1,
          description: "Página actual (base 1)",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 50,
          example: 6,
          description: "Cantidad máxima de registros por página",
        },
        totalPages: {
          type: "integer",
          minimum: 0,
          example: 4,
          description: "Cantidad total de páginas disponibles",
        },
        hasNextPage: {
          type: "boolean",
          example: true,
          description: "Indica si existe una página siguiente",
        },
        hasPrevPage: {
          type: "boolean",
          example: false,
          description: "Indica si existe una página anterior",
        },
      },
    },
    ErrorResponse: {
      type: "object",
      required: ["success", "error"],
      properties: {
        success: {
          type: "boolean",
          example: false,
        },
        error: {
          type: "object",
          required: ["message"],
          properties: {
            message: {
              type: "string",
              example: "Evento no encontrado",
              description: "Mensaje descriptivo del error",
            },
            details: {
              type: "object",
              description:
                "Detalle opcional de errores de validación por campo (presente en errores 400 de Zod)",
              additionalProperties: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              example: {
                title: ["El título es obligatorio"],
              },
            },
          },
        },
      },
    },
  },
};
