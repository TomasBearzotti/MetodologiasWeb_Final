import { z } from "zod";
import { ARTIST_GENRES } from "../models/Artist.js";
import {
  createPositiveIntQuerySchema,
  includeInactiveQuerySchema,
  searchQuerySchema,
} from "./event.schema.js";

function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// No se usa z.coerce.date() porque convierte null en 1970-01-01 en lugar de rechazarlo.
const debutDateSchema = z
  .string({ message: "La fecha de debut es obligatoria" })
  .trim()
  .min(1, "La fecha de debut es obligatoria")
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "La fecha de debut debe tener un formato válido",
    abort: true,
  })
  .transform((value) => new Date(value))
  .refine((date) => date.getTime() <= Date.now(), {
    message: "La fecha de debut no puede ser futura",
  });

const artistBaseFields = {
  name: z
    .string({ message: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre debe tener como máximo 100 caracteres"),
  genre: z.enum(ARTIST_GENRES, {
    message: `El género debe ser uno de: ${ARTIST_GENRES.join(", ")}`,
  }),
  country: z
    .string({ message: "El país es obligatorio" })
    .trim()
    .min(1, "El país es obligatorio")
    .max(60, "El país debe tener como máximo 60 caracteres"),
  debutDate: debutDateSchema,
  monthlyListeners: z
    .number({ message: "Los oyentes mensuales deben ser un número válido" })
    .int("Los oyentes mensuales deben ser un número entero")
    .min(0, "Los oyentes mensuales no pueden ser negativos"),
  isVerified: z.boolean({ message: "isVerified debe ser verdadero o falso" }).optional(),
  // Se admite "" para que al editar se pueda quitar la foto ya cargada.
  photoUrl: z
    .string({ message: "La URL de la foto debe ser un texto" })
    .trim()
    .refine((value) => value === "" || isHttpUrl(value), {
      message: "La URL de la foto debe ser válida (ej. https://...)",
    })
    .optional(),
  isActive: z.boolean({ message: "isActive debe ser verdadero o falso" }).optional(),
};

export const createArtistSchema = z.object(artistBaseFields);

export const updateArtistSchema = z
  .object(artistBaseFields)
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Debés enviar al menos un campo para actualizar el artista",
  });

export type CreateArtistInput = z.infer<typeof createArtistSchema>;
export type UpdateArtistInput = z.infer<typeof updateArtistSchema>;

export const ARTIST_SORT_OPTIONS = ["name", "listeners", "debut"] as const;

export const listArtistsQuerySchema = z.object({
  page: createPositiveIntQuerySchema("page", 1),
  limit: createPositiveIntQuerySchema("limit", 6, 50),
  includeInactive: includeInactiveQuerySchema,
  search: searchQuerySchema,
  genre: z
    .enum(ARTIST_GENRES, { message: `genre debe ser uno de: ${ARTIST_GENRES.join(", ")}` })
    .optional(),
  verified: z
    .enum(["true", "false"], { message: 'verified debe ser "true" o "false"' })
    .transform((value) => value === "true")
    .optional(),
  sort: z
    .enum(ARTIST_SORT_OPTIONS, { message: `sort debe ser uno de: ${ARTIST_SORT_OPTIONS.join(", ")}` })
    .default("name"),
});

export type ListArtistsQuery = z.infer<typeof listArtistsQuerySchema>;
