/**
 * Shopify store + variant IDs — paste IDs here, or let shopify.live.js
 * fill them from https://aplayground.myshopify.com/products.json.
 *
 * Product recipe (Admin → Products). Handles must match the keys below:
 *
 *   Prints
 *     Handle:  esquinas-002  (same as the catalog id)
 *     Option:  Size
 *     Values:  A4, A3, A2, A1   ← titles/option1 must contain these
 *
 *   Components
 *     Handle:  folders | settings | tabs | accordion | carousel | wayfinding | stack
 *     One variant (Default Title is fine)
 *
 * Leave a field as 0 until that product exists. Localhost still uses
 * sessionStorage. Checkout uses Shopify only when every line has a live ID.
 */

export const STORE_DOMAIN = "aplayground.myshopify.com";
export const STORE_ORIGIN = `https://${STORE_DOMAIN}`;

/** Hostnames that may serve this storefront on Shopify (add a custom domain here). */
export const STORE_HOSTS = [STORE_DOMAIN];

/**
 * Cart transport:
 *   "auto"    — Ajax Cart (`/cart/add.js`, `/cart/change.js`, `/cart.js`) on the
 *               Shopify origin; sessionStorage on localhost (CORS / cookies).
 *   "shopify" — always call the store (will fail on localhost without a proxy).
 *   "local"   — never call Shopify.
 */
export const CART_MODE = "auto";

export const ENDPOINTS = {
  add: "/cart/add.js",
  change: "/cart/change.js",
  get: "/cart.js",
  checkout: "/checkout",
};

/**
 * Numeric Shopify IDs. Replace each 0 as you create the product/size.
 * Keys must match catalog handles in catalog.js.
 */
export const VARIANT_IDS = {
  prints: {
    "esquinas-002": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "mirage-227": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "sheet-002": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "esc-027": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "miu-063-ii": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "miu-063": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "cadence-0236": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "mirage-227-ii": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "mirage-228": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
    "mirage-229": { productId: 0, A4: 0, A3: 0, A2: 0, A1: 0 },
  },
  components: {
    folders: { productId: 0, variantId: 0 },
    settings: { productId: 0, variantId: 0 },
    tabs: { productId: 0, variantId: 0 },
    accordion: { productId: 0, variantId: 0 },
    carousel: { productId: 0, variantId: 0 },
    wayfinding: { productId: 0, variantId: 0 },
    stack: { productId: 0, variantId: 0 },
  },
};

export function liveId(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function printLiveIds(handle) {
  return VARIANT_IDS.prints[handle] ?? {};
}

export function componentLiveIds(handle) {
  return VARIANT_IDS.components[handle] ?? {};
}
