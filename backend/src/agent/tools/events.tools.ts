import { tool } from "@langchain/core/tools";
import mongoose from "mongoose";
import { z } from "zod";
import { escapeRegex } from "../../lib/escape-regex.js";
import { Event } from "../../models/Event.js";
import { withoutNulls } from "./without-nulls.js";

const searchEventsSchema = z.object({
  query: z
    .string()
    .optional()
    .describe("Texto opcional para buscar coincidencias en el título o descripción del evento"),
  maxPrice: z
    .number()
    .optional()
    .describe("Precio máximo en ARS (por ejemplo 15000 para eventos de hasta $15.000, o 0 para gratuitos)"),
  onlyAvailable: z
    .boolean()
    .optional()
    .describe("Si es true, devuelve únicamente eventos con entradas disponibles (availableTickets > 0)"),
  fromDate: z
    .string()
    .optional()
    .describe("Fecha mínima en formato ISO (ej. 2027-01-01) para filtrar eventos desde esa fecha"),
  toDate: z
    .string()
    .optional()
    .describe("Fecha máxima en formato ISO (ej. 2027-03-31) para filtrar eventos hasta esa fecha"),
  limit: z
    .number()
    .optional()
    .describe("Cantidad máxima de resultados a devolver (por defecto 10, máximo 20)"),
});

const getEventDetailsSchema = z.object({
  id: z
    .string()
    .optional()
    .describe("ObjectId de MongoDB del evento si se conoce"),
  title: z
    .string()
    .optional()
    .describe("Título (o parte del título) del evento a consultar"),
});

export const searchEventsTool = tool(
  async (rawArgs) => {
    const args = withoutNulls(rawArgs);
    const filter: Record<string, unknown> = { isActive: true };

    if (typeof args.query === "string" && args.query.trim().length > 0) {
      const safeRegex = new RegExp(escapeRegex(args.query.trim()), "i");
      filter.$or = [{ title: safeRegex }, { description: safeRegex }];
    }

    if (typeof args.maxPrice === "number" && !Number.isNaN(args.maxPrice) && args.maxPrice >= 0) {
      filter.price = { $lte: args.maxPrice };
    }

    if (args.onlyAvailable === true) {
      filter.availableTickets = { $gt: 0 };
    }

    const dateFilter: Record<string, Date> = {};
    if (typeof args.fromDate === "string") {
      const parsedFrom = new Date(args.fromDate);
      if (!Number.isNaN(parsedFrom.getTime())) {
        dateFilter.$gte = parsedFrom;
      }
    }
    if (typeof args.toDate === "string") {
      const parsedTo = new Date(args.toDate);
      if (!Number.isNaN(parsedTo.getTime())) {
        dateFilter.$lte = parsedTo;
      }
    }
    if (Object.keys(dateFilter).length > 0) {
      filter.date = dateFilter;
    }

    const requestedLimit =
      typeof args.limit === "number" && Number.isFinite(args.limit) ? Math.floor(args.limit) : 10;
    const limit = Math.min(Math.max(requestedLimit, 1), 20);

    const [events, totalMatching] = await Promise.all([
      Event.find(filter).sort({ date: 1, _id: 1 }).limit(limit).lean(),
      Event.countDocuments(filter),
    ]);

    if (events.length === 0) {
      return JSON.stringify({
        totalMatching: 0,
        events: [],
        note: "No se encontraron eventos activos que coincidan con esos filtros.",
      });
    }

    return JSON.stringify({
      totalMatching,
      returned: events.length,
      events: events.map((event) => ({
        id: String(event._id),
        title: event.title,
        description: event.description,
        date: event.date instanceof Date ? event.date.toISOString() : String(event.date),
        price: event.price,
        availableTickets: event.availableTickets,
      })),
    });
  },
  {
    name: "search_events",
    description:
      "Busca eventos activos en la cartelera de EventPass en MongoDB. Permite filtrar por texto (título/descripción), precio máximo, disponibilidad de entradas y rango de fechas.",
    schema: searchEventsSchema,
  },
);

export const getEventDetailsTool = tool(
  async (rawArgs) => {
    const args = withoutNulls(rawArgs);
    let event = null;

    if (typeof args.id === "string" && mongoose.isValidObjectId(args.id.trim())) {
      event = await Event.findOne({ _id: args.id.trim(), isActive: true }).lean();
    }

    if (!event && typeof args.title === "string" && args.title.trim().length > 0) {
      const safeRegex = new RegExp(escapeRegex(args.title.trim()), "i");
      event = await Event.findOne({ title: safeRegex, isActive: true })
        .sort({ date: 1 })
        .lean();
    }

    if (!event) {
      return JSON.stringify({
        found: false,
        note: "No se encontró ningún evento activo con ese identificador o título.",
      });
    }

    return JSON.stringify({
      found: true,
      event: {
        id: String(event._id),
        title: event.title,
        description: event.description,
        date: event.date instanceof Date ? event.date.toISOString() : String(event.date),
        price: event.price,
        availableTickets: event.availableTickets,
        posterUrl: event.posterUrl ?? null,
      },
    });
  },
  {
    name: "get_event_details",
    description:
      "Obtiene el detalle completo de un evento activo específico de EventPass buscándolo por su ID o por su título.",
    schema: getEventDetailsSchema,
  },
);

export const eventsTools = [searchEventsTool, getEventDetailsTool];
