import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { ping } from "./routes/ping";
import { createQuoteRequest } from "./routes/quotes";
import { registerAdminAuthRoutes } from "./routes/admin-auth";

// API features are oRPC procedures, one file per feature in ./routes/.
export const router = {
  ping,
  createQuoteRequest,
};

export type AppRouter = typeof router;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);
registerAdminAuthRoutes(app);

export default app;
