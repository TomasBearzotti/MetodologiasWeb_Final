import { useState } from "react";
import { VenueCard } from "../components/VenueCard";
import { ListControlsBar } from "../components/ListControlsBar";
import { Pagination } from "../components/Pagination";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getErrorMessage } from "../lib/api";
import { useGetVenuesQuery } from "../store/venuesApi";

export const Venues = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetVenuesQuery({
    page,
    limit,
    search: debouncedSearch,
  });

  const venues = data?.data ?? [];
  const pagination = data?.pagination;
  const hasActiveSearch = debouncedSearch.trim().length > 0;

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Recintos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Conocé los espacios donde se realizan nuestros eventos.
          </p>
        </div>
        {!isLoading && !isError && pagination && (
          <p className="text-xs font-medium text-slate-500">
            {pagination.total}{" "}
            {pagination.total === 1 ? "recinto activo" : "recintos activos"}
          </p>
        )}
      </div>

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar recintos por nombre, dirección o ciudad..."
        searchAriaLabel="Buscar recintos"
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
          <p className="font-semibold">No pudimos cargar los recintos.</p>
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

      {!isLoading && !isError && venues.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            {hasActiveSearch
              ? `No encontramos recintos para "${debouncedSearch.trim()}".`
              : "Todavía no hay recintos disponibles"}
          </h2>
          {hasActiveSearch ? (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Limpiar búsqueda
            </button>
          ) : (
            <p className="mt-1 text-sm text-slate-600">
              Volvé pronto para conocer los espacios disponibles.
            </p>
          )}
        </div>
      )}

      {!isLoading && !isError && venues.length > 0 && (
        <div
          className={`space-y-6 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((venue) => (
              <VenueCard key={venue._id} venue={venue} />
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
