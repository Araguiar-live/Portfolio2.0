import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");

const pages = {
  main: join(root, "index.html"),
  navigation: join(root, "navigation.html"),
  components: join(root, "components.html"),
  settings: join(root, "settings-list.html"),
};

const extraStatic = [
  "navigation.js",
  "navigation.css",
  "component-tab.js",
  "component-tab.css",
  "settings-list.js",
  "settings-list.css",
];

function copyPlaygroundStatic() {
  return {
    name: "copy-playground-static",
    closeBundle() {
      mkdirSync(dist, { recursive: true });
      const assetsSrc = join(root, "assets");
      if (existsSync(assetsSrc)) {
        cpSync(assetsSrc, join(dist, "assets"), { recursive: true });
      }
      for (const file of extraStatic) {
        const from = join(root, file);
        if (existsSync(from)) cpSync(from, join(dist, file));
      }
    },
  };
}

/** Localhost → aplayground.myshopify.com, so /products.json is readable without CORS. */
export default defineConfig({
  root,
  base: "/",
  plugins: [copyPlaygroundStatic()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      "/shopify-catalog": {
        target: "https://aplayground.myshopify.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/shopify-catalog/, "") || "/",
      },
    },
  },
  build: {
    outDir: dist,
    emptyOutDir: true,
    rollupOptions: {
      input: pages,
    },
  },
});
