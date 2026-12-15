import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * Persistent Kaxinde data model.
 *
 * Images are stored outside the database; image_url contains the storage key
 * or public URL. Timestamps are Unix seconds (UTC).
 */

export const adminUsers = sqliteTable(
  "admin_users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    displayName: text("display_name").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("admin_users_email_unique").on(table.email),
    uniqueIndex("admin_users_single_active_unique")
      .on(table.isActive)
      .where(sql`${table.isActive} = 1`),
  ],
);

export const adminSessions = sqliteTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    adminUserId: text("admin_user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: integer("expires_at").notNull(),
    lastSeenAt: integer("last_seen_at").notNull().default(sql`(unixepoch())`),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("admin_sessions_token_hash_unique").on(table.tokenHash),
    index("admin_sessions_user_id_idx").on(table.adminUserId),
    index("admin_sessions_expires_at_idx").on(table.expiresAt),
  ],
);

export const services = sqliteTable(
  "services",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    event: text("event").notNull(),
    image: text("image").notNull(),
    intro: text("intro").notNull(),
    description: text("description").notNull(),
    action: text("action").notNull(),
    price: integer("price").notNull().default(0),
    visible: integer("visible", { mode: "boolean" }).notNull().default(true),
    position: integer("position").notNull().default(0),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [index("services_visible_position_idx").on(table.visible, table.position)],
);

export const quoteRequests = sqliteTable(
  "quote_requests",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    serviceId: text("service_id").references(() => services.id, {
      onDelete: "set null",
    }),
    serviceName: text("service_name").notNull(),
    eventDate: text("event_date").notNull(),
    place: text("place").notNull(),
    guests: integer("guests").notNull(),
    budget: text("budget"),
    notes: text("notes"),
    status: text("status", {
      enum: ["Novo", "Em Análise", "Confirmado", "Arquivado"],
    })
      .notNull()
      .default("Novo"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("quote_requests_status_created_idx").on(table.status, table.createdAt),
    index("quote_requests_event_date_idx").on(table.eventDate),
  ],
);

export const calendarEvents = sqliteTable(
  "calendar_events",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id").references(() => quoteRequests.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    detail: text("detail").notNull().default(""),
    date: text("date").notNull(),
    location: text("location"),
    status: text("status", {
      enum: ["Novo", "Em Análise", "Confirmado", "Arquivado"],
    })
      .notNull()
      .default("Novo"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("calendar_events_date_idx").on(table.date),
    index("calendar_events_status_date_idx").on(table.status, table.date),
    index("calendar_events_request_id_idx").on(table.requestId),
  ],
);

export const galleryItems = sqliteTable(
  "gallery_items",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    imageUrl: text("image_url").notNull(),
    description: text("description").notNull().default(""),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    position: integer("position").notNull().default(0),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("gallery_items_featured_position_idx").on(table.featured, table.position),
    index("gallery_items_category_idx").on(table.category),
  ],
);

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type NewAdminUser = typeof adminUsers.$inferInsert;
export type QuoteRequest = typeof quoteRequests.$inferSelect;
export type NewQuoteRequest = typeof quoteRequests.$inferInsert;
export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type NewCalendarEvent = typeof calendarEvents.$inferInsert;
export type ServiceRecord = typeof services.$inferSelect;
export type NewServiceRecord = typeof services.$inferInsert;
export type GalleryRecord = typeof galleryItems.$inferSelect;
export type NewGalleryRecord = typeof galleryItems.$inferInsert;
