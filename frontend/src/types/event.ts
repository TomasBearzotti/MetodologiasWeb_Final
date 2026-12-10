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

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  mode?: DeleteMode;
}
