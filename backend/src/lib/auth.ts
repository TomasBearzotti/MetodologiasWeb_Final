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

  return betterAuth({
    baseURL: requireEnv("BETTER_AUTH_URL"),
    database: mongodbAdapter(client.db(), { client }),
    emailAndPassword: {
      enabled: true,
    },
    socialProviders: {
      github: {
        clientId: requireEnv("GITHUB_CLIENT_ID"),
        clientSecret: requireEnv("GITHUB_CLIENT_SECRET"),
      },
    },
    account: {
      accountLinking: { trustedProviders: ["github"] },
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
