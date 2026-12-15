import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import * as artistsService from "../services/artists.service.js";
import {
  listArtistsQuerySchema,
  type CreateArtistInput,
  type UpdateArtistInput,
} from "../schemas/artist.schema.js";

function extractId(req: Request): string {
  return String(req.params.id ?? "");
}

export async function getArtists(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedQuery = listArtistsQuerySchema.safeParse(req.query);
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

    const { data, pagination } = await artistsService.listArtists(parsedQuery.data);
    res.status(200).json({ success: true, data, pagination });
  } catch (error) {
    next(error);
  }
}

export async function getArtistById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de artista inválido" } });
      return;
    }

    const artist = await artistsService.getArtistById(id);
    if (!artist) {
      res.status(404).json({ success: false, error: { message: "Artista no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: artist });
  } catch (error) {
    next(error);
  }
}

export async function createArtist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as CreateArtistInput;
    const created = await artistsService.createArtist(payload);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}

export async function updateArtist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de artista inválido" } });
      return;
    }

    const payload = req.body as UpdateArtistInput;
    const updated = await artistsService.updateArtist(id, payload);
    if (!updated) {
      res.status(404).json({ success: false, error: { message: "Artista no encontrado" } });
      return;
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteArtist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = extractId(req);
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, error: { message: "ID de artista inválido" } });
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
        ? await artistsService.hardDeleteArtist(id)
        : await artistsService.softDeleteArtist(id);

    if (!result) {
      res.status(404).json({ success: false, error: { message: "Artista no encontrado" } });
      return;
    }

    res.status(200).json({
      success: true,
      mode,
      message:
        mode === "hard"
          ? "Artista eliminado definitivamente"
          : "Artista desactivado correctamente",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
