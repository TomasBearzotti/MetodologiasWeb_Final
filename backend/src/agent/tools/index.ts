import type { StructuredToolInterface } from "@langchain/core/tools";
import { artistsTools } from "./artists.tools.js";
import { eventsTools } from "./events.tools.js";
import { venuesTools } from "./venues.tools.js";

/**
 * Registro modular de herramientas de solo lectura para el Agente LLM.
 * Para sumar nuevas tools en futuros PRs sin conflictos de merge:
 * 1. Creá `backend/src/agent/tools/venues.tools.ts` (ej. `search_venues`).
 * 2. Importá el arreglo del recurso y agregalo con spread debajo.
 */
export const tools: StructuredToolInterface[] = [
  ...eventsTools,
  ...artistsTools,
  ...venuesTools,
];
