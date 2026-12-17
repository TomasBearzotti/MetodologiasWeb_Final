import { useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { ListControlsBar } from "../../components/ListControlsBar";
import { Pagination } from "../../components/Pagination";
import { VenueForm } from "../../components/admin/VenueForm";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getErrorMessage } from "../../lib/api";
import { formatVenueDate } from "../../lib/format";
import {
  useCreateVenueMutation,
  useDeleteVenueMutation,
  useGetVenuesQuery,
  useUpdateVenueMutation,
} from "../../store/venuesApi";
import type { Venue, VenueDeleteMode, VenuePayload } from "../../types/venue";

interface PendingDelete {
  venue: Venue;
  mode: VenueDeleteMode;
}

export const AdminVenues = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const {
    data,
    isFetching,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetVenuesQuery({
    page,
    limit,
    includeInactive: true,
    search: debouncedSearch,
  });
  const venues = data?.data ?? [];
  const pagination = data?.pagination;

  const [createVenue, { isLoading: isCreating }] = useCreateVenueMutation();
  const [updateVenue, { isLoading: isUpdating }] = useUpdateVenueMutation();
  const [deleteVenue, { isLoading: isDeleting }] = useDeleteVenueMutation();

  const [showForm, setShowForm] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [reactivatingId, setReactivatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const openCreateForm = () => {
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setEditingVenue(null);
    setShowForm(true);
  };

  const openEditForm = (venue: Venue) => {
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    setEditingVenue(venue);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingVenue(null);
    setFormError(null);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleSave = async (payload: VenuePayload) => {
    setFormError(null);
    setActionError(null);
    setActionSuccess(null);
    try {
      if (editingVenue) {
        await updateVenue({ id: editingVenue._id, data: payload }).unwrap();
        setActionSuccess("Recinto actualizado correctamente.");
      } else {
        await createVenue(payload).unwrap();
        setPage(1);
        setActionSuccess("Recinto creado correctamente.");
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleReactivate = async (venue: Venue) => {
    setActionError(null);
    setActionSuccess(null);
    setReactivatingId(venue._id);
    try {
      await updateVenue({ id: venue._id, data: { isActive: true } }).unwrap();
      setActionSuccess("Recinto reactivado correctamente.");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setReactivatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      await deleteVenue({
        id: pendingDelete.venue._id,
        mode: pendingDelete.mode,
      }).unwrap();
      if (pendingDelete.mode === "hard" && venues.length === 1 && page > 1) {
        setPage(page - 1);
      }
      if (editingVenue?._id === pendingDelete.venue._id) {
        closeForm();
      }
      setActionSuccess(
        pendingDelete.mode === "hard"
          ? "Recinto eliminado definitivamente."
          : "Recinto dado de baja correctamente.",
      );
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
          <h3 className="text-xl font-bold text-slate-900">Gestión de Recintos</h3>
          <p className="text-sm text-slate-600">
            Administrá los recintos, sus capacidades y su disponibilidad pública.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          + Nuevo Recinto
        </button>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {actionSuccess}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {showForm && (
        <VenueForm
          initialVenue={editingVenue}
          isSubmitting={isCreating || isUpdating}
          serverError={formError}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar recintos por nombre, dirección o ciudad..."
        searchAriaLabel="Buscar recintos en administración"
        pagination={pagination}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isFetching={isFetching}
      />

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          Cargando recintos...
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700"
        >
          <p className="font-semibold">Error al cargar los recintos.</p>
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
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          {debouncedSearch.trim() ? (
            <>
              <p className="font-medium text-slate-900">
                No se encontraron recintos para &quot;{debouncedSearch.trim()}&quot;.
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
              <p className="font-medium text-slate-900">No hay recintos registrados todavía.</p>
              <p className="mt-1 text-sm text-slate-600">
                Creá el primero usando el botón &quot;+ Nuevo Recinto&quot;.
              </p>
            </>
          )}
        </div>
      )}

      {!isLoading && !isError && venues.length > 0 && (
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
                  <th className="px-4 py-3">Recinto</th>
                  <th className="px-4 py-3">Ciudad / Dirección</th>
                  <th className="px-4 py-3">Capacidad</th>
                  <th className="px-4 py-3">Apertura</th>
                  <th className="px-4 py-3">Accesibilidad</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {venues.map((venue) => (
                  <tr
                    key={venue._id}
                    className={venue.isActive ? "hover:bg-slate-50/70" : "bg-slate-50/60"}
                  >
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{venue.name}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      <span className="block font-medium text-slate-800">{venue.city}</span>
                      <span className="block text-xs">{venue.address}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {venue.capacity.toLocaleString("es-AR")}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {formatVenueDate(venue.openingDate)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {venue.isAccessible ? "Accesible" : "No"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          venue.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {venue.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(venue)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Editar
                        </button>

                        {venue.isActive ? (
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ venue, mode: "soft" })}
                            className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
                          >
                            Dar de baja
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleReactivate(venue)}
                            disabled={reactivatingId === venue._id}
                            className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                          >
                            {reactivatingId === venue._id ? "Reactivando..." : "Reactivar"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setPendingDelete({ venue, mode: "hard" })}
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
            ? "Eliminar recinto definitivamente"
            : "Dar de baja el recinto"
        }
        description={
          pendingDelete?.mode === "hard"
            ? `¿Seguro que querés eliminar definitivamente "${pendingDelete.venue.name}"? Esta acción no se puede deshacer y borrará el registro de la base de datos.`
            : `¿Querés dar de baja "${pendingDelete?.venue.name ?? ""}"? Dejará de mostrarse públicamente, pero podrás reactivarlo cuando quieras.`
        }
        confirmLabel={pendingDelete?.mode === "hard" ? "Confirmar eliminación" : "Confirmar baja"}
        cancelLabel="Cancelar"
        variant={pendingDelete?.mode === "hard" ? "danger" : "warning"}
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
};
