import type { SortOrder } from "mongoose";
import { escapeRegex } from "../lib/escape-regex.js";
import { Artist } from "../models/Artist.js";
import type {
  CreateArtistInput,
  ListArtistsQuery,
  UpdateArtistInput,
} from "../schemas/artist.schema.js";
import type { PaginationMeta } from "../types/pagination.types.js";

// _id desempata para que la paginación sea estable cuando dos artistas comparten valor.
const SORT_CRITERIA: Record<ListArtistsQuery["sort"], Record<string, SortOrder>> = {
  name: { name: 1, _id: 1 },
  listeners: { monthlyListeners: -1, _id: 1 },
  debut: { debutDate: 1, _id: 1 },
};

export async function listArtists({
  page,
  limit,
  includeInactive,
  search,
  genre,
  verified,
  sort,
}: ListArtistsQuery) {
  const filter: Record<string, unknown> = includeInactive ? {} : { isActive: true };

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: safeRegex }, { country: safeRegex }];
  }
  if (genre) filter.genre = genre;
  if (verified !== undefined) filter.isVerified = verified;

  const [data, total] = await Promise.all([
    Artist.find(filter)
      .sort(SORT_CRITERIA[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Artist.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);
  const pagination: PaginationMeta = {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1 && total > 0,
  };

  return { data, pagination };
}

export async function getArtistById(id: string) {
  return Artist.findById(id);
}

export async function createArtist(data: CreateArtistInput) {
  return Artist.create(data);
}

export async function updateArtist(id: string, data: UpdateArtistInput) {
  return Artist.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true });
}

export async function softDeleteArtist(id: string) {
  return Artist.findByIdAndUpdate(id, { isActive: false }, { returnDocument: "after" });
}

export async function hardDeleteArtist(id: string) {
  return Artist.findByIdAndDelete(id);
}
