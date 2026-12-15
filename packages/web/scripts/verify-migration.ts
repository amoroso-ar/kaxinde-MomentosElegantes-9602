import { createClient } from "@libsql/client";

const migration = await Bun.file(new URL("../drizzle/0000_initial_schema.sql", import.meta.url)).text();
const client = createClient({ url: "file::memory:" });

try {
  for (const statement of migration
    .split("--> statement-breakpoint")
    .map((part) => part.trim())
    .filter(Boolean)) {
    await client.execute(statement);
  }

  const tables = await client.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table'",
  );
  const names = new Set(tables.rows.map((row) => String(row.name)));
  const expected = [
    "admin_users",
    "admin_sessions",
    "services",
    "quote_requests",
    "calendar_events",
    "gallery_items",
    "site_settings",
  ];
  const missing = expected.filter((name) => !names.has(name));
  if (missing.length) throw new Error(`Tabelas em falta: ${missing.join(", ")}`);

  await client.execute({
    sql: "INSERT INTO admin_users (id, email, password_hash, display_name) VALUES (?, ?, ?, ?)",
    args: ["admin-1", "admin@example.invalid", "test-hash", "Admin"],
  });

  let duplicateActiveRejected = false;
  try {
    await client.execute({
      sql: "INSERT INTO admin_users (id, email, password_hash, display_name) VALUES (?, ?, ?, ?)",
      args: ["admin-2", "second@example.invalid", "test-hash", "Second"],
    });
  } catch {
    duplicateActiveRejected = true;
  }
  if (!duplicateActiveRejected) throw new Error("A migração permitiu duas contas activas.");

  console.info("Migração validada: tabelas, índices e conta administrativa única.");
} finally {
  client.close();
}
