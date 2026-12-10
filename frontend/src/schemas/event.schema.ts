import { z } from "zod";

export const eventFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título es obligatorio"),
  description: z
    .string()
    .trim()
    .min(1, "La descripción es obligatoria"),
  date: z
    .string()
    .min(1, "La fecha es obligatoria")
    .refine((value) => !Number.isNaN(new Date(value).getTime()), {
      message: "Ingresá una fecha y hora válidas",
    }),
  price: z
    .number({ message: "Ingresá un precio válido" })
    .min(0, "El precio no puede ser negativo"),
  availableTickets: z
    .number({ message: "Ingresá una cantidad de entradas válida" })
    .int("Las entradas disponibles deben ser un número entero")
    .min(0, "Las entradas disponibles no pueden ser negativas"),
  posterUrl: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (value === "") return true;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Ingresá una URL válida (ej. https://...)" },
    ),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;
