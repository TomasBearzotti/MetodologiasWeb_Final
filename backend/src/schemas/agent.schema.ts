import { z } from "zod";

const chatHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"], {
    message: 'El rol del historial debe ser "user" o "assistant"',
  }),
  content: z
    .string({ message: "El contenido del mensaje en el historial es obligatorio" })
    .trim()
    .min(1, "El contenido del historial no puede estar vacío")
    .max(2000, "Cada mensaje del historial puede tener como máximo 2000 caracteres"),
});

export const agentChatSchema = z.object({
  message: z
    .string({ message: "El mensaje es obligatorio" })
    .trim()
    .min(1, "El mensaje no puede estar vacío")
    .max(1000, "El mensaje no puede superar los 1000 caracteres"),
  history: z
    .array(chatHistoryItemSchema)
    .max(20, "El historial puede incluir como máximo 20 mensajes")
    .optional(),
});

export type AgentChatInput = z.infer<typeof agentChatSchema>;
