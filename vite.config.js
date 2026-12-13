import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import siteUrl from "./vite-plugin-site-url.js";
import { SITE_URL } from "./src/data/domain.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrl(SITE_URL)],
  build: { sourcemap: false }, // don't ship source maps to visitors
  base: '/bigari-editors/',
});
