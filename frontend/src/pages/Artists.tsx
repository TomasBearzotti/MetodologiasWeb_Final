import { useState } from "react";
import { ArtistCard } from "../components/ArtistCard";
import { ListControlsBar } from "../components/ListControlsBar";
import { Pagination } from "../components/Pagination";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getErrorMessage } from "../lib/api";
import { useGetArtistsQuery } from "../store/artistsApi";
import { ARTIST_GENRES, type ArtistGenre, type ArtistSort } from "../types/artist";

const selectClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none";

export const Artists = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const [genre, setGenre] = useState<ArtistGenre | "">("");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [sort, setSort] = useState<ArtistSort>("name");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetArtistsQuery({
    page,
    limit,
    search: debouncedSearch,
    genre: genre || undefined,
    verified: onlyVerified || undefined,
    sort,
  });

  const artists = data?.data ?? [];
  const pagination = data?.pagination;
  const hasActiveFilters = debouncedSearch.trim() !== "" || genre !== "" || onlyVerified;

  // Al cambiar un filtro se vuelve a la primera pagina: la actual podria no existir.
  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setGenre("");
    setOnlyVerified(false);
    setPage(1);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Artistas</h2>
          <p className="mt-1 text-sm text-slate-600">
            Conocé a las bandas, solistas y compañías de EventPass.
          </p>
        </div>
        {pagination && (
          <p className="text-xs font-medium text-slate-500">
            {pagination.total} {pagination.total === 1 ? "artista" : "artistas"}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filtrar por género"
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value as ArtistGenre | "");
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">Todos los géneros</option>
          {ARTIST_GENRES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <select
          aria-label="Ordenar artistas"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as ArtistSort);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="name">Nombre (A-Z)</option>
          <option value="listeners">Más escuchados</option>
          <option value="debut">Mayor trayectoria</option>
        </select>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={onlyVerified}
            onChange={(e) => {
              setOnlyVerified(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 rounded border-slate-300"
          />
          Solo verificados
        </label>
      </div>

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar artistas por nombre o país..."
        searchAriaLabel="Buscar artistas"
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
          <p className="font-semibold">No pudimos cargar los artistas.</p>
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

      {!isLoading && !isError && artists.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            {hasActiveFilters
              ? "No encontramos artistas con esos filtros"
              : "Todavía no hay artistas publicados"}
          </h3>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {!isLoading && !isError && artists.length > 0 && (
        <div className="space-y-6">
          <div
            className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            {artists.map((artist) => (
              <ArtistCard key={artist._id} artist={artist} />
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
