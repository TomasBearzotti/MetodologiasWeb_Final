import { Link, useParams } from "react-router";
import { ArtistPhoto } from "../components/ArtistPhoto";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { getErrorMessage } from "../lib/api";
import { formatDateOnly, formatNumber } from "../lib/format";
import { useGetArtistByIdQuery } from "../store/artistsApi";

export const ArtistDetail = () => {
  const { id } = useParams<{ id: string }>();
  const {
    data: artist,
    isLoading,
    isError,
    error,
  } = useGetArtistByIdQuery(id ?? "", { skip: !id });

  if (isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-56 items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
      >
        Cargando artista...
      </div>
    );
  }

  if (isError || !artist) {
    return (
      <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">No pudimos mostrar el artista</h2>
        <p className="mt-2 text-sm text-slate-600">
          {isError ? getErrorMessage(error) : "El artista que buscás no existe."}
        </p>
        <Link
          to="/artists"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Volver a artistas
        </Link>
      </section>
    );
  }

  const facts = [
    { label: "Género", value: artist.genre },
    { label: "País", value: artist.country },
    { label: "Debut", value: formatDateOnly(artist.debutDate) },
    { label: "Oyentes mensuales", value: formatNumber(artist.monthlyListeners) },
  ];

  return (
    <article className="space-y-6">
      <Link
        to="/artists"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
      >
        ← Volver a artistas
      </Link>

      <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        <div className="aspect-[4/3] w-full bg-slate-100 text-6xl">
          <ArtistPhoto artist={artist} />
        </div>

        <div className="flex flex-col justify-center gap-6 p-6 sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {artist.isVerified && <VerifiedBadge />}
              {!artist.isActive && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  Inactivo
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{artist.name}</h1>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs font-medium text-slate-500 uppercase">{label}</dt>
                <dd className="mt-1 font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  );
};
