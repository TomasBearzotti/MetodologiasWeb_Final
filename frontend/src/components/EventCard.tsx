import { useState } from "react";
import { Link } from "react-router";
import { formatEventDate, formatPrice } from "../lib/format";
import type { Event } from "../types/event";

interface EventCardProps {
  event: Event;
}

export const EventCard = ({ event }: EventCardProps) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(event.posterUrl) && !imgError;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/events/${event._id}`} className="block aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {showImage ? (
          <img
            src={event.posterUrl}
            alt={event.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-600/90 to-indigo-700 p-4 text-center text-white">
            <span className="text-xs font-semibold tracking-wider uppercase opacity-80">
              EventPass
            </span>
            <span className="mt-1 line-clamp-2 text-sm font-bold">{event.title}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium tracking-wide text-brand-700 uppercase">
          {formatEventDate(event.date)}
        </p>

        <h3 className="mt-1.5 line-clamp-2 text-lg font-bold text-slate-900">
          <Link to={`/events/${event._id}`} className="hover:text-brand-600">
            {event.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{event.description}</p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
          <span className="font-bold text-slate-900">{formatPrice(event.price)}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              event.availableTickets > 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {event.availableTickets > 0
              ? `${event.availableTickets} entradas`
              : "Agotado"}
          </span>
        </div>

        <Link
          to={`/events/${event._id}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Ver detalle
        </Link>
      </div>
    </article>
  );
};
