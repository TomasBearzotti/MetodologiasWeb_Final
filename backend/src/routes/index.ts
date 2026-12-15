// Agrega los routers de cada recurso bajo /api. Las nuevas entidades del dominio se montan aqui.
import { Router } from "express";
import eventsRouter from "./events.routes.js";
import uploadsRouter from "./uploads.routes.js";

const router = Router();

router.use("/events", eventsRouter);
router.use("/uploads", uploadsRouter);

export default router;
