import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { ping } from "./routes/ping";
import { createQuoteRequest } from "./routes/quotes";
import {
  createCalendarEvent,
  deleteAdminGalleryItem,
  deleteAdminService,
  deleteCalendarEvent,
  listAdminCalendarEvents,
  listAdminGalleryItems,
  listAdminQuoteRequests,
  listAdminServices,
  saveAdminGalleryItem,
  saveAdminService,
  updateCalendarEvent,
  updateQuoteRequestStatus,
} from "./routes/admin-data";
import { registerAdminAuthRoutes } from "./routes/admin-auth";
import { registerMediaRoutes } from "./routes/media";
import { getPublicSiteContent, listPublicGalleryItems, listPublicServices, saveAdminSiteContent } from "./routes/public-content";

// API features are oRPC procedures, one file per feature in ./routes/.
export const router = {
  ping,
  createQuoteRequest,
  listPublicServices,
  listPublicGalleryItems,
  getPublicSiteContent,
  saveAdminSiteContent,
  listAdminQuoteRequests,
  updateQuoteRequestStatus,
  listAdminCalendarEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  listAdminServices,
  saveAdminService,
  deleteAdminService,
  listAdminGalleryItems,
  saveAdminGalleryItem,
  deleteAdminGalleryItem,
};

export type AppRouter = typeof router;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);
registerAdminAuthRoutes(app);
registerMediaRoutes(app);

export default app;
