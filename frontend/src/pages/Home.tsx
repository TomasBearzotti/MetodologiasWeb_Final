import { useState } from "react";
import { EventCard } from "../components/EventCard";
import { ListControlsBar } from "../components/ListControlsBar";
import { Pagination } from "../components/Pagination";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getErrorMessage } from "../lib/api";
import { useGetEventsQuery } from "../store/eventsApi";

export const Home = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetEventsQuery({
    page,
    limit,
    search: debouncedSearch || undefined,
  });

  const events = data?.data ?? [];
  const pagination = data?.pagination;
  const totalActive = pagination?.total ?? events.length;
  const hasActiveSearch = debouncedSearch.trim().length > 0;

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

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
            {totalActive} {totalActive === 1 ? "evento activo" : "eventos activos"}
          </p>
        )}
      </div>

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar eventos por título o descripción..."
        searchAriaLabel="Buscar eventos"
        pagination={pagination}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isFetching={isFetching}
      />

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((item) => (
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
          {hasActiveSearch ? (
            <>
              <h3 className="text-lg font-semibold text-slate-900">
                No encontramos eventos para &ldquo;{debouncedSearch.trim()}&rdquo;
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Probá con otra palabra clave o limpiá el buscador para ver toda la cartelera.
              </p>
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Limpiar búsqueda
              </button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-slate-900">
                Todavía no hay eventos activos en cartelera
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Volvé pronto para conocer las próximas funciones y recitales.
              </p>
            </>
          )}
        </div>
      )}

      {!isLoading && !isError && events.length > 0 && (
        <div className="space-y-6">
          <div
            className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
              isFetching={isFetching}
            />
          )}
        </div>
      )}
    </section>
  );
};
