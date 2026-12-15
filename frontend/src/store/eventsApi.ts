import { baseApi } from "./api";
import type {
  ApiResponse,
  DeleteMode,
  Event,
  EventPayload,
  EventsQueryParams,
  PaginatedEventsResponse,
} from "../types/event";

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getEvents: build.query<PaginatedEventsResponse, EventsQueryParams | void>({
      query: (params) => {
        const queryParams: Record<string, string | number> = {};
        if (params?.page !== undefined) {
          queryParams.page = params.page;
        }
        if (params?.limit !== undefined) {
          queryParams.limit = params.limit;
        }
        if (params?.includeInactive) {
          queryParams.includeInactive = "true";
        }
        if (params?.search && params.search.trim() !== "") {
          queryParams.search = params.search.trim();
        }

        return {
          url: "/events",
          method: "GET",
          params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              { type: "Eventos" as const, id: "LIST" },
              ...result.data.map(({ _id }) => ({ type: "Eventos" as const, id: _id })),
            ]
          : [{ type: "Eventos" as const, id: "LIST" }],
    }),

    getEventById: build.query<Event, string>({
      query: (id) => ({
        url: `/events/${id}`,
        method: "GET",
      }),
      transformResponse: (response: ApiResponse<Event>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Eventos", id }],
    }),

    createEvent: build.mutation<Event, EventPayload>({
      query: (data) => ({
        url: "/events",
        method: "POST",
        data,
      }),
      transformResponse: (response: ApiResponse<Event>) => response.data,
      invalidatesTags: [{ type: "Eventos", id: "LIST" }],
    }),

    updateEvent: build.mutation<Event, { id: string; data: Partial<EventPayload> }>({
      query: ({ id, data }) => ({
        url: `/events/${id}`,
        method: "PUT",
        data,
      }),
      transformResponse: (response: ApiResponse<Event>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Eventos", id },
        { type: "Eventos", id: "LIST" },
      ],
    }),

    deleteEvent: build.mutation<ApiResponse<Event>, { id: string; mode: DeleteMode }>({
      query: ({ id, mode }) => ({
        url: `/events/${id}`,
        method: "DELETE",
        params: { mode },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Eventos", id },
        { type: "Eventos", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
} = eventsApi;
