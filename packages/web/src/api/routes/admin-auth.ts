import { eq, lt } from "drizzle-orm";
import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import { db } from "../database";
import { adminSessions, adminUsers } from "../database/schema";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_SECONDS,
  getAdminFromHeaders,
  hashSessionToken,
} from "../lib/admin-auth";

const bootstrapInput = z.object({
  email: z.string().trim().email().max(254),
  displayName: z.string().trim().min(2).max(100),
  password: z.string().min(12).max(200),
});

const loginInput = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.APP_ORIGIN ?? new URL(request.url).origin;
  return origin === expected;
}

function requestKey(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    "shared-client"
  );
}

function isRateLimited(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_ATTEMPTS;
}

function resetAttempts(key: string) {
  attempts.delete(key);
}

function createToken() {
  return `${crypto.randomUUID().replaceAll("-", "")}${crypto.randomUUID().replaceAll("-", "")}`;
}

function setSessionCookie(c: Context, token: string) {
  setCookie(c, ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
}

export function registerAdminAuthRoutes(app: Hono) {
  app.get("/api/admin/setup-status", async (c) => {
    const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
    return c.json({ configured: existing.length > 0 });
  });

  app.post("/api/admin/bootstrap", async (c) => {
    if (!sameOrigin(c.req.raw)) return c.json({ error: "Origem não autorizada." }, 403);

    const bootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
    const suppliedToken = c.req.header("x-admin-bootstrap-token");
    if (!bootstrapToken || !suppliedToken || suppliedToken !== bootstrapToken) {
      return c.json({ error: "Configuração inicial não autorizada." }, 403);
    }

    const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
    if (existing.length) return c.json({ error: "O administrador já foi configurado." }, 409);

    const parsed = bootstrapInput.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Dados de configuração inválidos." }, 400);

    const id = crypto.randomUUID();
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await Bun.password.hash(parsed.data.password, { algorithm: "argon2id" });

    await db.insert(adminUsers).values({
      id,
      email,
      displayName: parsed.data.displayName,
      passwordHash,
    });

    return c.json({ created: true }, 201);
  });

  app.post("/api/admin/login", async (c) => {
    if (!sameOrigin(c.req.raw)) return c.json({ error: "Origem não autorizada." }, 403);

    const key = requestKey(c.req.raw);
    if (isRateLimited(key)) return c.json({ error: "Demasiadas tentativas. Aguarde 15 minutos." }, 429);

    const parsed = loginInput.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "E-mail ou palavra-passe inválidos." }, 400);

    const email = parsed.data.email.toLowerCase();
    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    const valid =
      !!user &&
      user.isActive &&
      (await Bun.password.verify(parsed.data.password, user.passwordHash));

    if (!valid) return c.json({ error: "E-mail ou palavra-passe incorrectos." }, 401);

    resetAttempts(key);
    const token = createToken();
    const tokenHash = await hashSessionToken(token);
    const now = Math.floor(Date.now() / 1000);

    await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));
    await db.insert(adminSessions).values({
      id: crypto.randomUUID(),
      adminUserId: user.id,
      tokenHash,
      expiresAt: now + ADMIN_SESSION_SECONDS,
    });

    setSessionCookie(c, token);
    return c.json({
      authenticated: true,
      user: { id: user.id, email: user.email, displayName: user.displayName },
    });
  });

  app.get("/api/admin/session", async (c) => {
    const user = await getAdminFromHeaders(c.req.raw.headers);
    if (!user) return c.json({ authenticated: false }, 401);
    return c.json({ authenticated: true, user });
  });

  app.post("/api/admin/account", async (c) => {
    if (!sameOrigin(c.req.raw)) return c.json({ error: "Origem não autorizada." }, 403);

    const admin = await getAdminFromHeaders(c.req.raw.headers);
    if (!admin) return c.json({ error: "Inicie sessão para continuar." }, 401);

    const accountInput = z.object({
      currentPassword: z.string().min(1).max(200),
      email: z.string().trim().email().max(254).optional(),
      newPassword: z.string().min(12).max(200).optional(),
    }).refine((value) => value.email !== undefined || value.newPassword !== undefined, {
      message: "Indique um novo e-mail ou uma nova palavra-passe.",
    });

    const parsed = accountInput.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Dados de alteração inválidos." }, 400);

    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, admin.id))
      .limit(1);

    if (!user || !user.isActive) return c.json({ error: "Conta administrativa indisponível." }, 401);
    const valid = await Bun.password.verify(parsed.data.currentPassword, user.passwordHash);
    if (!valid) return c.json({ error: "A palavra-passe actual está incorrecta." }, 401);

    const nextEmail = parsed.data.email?.toLowerCase();
    const nextPasswordHash = parsed.data.newPassword
      ? await Bun.password.hash(parsed.data.newPassword, { algorithm: "argon2id" })
      : undefined;

    if (nextEmail && nextEmail !== user.email) {
      const [duplicate] = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(eq(adminUsers.email, nextEmail))
        .limit(1);
      if (duplicate) return c.json({ error: "Este e-mail já está associado a outra conta." }, 409);
    }

    await db.update(adminUsers).set({
      ...(nextEmail ? { email: nextEmail } : {}),
      ...(nextPasswordHash ? { passwordHash: nextPasswordHash } : {}),
      updatedAt: Math.floor(Date.now() / 1000),
    }).where(eq(adminUsers.id, admin.id));

    // Rotate every session after credential changes, then issue a fresh session here.
    await db.delete(adminSessions).where(eq(adminSessions.adminUserId, admin.id));
    const token = createToken();
    const tokenHash = await hashSessionToken(token);
    const now = Math.floor(Date.now() / 1000);
    await db.insert(adminSessions).values({
      id: crypto.randomUUID(),
      adminUserId: admin.id,
      tokenHash,
      expiresAt: now + ADMIN_SESSION_SECONDS,
    });
    setSessionCookie(c, token);

    return c.json({
      updated: true,
      user: {
        id: admin.id,
        email: nextEmail ?? user.email,
        displayName: user.displayName,
      },
    });
  });

  app.post("/api/admin/logout", async (c) => {
    if (!sameOrigin(c.req.raw)) return c.json({ error: "Origem não autorizada." }, 403);
    const token = getCookie(c, ADMIN_SESSION_COOKIE);
    if (token) {
      const tokenHash = await hashSessionToken(token);
      await db.delete(adminSessions).where(eq(adminSessions.tokenHash, tokenHash));
    }
    deleteCookie(c, ADMIN_SESSION_COOKIE, { path: "/", sameSite: "Strict" });
    return c.json({ authenticated: false });
  });
}
