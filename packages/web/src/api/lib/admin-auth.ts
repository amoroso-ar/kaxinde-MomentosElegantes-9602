import { and, eq, gt } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { base } from "../__core/app";
import { db } from "../database";
import { adminSessions, adminUsers } from "../database/schema";

export const ADMIN_SESSION_COOKIE = "kaxinde_admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7;

export type AdminIdentity = {
  id: string;
  email: string;
  displayName: string;
};

export async function hashSessionToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function readCookie(headers: Headers, name: string) {
  const cookies = headers.get("cookie") ?? "";
  for (const item of cookies.split(";")) {
    const [key, ...value] = item.trim().split("=");
    if (key === name) return value.join("=");
  }
  return null;
}

export async function getAdminFromHeaders(headers: Headers): Promise<AdminIdentity | null> {
  const token = readCookie(headers, ADMIN_SESSION_COOKIE);
  if (!token) return null;

  const tokenHash = await hashSessionToken(token);
  const now = Math.floor(Date.now() / 1000);
  const [row] = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      displayName: adminUsers.displayName,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, now),
        eq(adminUsers.isActive, true),
      ),
    )
    .limit(1);

  return row ?? null;
}

export const adminProcedure = base.use(async ({ context, next }) => {
  const admin = await getAdminFromHeaders(context.headers);
  if (!admin) {
    throw new ORPCError("UNAUTHORIZED", { message: "Inicie sessão para continuar." });
  }
  return next({ context: { ...context, admin } });
});
