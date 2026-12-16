import { asc, desc, eq } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { db } from "../database";
import {
  calendarEvents,
  galleryItems,
  quoteRequests,
  services,
} from "../database/schema";
import { adminProcedure } from "../lib/admin-auth";

const status = z.enum(["Novo", "Em Análise", "Confirmado", "Arquivado"]);
const now = () => Math.floor(Date.now() / 1000);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, "Indique uma data válida.");

export const listAdminQuoteRequests = adminProcedure.handler(async () =>
  db.select().from(quoteRequests).orderBy(desc(quoteRequests.createdAt)),
);

export const updateQuoteRequestStatus = adminProcedure
  .input(z.object({ id: z.string().min(1), status }))
  .handler(async ({ input }) => {
    const [updated] = await db
      .update(quoteRequests)
      .set({ status: input.status, updatedAt: now() })
      .where(eq(quoteRequests.id, input.id))
      .returning();
    if (!updated) throw new ORPCError("NOT_FOUND", { message: "Pedido não encontrado." });
    return updated;
  });

export const listAdminCalendarEvents = adminProcedure.handler(async () =>
  db.select().from(calendarEvents).orderBy(asc(calendarEvents.date)),
);

const calendarInput = z.object({
  title: z.string().trim().min(2).max(140),
  detail: z.string().trim().max(2000).default(""),
  date: isoDate,
  location: z.string().trim().max(180).nullable().optional(),
  status: status.default("Novo"),
  requestId: z.string().nullable().optional(),
});

export const createCalendarEvent = adminProcedure
  .input(calendarInput)
  .handler(async ({ input }) => {
    const id = crypto.randomUUID();
    const [created] = await db
      .insert(calendarEvents)
      .values({ id, ...input, location: input.location || null, requestId: input.requestId || null })
      .returning();
    return created;
  });

export const updateCalendarEvent = adminProcedure
  .input(calendarInput.extend({ id: z.string().min(1) }))
  .handler(async ({ input }) => {
    const { id, ...values } = input;
    const [updated] = await db
      .update(calendarEvents)
      .set({ ...values, location: values.location || null, requestId: values.requestId || null, updatedAt: now() })
      .where(eq(calendarEvents.id, id))
      .returning();
    if (!updated) throw new ORPCError("NOT_FOUND", { message: "Evento não encontrado." });
    return updated;
  });

export const deleteCalendarEvent = adminProcedure
  .input(z.object({ id: z.string().min(1) }))
  .handler(async ({ input }) => {
    const [deleted] = await db
      .delete(calendarEvents)
      .where(eq(calendarEvents.id, input.id))
      .returning({ id: calendarEvents.id });
    if (!deleted) throw new ORPCError("NOT_FOUND", { message: "Evento não encontrado." });
    return { deleted: true };
  });

const serviceInput = z.object({
  id: z.string().min(1).max(80).optional(),
  name: z.string().trim().min(2).max(140),
  event: z.string().trim().min(2).max(140),
  image: z.string().trim().min(1).max(500),
  intro: z.string().trim().min(2).max(500),
  description: z.string().trim().min(2).max(4000),
  action: z.string().trim().min(2).max(100),
  price: z.number().int().min(0).max(2_000_000_000).default(0),
  visible: z.boolean().default(true),
  position: z.number().int().min(0).max(100000).default(0),
});

export const listAdminServices = adminProcedure.handler(async () =>
  db.select().from(services).orderBy(asc(services.position), asc(services.name)),
);

export const saveAdminService = adminProcedure
  .input(serviceInput)
  .handler(async ({ input }) => {
    const id = input.id ?? crypto.randomUUID();
    const values = { ...input, id, updatedAt: now() };
    const [saved] = await db
      .insert(services)
      .values(values)
      .onConflictDoUpdate({
        target: services.id,
        set: {
          name: input.name,
          event: input.event,
          image: input.image,
          intro: input.intro,
          description: input.description,
          action: input.action,
          price: input.price,
          visible: input.visible,
          position: input.position,
          updatedAt: now(),
        },
      })
      .returning();
    return saved;
  });

export const deleteAdminService = adminProcedure
  .input(z.object({ id: z.string().min(1) }))
  .handler(async ({ input }) => {
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, input.id))
      .returning({ id: services.id });
    if (!deleted) throw new ORPCError("NOT_FOUND", { message: "Serviço não encontrado." });
    return { deleted: true };
  });

const galleryInput = z.object({
  id: z.string().min(1).max(80).optional(),
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  imageUrl: z.string().trim().min(1).max(1000).refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use um caminho local ou um endereço HTTPS válido."),
  description: z.string().trim().max(2000).default(""),
  featured: z.boolean().default(false),
  position: z.number().int().min(0).max(100000).default(0),
});

export const listAdminGalleryItems = adminProcedure.handler(async () =>
  db.select().from(galleryItems).orderBy(asc(galleryItems.position), asc(galleryItems.title)),
);

export const saveAdminGalleryItem = adminProcedure
  .input(galleryInput)
  .handler(async ({ input }) => {
    const id = input.id ?? crypto.randomUUID();
    const [saved] = await db
      .insert(galleryItems)
      .values({ ...input, id, updatedAt: now() })
      .onConflictDoUpdate({
        target: galleryItems.id,
        set: {
          title: input.title,
          category: input.category,
          imageUrl: input.imageUrl,
          description: input.description,
          featured: input.featured,
          position: input.position,
          updatedAt: now(),
        },
      })
      .returning();
    return saved;
  });

export const deleteAdminGalleryItem = adminProcedure
  .input(z.object({ id: z.string().min(1) }))
  .handler(async ({ input }) => {
    const [deleted] = await db
      .delete(galleryItems)
      .where(eq(galleryItems.id, input.id))
      .returning({ id: galleryItems.id });
    if (!deleted) throw new ORPCError("NOT_FOUND", { message: "Imagem não encontrada." });
    return { deleted: true };
  });
