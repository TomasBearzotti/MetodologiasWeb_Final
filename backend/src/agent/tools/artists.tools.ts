import { tool } from "@langchain/core/tools";
import mongoose from "mongoose";
import { z } from "zod";
import { escapeRegex } from "../../lib/escape-regex.js";
import { ARTIST_GENRES, Artist, type ArtistDocument } from "../../models/Artist.js";
import { listArtists } from "../../services/artists.service.js";
import { ARTIST_SORT_OPTIONS } from "../../schemas/artist.schema.js";
import { withoutNulls } from "./without-nulls.js";

const searchArtistsSchema = z.object({
  query: z
    .string()
    .optional()
    .describe("Texto opcional para buscar coincidencias en el nombre o país del artista"),
  genre: z.enum(ARTIST_GENRES).optional().describe("Género artístico exacto por el que filtrar"),
  onlyVerified: z
    .boolean()
    .optional()
    .describe("Si es true, devuelve únicamente artistas verificados"),
  sort: z
    .enum(ARTIST_SORT_OPTIONS)
    .optional()
    .describe(
      "Orden: name (alfabético, por defecto), listeners (más escuchados primero) o debut (mayor trayectoria primero)",
    ),
  limit: z
    .number()
    .optional()
    .describe("Cantidad máxima de resultados a devolver (por defecto 10, máximo 20)"),
});

const getArtistDetailsSchema = z.object({
  id: z.string().optional().describe("ObjectId de MongoDB del artista si se conoce"),
  name: z.string().optional().describe("Nombre (o parte del nombre) del artista a consultar"),
});

function toArtistSummary(artist: ArtistDocument & { _id: mongoose.Types.ObjectId }) {
  return {
    id: String(artist._id),
    name: artist.name,
    genre: artist.genre,
    country: artist.country,
    debutDate: artist.debutDate.toISOString().slice(0, 10),
    monthlyListeners: artist.monthlyListeners,
    isVerified: artist.isVerified,
  };
}

export const searchArtistsTool = tool(
  async (rawArgs) => {
    const args = withoutNulls(rawArgs);
    const limit = Math.min(Math.max(Math.floor(args.limit ?? 10), 1), 20);

    const { data, pagination } = await listArtists({
      page: 1,
      limit,
      includeInactive: false,
      search: args.query?.trim() || undefined,
      genre: args.genre,
      verified: args.onlyVerified ? true : undefined,
      sort: args.sort ?? "name",
    });

    return JSON.stringify({
      totalMatching: pagination.total,
      returned: data.length,
      artists: data.map(toArtistSummary),
      ...(data.length === 0 && {
        note: "No se encontraron artistas activos que coincidan con esos filtros.",
      }),
    });
  },
  {
    name: "search_artists",
    description:
      "Busca artistas activos en el catálogo de EventPass. Permite filtrar por texto (nombre/país), género y verificación, y ordenar por nombre, oyentes mensuales o trayectoria.",
    schema: searchArtistsSchema,
  },
);

export const getArtistDetailsTool = tool(
  async (rawArgs) => {
    const { id, name } = withoutNulls(rawArgs);
    let artist = null;

    if (id && mongoose.isValidObjectId(id.trim())) {
      artist = await Artist.findOne({ _id: id.trim(), isActive: true }).lean();
    }

    if (!artist && name?.trim()) {
      const safeRegex = new RegExp(escapeRegex(name.trim()), "i");
      artist = await Artist.findOne({ name: safeRegex, isActive: true }).sort({ name: 1 }).lean();
    }

    if (!artist) {
      return JSON.stringify({
        found: false,
        note: "No se encontró ningún artista activo con ese identificador o nombre.",
      });
    }

    return JSON.stringify({
      found: true,
      artist: { ...toArtistSummary(artist), photoUrl: artist.photoUrl || null },
    });
  },
  {
    name: "get_artist_details",
    description:
      "Obtiene el detalle de un artista activo específico de EventPass buscándolo por su ID o por su nombre.",
    schema: getArtistDetailsSchema,
  },
);

export const artistsTools = [searchArtistsTool, getArtistDetailsTool];
