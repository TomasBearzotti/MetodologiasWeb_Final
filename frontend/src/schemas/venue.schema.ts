import { z } from "zod";

export const venueFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre debe tener como máximo 100 caracteres"),
  address: z
    .string()
    .trim()
    .min(1, "La dirección es obligatoria")
    .max(200, "La dirección debe tener como máximo 200 caracteres"),
  city: z
    .string()
    .trim()
    .min(1, "La ciudad es obligatoria")
    .max(100, "La ciudad debe tener como máximo 100 caracteres"),
  capacity: z
    .number({ message: "Ingresá una capacidad válida" })
    .int("La capacidad debe ser un número entero")
    .positive("La capacidad debe ser mayor que cero"),
  openingDate: z.iso.date({ message: "Ingresá una fecha de apertura válida" }),
  isAccessible: z.boolean(),
  photoUrl: z.string().trim().refine(
    (value) => {
      if (value === "") return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    "Ingresá una URL válida (ej. https://...)",
  ),
});

export type VenueFormValues = z.infer<typeof venueFormSchema>;
