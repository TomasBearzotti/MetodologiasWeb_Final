import express, { Request, Response } from "express";
// dotenv primero: lib/auth.ts y config/db.ts leen variables de entorno.
import "dotenv/config";
import { toNodeHandler } from "better-auth/node";
import { getAuth } from "./lib/auth.js";
import { connectMongoDB } from "./config/db.js";
import apiRouter from "./routes/index.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();
app.set("trust proxy", 1);
const PORT: number = Number(process.env.PORT) || 3000;
type Environment = "development" | "test" | "production";
const NODE_ENV: Environment = (process.env.NODE_ENV as Environment) ?? "development";

const hasDatabaseConfig = Boolean(process.env.MONGODB_URI);
const hasAuthConfig = Boolean(
  process.env.MONGODB_URI && process.env.BETTER_AUTH_URL && process.env.BETTER_AUTH_SECRET,
);

// Better Auth ANTES de express.json(): el handler lee el body crudo del request.
// "*splat" es la sintaxis de comodin de Express 5.
if (hasAuthConfig) {
  app.all("/api/auth/*splat", toNodeHandler(getAuth()));
} else {
  console.warn("[auth] Better Auth desactivado: faltan MONGODB_URI, BETTER_AUTH_URL o BETTER_AUTH_SECRET en .env");
}

app.use(express.json());
app.use("/api", apiRouter);

if (NODE_ENV === "development") {
  app.get("/", (_req: Request, res: Response) => {
    res.json({ status: "ok", message: "EventPass backend running" });
  });
}

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    uptimeSeconds: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use(errorMiddleware);

async function startServer(): Promise<void> {
  if (hasDatabaseConfig) {
    await connectMongoDB();
  } else {
    console.warn("[mongodb] Conexion omitida: falta MONGODB_URI en .env");
  }

  app.listen(PORT, () => {
    console.log(`[server] EventPass listening on port ${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("[server] failed to start:", error);
  process.exit(1);
});
