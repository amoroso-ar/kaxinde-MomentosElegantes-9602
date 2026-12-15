import { asc, eq } from "drizzle-orm";
import { base } from "../__core/app";
import { z } from "zod";
import { db } from "../database";
import { galleryItems, services, siteSettings } from "../database/schema";
import { adminProcedure } from "../lib/admin-auth";

export const listPublicServices = base.handler(async () =>
  db
    .select({
      id: services.id,
      name: services.name,
      event: services.event,
      image: services.image,
      intro: services.intro,
      description: services.description,
      action: services.action,
      price: services.price,
      visible: services.visible,
    })
    .from(services)
    .where(eq(services.visible, true))
    .orderBy(asc(services.position), asc(services.name)),
);

export const listPublicGalleryItems = base.handler(async () =>
  db
    .select({
      id: galleryItems.id,
      title: galleryItems.title,
      category: galleryItems.category,
      image: galleryItems.imageUrl,
      description: galleryItems.description,
      featured: galleryItems.featured,
    })
    .from(galleryItems)
    .orderBy(asc(galleryItems.position), asc(galleryItems.title)),
);

export const getPublicSiteContent = base.handler(async () => {
  const rows = await db.select().from(siteSettings);
  const content: Record<string, unknown> = {};
  for (const row of rows) {
    if (["company", "home", "about"].includes(row.key)) {
      try {
        content[row.key] = JSON.parse(row.value);
      } catch {
        // Ignore malformed legacy settings and keep frontend defaults.
      }
    }
  }
  return content;
});

const settingInput = z.object({
  key: z.enum(["company", "home", "about"]),
  value: z.record(z.string(), z.string().max(5000)),
}).refine((input) => JSON.stringify(input.value).length <= 30000, {
  message: "O conteúdo excede o limite permitido.",
});

export const saveAdminSiteContent = adminProcedure
  .input(settingInput)
  .handler(async ({ input }) => {
    const value = JSON.stringify(input.value);
    const updatedAt = Math.floor(Date.now() / 1000);
    await db.insert(siteSettings)
      .values({ key: input.key, value, updatedAt })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt },
      });
    return { saved: true, key: input.key };
  });
