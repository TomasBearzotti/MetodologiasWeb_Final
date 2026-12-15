import "dotenv/config";
import { connectMongoDB, disconnectMongoDB } from "../src/config/db.js";
import { Event } from "../src/models/Event.js";
import { getR2PublicUrl, uploadImageFromUrl } from "../src/services/storage.service.js";

async function main(): Promise<void> {
  const r2PublicUrl = getR2PublicUrl();
  await connectMongoDB();

  const events = await Event.find({
    posterUrl: { $exists: true, $nin: ["", null] },
  }).sort({ date: 1 });

  console.log(`[migrate:images] Evaluando ${events.length} eventos con posterUrl...`);

  const migratedUrlCache = new Map<string, string>();
  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const event of events) {
    const currentUrl = event.posterUrl?.trim();
    if (!currentUrl) {
      skipped++;
      continue;
    }

    if (currentUrl.startsWith(r2PublicUrl)) {
      skipped++;
      continue;
    }

    try {
      let newUrl = migratedUrlCache.get(currentUrl);
      if (!newUrl) {
        const uploaded = await uploadImageFromUrl({
          url: currentUrl,
          folder: "events",
        });
        newUrl = uploaded.url;
        migratedUrlCache.set(currentUrl, newUrl);
      }

      event.posterUrl = newUrl;
      await event.save();
      migrated++;
      console.log(`[migrate:images] OK "${event.title}" -> ${newUrl}`);
    } catch (error) {
      failed++;
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[migrate:images] ERROR "${event.title}" (${currentUrl}): ${message}`);
    }
  }

  console.log(
    `[migrate:images] Resumen: ${migrated} migrados a R2, ${skipped} omitidos (ya en R2 o vacíos), ${failed} fallidos.`,
  );

  await disconnectMongoDB();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(async (error: unknown) => {
  console.error("[migrate:images] Error fatal:", error);
  await disconnectMongoDB().catch(() => {});
  process.exit(1);
});
