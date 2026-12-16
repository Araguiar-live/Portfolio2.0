/**
 * Smallest Shopify hook-up: read published products and fill VARIANT_IDS
 * when handles match shopify.config.js.
 *
 * aplayground.myshopify.com currently has an empty catalog; this is a no-op
 * until Admin products exist. Localhost uses /shopify-catalog (Vite proxy)
 * then falls back to the store origin.
 */

import { STORE_DOMAIN, STORE_HOSTS, STORE_ORIGIN, VARIANT_IDS, liveId } from "./shopify.config.js";

const SIZES = ["A4", "A3", "A2", "A1"];

function isShopifyHost() {
  if (typeof location === "undefined") return false;
  const host = location.hostname.replace(/^www\./, "").toLowerCase();
  return STORE_HOSTS.some((entry) => {
    const allowed = String(entry).replace(/^www\./, "").toLowerCase();
    return host === allowed || host.endsWith(`.${allowed}`);
  });
}

function isLocalHost() {
  if (typeof location === "undefined") return false;
  const host = location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

function sizeFromVariant(variant) {
  const blob = [variant.title, variant.option1, variant.option2, variant.option3]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();
  return SIZES.find((iso) => blob.includes(iso)) ?? null;
}

export function applyShopifyProduct(product) {
  const handle = String(product?.handle ?? "");
  const printSlot = VARIANT_IDS.prints[handle];
  if (printSlot) {
    printSlot.productId = liveId(product.id) || printSlot.productId;
    const variants = product.variants ?? [];
    for (const variant of variants) {
      const iso = sizeFromVariant(variant);
      if (!iso) continue;
      const id = liveId(variant.id);
      if (id) printSlot[iso] = id;
    }
    const sized = SIZES.some((iso) => liveId(printSlot[iso]));
    if (!sized && variants.length === 1) {
      const id = liveId(variants[0].id);
      if (id) {
        for (const iso of SIZES) {
          if (!liveId(printSlot[iso])) printSlot[iso] = id;
        }
      }
    }
    return "print";
  }

  const componentSlot = VARIANT_IDS.components[handle];
  if (componentSlot) {
    componentSlot.productId = liveId(product.id) || componentSlot.productId;
    const variantId = liveId(product.variants?.[0]?.id);
    if (variantId) componentSlot.variantId = variantId;
    return "component";
  }

  return null;
}

function catalogUrls(page) {
  const suffix = `/products.json?limit=250&page=${page}`;
  const urls = [];
  if (isLocalHost()) urls.push(`/shopify-catalog${suffix}`);
  if (isShopifyHost()) urls.push(suffix);
  urls.push(`${STORE_ORIGIN}${suffix}`);
  return urls;
}

async function fetchProductsPage(page) {
  for (const url of catalogUrls(page)) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data?.products)) return data.products;
    } catch {
      /* try the next origin */
    }
  }
  return null;
}

export async function fetchShopifyProducts() {
  const all = [];
  let reached = false;
  for (let page = 1; page <= 8; page += 1) {
    const batch = await fetchProductsPage(page);
    if (!batch) break;
    reached = true;
    all.push(...batch);
    if (batch.length < 250) break;
  }
  return { products: all, reached };
}

export async function hydrateLiveCatalog() {
  try {
    const { products, reached } = await fetchShopifyProducts();
    if (!reached) {
      return {
        ok: false,
        domain: STORE_DOMAIN,
        count: 0,
        matched: [],
        error: `Could not read products.json from ${STORE_DOMAIN}`,
      };
    }
    const matched = [];
    for (const product of products) {
      if (applyShopifyProduct(product)) matched.push(product.handle);
    }
    return {
      ok: true,
      domain: STORE_DOMAIN,
      count: products.length,
      matched,
    };
  } catch (err) {
    return {
      ok: false,
      domain: STORE_DOMAIN,
      count: 0,
      matched: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
