import { baseApi } from "./api";
import type { ApiResponse, DeleteMode, Event, EventPayload } from "../types/event";

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getEvents: build.query<Event[], { includeInactive?: boolean } | void>({
      query: (params) => ({
        url: "/events",
        method: "GET",
        params: params?.includeInactive ? { includeInactive: "true" } : undefined,
      }),
      transformResponse: (response: ApiResponse<Event[]>) => response.data,
      providesTags: (result) =>
        result
          ? [
              { type: "Eventos" as const, id: "LIST" },
              ...result.map(({ _id }) => ({ type: "Eventos" as const, id: _id })),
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
