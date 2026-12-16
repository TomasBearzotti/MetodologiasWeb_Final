import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import * as venuesService from "../services/venues.service.js";
import {
  listVenuesQuerySchema,
  type CreateVenueInput,
  type UpdateVenueInput,
} from "../schemas/venue.schema.js";

function extractId(req: Request): string {
  return String(req.params.id ?? "");
}

function isAdmin(req: Request): boolean {
  return req.user?.role === "admin";
}

function isValidVenueId(id: string): boolean {
  return mongoose.isObjectIdOrHexString(id);
}

function forwardVenueError(error: unknown, next: NextFunction): void {
  if (error instanceof mongoose.Error.ValidationError) {
    next(Object.assign(error, { statusCode: 400 }));
    return;
  }

  next(error);
}

export async function getVenues(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedQuery = listVenuesQuerySchema.safeParse(req.query);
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

    if (parsedQuery.data.includeInactive && !isAdmin(req)) {
      res.status(403).json({
        success: false,
        error: { message: "Solo los administradores pueden consultar recintos inactivos" },
      });
      return;
    }

    const result = await venuesService.listVenues(parsedQuery.data);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    forwardVenueError(error, next);
  }
}

export async function getVenueById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = extractId(req);
    if (!isValidVenueId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de recinto inválido" } });
      return;
    }

    const venue = await venuesService.getVenueById(id, isAdmin(req));
    if (!venue) {
      res.status(404).json({ success: false, error: { message: "Recinto no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: venue });
  } catch (error) {
    forwardVenueError(error, next);
  }
}

export async function createVenue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as CreateVenueInput;
    const created = await venuesService.createVenue(payload);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    forwardVenueError(error, next);
  }
}

export async function updateVenue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!isValidVenueId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de recinto inválido" } });
      return;
    }

    const payload = req.body as UpdateVenueInput;
    const updated = await venuesService.updateVenue(id, payload);
    if (!updated) {
      res.status(404).json({ success: false, error: { message: "Recinto no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    forwardVenueError(error, next);
  }
}

export async function deleteVenue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!isValidVenueId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de recinto inválido" } });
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
        ? await venuesService.hardDeleteVenue(id)
        : await venuesService.softDeleteVenue(id);

    if (!result) {
      res.status(404).json({ success: false, error: { message: "Recinto no encontrado" } });
      return;
    }

    res.status(200).json({
      success: true,
      mode,
      message:
        mode === "hard"
          ? "Recinto eliminado definitivamente"
          : "Recinto desactivado correctamente",
      data: result,
    });
  } catch (error) {
    forwardVenueError(error, next);
  }
}
