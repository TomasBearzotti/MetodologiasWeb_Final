import { useState } from "react";
import type { Artist } from "../types/artist";

interface ArtistPhotoProps {
  artist: Pick<Artist, "name" | "photoUrl">;
  className?: string;
}

/** Foto del artista, con sus iniciales como reemplazo si no tiene o si falla la carga. */
export const ArtistPhoto = ({ artist, className = "" }: ArtistPhotoProps) => {
  // Se guarda la URL que fallo (no un booleano) para reintentar si la foto cambia.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (artist.photoUrl && artist.photoUrl !== failedUrl) {
    return (
      <img
        src={artist.photoUrl}
        alt={`Foto de ${artist.name}`}
        loading="lazy"
        onError={() => setFailedUrl(artist.photoUrl ?? null)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const initials = artist.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-600 to-indigo-700 font-bold text-white"
    >
      {initials}
    </div>
  );
};
