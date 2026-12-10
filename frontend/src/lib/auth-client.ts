// Cliente de Better Auth.
// Sin baseURL absoluto: comparte origen con la API (/api/auth/* via proxy de Vite en local o rewrite en Render).
import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [adminClient()],
});

// useSession mantiene sincronizada la sesion al cargar/recargar la pagina (/api/auth/get-session).
export const { useSession, signIn, signUp, signOut } = authClient;

interface AuthErrorLike {
  code?: string;
  message?: string;
  status?: number;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "El email o la contraseña son incorrectos.",
  USER_ALREADY_EXISTS: "Ya existe una cuenta registrada con ese email.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe una cuenta registrada con ese email.",
  INVALID_EMAIL: "El formato del email no es válido.",
  PASSWORD_TOO_SHORT: "La contraseña debe tener al menos 8 caracteres.",
  INVALID_PASSWORD: "La contraseña ingresada no es válida.",
  USER_NOT_FOUND: "No encontramos una cuenta asociada a ese email.",
  FAILED_TO_CREATE_USER: "No se pudo crear la cuenta. Verificá los datos e intentá nuevamente.",
};

export function getAuthErrorMessage(
  error: AuthErrorLike | null | undefined,
  fallback = "Ocurrió un error al procesar la solicitud. Intentá nuevamente.",
): string {
  if (!error) return fallback;
  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }
  const message = error.message?.toLowerCase() ?? "";
  if (message.includes("already exists") || message.includes("already registered")) {
    return "Ya existe una cuenta registrada con ese email.";
  }
  if (message.includes("invalid email or password") || message.includes("invalid credentials")) {
    return "El email o la contraseña son incorrectos.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "No pudimos conectarnos con el servidor. Verificá tu conexión e intentá nuevamente.";
  }
  return error.message || fallback;
}
