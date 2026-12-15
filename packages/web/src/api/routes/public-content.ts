import { asc, eq } from "drizzle-orm";
import { base } from "../__core/app";
import { db } from "../database";
import { galleryItems, services } from "../database/schema";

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
