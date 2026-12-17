import { tool } from "@langchain/core/tools";
import mongoose from "mongoose";
import { z } from "zod";
import { getVenueById, listVenues } from "../../services/venues.service.js";
import { withoutNulls } from "./without-nulls.js";

const searchVenuesSchema = z.object({
  query: z
    .string()
    .optional()
    .describe("Texto opcional para buscar por nombre, dirección o ciudad del recinto"),
  page: z.number().int().min(1).optional().describe("Página de resultados (por defecto 1)"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Resultados por página (1 a 50, por defecto 10)"),
});

const getVenueDetailsSchema = z.object({
  id: z.string().optional().describe("ObjectId de MongoDB del recinto que se desea consultar"),
});

export const searchVenuesTool = tool(
  async (rawArgs) => {
    const args = withoutNulls(rawArgs);
    const page = args.page ?? 1;
    const limit = args.limit ?? 10;

    const { data, pagination } = await listVenues({
      page,
      limit,
      includeInactive: false,
      search: args.query?.trim() || undefined,
    });

    return JSON.stringify({
      totalMatching: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: pagination.totalPages,
      returned: data.length,
      venues: data.map((venue) => ({
        id: String(venue._id),
        name: venue.name,
        address: venue.address,
        city: venue.city,
        capacity: venue.capacity,
        openingDate: venue.openingDate.toISOString(),
        isAccessible: venue.isAccessible,
        photoUrl: venue.photoUrl ?? null,
      })),
      ...(data.length === 0 && {
        note: "No se encontraron recintos activos que coincidan con esos filtros.",
      }),
    });
  },
  {
    name: "search_venues",
    description:
      "Busca recintos activos del catálogo de EventPass. El texto se compara con el nombre, la dirección y la ciudad. Admite paginación.",
    schema: searchVenuesSchema,
  },
);

export const getVenueDetailsTool = tool(
  async (rawArgs) => {
    try {
      const { id } = withoutNulls(rawArgs);
      const normalizedId = id?.trim();

      if (!normalizedId) {
        return JSON.stringify({
          found: false,
          invalidId: false,
          errorCode: "MISSING_ID",
          note: "Se necesita el identificador de MongoDB del recinto.",
        });
      }

      if (!mongoose.isValidObjectId(normalizedId)) {
        return JSON.stringify({
          found: false,
          invalidId: true,
          errorCode: "INVALID_ID",
          note: "El identificador del recinto no tiene un formato válido.",
        });
      }

      const venue = await getVenueById(normalizedId);
      if (!venue) {
        return JSON.stringify({
          found: false,
          invalidId: false,
          errorCode: "NOT_FOUND",
          note: "No se encontró un recinto activo con ese identificador.",
        });
      }

      return JSON.stringify({
        found: true,
        invalidId: false,
        errorCode: null,
        venue: {
          id: String(venue._id),
          name: venue.name,
          address: venue.address,
          city: venue.city,
          capacity: venue.capacity,
          openingDate: venue.openingDate.toISOString(),
          isAccessible: venue.isAccessible,
          photoUrl: venue.photoUrl ?? null,
          isActive: venue.isActive,
        },
      });
    } catch {
      console.error("[agent] Error inesperado consultando el detalle de un recinto.");
      return JSON.stringify({
        found: false,
        invalidId: false,
        errorCode: "INTERNAL_ERROR",
        note: "No se pudo consultar el recinto en este momento.",
      });
    }
  },
  {
    name: "get_venue_details",
    description:
      "Obtiene la información completa de un recinto activo de EventPass mediante su identificador de MongoDB.",
    schema: getVenueDetailsSchema,
  },
);

export const venuesTools = [searchVenuesTool, getVenueDetailsTool];
