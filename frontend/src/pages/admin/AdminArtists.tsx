import { useState } from "react";
import { Link } from "react-router";
import { ArtistPhoto } from "../../components/ArtistPhoto";
import { ConfirmModal } from "../../components/ConfirmModal";
import { ListControlsBar } from "../../components/ListControlsBar";
import { ArtistForm } from "../../components/admin/ArtistForm";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getErrorMessage } from "../../lib/api";
import { formatDateOnly, formatNumber } from "../../lib/format";
import {
  useCreateArtistMutation,
  useDeleteArtistMutation,
  useGetArtistsQuery,
  useUpdateArtistMutation,
} from "../../store/artistsApi";
import type { Artist, ArtistPayload } from "../../types/artist";
import type { DeleteMode } from "../../types/event";

interface PendingDelete {
  artist: Artist;
  mode: DeleteMode;
}

// "new" = alta; un Artist = edicion; null = formulario cerrado.
type FormTarget = Artist | "new" | null;

const actionButtonClass =
  "rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:opacity-60";

export const AdminArtists = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetArtistsQuery({
    page,
    limit,
    includeInactive: true,
    search: debouncedSearch,
  });
  const artists = data?.data ?? [];

  const [createArtist, { isLoading: isCreating }] = useCreateArtistMutation();
  const [updateArtist, { isLoading: isUpdating }] = useUpdateArtistMutation();
  const [deleteArtist, { isLoading: isDeleting }] = useDeleteArtistMutation();

  const [formTarget, setFormTarget] = useState<FormTarget>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const openForm = (target: FormTarget) => {
    setFormError(null);
    setFormTarget(target);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleSave = async (payload: ArtistPayload) => {
    setFormError(null);
    try {
      if (formTarget && formTarget !== "new") {
        await updateArtist({ id: formTarget._id, data: payload }).unwrap();
      } else {
        await createArtist(payload).unwrap();
      }
      openForm(null);
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleReactivate = async (artist: Artist) => {
    setActionError(null);
    try {
      await updateArtist({ id: artist._id, data: { isActive: true } }).unwrap();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const { artist, mode } = pendingDelete;
    setActionError(null);
    try {
      await deleteArtist({ id: artist._id, mode }).unwrap();
      if (mode === "hard") {
        // Si se borro el ultimo registro de la pagina, se retrocede para no quedar en una vacia.
        if (artists.length === 1 && page > 1) setPage(page - 1);
        if (formTarget !== "new" && formTarget?._id === artist._id) openForm(null);
      }
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setPendingDelete(null);
    }
  };

  const isHardDelete = pendingDelete?.mode === "hard";
  const pendingName = pendingDelete?.artist.name ?? "";

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Gestión de Artistas</h3>
          <p className="text-sm text-slate-600">
            Administrá el catálogo de artistas y su visibilidad pública.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm("new")}
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          + Nuevo Artista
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

      {formTarget && (
        // key: al pasar de un artista a otro se monta un formulario nuevo con sus valores.
        <ArtistForm
          key={formTarget === "new" ? "new" : formTarget._id}
          initialArtist={formTarget === "new" ? null : formTarget}
          isSubmitting={isCreating || isUpdating}
          serverError={formError}
          onSubmit={handleSave}
          onCancel={() => openForm(null)}
        />
      )}

      <ListControlsBar
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Buscar artistas por nombre o país..."
        searchAriaLabel="Buscar artistas en administración"
        pagination={data?.pagination}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
        isFetching={isFetching}
      />

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          Cargando artistas...
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700"
        >
          <p className="font-semibold">Error al cargar los artistas.</p>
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
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          {debouncedSearch.trim()
            ? `No se encontraron artistas para “${debouncedSearch.trim()}”.`
            : "No hay artistas registrados todavía."}
        </p>
      )}

      {!isLoading && !isError && artists.length > 0 && (
        <div
          className={`overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm transition-opacity ${
            isFetching ? "opacity-60" : "opacity-100"
          }`}
        >
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-3">Artista</th>
                <th className="px-3 py-3">Género</th>
                <th className="px-3 py-3">Debut</th>
                <th className="px-3 py-3">Oyentes</th>
                <th className="px-3 py-3">Estado</th>
                <th className="px-3 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {artists.map((artist) => (
                <tr key={artist._id} className={artist.isActive ? "" : "bg-slate-50"}>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg text-xs">
                        <ArtistPhoto artist={artist} />
                      </div>
                      <div>
                        <Link
                          to={`/artists/${artist._id}`}
                          className="font-semibold text-slate-900 hover:text-brand-600"
                        >
                          {artist.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {artist.country}
                          {artist.isVerified && " · ✓ Verificado"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap text-slate-600">{artist.genre}</td>
                  <td className="px-3 py-3.5 whitespace-nowrap text-slate-600">
                    {formatDateOnly(artist.debutDate)}
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap text-slate-600">
                    {formatNumber(artist.monthlyListeners)}
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        artist.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {artist.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openForm(artist)}
                        className={`${actionButtonClass} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
                      >
                        Editar
                      </button>
                      {artist.isActive ? (
                        <button
                          type="button"
                          onClick={() => setPendingDelete({ artist, mode: "soft" })}
                          className={`${actionButtonClass} border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100`}
                        >
                          Desactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleReactivate(artist)}
                          disabled={isUpdating}
                          className={`${actionButtonClass} border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100`}
                        >
                          Reactivar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPendingDelete({ artist, mode: "hard" })}
                        className={`${actionButtonClass} border-red-300 bg-red-50 text-red-700 hover:bg-red-100`}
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
      )}

      <ConfirmModal
        open={pendingDelete !== null}
        title={isHardDelete ? "Eliminar artista definitivamente" : "Desactivar artista"}
        description={
          isHardDelete
            ? `¿Seguro que querés eliminar definitivamente a "${pendingName}"? Esta acción no se puede deshacer y borrará el registro de la base de datos.`
            : `¿Querés desactivar a "${pendingName}"? Dejará de mostrarse en la vista pública, pero podrás reactivarlo cuando quieras.`
        }
        confirmLabel={isHardDelete ? "Confirmar eliminación" : "Confirmar desactivación"}
        variant={isHardDelete ? "danger" : "warning"}
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
};
