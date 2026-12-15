import type { PaginationMeta } from "../types/event";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  isFetching?: boolean;
  embedded?: boolean;
}

const DEFAULT_LIMIT_OPTIONS = [6, 9, 12, 24];

function buildPageNumbers(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push("ellipsis");
  }

  for (let page = windowStart; page <= windowEnd; page++) {
    pages.push(page);
  }

  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export const Pagination = ({
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions = DEFAULT_LIMIT_OPTIONS,
  isFetching = false,
  embedded = false,
}: PaginationProps) => {
  const { total, page, limit, totalPages, hasNextPage, hasPrevPage } = pagination;

  if (total === 0 || totalPages === 0) {
    return null;
  }

  const rangeStart = (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);
  const pageItems = buildPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Paginación"
      className={
        embedded
          ? "flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 sm:text-sm">
        <span>
          Mostrando <strong className="font-semibold text-slate-900">{rangeStart}</strong>–
          <strong className="font-semibold text-slate-900">{rangeEnd}</strong> de{" "}
          <strong className="font-semibold text-slate-900">{total}</strong>
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-500">Por página:</span>
            <select
              value={limit}
              disabled={isFetching}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              aria-label="Elementos por página"
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none disabled:opacity-60 sm:text-sm"
            >
              {limitOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <span className="text-xs font-medium text-slate-500 sm:mr-2">
          Página {page} de {totalPages}
        </span>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={!hasPrevPage || isFetching}
            onClick={() => onPageChange(page - 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            Anterior
          </button>

          <div className="hidden items-center gap-1 sm:inline-flex">
            {pageItems.map((item, idx) =>
              item === "ellipsis" ? (
                <span key={`ellipsis-${idx}`} className="px-2 text-sm text-slate-400">
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  disabled={isFetching}
                  aria-current={item === page ? "page" : undefined}
                  onClick={() => onPageChange(item)}
                  className={`min-w-8 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    item === page
                      ? "bg-brand-600 text-white shadow-xs"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {item}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            disabled={!hasNextPage || isFetching}
            onClick={() => onPageChange(page + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            Siguiente
          </button>
        </div>
      </div>
    </nav>
  );
};
