import { z } from "zod";
import { ARTIST_GENRES } from "../types/artist";

export const artistFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre debe tener como máximo 100 caracteres"),
  genre: z.enum(ARTIST_GENRES, { message: "Seleccioná un género" }),
  country: z
    .string()
    .trim()
    .min(1, "El país es obligatorio")
    .max(60, "El país debe tener como máximo 60 caracteres"),
  debutDate: z
    .string()
    .min(1, "La fecha de debut es obligatoria")
    .refine((value) => !(new Date(value).getTime() > Date.now()), {
      message: "La fecha de debut no puede ser futura",
    }),
  monthlyListeners: z
    .number({ message: "Ingresá una cantidad de oyentes válida" })
    .int("Los oyentes mensuales deben ser un número entero")
    .min(0, "Los oyentes mensuales no pueden ser negativos"),
  isVerified: z.boolean(),
  // La completa ImageUpload con la URL devuelta por el backend; "" significa sin foto.
  photoUrl: z.string(),
});

export type ArtistFormValues = z.infer<typeof artistFormSchema>;
