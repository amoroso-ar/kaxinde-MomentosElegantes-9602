import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "path";
import { cp } from "node:fs/promises";
import runableAnalyticsPlugin from "./vite/__plugins/runable-analytics-plugin";
import honoDevPlugin from "./vite/__plugins/hono-dev-plugin";
import assetOptimizerPlugin from "./vite/__plugins/asset-optimizer-plugin";
import ports from "../../__ports.cjs";

const root = path.resolve(__dirname, "../..");

// Preserve the two approved PNGs byte-for-byte after the generic image optimizer.
function preserveBrandPngs(): Plugin {
  let brandSource: string;
  let brandOutput: string;
  return {
    name: "preserve-kaxinde-brand",
    apply: "build",
    configResolved(config) {
      brandSource = path.resolve(config.publicDir, "brand");
      brandOutput = path.resolve(config.root, config.build.outDir, "brand");
    },
    closeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        await cp(brandSource, brandOutput, { recursive: true });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "");
  // Prevent the development .env value from overriding the selected Vite mode.
  delete env.NODE_ENV;
  Object.assign(process.env, env);

  return {
    // All env files live at the repo root — keep Vite's own env loading there too,
    // so packages/web/.env* files can never shadow the root .env.
    envDir: root,
    plugins: [
      ...(env.ENABLE_PHASE2_API === "true" ? [honoDevPlugin()] : []),
      react(),
      runableAnalyticsPlugin(),
      tailwind(),
      assetOptimizerPlugin(),
      preserveBrandPngs(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src/web"),
      },
    },
    server: {
      port: ports.website,
      strictPort: true,
      allowedHosts: true,
      hmr: { overlay: false },
      cors: false,
    },
  };
});
