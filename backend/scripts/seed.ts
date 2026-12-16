import "dotenv/config";
import mongoose from "mongoose";
import { connectMongoDB, disconnectMongoDB } from "../src/config/db.js";
import { getAuth } from "../src/lib/auth.js";
import { Event } from "../src/models/Event.js";
import { seedArtists } from "./seed-artists.js";
import { seedVenues } from "./seed-venues.js";

const SEED_USERS = [
  {
    name: "Admin EventPass",
    email: "admin@eventpass.com",
    password: "Admin1234!",
    role: "admin" as const,
  },
  {
    name: "Usuario EventPass",
    email: "user@eventpass.com",
    password: "User1234!",
    role: "user" as const,
  },
];

const SEED_EVENTS = [
  {
    title: "Noche de Rock Sinfónico en el Gran Rex",
    description:
      "Un recorrido en vivo por los clásicos del rock nacional interpretados junto a una orquesta de 40 músicos.",
    date: new Date("2027-01-18T21:00:00.000Z"),
    price: 24500,
    availableTickets: 320,
    posterUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800",
    isActive: true,
  },
  {
    title: "Festival Indie de Verano",
    description:
      "Dos escenarios al aire libre con las bandas emergentes más escuchadas de la escena independiente local.",
    date: new Date("2027-01-25T18:30:00.000Z"),
    price: 18000,
    availableTickets: 500,
    posterUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800",
    isActive: true,
  },
  {
    title: "Hamlet — Versión Contemporánea",
    description:
      "Puesta en escena moderna de la obra clásica de William Shakespeare con elenco premiado y escenografía inmersiva.",
    date: new Date("2027-02-04T20:30:00.000Z"),
    price: 15500,
    availableTickets: 180,
    posterUrl: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800",
    isActive: true,
  },
  {
    title: "Jazz bajo las Estrellas",
    description:
      "Velada íntima de jazz acústico con cuarteto invitado, barra artesanal y patio abierto.",
    date: new Date("2027-02-12T22:00:00.000Z"),
    price: 12000,
    availableTickets: 120,
    posterUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800",
    isActive: true,
  },
  {
    title: "Ciclo de Stand-Up: Noche de Risas",
    description:
      "Cuatro comediantes en un show dinámico con material estreno y participación del público.",
    date: new Date("2027-02-20T21:30:00.000Z"),
    price: 9500,
    availableTickets: 140,
    posterUrl: "https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800",
    isActive: true,
  },
  {
    title: "Concierto Acústico al Atardecer (Entrada Libre)",
    description:
      "Encuentro cultural gratuito con solistas y dúos acústicos en el anfiteatro del parque.",
    date: new Date("2027-03-01T19:00:00.000Z"),
    price: 0,
    availableTickets: 400,
    posterUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800",
    isActive: true,
  },
  {
    title: "Tango Electrónico en La Usina",
    description:
      "Fusión de bandoneón en vivo con bases electrónicas y visuales proyectadas en pantalla panorámica.",
    date: new Date("2027-03-08T21:00:00.000Z"),
    price: 16500,
    availableTickets: 260,
    posterUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
    isActive: true,
  },
  {
    title: "La Casa de Bernarda Alba",
    description:
      "Clásico de Federico García Lorca en formato sala íntima con dirección contemporánea.",
    date: new Date("2027-03-14T20:00:00.000Z"),
    price: 14000,
    availableTickets: 150,
    posterUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800",
    isActive: true,
  },
  {
    title: "Noche de Blues & Soul",
    description:
      "Trío de guitarras eléctricas, sección de vientos y voces invitadas en una sesión extendida.",
    date: new Date("2027-03-21T22:00:00.000Z"),
    price: 13500,
    availableTickets: 190,
    posterUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",
    isActive: true,
  },
  {
    title: "Orquesta Filarmónica: Bandas Sonoras de Cine",
    description:
      "Homenaje sinfónico a compositores icónicos del cine con proyección sincronizada.",
    date: new Date("2027-03-29T20:30:00.000Z"),
    price: 28000,
    availableTickets: 450,
    posterUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800",
    isActive: true,
  },
  {
    title: "Festival de Folk & Canción de Autor",
    description:
      "Jornada vespertina con seis cantautores presentando discos recientes en formato íntimo.",
    date: new Date("2027-04-04T17:30:00.000Z"),
    price: 11000,
    availableTickets: 220,
    posterUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800",
    isActive: true,
  },
  {
    title: "Improvisación Teatral: Match de Comedia",
    description:
      "Dos equipos compiten creando escenas en tiempo real a partir de consignas del público.",
    date: new Date("2027-04-10T21:30:00.000Z"),
    price: 10500,
    availableTickets: 160,
    posterUrl: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800",
    isActive: true,
  },
  {
    title: "Gala de Ballet Clásico y Neoclásico",
    description:
      "Selección de pas de deux y piezas contemporáneas con bailarines solistas invitados.",
    date: new Date("2027-04-17T20:00:00.000Z"),
    price: 22000,
    availableTickets: 310,
    posterUrl: "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=800",
    isActive: true,
  },
  {
    title: "Ciclo Electrónico: Sunset Sessions",
    description:
      "Sets progresivos y house melódico al aire libre con sonido envolvente.",
    date: new Date("2027-04-24T18:00:00.000Z"),
    price: 19500,
    availableTickets: 600,
    posterUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800",
    isActive: true,
  },
  {
    title: "Recital de Guitarra Clásica Española",
    description:
      "Programa dedicado a obras de Albéniz, Tárrega y compositores latinoamericanos.",
    date: new Date("2027-05-02T19:30:00.000Z"),
    price: 12500,
    availableTickets: 130,
    posterUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800",
    isActive: true,
  },
  {
    title: "Musical: Luces de Broadway",
    description:
      "Elenco de 20 artistas con orquesta en vivo recorriendo los grandes números del teatro musical.",
    date: new Date("2027-05-09T20:30:00.000Z"),
    price: 26000,
    availableTickets: 380,
    posterUrl: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800",
    isActive: true,
  },
  {
    title: "Noche de Bossa Nova & MPB",
    description:
      "Homenaje a la música popular brasileña con quinteto acústico y voz invitada.",
    date: new Date("2027-05-16T21:00:00.000Z"),
    price: 14500,
    availableTickets: 175,
    posterUrl: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800",
    isActive: true,
  },
  {
    title: "Festival de Percusión Corporal y Ritmos Urbanos",
    description:
      "Espectáculo multidisciplinario que combina percusión escénica, danza y luces.",
    date: new Date("2027-05-23T21:30:00.000Z"),
    price: 17000,
    availableTickets: 290,
    posterUrl: "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800",
    isActive: true,
  },
  {
    title: "Esperando a Godot — Sala Principal",
    description:
      "Nueva adaptación de la obra de Samuel Beckett con dirección minimalista.",
    date: new Date("2027-05-30T20:00:00.000Z"),
    price: 15000,
    availableTickets: 145,
    posterUrl: "https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=800",
    isActive: true,
  },
  {
    title: "Metal Progresivo en Vivo",
    description:
      "Tres bandas referentes del metal progresivo regional en una fecha única.",
    date: new Date("2027-06-06T20:00:00.000Z"),
    price: 21000,
    availableTickets: 420,
    posterUrl: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800",
    isActive: true,
  },
  {
    title: "Noche de Poesía y Piano",
    description:
      "Lecturas dramatizadas acompañadas de composiciones originales para piano solo.",
    date: new Date("2027-06-13T19:30:00.000Z"),
    price: 8500,
    availableTickets: 110,
    posterUrl: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=800",
    isActive: true,
  },
  {
    title: "Tributo Acústico a los 90",
    description:
      "Versiones unplugged de himnos del rock alternativo de los años noventa.",
    date: new Date("2027-06-20T21:00:00.000Z"),
    price: 16000,
    availableTickets: 240,
    posterUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800",
    isActive: true,
  },
  {
    title: "Función Suspendida: Ópera de Cámara (Archivo)",
    description:
      "Evento de prueba en estado inactivo (baja lógica) para verificar la diferencia entre vista pública y panel admin.",
    date: new Date("2027-06-27T20:00:00.000Z"),
    price: 19000,
    availableTickets: 0,
    posterUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800",
    isActive: false,
  },
  {
    title: "Ciclo Experimental de Invierno (Pausado)",
    description:
      "Segundo evento en estado inactivo para validar el conteo y paginación en el panel de administración.",
    date: new Date("2027-07-04T21:00:00.000Z"),
    price: 11500,
    availableTickets: 80,
    posterUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800",
    isActive: false,
  },
];

