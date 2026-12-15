import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpload } from "../ImageUpload";
import { artistFormSchema, type ArtistFormValues } from "../../schemas/artist.schema";
import { ARTIST_GENRES, type Artist, type ArtistPayload } from "../../types/artist";

interface ArtistFormProps {
  initialArtist: Artist | null;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmit: (payload: ArtistPayload) => Promise<void>;
  onCancel: () => void;
}

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none aria-[invalid=true]:border-red-500";

// En un alta, genre queda sin definir para obligar a elegir una opcion del select.
function getDefaultValues(artist: Artist | null): Partial<ArtistFormValues> {
  return {
    name: artist?.name ?? "",
    genre: artist?.genre,
    country: artist?.country ?? "",
    // El input date espera YYYY-MM-DD y el backend devuelve la fecha ISO completa en UTC.
    debutDate: artist?.debutDate.slice(0, 10) ?? "",
    monthlyListeners: artist?.monthlyListeners ?? 0,
    isVerified: artist?.isVerified ?? false,
    photoUrl: artist?.photoUrl ?? "",
  };
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

const Field = ({ id, label, error, children }: FieldProps) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
      {label}
    </label>
    {children}
    {error && (
      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
        {error}
      </p>
    )}
  </div>
);

export const ArtistForm = ({
  initialArtist,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: ArtistFormProps) => {
  const isEditing = initialArtist !== null;
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ArtistFormValues>({
    resolver: zodResolver(artistFormSchema),
    defaultValues: getDefaultValues(initialArtist),
  });

  const photoUrl = useWatch({ control, name: "photoUrl" });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-900">
        {isEditing ? "Editar Artista" : "Nuevo Artista"}
      </h3>
      <p className="mb-4 text-xs text-slate-500">
        {isEditing
          ? "Modificá los campos necesarios y guardá los cambios."
          : "Completá los datos para publicar un nuevo artista."}
      </p>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="artist-name" label="Nombre" error={errors.name?.message}>
            <input
              id="artist-name"
              type="text"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
              className={inputClass}
              placeholder="Ej. Los Faroles del Sur"
            />
          </Field>

          <Field id="artist-genre" label="Género" error={errors.genre?.message}>
            <select
              id="artist-genre"
              aria-invalid={Boolean(errors.genre)}
              {...register("genre")}
              className={inputClass}
            >
              <option value="">Seleccionar...</option>
              {ARTIST_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </Field>

          <Field id="artist-country" label="País" error={errors.country?.message}>
            <input
              id="artist-country"
              type="text"
              aria-invalid={Boolean(errors.country)}
              {...register("country")}
              className={inputClass}
              placeholder="Ej. Argentina"
            />
          </Field>

          <Field id="artist-debut" label="Fecha de debut" error={errors.debutDate?.message}>
            <input
              id="artist-debut"
              type="date"
              aria-invalid={Boolean(errors.debutDate)}
              {...register("debutDate")}
              className={inputClass}
            />
          </Field>

          <Field
            id="artist-listeners"
            label="Oyentes mensuales"
            error={errors.monthlyListeners?.message}
          >
            <input
              id="artist-listeners"
              type="number"
              min={0}
              step={1}
              aria-invalid={Boolean(errors.monthlyListeners)}
              {...register("monthlyListeners", { valueAsNumber: true })}
              className={inputClass}
            />
          </Field>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:mt-6">
            <input
              type="checkbox"
              {...register("isVerified")}
              className="h-4 w-4 rounded border-slate-300"
            />
            Artista verificado
          </label>

          <div className="sm:col-span-2">
            <ImageUpload
              folder="artists"
              label="Foto del artista (opcional)"
              value={photoUrl}
              onChange={(url) => setValue("photoUrl", url, { shouldDirty: true })}
              error={errors.photoUrl?.message}
              disabled={isSubmitting}
              onUploadingChange={setIsUploadingPhoto}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingPhoto}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploadingPhoto
              ? "Esperando imagen..."
              : isSubmitting
                ? "Guardando..."
                : isEditing
                  ? "Guardar cambios"
                  : "Crear artista"}
          </button>
        </div>
      </form>
    </div>
  );
};
