import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toDateTimeLocalValue } from "../../lib/format";
import { eventFormSchema, type EventFormValues } from "../../schemas/event.schema";
import type { Event, EventPayload } from "../../types/event";

interface EventFormProps {
  initialEvent?: Event | null;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel: () => void;
}

function getDefaultValues(event?: Event | null): EventFormValues {
  if (!event) {
    return {
      title: "",
      description: "",
      date: "",
      price: 0,
      availableTickets: 100,
      posterUrl: "",
    };
  }
  return {
    title: event.title,
    description: event.description,
    date: toDateTimeLocalValue(event.date),
    price: event.price,
    availableTickets: event.availableTickets,
    posterUrl: event.posterUrl ?? "",
  };
}

export const EventForm = ({
  initialEvent,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: EventFormProps) => {
  const isEditing = Boolean(initialEvent);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: getDefaultValues(initialEvent),
  });

  useEffect(() => {
    reset(getDefaultValues(initialEvent));
  }, [initialEvent, reset]);

  const handleFormSubmit = async (values: EventFormValues) => {
    await onSubmit({
      title: values.title,
      description: values.description,
      date: new Date(values.date).toISOString(),
      price: values.price,
      availableTickets: values.availableTickets,
      posterUrl: values.posterUrl || undefined,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {isEditing ? "Editar Evento" : "Nuevo Evento"}
          </h3>
          <p className="text-xs text-slate-500">
            {isEditing
              ? "Modificá los campos necesarios y guardá los cambios."
              : "Completá los datos para publicar un nuevo evento en la cartelera."}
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
          <div className="sm:col-span-2">
            <label htmlFor="event-title" className="block text-sm font-medium text-slate-700">
              Título
            </label>
            <input
              id="event-title"
              type="text"
              aria-invalid={Boolean(errors.title)}
              {...register("title")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Ej. Noche de Rock Sinfónico"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="event-description" className="block text-sm font-medium text-slate-700">
              Descripción
            </label>
            <textarea
              id="event-description"
              rows={3}
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="Detalle del espectáculo, artistas invitados o información relevante..."
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="event-date" className="block text-sm font-medium text-slate-700">
              Fecha y hora
            </label>
            <input
              id="event-date"
              type="datetime-local"
              aria-invalid={Boolean(errors.date)}
              {...register("date")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {errors.date && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.date.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="event-poster" className="block text-sm font-medium text-slate-700">
              URL de póster (opcional)
            </label>
            <input
              id="event-poster"
              type="url"
              aria-invalid={Boolean(errors.posterUrl)}
              {...register("posterUrl")}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
              placeholder="https://..."
            />
            {errors.posterUrl && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.posterUrl.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="event-price" className="block text-sm font-medium text-slate-700">
              Precio (ARS)
            </label>
            <input
              id="event-price"
              type="number"
              min={0}
              step="100"
              aria-invalid={Boolean(errors.price)}
              {...register("price", { valueAsNumber: true })}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {errors.price && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="event-tickets" className="block text-sm font-medium text-slate-700">
              Entradas disponibles
            </label>
            <input
              id="event-tickets"
              type="number"
              min={0}
              step="1"
              aria-invalid={Boolean(errors.availableTickets)}
              {...register("availableTickets", { valueAsNumber: true })}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500"
            />
            {errors.availableTickets && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.availableTickets.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Guardando..."
              : isEditing
                ? "Guardar cambios"
                : "Crear evento"}
          </button>
        </div>
      </form>
    </div>
  );
};
