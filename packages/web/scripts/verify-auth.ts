import { createClient } from "@libsql/client";

const databasePath = `/tmp/kaxinde-auth-${crypto.randomUUID()}.db`;
const databaseUrl = `file:${databasePath}`;
process.env.DATABASE_URL = databaseUrl;
process.env.APP_ORIGIN = "http://localhost";
process.env.ADMIN_BOOTSTRAP_TOKEN = "integration-test-bootstrap-token";
process.env.NODE_ENV = "test";

const migration = await Bun.file(new URL("../drizzle/0000_initial_schema.sql", import.meta.url)).text();
const migrationClient = createClient({ url: databaseUrl });

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function cookieFrom(response: Response) {
  const value = response.headers.get("set-cookie")?.match(/kaxinde_admin_session=([^;]+)/)?.[1];
  assert(value, "A resposta não definiu o cookie de sessão.");
  return `kaxinde_admin_session=${value}`;
}

try {
  for (const statement of migration
    .split("--> statement-breakpoint")
    .map((part) => part.trim())
    .filter(Boolean)) {
    await migrationClient.execute(statement);
  }

  const { default: app } = await import("../src/api/index");

  const setupStatus = await app.request("http://localhost/api/admin/setup-status");
  assert(setupStatus.status === 200, "O estado de configuração não respondeu.");
  assert((await setupStatus.json()).configured === false, "A base de teste já deveria estar sem administrador.");

  const originHeaders = {
    origin: "http://localhost",
    "content-type": "application/json",
  };
  const bootstrap = await app.request("http://localhost/api/admin/bootstrap", {
    method: "POST",
    headers: {
      ...originHeaders,
      "x-admin-bootstrap-token": process.env.ADMIN_BOOTSTRAP_TOKEN!,
    },
    body: JSON.stringify({
      email: "admin@kaxinde.test",
      displayName: "Administrador de Teste",
      password: "Initial-Test-Password-2026!",
    }),
  });
  assert(bootstrap.status === 201, "A configuração inicial do administrador falhou.");

  const duplicateBootstrap = await app.request("http://localhost/api/admin/bootstrap", {
    method: "POST",
    headers: {
      ...originHeaders,
      "x-admin-bootstrap-token": process.env.ADMIN_BOOTSTRAP_TOKEN!,
    },
    body: JSON.stringify({
      email: "second@kaxinde.test",
      displayName: "Segundo Administrador",
      password: "Second-Test-Password-2026!",
    }),
  });
  assert(duplicateBootstrap.status === 409, "O sistema aceitou uma segunda configuração administrativa.");

  const login = await app.request("http://localhost/api/admin/login", {
    method: "POST",
    headers: originHeaders,
    body: JSON.stringify({
      email: "admin@kaxinde.test",
      password: "Initial-Test-Password-2026!",
    }),
  });
  assert(login.status === 200, "O início de sessão falhou.");
  const oldCookie = cookieFrom(login);

  const session = await app.request("http://localhost/api/admin/session", {
    headers: { cookie: oldCookie },
  });
  assert(session.status === 200, "A sessão autenticada não foi reconhecida.");

  const update = await app.request("http://localhost/api/admin/account", {
    method: "POST",
    headers: { ...originHeaders, cookie: oldCookie },
    body: JSON.stringify({
      currentPassword: "Initial-Test-Password-2026!",
      email: "owner@kaxinde.test",
      newPassword: "Updated-Test-Password-2026!",
    }),
  });
  assert(update.status === 200, "A alteração de credenciais falhou.");
  const newCookie = cookieFrom(update);

  const oldSession = await app.request("http://localhost/api/admin/session", {
    headers: { cookie: oldCookie },
  });
  assert(oldSession.status === 401, "A sessão antiga não foi revogada após alterar as credenciais.");

  const newSession = await app.request("http://localhost/api/admin/session", {
    headers: { cookie: newCookie },
  });
  assert(newSession.status === 200, "A sessão renovada não foi reconhecida.");

  const oldLogin = await app.request("http://localhost/api/admin/login", {
    method: "POST",
    headers: originHeaders,
    body: JSON.stringify({
      email: "admin@kaxinde.test",
      password: "Initial-Test-Password-2026!",
    }),
  });
  assert(oldLogin.status === 401, "As credenciais antigas continuaram válidas.");

  const logout = await app.request("http://localhost/api/admin/logout", {
    method: "POST",
    headers: { origin: "http://localhost", cookie: newCookie },
  });
  assert(logout.status === 200, "O logout falhou.");

  const loggedOutSession = await app.request("http://localhost/api/admin/session", {
    headers: { cookie: newCookie },
  });
  assert(loggedOutSession.status === 401, "O logout não revogou a sessão.");

  const unauthenticatedUpload = await app.request("http://localhost/api/admin/media", {
    method: "POST",
    headers: { origin: "http://localhost" },
    body: new FormData(),
  });
  assert(unauthenticatedUpload.status === 401, "O endpoint de imagens aceitou um pedido sem autenticação.");

  console.info("Autenticação validada: bootstrap único, login, sessão, rotação de credenciais, revogação, logout e protecção do upload.");
} finally {
  migrationClient.close();
}
