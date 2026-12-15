/**
 * Tipos estrictos para la especificación Swagger 2.0 ("swagger": "2.0").
 * Permite que cada recurso (events, artists, venues) defina su propio módulo
 * sin conflictos de merge y con validación en tiempo de compilación.
 */

export interface SwaggerInfo {
  title: string;
  version: string;
  description?: string;
}

export interface SwaggerTag {
  name: string;
  description?: string;
}

export interface SwaggerSchema {
  type?: "object" | "array" | "string" | "number" | "integer" | "boolean";
  format?: string;
  description?: string;
  example?: unknown;
  default?: unknown;
  enum?: readonly (string | number | boolean)[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minProperties?: number;
  required?: string[];
  properties?: Record<string, SwaggerSchema>;
  items?: SwaggerSchema;
  additionalProperties?: boolean | SwaggerSchema;
  $ref?: string;
}

export interface SwaggerParameter {
  name: string;
  in: "query" | "header" | "path" | "formData" | "body";
  description?: string;
  required?: boolean;
  type?: "string" | "number" | "integer" | "boolean" | "array" | "file";
  format?: string;
  default?: unknown;
  enum?: readonly (string | number | boolean)[];
  minimum?: number;
  maximum?: number;
  schema?: SwaggerSchema;
}

export interface SwaggerResponse {
  description: string;
  schema?: SwaggerSchema;
}

export type SwaggerSecurityRequirement = Record<string, string[]>;

export interface SwaggerOperation {
  tags?: string[];
  summary?: string;
  description?: string;
  operationId?: string;
  consumes?: string[];
  produces?: string[];
  parameters?: SwaggerParameter[];
  responses: Record<string, SwaggerResponse>;
  security?: SwaggerSecurityRequirement[];
}

export interface SwaggerPathItem {
  get?: SwaggerOperation;
  post?: SwaggerOperation;
  put?: SwaggerOperation;
  patch?: SwaggerOperation;
  delete?: SwaggerOperation;
}

export interface SwaggerSecurityDefinition {
  type: "basic" | "apiKey" | "oauth2";
  description?: string;
  name?: string;
  in?: "query" | "header";
}

export interface SwaggerResourceModule {
  tags: SwaggerTag[];
  paths: Record<string, SwaggerPathItem>;
  definitions: Record<string, SwaggerSchema>;
}

export interface Swagger2Document {
  swagger: "2.0";
  info: SwaggerInfo;
  basePath: string;
  consumes: string[];
  produces: string[];
  tags: SwaggerTag[];
  securityDefinitions: Record<string, SwaggerSecurityDefinition>;
  paths: Record<string, SwaggerPathItem>;
  definitions: Record<string, SwaggerSchema>;
}
