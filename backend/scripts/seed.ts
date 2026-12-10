import "dotenv/config";
import mongoose from "mongoose";
import { connectMongoDB, disconnectMongoDB } from "../src/config/db.js";
import { getAuth } from "../src/lib/auth.js";
import { Event } from "../src/models/Event.js";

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
