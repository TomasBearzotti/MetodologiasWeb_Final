import express, { Request, Response } from "express";
import "dotenv/config";
import v1Router from "./routes/index.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

// Infraestructura base desacoplada lista para reactivar en futuras iteraciones:
// - Base de datos: import { connectMongoDB } from "./config/db.js";
// - Better Auth:   import { toNodeHandler } from "better-auth/node"; import { getAuth } from "./lib/auth.js";
//                  Montar app.all("/api/auth/*splat", toNodeHandler(getAuth())) ANTES de express.json().

const app = express();
const PORT: number = Number(process.env.PORT) || 3000;
type Environment = "development" | "test" | "production";
const NODE_ENV: Environment = (process.env.NODE_ENV as Environment) ?? "development";

app.use(express.json());
app.use("/api/v1", v1Router);

if (NODE_ENV === "development") {
  app.get("/", (_req: Request, res: Response) => {
    res.json({ status: "ok", message: "Backend template running" });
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
  app.listen(PORT, () => {
    console.log(`[server] listening on port ${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("[server] failed to start:", error);
  process.exit(1);
});
