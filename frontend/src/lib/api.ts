import axios from "axios";

// Ruta relativa "/api": mismo origen que el front para que el navegador envie la cookie de sesion.
// En local la resuelve el proxy de Vite; en Render, el rewrite /api/* del Static Site.
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

// Normaliza errores del backend ({ error: "..." } o { error: { message } }) y de Axios.
export const getErrorMessage = (err: unknown): string => {
  if (typeof err === "string") return err;
  if (axios.isAxiosError(err)) {
    const error = err.response?.data?.error;
    return typeof error === "string" ? error : (error?.message ?? err.message);
  }
  if (err instanceof Error) return err.message;
  return "Error desconocido";
};
