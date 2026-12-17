// Protege rutas mediante Better Auth leyendo la cookie de sesion.
import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { getAuth } from "../lib/auth.js";
import { UserRole } from "../types/auth.types.js";

export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await getAuth().api.getSession({ headers: fromNodeHeaders(req.headers) });

    if (!session) {
      res.status(401).json({ success: false, error: { message: "Sesion requerida" } });
      return;
    }

    req.user = session.user;
    next();
  } catch (error) {
    console.error("[auth] error reading session:", error);
    res.status(500).json({ success: false, error: { message: "No se pudo verificar la sesion" } });
  }
}

export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  if (
    !process.env.MONGODB_URI ||
    !process.env.BETTER_AUTH_URL ||
    !process.env.BETTER_AUTH_SECRET
  ) {
    next();
    return;
  }

  try {
    const session = await getAuth().api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (session) req.user = session.user;
    next();
  } catch (error) {
    next(error);
  }
}

// requireRole: siempre se usa DESPUES de authMiddleware, asume que req.user ya esta seteado.
export function requireRole(...rolesPermitidos: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: "Sesion requerida" } });
      return;
    }

    if (!rolesPermitidos.includes(req.user.role as UserRole)) {
      res.status(403).json({ success: false, error: { message: "No tenes permisos para realizar esta accion" } });
      return;
    }

    next();
  };
}
