// Agrega los routers de cada recurso bajo /api.
import { Router } from "express";
import agentRouter from "./agent.routes.js";
import artistsRouter from "./artists.routes.js";
import eventsRouter from "./events.routes.js";
import uploadsRouter from "./uploads.routes.js";
import venuesRouter from "./venues.routes.js";

const router = Router();

router.use("/agent", agentRouter);
router.use("/artists", artistsRouter);
router.use("/events", eventsRouter);
router.use("/uploads", uploadsRouter);
router.use("/venues", venuesRouter);

export default router;