async function seedUsers(): Promise<void> {
  const auth = getAuth();
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB database handle is not available");
  }

  const usersCollection = db.collection("user");

  for (const seedUser of SEED_USERS) {
    const existing = await usersCollection.findOne({ email: seedUser.email });

    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: seedUser.name,
          email: seedUser.email,
          password: seedUser.password,
        },
      });
      console.log(`[seed] Usuario creado: ${seedUser.email}`);
    } else {
      console.log(`[seed] Usuario ya existente: ${seedUser.email}`);
    }

    await usersCollection.updateOne(
      { email: seedUser.email },
      { $set: { role: seedUser.role } },
    );
    console.log(`[seed] Rol asegurado (${seedUser.role}) para ${seedUser.email}`);
  }
}

async function seedEvents(): Promise<void> {
  let createdCount = 0;

  for (const eventData of SEED_EVENTS) {
    const result = await Event.updateOne(
      { title: eventData.title },
      { $setOnInsert: eventData },
      { upsert: true },
    );
    if (result.upsertedCount > 0) {
      createdCount++;
    }
  }

  const totalActive = await Event.countDocuments({ isActive: true });
  console.log(
    `[seed] Eventos procesados: ${createdCount} nuevos, ${totalActive} eventos activos en total.`,
  );
}

async function main(): Promise<void> {
  await connectMongoDB();
  await seedUsers();
  await seedEvents();
  await seedArtists();
  await seedVenues();

  console.log("[seed] Credenciales de prueba:");
  for (const u of SEED_USERS) {
    console.log(`  - ${u.role.toUpperCase()}: ${u.email} / ${u.password}`);
  }

  await disconnectMongoDB();
  process.exit(0);
}

main().catch(async (error: unknown) => {
  console.error("[seed] Error ejecutando seed:", error);
  await disconnectMongoDB().catch(() => {});
  process.exit(1);
});
