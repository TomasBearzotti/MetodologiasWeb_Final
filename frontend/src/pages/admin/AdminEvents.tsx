import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ConfirmModal } from "../../components/ConfirmModal";
import { ListControlsBar } from "../../components/ListControlsBar";
import { Pagination } from "../../components/Pagination";
import { EventForm } from "../../components/admin/EventForm";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getErrorMessage } from "../../lib/api";
import { formatEventDate, formatPrice } from "../../lib/format";
import {
  useCreateEventMutation,
  useDeleteEventMutation,
  useGetEventsQuery,
  useUpdateEventMutation,
} from "../../store/eventsApi";
import type { DeleteMode, Event, EventPayload } from "../../types/event";

interface PendingDelete {
  event: Event;
  mode: DeleteMode;
}

export const AdminEvents = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetEventsQuery({
    page,
    limit,
    includeInactive: true,
    search: debouncedSearch || undefined,
  });

  const events = data?.data ?? [];
  const pagination = data?.pagination;
  const hasActiveSearch = debouncedSearch.trim().length > 0;

  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination, page]);

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const [deleteEvent, { isLoading: isDeleting }] = useDeleteEventMutation();

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reactivatingId, setReactivatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const openCreateForm = () => {
    setFormError(null);
    setEditingEvent(null);
    setShowForm(true);
  };

  const openEditForm = (event: Event) => {
    setFormError(null);
    setEditingEvent(event);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingEvent(null);
    setFormError(null);
  };

  const handleSave = async (payload: EventPayload) => {
    setFormError(null);
    setActionError(null);
    try {
      if (editingEvent) {
        await updateEvent({ id: editingEvent._id, data: payload }).unwrap();
      } else {
        await createEvent(payload).unwrap();
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleReactivate = async (event: Event) => {
    setActionError(null);
    setReactivatingId(event._id);
    try {
      await updateEvent({ id: event._id, data: { isActive: true } }).unwrap();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setReactivatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setActionError(null);
    try {
      await deleteEvent({
        id: pendingDelete.event._id,
        mode: pendingDelete.mode,
      }).unwrap();
      if (editingEvent?._id === pendingDelete.event._id) {
        closeForm();
      }
      setPendingDelete(null);
    } catch (err) {
      setActionError(getErrorMessage(err));
      setPendingDelete(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Gestión de Eventos</h3>
          <p className="text-sm text-slate-600">
            Administrá los eventos publicados, sus cupos y su visibilidad en cartelera.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          + Nuevo Evento
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {showForm && (
        <EventForm
          initialEvent={editingEvent}
          isSubmitting={isCreating || isUpdating}
          serverError={formError}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar eventos por título o descripción..."
        searchAriaLabel="Buscar eventos en administración"
        pagination={pagination}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isFetching={isFetching}
      />

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          Cargando eventos...
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700"
        >
          <p className="font-semibold">Error al cargar los eventos.</p>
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
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          {hasActiveSearch ? (
            <>
              <p className="font-medium text-slate-900">
                No se encontraron eventos para &ldquo;{debouncedSearch.trim()}&rdquo;.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Probá con otro término o limpiá la búsqueda.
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
              <p className="font-medium text-slate-900">No hay eventos registrados todavía.</p>
              <p className="mt-1 text-sm text-slate-600">
                Creá el primero usando el botón &quot;+ Nuevo Evento&quot;.
              </p>
            </>
          )}
        </div>
      )}

      {!isLoading && !isError && events.length > 0 && (
        <div className="space-y-4">
          <div
            className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-opacity ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Evento</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Entradas</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr
                    key={event._id}
                    className={event.isActive ? "hover:bg-slate-50/70" : "bg-slate-50/60"}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {event.posterUrl ? (
                          <img
                            src={event.posterUrl}
                            alt={`Póster de ${event.title}`}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-400"
                          >
                            IMG
                          </div>
                        )}
                        <Link
                          to={`/events/${event._id}`}
                          className="font-semibold text-slate-900 hover:text-brand-600"
                        >
                          {event.title}
                        </Link>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {formatEventDate(event.date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {formatPrice(event.price)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {event.availableTickets}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          event.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {event.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(event)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Editar
                        </button>

                        {event.isActive ? (
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ event, mode: "soft" })}
                            className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
                          >
                            Desactivar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleReactivate(event)}
                            disabled={reactivatingId === event._id}
                            className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                          >
                            {reactivatingId === event._id ? "Reactivando..." : "Reactivar"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setPendingDelete({ event, mode: "hard" })}
                          className="rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 transition hover:bg-red-100"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title={
          pendingDelete?.mode === "hard"
            ? "Eliminar evento definitivamente"
            : "Desactivar evento"
        }
        description={
          pendingDelete?.mode === "hard"
            ? `¿Seguro que querés eliminar definitivamente "${pendingDelete.event.title}"? Esta acción no se puede deshacer y borrará el registro de la base de datos.`
            : `¿Querés desactivar "${pendingDelete?.event.title ?? ""}"? Dejará de mostrarse en la cartelera pública, pero podrás volver a reactivarlo cuando quieras.`
        }
        confirmLabel={pendingDelete?.mode === "hard" ? "Confirmar eliminación" : "Confirmar desactivación"}
        cancelLabel="Cancelar"
        variant={pendingDelete?.mode === "hard" ? "danger" : "warning"}
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
};
