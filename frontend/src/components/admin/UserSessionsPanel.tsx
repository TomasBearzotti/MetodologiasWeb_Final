import { formatEventDate } from "../../lib/format";
import type { ManagedUser, UserSessionItem } from "../../types/auth";

interface UserSessionsPanelProps {
  user: ManagedUser;
  sessions: UserSessionItem[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onClose: () => void;
  onRequestRevokeSingle: (session: UserSessionItem) => void;
  onRequestRevokeAll: () => void;
}

function isSessionActive(expiresAt: Date | string): boolean {
  const timestamp = new Date(expiresAt).getTime();
  return !Number.isNaN(timestamp) && timestamp > Date.now();
}

export const UserSessionsPanel = ({
  user,
  sessions,
  isLoading,
  error,
  onRefresh,
  onClose,
  onRequestRevokeSingle,
  onRequestRevokeAll,
}: UserSessionsPanelProps) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-900">
            Sesiones activas de {user.name}
          </h4>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            Actualizar
          </button>

          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onRequestRevokeAll}
              disabled={isLoading}
              className="rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              Revocar todas
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            Ocultar
          </button>
        </div>
      </div>

      {isLoading && (
        <p className="py-4 text-center text-xs text-slate-500">Cargando sesiones...</p>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {!isLoading && !error && sessions.length === 0 && (
        <p className="py-4 text-center text-xs text-slate-600">
          Este usuario no tiene sesiones activas registradas en este momento.
        </p>
      )}

      {!isLoading && !error && sessions.length > 0 && (
        <ul className="mt-3 space-y-2">
          {sessions.map((sessionItem) => {
            const active = isSessionActive(sessionItem.expiresAt);
            return (
              <li
                key={sessionItem.id}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {active ? "Activa" : "Expirada"}
                    </span>
                    <span
                      className="font-mono text-[11px] text-slate-500"
                      title={sessionItem.id}
                    >
                      ID: {sessionItem.id.slice(0, 10)}…
                    </span>
                    <span className="text-xs font-medium text-slate-700">
                      {sessionItem.ipAddress || "IP no disponible"}
                    </span>
                  </div>

                  <p
                    className="truncate text-xs text-slate-600"
                    title={sessionItem.userAgent || "Dispositivo desconocido"}
                  >
                    {sessionItem.userAgent || "Dispositivo desconocido"}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-slate-500">
                    <span>Creada: {formatEventDate(String(sessionItem.createdAt))}</span>
                    <span>Expira: {formatEventDate(String(sessionItem.expiresAt))}</span>
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onRequestRevokeSingle(sessionItem)}
                    className="w-full rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:w-auto"
                  >
                    Revocar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
