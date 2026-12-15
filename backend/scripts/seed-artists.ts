import { Artist, type ARTIST_GENRES } from "../src/models/Artist.js";

interface ArtistSeed {
  name: string;
  genre: (typeof ARTIST_GENRES)[number];
  country: string;
  debutDate: Date;
  monthlyListeners: number;
  isVerified: boolean;
  photoUrl: string;
  isActive: boolean;
}

const photo = (id: string) => `https://images.unsplash.com/${id}?w=800`;

// Artistas ficticios, pensados para acompañar los eventos de ejemplo de seed.ts.
const SEED_ARTISTS: ArtistSeed[] = [
  {
    name: "Los Faroles del Sur",
    genre: "Rock",
    country: "Argentina",
    debutDate: new Date("2004-05-14"),
    monthlyListeners: 1250000,
    isVerified: true,
    photoUrl: photo("photo-1501386761578-eac5c94b800a"),
    isActive: true,
  },
  {
    name: "Marea Baja",
    genre: "Indie",
    country: "Uruguay",
    debutDate: new Date("2018-09-21"),
    monthlyListeners: 86000,
    isVerified: false,
    photoUrl: photo("photo-1459749411175-04bf5292ceea"),
    isActive: true,
  },
  {
    name: "Cuarteto Medianoche",
    genre: "Jazz",
    country: "Argentina",
    debutDate: new Date("2011-03-02"),
    monthlyListeners: 142000,
    isVerified: true,
    photoUrl: photo("photo-1511192336575-5a79af67a629"),
    isActive: true,
  },
  {
    name: "Bandoneón Eléctrico",
    genre: "Tango",
    country: "Argentina",
    debutDate: new Date("2009-12-11"),
    monthlyListeners: 310000,
    isVerified: true,
    photoUrl: photo("photo-1493225457124-a3eb161ffa5f"),
    isActive: true,
  },
  {
    name: "Ruta 61 Blues Band",
    genre: "Blues",
    country: "Estados Unidos",
    debutDate: new Date("1998-07-04"),
    monthlyListeners: 525000,
    isVerified: true,
    photoUrl: photo("photo-1514525253161-7a46d19cd819"),
    isActive: true,
  },
  {
    name: "Orquesta Filarmónica del Plata",
    genre: "Clásica",
    country: "Argentina",
    debutDate: new Date("1976-08-25"),
    monthlyListeners: 98000,
    isVerified: true,
    photoUrl: photo("photo-1465847899084-d164df4dedc6"),
    isActive: true,
  },
  {
    name: "Violeta Quiroga",
    genre: "Folklore",
    country: "Chile",
    debutDate: new Date("2015-01-30"),
    monthlyListeners: 205000,
    isVerified: false,
    photoUrl: photo("photo-1506157786151-b8491531f063"),
    isActive: true,
  },
  {
    name: "Nébula Norte",
    genre: "Electrónica",
    country: "España",
    debutDate: new Date("2016-06-18"),
    monthlyListeners: 1830000,
    isVerified: true,
    photoUrl: photo("photo-1516450360452-9312f5e86fc7"),
    isActive: true,
  },
  {
    name: "Compañía Telón Abierto",
    genre: "Teatro",
    country: "Argentina",
    debutDate: new Date("2001-04-07"),
    monthlyListeners: 12000,
    isVerified: false,
    photoUrl: photo("photo-1503095396549-807759245b35"),
    isActive: true,
  },
  {
    name: "Risas en Serie",
    genre: "Comedia",
    country: "México",
    debutDate: new Date("2019-10-05"),
    monthlyListeners: 74000,
    isVerified: false,
    photoUrl: photo("photo-1585699324551-f6c309eedeca"),
    isActive: true,
  },
  {
    name: "Garoa Quinteto",
    genre: "Pop",
    country: "Brasil",
    debutDate: new Date("2013-11-22"),
    monthlyListeners: 940000,
    isVerified: true,
    photoUrl: photo("photo-1415201364774-f6f0bb35f28f"),
    isActive: true,
  },
  {
    name: "Forja Negra",
    genre: "Metal",
    country: "Colombia",
    debutDate: new Date("2007-02-16"),
    monthlyListeners: 415000,
    isVerified: true,
    photoUrl: photo("photo-1524368535928-5b5e00ddc76b"),
    isActive: true,
  },
  // Inactivo a propósito: permite comparar la vista pública con el panel de administración.
  {
    name: "Dúo Archivo (Retirado)",
    genre: "Folklore",
    country: "Argentina",
    debutDate: new Date("1989-03-10"),
    monthlyListeners: 3000,
    isVerified: false,
    photoUrl: photo("photo-1510915361894-db8b60106cb1"),
    isActive: false,
  },
];

// $setOnInsert: correr el seed de nuevo no duplica ni pisa artistas ya editados.
export async function seedArtists(): Promise<void> {
  let createdCount = 0;

  for (const artist of SEED_ARTISTS) {
    const result = await Artist.updateOne(
      { name: artist.name },
      { $setOnInsert: artist },
      { upsert: true },
    );
    createdCount += result.upsertedCount;
  }

  const totalActive = await Artist.countDocuments({ isActive: true });
  console.log(
    `[seed] Artistas procesados: ${createdCount} nuevos, ${totalActive} artistas activos en total.`,
  );
}
