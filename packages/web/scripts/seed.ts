import { initialContent } from "../src/web/config/content";
import { db } from "../src/api/database";
import { galleryItems, services, siteSettings } from "../src/api/database/schema";

async function seed() {
  const existingServices = await db.select({ id: services.id }).from(services).limit(1);
  if (!existingServices.length) {
    await db.insert(services).values(
      initialContent.services.map((item, position) => ({
        id: item.id,
        name: item.name,
        event: item.event,
        image: item.image,
        intro: item.intro,
        description: item.description,
        action: item.action,
        price: item.price,
        visible: item.visible,
        position,
      })),
    ).onConflictDoNothing();
  }

  const existingGallery = await db.select({ id: galleryItems.id }).from(galleryItems).limit(1);
  if (!existingGallery.length) {
    await db.insert(galleryItems).values(
      initialContent.gallery.map((item, position) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        imageUrl: item.image,
        description: item.description,
        featured: item.featured,
        position,
      })),
    ).onConflictDoNothing();
  }

  const settings = [
    { key: "company", value: JSON.stringify(initialContent.settings) },
    { key: "home", value: JSON.stringify(initialContent.home) },
    { key: "about", value: JSON.stringify(initialContent.about) },
  ];
  await db.insert(siteSettings).values(settings.map((item) => ({
    ...item,
    updatedAt: Math.floor(Date.now() / 1000),
  }))).onConflictDoNothing();

  console.info("Kaxinde: dados iniciais inseridos sem substituir registos existentes.");
}

seed().catch((error) => {
  console.error("Falha ao preparar os dados iniciais do Kaxinde:", error);
  process.exitCode = 1;
});
