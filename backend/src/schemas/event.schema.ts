import { z } from "zod";

const optionalPosterUrlSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z
    .string()
    .trim()
    .url("La URL del póster debe ser válida (ej. https://...)")
    .optional(),
);

const validDateSchema = z.coerce
  .date({ message: "La fecha debe tener un formato válido" })
  .refine((value) => !Number.isNaN(value.getTime()), {
    message: "La fecha debe tener un formato válido",
  });

const eventBaseFields = {
  title: z
    .string({ message: "El título es obligatorio" })
    .trim()
    .min(1, "El título es obligatorio"),
  description: z
    .string({ message: "La descripción es obligatoria" })
    .trim()
    .min(1, "La descripción es obligatoria"),
  date: validDateSchema,
  price: z.coerce
    .number({ message: "El precio debe ser un número válido" })
    .min(0, "El precio no puede ser negativo"),
  availableTickets: z.coerce
    .number({ message: "Las entradas disponibles deben ser un número válido" })
    .int("Las entradas disponibles deben ser un número entero")
    .min(0, "Las entradas disponibles no pueden ser negativas"),
  posterUrl: optionalPosterUrlSchema,
  isActive: z.boolean().optional(),
};

export const createEventSchema = z.object({
  ...eventBaseFields,
  isActive: z.boolean().optional().default(true),
});

export const updateEventSchema = z
  .object(eventBaseFields)
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Debés enviar al menos un campo para actualizar el evento",
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
