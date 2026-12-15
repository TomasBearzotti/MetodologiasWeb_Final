import { Router } from "express";
import * as artistsController from "../controllers/artists.controller.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.js";
import { createArtistSchema, updateArtistSchema } from "../schemas/artist.schema.js";

const router = Router();

// Endpoints publicos
router.get("/", artistsController.getArtists);
router.get("/:id", artistsController.getArtistById);

// Endpoints protegidos (solo admin)
router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  validateBody(createArtistSchema),
  artistsController.createArtist,
);
router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  validateBody(updateArtistSchema),
  artistsController.updateArtist,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  artistsController.deleteArtist,
);

export default router;
