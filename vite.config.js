import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

/** Runs the real /api form handlers inside the Vite dev server so forms work locally. */
function formsApi(mode) {
  return {
    name: "forms-api",
    apply: "serve",
    configureServer(server) {
      // Expose server-only vars from .env to the handlers (never to the browser bundle).
      const env = loadEnv(mode, process.cwd(), "");
      for (const k of ["RESEND_API_KEY", "FORM_TO_EMAIL", "FORM_FROM_EMAIL", "RESEND_AUDIENCE_ID", "ALLOWED_ORIGINS"]) {
        if (env[k] && !process.env[k]) process.env[k] = env[k];
      }
      server.middlewares.use(async (req, res, next) => {
        const m = req.url?.match(/^\/api\/(contact|newsletter)\/?(\?.*)?$/);
        if (!m) return next();
        const { nodeHandler } = await server.ssrLoadModule("/server/handlers.js");
        return nodeHandler(m[1])(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), formsApi(mode)],
  // Footer year, fixed at build time so prerendered HTML and the client bundle always agree.
  define: { __BUILD_YEAR__: JSON.stringify(String(new Date().getFullYear())) },
  build: {
    // No source maps in production: don't ship readable source to the public.
    sourcemap: false,
    cssCodeSplit: true,
    assetsInlineLimit: 0, // keep everything as files so the CSP never needs data: scripts/fonts
  },
  server: { port: 5173 },
}));
