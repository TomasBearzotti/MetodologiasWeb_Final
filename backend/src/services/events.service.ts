import { Event } from "../models/Event.js";
import type { CreateEventInput, UpdateEventInput } from "../schemas/event.schema.js";

export async function listEvents(includeInactive = false) {
  const filter = includeInactive ? {} : { isActive: true };
  return Event.find(filter).sort({ date: 1 });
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
