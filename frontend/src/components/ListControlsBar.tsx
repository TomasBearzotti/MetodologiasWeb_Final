import type { PaginationMeta } from "../types/event";
import { Pagination } from "./Pagination";

interface ListControlsBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  isFetching?: boolean;
}

/**
 * Barra superior reutilizable para cualquier listado del proyecto (events, artists, venues):
 * combina el buscador con los controles de paginación arriba de la lista.
 * Abajo de la lista se renderiza únicamente <Pagination />.
 */
export const ListControlsBar = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  searchAriaLabel = "Buscar",
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions,
  isFetching = false,
}: ListControlsBarProps) => {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="M13.5 13.5L18 18" strokeLinecap="round" />
          </svg>
        </span>

        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchAriaLabel}
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none"
        />

        {searchValue.length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Limpiar búsqueda"
            className="absolute inset-y-0 right-2 flex items-center rounded-md px-1.5 text-slate-400 transition hover:text-slate-700"
          >
            ✕
          </button>
        )}
      </div>

      {pagination && (
        <Pagination
          pagination={pagination}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
          limitOptions={limitOptions}
          isFetching={isFetching}
          embedded
        />
      )}
    </div>
  );
};
