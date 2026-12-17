import { z } from "zod";
import {
  createPositiveIntQuerySchema,
  includeInactiveQuerySchema,
  searchQuerySchema,
} from "./event.schema.js";

const photoUrlSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "La URL de la foto debe ser válida (ej. https://...)")
  .optional();

const validDateSchema = z
  .union([
    z.iso.date({ message: "La fecha de apertura debe tener un formato válido" }),
    z.iso.datetime({
      offset: true,
      message: "La fecha de apertura debe tener un formato válido",
    }),
  ])
  .transform((value) => new Date(value));

const capacitySchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value),
  z
    .number({ message: "La capacidad debe ser un número válido" })
    .finite("La capacidad debe ser un número válido")
    .int("La capacidad debe ser un número entero")
    .positive("La capacidad debe ser mayor que cero"),
);

const venueBaseFields = {
  name: z
    .string({ message: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre es obligatorio"),
  address: z
    .string({ message: "La dirección es obligatoria" })
    .trim()
    .min(1, "La dirección es obligatoria"),
  city: z
    .string({ message: "La ciudad es obligatoria" })
    .trim()
    .min(1, "La ciudad es obligatoria"),
  capacity: capacitySchema,
  openingDate: validDateSchema,
  isAccessible: z.boolean().optional(),
  photoUrl: photoUrlSchema,
  isActive: z.boolean().optional(),
};

export const createVenueSchema = z.object({
  ...venueBaseFields,
  isAccessible: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const updateVenueSchema = z
  .object(venueBaseFields)
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Debés enviar al menos un campo para actualizar el recinto",
  });

export const listVenuesQuerySchema = z.object({
  page: createPositiveIntQuerySchema("page", 1),
  limit: createPositiveIntQuerySchema("limit", 6, 50),
  includeInactive: includeInactiveQuerySchema,
  search: searchQuerySchema,
});

export type CreateVenueInput = z.infer<typeof createVenueSchema>;
export type UpdateVenueInput = z.infer<typeof updateVenueSchema>;
export type ListVenuesQuery = z.infer<typeof listVenuesQuerySchema>;
