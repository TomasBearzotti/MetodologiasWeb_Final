import { Schema, model, type InferSchemaType } from "mongoose";

const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "La fecha es obligatoria"],
    },
    price: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    availableTickets: {
      type: Number,
      required: [true, "Las entradas disponibles son obligatorias"],
      min: [0, "Las entradas disponibles no pueden ser negativas"],
    },
    posterUrl: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.index({ isActive: 1, date: 1 });

export type EventDocument = InferSchemaType<typeof eventSchema>;

export const Event = model("Event", eventSchema);
