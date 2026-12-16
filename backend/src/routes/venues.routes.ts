import { Router } from "express";
import * as venuesController from "../controllers/venues.controller.js";
import {
  authMiddleware,
  optionalAuthMiddleware,
  requireRole,
} from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.js";
import { createVenueSchema, updateVenueSchema } from "../schemas/venue.schema.js";

const router = Router();

router.get("/", optionalAuthMiddleware, venuesController.getVenues);
router.get("/:id", optionalAuthMiddleware, venuesController.getVenueById);

router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  validateBody(createVenueSchema),
  venuesController.createVenue,
);
router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  validateBody(updateVenueSchema),
  venuesController.updateVenue,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  venuesController.deleteVenue,
);

export default router;
