// Middleware centralizado de manejo de errores HTTP.
import { NextFunction, Request, Response } from "express";

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const error: HttpError = err instanceof Error ? (err as HttpError) : new Error("Error interno del servidor");
  const status = error.statusCode ?? error.status ?? 500;
  const message = status >= 500 ? "Error interno del servidor" : error.message;

  if (status >= 500) {
    console.error("[error]", error);
  }

  res.status(status).json({
    success: false,
    error: { message },
  });
}
