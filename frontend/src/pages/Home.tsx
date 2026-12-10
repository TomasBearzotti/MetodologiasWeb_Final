import { EventCard } from "../components/EventCard";
import { getErrorMessage } from "../lib/api";
import { useGetEventsQuery } from "../store/eventsApi";

export const Home = () => {
  const { data: events = [], isLoading, isError, error, refetch } = useGetEventsQuery();

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            EventPass — Cartelera de Eventos
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Descubrí los próximos recitales, obras de teatro y espectáculos disponibles.
          </p>
        </div>
        {!isLoading && !isError && (
          <p className="text-xs font-medium text-slate-500">
            {events.length} {events.length === 1 ? "evento activo" : "eventos activos"}
          </p>
        )}
      </div>

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700"
        >
          <p className="font-semibold">No pudimos cargar la cartelera de eventos.</p>
          <p className="mt-1 text-sm">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !isError && events.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Todavía no hay eventos activos en cartelera
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Volvé pronto para conocer las próximas funciones y recitales.
          </p>
        </div>
      )}

      {!isLoading && !isError && events.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
};
