import { Schema, model, type InferSchemaType } from "mongoose";

// Lista cerrada de géneros: alimenta el enum de Mongoose, la validación de Zod, Swagger y las tools.
// Si se agrega uno, hay que sumarlo también en frontend/src/types/artist.ts.
export const ARTIST_GENRES = [
  "Rock",
  "Pop",
  "Indie",
  "Jazz",
  "Blues",
  "Tango",
  "Folklore",
  "Electrónica",
  "Metal",
  "Clásica",
  "Teatro",
  "Comedia",
] as const;

const artistSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    genre: {
      type: String,
      required: [true, "El género es obligatorio"],
      enum: { values: ARTIST_GENRES, message: "El género no es válido" },
    },
    country: {
      type: String,
      required: [true, "El país es obligatorio"],
      trim: true,
    },
    debutDate: {
      type: Date,
      required: [true, "La fecha de debut es obligatoria"],
    },
    monthlyListeners: {
      type: Number,
      required: [true, "Los oyentes mensuales son obligatorios"],
      min: [0, "Los oyentes mensuales no pueden ser negativos"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    photoUrl: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Cubre el listado público por defecto: artistas activos ordenados por nombre.
artistSchema.index({ isActive: 1, name: 1 });

export type ArtistDocument = InferSchemaType<typeof artistSchema>;

export const Artist = model("Artist", artistSchema);
