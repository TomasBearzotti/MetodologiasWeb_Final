import { agentSwaggerModule } from "./agent.swagger.js";
import { artistsSwaggerModule } from "./artists.swagger.js";
import { baseSwagger } from "./base.swagger.js";
import { eventsSwaggerModule } from "./events.swagger.js";
import { uploadsSwaggerModule } from "./uploads.swagger.js";
import { venuesSwaggerModule } from "./venues.swagger.js";
import type { Swagger2Document, SwaggerResourceModule } from "./swagger.types.js";

/**
 * Registro modular de recursos Swagger 2.0.
 * Para documentar un nuevo recurso sin conflictos de merge:
 * 1. Creá tu módulo en `backend/src/docs/<recurso>.swagger.ts` (ej. `artists.swagger.ts`, `venues.swagger.ts`).
 * 2. Importalo y agregalo al arreglo `resourceModules` debajo.
 */
const resourceModules: SwaggerResourceModule[] = [
  eventsSwaggerModule,
  uploadsSwaggerModule,
  agentSwaggerModule,
  artistsSwaggerModule,
  venuesSwaggerModule,
];

function composeSwaggerDocument(
  base: Swagger2Document,
  modules: SwaggerResourceModule[],
): Swagger2Document {
  const tags = [...base.tags];
  const seenTags = new Set(tags.map((tag) => tag.name));
  const paths = { ...base.paths };
  const definitions = { ...base.definitions };

  for (const mod of modules) {
    for (const tag of mod.tags) {
      if (!seenTags.has(tag.name)) {
        seenTags.add(tag.name);
        tags.push(tag);
      }
    }

    Object.assign(paths, mod.paths);
    Object.assign(definitions, mod.definitions);
  }

  return {
    ...base,
    tags,
    paths,
    definitions,
  };
}

export const swaggerDocument: Swagger2Document = composeSwaggerDocument(
  baseSwagger,
  resourceModules,
);
