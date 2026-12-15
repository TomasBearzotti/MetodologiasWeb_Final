import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import * as eventsService from "../services/events.service.js";
import {
  listEventsQuerySchema,
  type CreateEventInput,
  type UpdateEventInput,
} from "../schemas/event.schema.js";

function extractId(req: Request): string {
  return String(req.params.id ?? "");
}

export async function getEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedQuery = listEventsQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({
        success: false,
        error: {
          message: "Los parámetros de consulta no son válidos",
          details: parsedQuery.error.flatten().fieldErrors,
        },
      });
      return;
    }

    const { data, pagination } = await eventsService.listEvents(parsedQuery.data);
    res.status(200).json({ success: true, data, pagination });
  } catch (error) {
    next(error);
  }
}

export async function getEventById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de evento inválido" } });
      return;
    }

    const event = await eventsService.getEventById(id);
    if (!event) {
      res.status(404).json({ success: false, error: { message: "Evento no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
}

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as CreateEventInput;
    const created = await eventsService.createEvent(payload);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de evento inválido" } });
      return;
    }

    const payload = req.body as UpdateEventInput;
    const updated = await eventsService.updateEvent(id, payload);
    if (!updated) {
      res.status(404).json({ success: false, error: { message: "Evento no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de evento inválido" } });
      return;
    }

    const mode = typeof req.query.mode === "string" ? req.query.mode : "soft";
    if (mode !== "soft" && mode !== "hard") {
      res.status(400).json({
        success: false,
        error: { message: 'Modo de eliminación inválido. Usá "soft" o "hard".' },
      });
      return;
    }

    const result =
      mode === "hard"
        ? await eventsService.hardDeleteEvent(id)
        : await eventsService.softDeleteEvent(id);

    if (!result) {
      res.status(404).json({ success: false, error: { message: "Evento no encontrado" } });
      return;
    }

    res.status(200).json({
      success: true,
      mode,
      message:
        mode === "hard"
          ? "Evento eliminado definitivamente"
          : "Evento desactivado correctamente",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
