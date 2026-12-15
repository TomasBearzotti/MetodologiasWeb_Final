import { Router } from "express";
import { chatWithAgent } from "../controllers/agent.controller.js";
import { validateBody } from "../middlewares/validate.js";
import { agentChatSchema } from "../schemas/agent.schema.js";

const router = Router();

// Endpoint publico para consultar la cartelera mediante el asistente IA
router.post("/chat", validateBody(agentChatSchema), chatWithAgent);

export default router;
