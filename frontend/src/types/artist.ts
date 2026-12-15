import type { PaginationMeta } from "./event";

// Debe coincidir con ARTIST_GENRES de backend/src/models/Artist.ts.
export const ARTIST_GENRES = [
  "Rock",
  "Pop",
  "Indie",
  "Jazz",
  "Blues",
  "Tango",
  "Folklore",
  "Electrónica",
  "Metal",
  "Clásica",
  "Teatro",
  "Comedia",
] as const;

export type ArtistGenre = (typeof ARTIST_GENRES)[number];

export type ArtistSort = "name" | "listeners" | "debut";

export interface ArtistPayload {
  name: string;
  genre: ArtistGenre;
  country: string;
  debutDate: string;
  monthlyListeners: number;
  isVerified: boolean;
  photoUrl?: string;
  isActive?: boolean;
}

export interface Artist extends ArtistPayload {
  _id: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArtistsQueryParams {
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  search?: string;
  genre?: ArtistGenre;
  verified?: boolean;
  sort?: ArtistSort;
}

export interface PaginatedArtistsResponse {
  success: boolean;
  data: Artist[];
  pagination: PaginationMeta;
}
