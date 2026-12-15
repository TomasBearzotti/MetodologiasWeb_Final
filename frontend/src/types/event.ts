export interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  price: number;
  availableTickets: number;
  posterUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventPayload {
  title: string;
  description: string;
  date: string;
  price: number;
  availableTickets: number;
  posterUrl?: string;
  isActive?: boolean;
}

export type DeleteMode = "soft" | "hard";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface EventsQueryParams {
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  search?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  mode?: DeleteMode;
}

export interface PaginatedEventsResponse {
  success: boolean;
  data: Event[];
  pagination: PaginationMeta;
}
