import { Link } from "react-router";
import { formatNumber } from "../lib/format";
import type { Artist } from "../types/artist";
import { ArtistPhoto } from "./ArtistPhoto";
import { VerifiedBadge } from "./VerifiedBadge";

interface ArtistCardProps {
  artist: Artist;
}

export const ArtistCard = ({ artist }: ArtistCardProps) => {
  return (
    <Link
      to={`/artists/${artist._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 text-4xl">
        <ArtistPhoto artist={artist} className="transition duration-300 group-hover:scale-105" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium tracking-wide text-brand-700 uppercase">
            {artist.genre}
          </p>
          {artist.isVerified && <VerifiedBadge />}
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-brand-600">
          {artist.name}
        </h3>
        <p className="mt-1 text-sm text-slate-600">{artist.country}</p>

        <p className="mt-auto pt-4 text-sm text-slate-600">
          <strong className="font-bold text-slate-900">
            {formatNumber(artist.monthlyListeners)}
          </strong>{" "}
          oyentes mensuales
        </p>
      </div>
    </Link>
  );
};
