import { baseApi } from "./api";
import type {
  PaginatedVenuesResponse,
  VenueApiResponse,
  Venue,
  VenueDeleteMode,
  VenuePayload,
  VenuesQueryParams,
} from "../types/venue";

export const venuesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getVenues: build.query<PaginatedVenuesResponse, VenuesQueryParams | void>({
      query: (params) => {
        const queryParams: Record<string, string | number> = {};
        if (params?.page !== undefined) queryParams.page = params.page;
        if (params?.limit !== undefined) queryParams.limit = params.limit;
        if (params?.includeInactive) queryParams.includeInactive = "true";
        if (params?.search?.trim()) queryParams.search = params.search.trim();

        return {
          url: "/venues",
          method: "GET",
          params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
        };
      },
      providesTags: (result) =>
        result
          ? [
              { type: "Recintos" as const, id: "LIST" },
              ...result.data.map(({ _id }) => ({ type: "Recintos" as const, id: _id })),
            ]
          : [{ type: "Recintos" as const, id: "LIST" }],
    }),

    getVenueById: build.query<Venue, string>({
      query: (id) => ({
        url: `/venues/${id}`,
        method: "GET",
      }),
      transformResponse: (response: VenueApiResponse<Venue>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Recintos", id }],
    }),

    createVenue: build.mutation<Venue, VenuePayload>({
      query: (data) => ({
        url: "/venues",
        method: "POST",
        data,
      }),
      transformResponse: (response: VenueApiResponse<Venue>) => response.data,
      invalidatesTags: [{ type: "Recintos", id: "LIST" }],
    }),

    updateVenue: build.mutation<Venue, { id: string; data: Partial<VenuePayload> }>({
      query: ({ id, data }) => ({
        url: `/venues/${id}`,
        method: "PUT",
        data,
      }),
      transformResponse: (response: VenueApiResponse<Venue>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Recintos", id },
        { type: "Recintos", id: "LIST" },
      ],
    }),

    deleteVenue: build.mutation<
      VenueApiResponse<Venue>,
      { id: string; mode: VenueDeleteMode }
    >({
      query: ({ id, mode }) => ({
        url: `/venues/${id}`,
        method: "DELETE",
        params: { mode },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Recintos", id },
        { type: "Recintos", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetVenuesQuery,
  useGetVenueByIdQuery,
  useCreateVenueMutation,
  useUpdateVenueMutation,
  useDeleteVenueMutation,
} = venuesApi;
