// RTK Query: base API compartida con baseUrl relativo "/api" (via axiosBaseQuery).
// Cada integrante puede agregar sus recursos usando baseApi.injectEndpoints(...).
import { createApi, type BaseQueryFn } from "@reduxjs/toolkit/query/react";
import type { AxiosRequestConfig } from "axios";
import { api as http, getErrorMessage } from "../lib/api";

// Reutiliza la instancia de Axios (baseURL: "/api", withCredentials: true) y devuelve errores como string.
const axiosBaseQuery: BaseQueryFn<AxiosRequestConfig, unknown, string> = async (config) => {
  try {
    const { data } = await http.request(config);
    return { data };
  } catch (err) {
    return { error: getErrorMessage(err) };
  }
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery,
  tagTypes: ["Eventos", "Artistas", "Recintos"],
  endpoints: () => ({}),
});
