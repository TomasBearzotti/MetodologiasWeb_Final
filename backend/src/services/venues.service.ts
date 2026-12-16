import { Venue } from "../models/Venue.js";
import { escapeRegex } from "../lib/escape-regex.js";
import type {
  CreateVenueInput,
  ListVenuesQuery,
  UpdateVenueInput,
} from "../schemas/venue.schema.js";
import type { PaginationMeta } from "../types/pagination.types.js";

export async function listVenues({ page, limit, includeInactive, search }: ListVenuesQuery) {
  const filter: Record<string, unknown> = includeInactive ? {} : { isActive: true };

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: safeRegex }, { address: safeRegex }, { city: safeRegex }];
  }

  const [data, total] = await Promise.all([
    Venue.find(filter)
      .sort({ openingDate: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Venue.countDocuments(filter),
  ]);
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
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

export async function getVenueById(id: string, includeInactive = false) {
  return Venue.findOne({ _id: id, ...(includeInactive ? {} : { isActive: true }) });
}

export async function createVenue(data: CreateVenueInput) {
  return Venue.create(data);
}

export async function updateVenue(id: string, data: UpdateVenueInput) {
  return Venue.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
}

export async function softDeleteVenue(id: string) {
  return Venue.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true, runValidators: true },
  );
}

export async function hardDeleteVenue(id: string) {
  return Venue.findByIdAndDelete(id);
}
