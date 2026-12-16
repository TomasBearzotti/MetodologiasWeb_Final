import { useState } from "react";
import { Link, useParams } from "react-router";
import { getErrorMessage } from "../lib/api";
import { formatVenueDate } from "../lib/format";
import { useGetVenueByIdQuery } from "../store/venuesApi";

const venueCapacityFormatter = new Intl.NumberFormat("es-AR");

export const VenueDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [imgError, setImgError] = useState(false);
  const { data: venue, isLoading, isError, error } = useGetVenueByIdQuery(id ?? "", {
    skip: !id,
  });

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-56 items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
      >
        Cargando detalle del recinto...
      </div>
    );
  }

  if (isError || !venue || !venue.isActive) {
    return (
      <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Recinto no disponible</h1>
        <p className="mt-2 text-sm text-slate-600">
          {isError
            ? getErrorMessage(error)
            : "El recinto que buscás no existe o ya no está disponible."}
        </p>
        <Link
          to="/venues"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Volver a los recintos
        </Link>
      </section>
    );
  }

  const showImage = Boolean(venue.photoUrl) && !imgError;

  return (
    <article className="space-y-6">
      <div>
        <Link
          to="/venues"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
        >
          ← Volver a los recintos
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="aspect-[16/10] w-full bg-slate-100 md:aspect-auto md:min-h-80">
            {showImage ? (
              <img
                src={venue.photoUrl}
                alt={venue.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-brand-600 to-indigo-700 p-6 text-center text-white">
                <span className="text-xs font-semibold tracking-wider uppercase opacity-80">
                  EventPass
                </span>
                <span className="mt-2 text-xl font-bold">{venue.name}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-brand-700 uppercase">{venue.city}</p>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{venue.name}</h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {venue.address}
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Capacidad</dt>
                <dd className="mt-1 text-xl font-bold text-slate-900">
                  {venueCapacityFormatter.format(venue.capacity)} personas
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Accesibilidad</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {venue.isAccessible ? "Accesible" : "No accesible"}
                </dd>
              </div>
              <div className="col-span-2 border-t border-slate-200 pt-3">
                <dt className="text-xs font-medium text-slate-500 uppercase">
                  Fecha de apertura
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatVenueDate(venue.openingDate)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </article>
  );
};
