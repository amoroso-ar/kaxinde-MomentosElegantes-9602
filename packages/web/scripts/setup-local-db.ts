import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@libsql/client";

const dataDirectory = resolve(import.meta.dir, "../.data");
const databasePath = resolve(dataDirectory, "kaxinde.local.db");
const envFilePath = resolve(import.meta.dir, "../.env.kaxinde.local");
await mkdir(dataDirectory, { recursive: true });

process.env.DATABASE_URL = `file:${databasePath}`;
delete process.env.DATABASE_AUTH_TOKEN;

if (!(await Bun.file(envFilePath).exists())) {
  await Bun.write(envFilePath, `DATABASE_URL=file:${databasePath}
APP_ORIGIN=http://localhost:3000
`);
  console.info("Configuração local criada:", envFilePath);
} else {
  console.info("Configuração local existente preservada:", envFilePath);
}

const client = createClient({ url: process.env.DATABASE_URL });
const migrationName = "0000_initial_schema";

try {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS __kaxinde_local_migrations (
      name TEXT PRIMARY KEY NOT NULL,
      applied_at INTEGER NOT NULL DEFAULT (unixepoch())
    )
  `);

  const applied = await client.execute({
    sql: "SELECT name FROM __kaxinde_local_migrations WHERE name = ?",
    args: [migrationName],
  });

  if (applied.rows.length === 0) {
    const migration = await Bun.file(
      new URL("../drizzle/0000_initial_schema.sql", import.meta.url),
    ).text();

    for (const statement of migration
      .split("--> statement-breakpoint")
      .map((part) => part.trim())
      .filter(Boolean)) {
      await client.execute(statement);
    }

    await client.execute({
      sql: "INSERT INTO __kaxinde_local_migrations (name) VALUES (?)",
      args: [migrationName],
    });
    console.info("Migração local aplicada:", migrationName);
  } else {
    console.info("Migração já aplicada; nenhuma tabela foi recriada.");
  }

  const [{ drizzle }, schemaModule, contentModule] = await Promise.all([
    import("drizzle-orm/libsql"),
    import("../src/api/database/schema"),
    import("../src/web/config/content"),
  ]);
  const db = drizzle(client, { schema: schemaModule });
  const initialContent = contentModule.initialContent;

  await db.insert(schemaModule.services).values(
    initialContent.services.map((item, position) => ({
      id: item.id, name: item.name, event: item.event, image: item.image,
      intro: item.intro, description: item.description, action: item.action,
      price: item.price, visible: item.visible, position,
    })),
  ).onConflictDoNothing();

  await db.insert(schemaModule.galleryItems).values(
    initialContent.gallery.map((item, position) => ({
      id: item.id, title: item.title, category: item.category,
      imageUrl: item.image, description: item.description,
      featured: item.featured, position,
    })),
  ).onConflictDoNothing();

  await db.insert(schemaModule.siteSettings).values([
    { key: "company", value: JSON.stringify(initialContent.settings) },
    { key: "home", value: JSON.stringify(initialContent.home) },
    { key: "about", value: JSON.stringify(initialContent.about) },
  ].map((item) => ({ ...item, updatedAt: Math.floor(Date.now() / 1000) })))
    .onConflictDoNothing();

  const counts = await Promise.all([
    client.execute("SELECT COUNT(*) AS total FROM services"),
    client.execute("SELECT COUNT(*) AS total FROM gallery_items"),
    client.execute("SELECT COUNT(*) AS total FROM site_settings"),
  ]);
  console.info("Base local preparada:", databasePath);
  console.info("Registos:", {
    services: Number(counts[0].rows[0].total),
    gallery: Number(counts[1].rows[0].total),
    settings: Number(counts[2].rows[0].total),
  });
} finally {
  client.close();
}
