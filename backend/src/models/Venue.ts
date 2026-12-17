import { Schema, model, type InferSchemaType } from "mongoose";

const venueSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "La dirección es obligatoria"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "La ciudad es obligatoria"],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, "La capacidad es obligatoria"],
      min: [1, "La capacidad debe ser mayor que cero"],
      validate: {
        validator: Number.isSafeInteger,
        message: "La capacidad debe ser un número entero",
      },
    },
    openingDate: {
      type: Date,
      required: [true, "La fecha de apertura es obligatoria"],
    },
    isAccessible: {
      type: Boolean,
      default: false,
    },
    photoUrl: {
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

venueSchema.index({ isActive: 1, openingDate: 1 });

export type VenueDocument = InferSchemaType<typeof venueSchema>;

export const Venue = model("Venue", venueSchema);
