import { useEffect } from "react";
import { useState } from "react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpload } from "../ImageUpload";
import { venueFormSchema, type VenueFormValues } from "../../schemas/venue.schema";
import type { Venue, VenuePayload } from "../../types/venue";

interface VenueFormProps {
  initialVenue?: Venue | null;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmit: (payload: VenuePayload) => Promise<void>;
  onCancel: () => void;
}

function getDefaultValues(venue?: Venue | null): DefaultValues<VenueFormValues> {
  if (!venue) {
    return {
      name: "",
      address: "",
      city: "",
      openingDate: "",
      isAccessible: false,
      photoUrl: "",
    };
  }

  const parsedDate = new Date(venue.openingDate);
  return {
    name: venue.name,
    address: venue.address,
    city: venue.city,
    capacity: venue.capacity,
    openingDate: Number.isNaN(parsedDate.getTime())
      ? ""
      : parsedDate.toISOString().slice(0, 10),
    isAccessible: venue.isAccessible,
    photoUrl: venue.photoUrl ?? "",
  };
}

export const VenueForm = ({
  initialVenue,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: VenueFormProps) => {
  const isEditing = Boolean(initialVenue);
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<VenueFormValues>({
    resolver: zodResolver(venueFormSchema),
    defaultValues: getDefaultValues(initialVenue),
  });
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoUrl = useWatch({ control, name: "photoUrl" });

  useEffect(() => {
    reset(getDefaultValues(initialVenue));
  }, [initialVenue, reset]);

  const handleFormSubmit = async (values: VenueFormValues) => {
    await onSubmit({
      name: values.name,
      address: values.address,
      city: values.city,
      capacity: values.capacity,
      openingDate: values.openingDate,
      isAccessible: values.isAccessible,
      photoUrl: values.photoUrl,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {isEditing ? "Editar Recinto" : "Nuevo Recinto"}
          </h3>
          <p className="text-xs text-slate-500">
            Completá la información del recinto y guardá los cambios.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
        >
          Cerrar
        </button>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="venue-name" className="block text-sm font-medium text-slate-700">
              Nombre
            </label>
            <input
              id="venue-name"
              type="text"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Ej. Teatro Central"
            />
            {errors.name && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="venue-city" className="block text-sm font-medium text-slate-700">
              Ciudad
            </label>
            <input
              id="venue-city"
              type="text"
              aria-invalid={Boolean(errors.city)}
              {...register("city")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Ej. Buenos Aires"
            />
            {errors.city && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="venue-address" className="block text-sm font-medium text-slate-700">
              Dirección
            </label>
            <input
              id="venue-address"
              type="text"
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Calle y número"
            />
            {errors.address && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.address.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="venue-capacity" className="block text-sm font-medium text-slate-700">
              Capacidad
            </label>
            <input
              id="venue-capacity"
              type="number"
              min={1}
              step={1}
              aria-invalid={Boolean(errors.capacity)}
              {...register("capacity", { valueAsNumber: true })}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Ej. 500"
            />
            {errors.capacity && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.capacity.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="venue-opening-date"
              className="block text-sm font-medium text-slate-700"
            >
              Fecha de apertura
            </label>
            <input
              id="venue-opening-date"
              type="date"
              aria-invalid={Boolean(errors.openingDate)}
              {...register("openingDate")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {errors.openingDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.openingDate.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <ImageUpload
              folder="venues"
              label="Fotografía del recinto (opcional)"
              value={photoUrl}
              onChange={(url) =>
                setValue("photoUrl", url, { shouldDirty: true, shouldValidate: true })
              }
              error={errors.photoUrl?.message}
              disabled={isSubmitting}
              onUploadingChange={setIsUploadingPhoto}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
            <input
              type="checkbox"
              {...register("isAccessible")}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
            />
            Accesible para personas con movilidad reducida
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting || isUploadingPhoto}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingPhoto}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploadingPhoto
              ? "Esperando imagen..."
              : isSubmitting
                ? "Guardando..."
                : isEditing
                  ? "Guardar cambios"
                  : "Crear recinto"}
          </button>
        </div>
      </form>
    </div>
  );
};
