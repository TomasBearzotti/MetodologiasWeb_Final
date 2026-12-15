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

export function createPositiveIntQuerySchema(
  fieldLabel: string,
  defaultValue: number,
  maxValue?: number,
) {
  let numberSchema = z
    .number({ message: `${fieldLabel} debe ser un número entero válido` })
    .int(`${fieldLabel} debe ser un número entero`)
    .min(1, `${fieldLabel} debe ser al menos 1`);

  if (maxValue !== undefined) {
    numberSchema = numberSchema.max(
      maxValue,
      `${fieldLabel} debe ser como máximo ${maxValue}`,
    );
  }

  return z.preprocess((raw) => {
    if (raw === undefined) return defaultValue;
    if (typeof raw === "number") return raw;
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if (trimmed === "") return Number.NaN;
      return Number(trimmed);
    }
    return Number.NaN;
  }, numberSchema);
}

export const includeInactiveQuerySchema = z.preprocess((raw) => {
  if (raw === undefined) return false;
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "string") {
    const normalized = raw.trim().toLowerCase();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }
  return raw;
}, z.boolean({ message: 'includeInactive debe ser "true" o "false"' }));

export const searchQuerySchema = z.preprocess((raw) => {
  if (raw === undefined) return undefined;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    return trimmed === "" ? undefined : trimmed;
  }
  return raw;
}, z.string({ message: "search debe ser un texto válido" }).max(100, "search debe tener como máximo 100 caracteres").optional());

export const listEventsQuerySchema = z.object({
  page: createPositiveIntQuerySchema("page", 1),
  limit: createPositiveIntQuerySchema("limit", 6, 50),
  includeInactive: includeInactiveQuerySchema,
  search: searchQuerySchema,
});

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
