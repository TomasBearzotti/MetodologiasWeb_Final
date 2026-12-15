import { Event } from "../models/Event.js";
import { escapeRegex } from "../lib/escape-regex.js";
import type {
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from "../schemas/event.schema.js";
import type { PaginationMeta } from "../types/pagination.types.js";

export async function listEvents({ page, limit, includeInactive, search }: ListEventsQuery) {
  const filter: Record<string, unknown> = includeInactive ? {} : { isActive: true };

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: safeRegex }, { description: safeRegex }];
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Event.find(filter).sort({ date: 1, _id: 1 }).skip(skip).limit(limit),
    Event.countDocuments(filter),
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

export async function getEventById(id: string) {
  return Event.findById(id);
}

export async function createEvent(data: CreateEventInput) {
  return Event.create(data);
}

export async function updateEvent(id: string, data: UpdateEventInput) {
  return Event.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
}

export async function softDeleteEvent(id: string) {
  return Event.findByIdAndUpdate(id, { isActive: false }, { new: true });
}

export async function hardDeleteEvent(id: string) {
  return Event.findByIdAndDelete(id);
}
