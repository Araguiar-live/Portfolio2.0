import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Nitro (TanStack Start) writes a Cloudflare worker to `.output` and hashed
 * assets to `.output/public` — there is no index.html, so Render's static
 * host 404s. The playground Vite MPA *does* emit a static site. Copy that
 * into every folder Render might publish.
 */
const playgroundDist = resolve("playground/shopify/dist");
const playgroundIndex = join(playgroundDist, "index.html");

if (!existsSync(playgroundIndex)) {
  console.error("Playground static build is missing index.html.");
  console.error(`Expected: ${playgroundIndex}`);
  process.exit(1);
}

const dests = [resolve("build")];

if (existsSync(resolve(".output"))) dests.push(resolve(".output"));
if (existsSync(resolve(".output/public"))) dests.push(resolve(".output/public"));

for (const dest of dests) {
  mkdirSync(dest, { recursive: true });
  if (dest === resolve("build")) {
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(dest, { recursive: true });
  }
  cpSync(playgroundDist, dest, { recursive: true });
  if (!existsSync(join(dest, "index.html"))) {
    console.error(`Publish directory is missing index.html: ${dest}`);
    process.exit(1);
  }
  console.log(`Render static site: ${playgroundDist} → ${dest}`);
}
