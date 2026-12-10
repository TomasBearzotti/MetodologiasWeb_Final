import { useState } from "react";
import { Link, useParams } from "react-router";
import { getErrorMessage } from "../lib/api";
import { formatEventDate, formatPrice } from "../lib/format";
import { useGetEventByIdQuery } from "../store/eventsApi";

export const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [imgError, setImgError] = useState(false);

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useGetEventByIdQuery(id ?? "", { skip: !id });

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-56 items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
      >
        Cargando detalle del evento...
      </div>
    );
  }

  if (isError || !event) {
    return (
      <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Evento no encontrado</h2>
        <p className="mt-2 text-sm text-slate-600">
          {isError
            ? getErrorMessage(error)
            : "El evento que buscás no existe o ya no está disponible."}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Volver a la cartelera
        </Link>
      </section>
    );
  }

  const showImage = Boolean(event.posterUrl) && !imgError;

  return (
    <article className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
        >
          ← Volver a la cartelera
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="aspect-[16/10] w-full bg-slate-100 md:aspect-auto md:min-h-80">
            {showImage ? (
              <img
                src={event.posterUrl}
                alt={event.title}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-brand-600 to-indigo-700 p-6 text-center text-white">
                <span className="text-xs font-semibold tracking-wider uppercase opacity-80">
                  EventPass
                </span>
                <span className="mt-2 text-xl font-bold">{event.title}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    event.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {event.isActive ? "Activo en cartelera" : "Inactivo"}
                </span>
                <span className="text-xs font-medium text-brand-700 uppercase">
                  {formatEventDate(event.date)}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{event.title}</h1>

              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                {event.description}
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Precio</dt>
                <dd className="mt-1 text-xl font-bold text-slate-900">
                  {formatPrice(event.price)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">
                  Entradas disponibles
                </dt>
                <dd className="mt-1 text-xl font-bold text-slate-900">
                  {event.availableTickets > 0 ? event.availableTickets : "Agotado"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </article>
  );
};
