import { useState } from "react";
import { Link } from "react-router";
import type { Venue } from "../types/venue";

const venueCapacityFormatter = new Intl.NumberFormat("es-AR");

interface VenueCardProps {
  venue: Venue;
}

export const VenueCard = ({ venue }: VenueCardProps) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(venue.photoUrl) && !imgError;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/venues/${venue._id}`}
        className="block aspect-[16/10] w-full overflow-hidden bg-slate-100"
        aria-label={`Ver detalle de ${venue.name}`}
      >
        {showImage ? (
          <img
            src={venue.photoUrl}
            alt={venue.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-600/90 to-indigo-700 p-4 text-center text-white">
            <span className="text-xs font-semibold tracking-wider uppercase opacity-80">
              EventPass
            </span>
            <span className="mt-1 line-clamp-2 text-lg font-bold">{venue.name}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium tracking-wide text-brand-700 uppercase">{venue.city}</p>
        <h3 className="mt-1.5 line-clamp-2 text-lg font-bold text-slate-900">
          <Link to={`/venues/${venue._id}`} className="hover:text-brand-600">
            {venue.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-slate-600">{venue.address}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm">
          <span className="font-medium text-slate-700">
            Capacidad: {venueCapacityFormatter.format(venue.capacity)}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              venue.isAccessible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {venue.isAccessible ? "Accesible" : "No accesible"}
          </span>
        </div>
        <Link
          to={`/venues/${venue._id}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Ver recinto
        </Link>
      </div>
    </article>
  );
};
