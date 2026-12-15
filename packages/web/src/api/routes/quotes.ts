import { and, eq } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import { quoteRequests, services } from "../database/schema";

const quoteInput = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .min(9)
    .max(30)
    .refine((value) => {
      const digits = value.replace(/\\D/g, "");
      return /^[+\\d\\s()-]+$/.test(value) && /^\\d{9,15}$/.test(digits);
    }, "Indique um telefone válido."),
  serviceId: z.string().trim().min(1).max(80),
  eventDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Indique uma data válida."),
  place: z.string().trim().min(2).max(140),
  guests: z.number().int().min(1).max(100000),
  budget: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const createQuoteRequest = base.input(quoteInput).handler(async ({ input }) => {
  const [service] = await db
    .select({
      id: services.id,
      event: services.event,
    })
    .from(services)
    .where(and(eq(services.id, input.serviceId), eq(services.visible, true)))
    .limit(1);

  if (!service) {
    throw new ORPCError("BAD_REQUEST", {
      message: "O serviço seleccionado já não está disponível.",
    });
  }

  const id = crypto.randomUUID();

  await db.insert(quoteRequests).values({
    id,
    name: input.name,
    phone: input.phone,
    serviceId: service.id,
    serviceName: service.event,
    eventDate: input.eventDate,
    place: input.place,
    guests: input.guests,
    budget: input.budget || null,
    notes: input.notes || null,
  });

  return { id, received: true };
});
