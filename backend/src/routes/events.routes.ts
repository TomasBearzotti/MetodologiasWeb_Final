import { Router } from "express";
import * as eventsController from "../controllers/events.controller.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.js";
import { createEventSchema, updateEventSchema } from "../schemas/event.schema.js";

const router = Router();

// Endpoints publicos
router.get("/", eventsController.getEvents);
router.get("/:id", eventsController.getEventById);

// Endpoints protegidos (solo admin)
router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  validateBody(createEventSchema),
  eventsController.createEvent,
);
router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  validateBody(updateEventSchema),
  eventsController.updateEvent,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  eventsController.deleteEvent,
);

export default router;
