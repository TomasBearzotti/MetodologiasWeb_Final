// Better Auth desacoplado con inicializacion perezosa.
// No exige variables de entorno al importar el modulo: solo se inicializa cuando se llama a getAuth().
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} environment variable. Check your .env file (see .env.example).`);
  }
  return value;
}

function createAuth() {
  const client = new MongoClient(requireEnv("MONGODB_URI"));
  const trustedOrigins = process.env.BETTER_AUTH_TRUSTED_ORIGINS
    ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : undefined;

  return betterAuth({
    baseURL: requireEnv("BETTER_AUTH_URL"),
    ...(trustedOrigins && trustedOrigins.length > 0 ? { trustedOrigins } : {}),
    database: mongodbAdapter(client.db(), { client }),
    emailAndPassword: {
      enabled: true,
    },
    socialProviders: {
      ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: process.env.GITHUB_CLIENT_ID,
              clientSecret: process.env.GITHUB_CLIENT_SECRET,
            },
          }
        : {}),
      ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {}),
    },
    account: {
      accountLinking: { trustedProviders: ["github", "google"] },
    },
    plugins: [admin()],
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;

let authInstance: AuthInstance | null = null;

export function getAuth(): AuthInstance {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}
