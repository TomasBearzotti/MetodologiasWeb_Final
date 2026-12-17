import type { PaginationMeta } from "./event";

export interface Venue {
  _id: string;
  name: string;
  address: string;
  city: string;
  capacity: number;
  openingDate: string;
  isAccessible: boolean;
  photoUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VenuePayload {
  name: string;
  address: string;
  city: string;
  capacity: number;
  openingDate: string;
  isAccessible: boolean;
  photoUrl?: string;
  isActive?: boolean;
}

export type VenueDeleteMode = "soft" | "hard";

export interface VenueApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  mode?: VenueDeleteMode;
}

export interface VenuesQueryParams {
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  search?: string;
}

export interface PaginatedVenuesResponse {
  success: boolean;
  data: Venue[];
  pagination: PaginationMeta;
}
