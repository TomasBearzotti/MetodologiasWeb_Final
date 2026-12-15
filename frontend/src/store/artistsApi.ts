import { baseApi } from "./api";
import type {
  Artist,
  ArtistPayload,
  ArtistsQueryParams,
  PaginatedArtistsResponse,
} from "../types/artist";
import type { ApiResponse, DeleteMode } from "../types/event";

export const artistsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getArtists: build.query<PaginatedArtistsResponse, ArtistsQueryParams>({
      // Axios omite los parametros undefined, asi que solo viajan los filtros en uso.
      query: ({ search, ...params }) => ({
        url: "/artists",
        method: "GET",
        params: { ...params, search: search?.trim() || undefined },
      }),
      providesTags: (result) => [
        { type: "Artistas", id: "LIST" },
        ...(result?.data ?? []).map(({ _id }) => ({ type: "Artistas" as const, id: _id })),
      ],
    }),

    getArtistById: build.query<Artist, string>({
      query: (id) => ({ url: `/artists/${id}`, method: "GET" }),
      transformResponse: (response: ApiResponse<Artist>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Artistas", id }],
    }),

    createArtist: build.mutation<Artist, ArtistPayload>({
      query: (data) => ({ url: "/artists", method: "POST", data }),
      transformResponse: (response: ApiResponse<Artist>) => response.data,
      invalidatesTags: [{ type: "Artistas", id: "LIST" }],
    }),

    updateArtist: build.mutation<Artist, { id: string; data: Partial<ArtistPayload> }>({
      query: ({ id, data }) => ({ url: `/artists/${id}`, method: "PUT", data }),
      transformResponse: (response: ApiResponse<Artist>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Artistas", id },
        { type: "Artistas", id: "LIST" },
      ],
    }),

    deleteArtist: build.mutation<ApiResponse<Artist>, { id: string; mode: DeleteMode }>({
      query: ({ id, mode }) => ({ url: `/artists/${id}`, method: "DELETE", params: { mode } }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Artistas", id },
        { type: "Artistas", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetArtistsQuery,
  useGetArtistByIdQuery,
  useCreateArtistMutation,
  useUpdateArtistMutation,
  useDeleteArtistMutation,
} = artistsApi;
