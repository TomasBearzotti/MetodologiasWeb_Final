import type { SwaggerResourceModule } from "./swagger.types.js";

/**
 * Módulo Swagger 2.0 para el Agente LLM conversacional de la cartelera.
 */
export const agentSwaggerModule: SwaggerResourceModule = {
  tags: [
    {
      name: "Agent",
      description: "Asistente conversacional IA con herramientas de solo lectura sobre MongoDB",
    },
  ],
  paths: {
    "/agent/chat": {
      post: {
        tags: ["Agent"],
        summary: "Enviar una consulta al asistente IA de la cartelera",
        description:
          "Procesa una pregunta en lenguaje natural usando LangChain + Gemini y herramientas de solo lectura que consultan eventos activos reales en MongoDB (`search_events`, `get_event_details`). Accesible públicamente.",
        operationId: "chatWithAgent",
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            description: "Mensaje del usuario e historial opcional de conversación",
            schema: {
              $ref: "#/definitions/AgentChatRequest",
            },
          },
        ],
        responses: {
          "200": {
            description: "Respuesta generada por el asistente con datos reales de la cartelera",
            schema: {
              $ref: "#/definitions/AgentChatResponse",
            },
          },
          "400": {
            description: "Mensaje vacío, supera 1000 caracteres o historial inválido",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "502": {
            description: "Error temporal del proveedor LLM",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
          "503": {
            description: "Asistente IA no configurado en el servidor (falta GEMINI_API_KEY)",
            schema: {
              $ref: "#/definitions/ErrorResponse",
            },
          },
        },
      },
    },
  },
  definitions: {
    AgentChatHistoryItem: {
      type: "object",
      required: ["role", "content"],
      properties: {
        role: {
          type: "string",
          enum: ["user", "assistant"],
          example: "user",
        },
        content: {
          type: "string",
          example: "¿Qué eventos hay disponibles?",
        },
      },
    },
    AgentChatRequest: {
      type: "object",
      required: ["message"],
      properties: {
        message: {
          type: "string",
          minLength: 1,
          maxLength: 1000,
          example: "Mostrame eventos por menos de $15.000",
          description: "Pregunta del usuario sobre la cartelera (1 a 1000 caracteres)",
        },
        history: {
          type: "array",
          description: "Historial previo opcional (máximo 20 mensajes)",
          items: {
            $ref: "#/definitions/AgentChatHistoryItem",
          },
        },
      },
    },
    AgentChatResponse: {
      type: "object",
      required: ["reply"],
      properties: {
        reply: {
          type: "string",
          example: "Encontré 3 eventos activos por menos de $15.000 en EventPass...",
          description: "Respuesta del asistente en español (formato Markdown)",
        },
        toolsUsed: {
          type: "array",
          items: {
            type: "string",
          },
          example: ["search_events"],
          description: "Lista de herramientas consultadas para responder",
        },
      },
    },
  },
};
