import { formatMoney } from "./catalog.js";
import {
  CART_MODE,
  ENDPOINTS,
  STORE_DOMAIN,
  STORE_HOSTS,
  STORE_ORIGIN,
  VARIANT_IDS,
  liveId,
} from "./shopify.config.js";

const STORAGE_KEY = "playground.cart.v1";

/**
 * Ajax Cart endpoints for aplayground.myshopify.com.
 * Same-origin when this page is served from Shopify; absolute URLs otherwise.
 * Localhost cannot set Shopify cookies, so auto mode uses sessionStorage there.
 */
export const SHOPIFY = {
  domain: STORE_DOMAIN,
  origin: STORE_ORIGIN,
  add: ENDPOINTS.add,
  change: ENDPOINTS.change,
  get: ENDPOINTS.get,
  checkout: ENDPOINTS.checkout,
  /** True only after a successful Ajax handshake on the Shopify origin. */
  get enabled() {
    return useShopifyAjax();
  },
};

const listeners = new Set();
let ajaxBlocked = false;
let ajaxBlockReason = "";

function isShopifyHost() {
  if (typeof location === "undefined") return false;
  const host = location.hostname.replace(/^www\./, "").toLowerCase();
  return STORE_HOSTS.some((entry) => {
    const allowed = String(entry).replace(/^www\./, "").toLowerCase();
    return host === allowed || host.endsWith(`.${allowed}`);
  });
}

export function useShopifyAjax() {
  if (ajaxBlocked) return false;
  if (CART_MODE === "local") return false;
  if (CART_MODE === "shopify") return true;
  return isShopifyHost();
}

export function cartTransport() {
  if (useShopifyAjax()) return "shopify";
  return "local";
}

function disableAjax(reason) {
  ajaxBlocked = true;
  ajaxBlockReason = reason;
}

function endpointUrl(path) {
  if (isShopifyHost()) return path;
  return `${STORE_ORIGIN}${path}`;
}

async function readShopifyError(res, fallback) {
  try {
    const body = await res.json();
    return body.description || body.message || body.status || fallback;
  } catch {
    return fallback;
  }
}

async function shopifyFetch(path, options = {}) {
  const sameOrigin = isShopifyHost();
  try {
    const res = await fetch(endpointUrl(path), {
      credentials: sameOrigin ? "same-origin" : "include",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
    return res;
  } catch (err) {
    disableAjax("CORS or cookies blocked on this origin; using local cart.");
    throw err;
  }
}

function loadLocal() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch {
    /* empty cart */
  }
  return { items: [] };
}

function saveLocal(cart) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

let cart = loadLocal();

function emit() {
  listeners.forEach((fn) => fn(cart));
}

function lineKey(item) {
  return `${item.variantId}`;
}

function asLocalFromShopify(payload) {
  const items = (payload.items ?? []).map((line) => ({
    key: line.key,
    variantId: line.id ?? line.variant_id,
    productId: line.product_id,
    handle: line.handle,
    title: line.product_title ?? line.title,
    option: line.variant_title && line.variant_title !== "Default Title" ? line.variant_title : "",
    quantity: line.quantity,
    pricePence: line.final_price ?? line.price ?? 0,
    image: line.image ?? line.featured_image?.url ?? "",
    kind: line.properties?._kind ?? "print",
    sku: line.sku ?? "",
    shopify: true,
  }));
  return { items };
}

function lineIsShopify(product, option) {
  if (product?.shopify) return true;
  if (option && product?.variants?.[option]?.shopify) return true;
  return false;
}

/** GET /cart.js */
async function shopifyGet() {
  const res = await shopifyFetch(SHOPIFY.get);
  if (!res.ok) throw new Error(await readShopifyError(res, `cart.js ${res.status}`));
  return asLocalFromShopify(await res.json());
}

/** POST /cart/add.js — `{ items: [{ id, quantity, properties }] }` */
async function shopifyAdd({ variantId, quantity, properties }) {
  const res = await shopifyFetch(SHOPIFY.add, {
    method: "POST",
    body: JSON.stringify({
      items: [{ id: Number(variantId), quantity, properties }],
    }),
  });
  if (!res.ok) throw new Error(await readShopifyError(res, `cart/add.js ${res.status}`));
  return shopifyGet();
}

/** POST /cart/change.js — `{ id, quantity }` (line key or variant id) */
async function shopifyChange({ variantId, quantity, key }) {
  const body = key ? { id: key, quantity } : { id: Number(variantId), quantity };
  const res = await shopifyFetch(SHOPIFY.change, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readShopifyError(res, `cart/change.js ${res.status}`));
  return asLocalFromShopify(await res.json());
}

function localAdd({ variantId, quantity, product, option, properties }) {
  const existing = cart.items.find((line) => line.variantId === variantId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({
      key: lineKey({ variantId }),
      variantId,
      productId: product.productId,
      handle: product.id,
      title: product.edition ? `${product.title} /${product.edition}` : product.title,
      option: option ?? "",
      quantity,
      pricePence: product.pricePence,
      image: product.src ?? "",
      kind: product.kind ?? (product.variants ? "print" : "component"),
      sku: properties._sku ?? "",
      shopify: lineIsShopify(product, option),
    });
  }
  saveLocal(cart);
  return cart;
}

function localChange({ variantId, quantity, key }) {
  const line = cart.items.find((item) => (key ? item.key === key : item.variantId === variantId));
  if (!line) return cart;
  if (quantity <= 0) {
    cart.items = cart.items.filter((item) => item !== line);
  } else {
    line.quantity = quantity;
  }
  saveLocal(cart);
  return cart;
}

async function withAjaxFallback(shopifyFn, localFn) {
  if (!useShopifyAjax()) return localFn();
  try {
    return await shopifyFn();
  } catch (err) {
    if (!ajaxBlocked) throw err;
    return localFn();
  }
}

export async function cartGet() {
  cart = await withAjaxFallback(shopifyGet, loadLocal);
  emit();
  return cart;
}

export async function cartAdd({ variantId, quantity = 1, product, option = "", properties = {} }) {
  if (!variantId) throw new Error("cartAdd needs a variantId");
  cart = await withAjaxFallback(
    () => shopifyAdd({ variantId, quantity, properties }),
    () => localAdd({ variantId, quantity, product, option, properties }),
  );
  emit();
  return cart;
}

export async function cartChange({ variantId, quantity, key }) {
  cart = await withAjaxFallback(
    () => shopifyChange({ variantId, quantity, key }),
    () => localChange({ variantId, quantity, key }),
  );
  emit();
  return cart;
}

export function onCartChange(fn) {
  listeners.add(fn);
  fn(cart);
  return () => listeners.delete(fn);
}

export function cartCount(state = cart) {
  return state.items.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(state = cart) {
  return state.items.reduce((sum, line) => sum + line.pricePence * line.quantity, 0);
}

function liveVariantForLine(line) {
  const print = VARIANT_IDS.prints[line.handle];
  if (print) {
    const iso = line.option;
    return (
      liveId(print[iso]) ||
      liveId(print.A3) ||
      liveId(print.A4) ||
      liveId(print.A2) ||
      liveId(print.A1)
    );
  }
  const component = VARIANT_IDS.components[line.handle];
  if (component) return liveId(component.variantId);
  return liveId(line.shopify ? line.variantId : 0);
}

/** Rewrite local cart lines to live Shopify variant IDs after catalog hydrate. */
export function bindLiveVariantIds() {
  let changed = false;
  cart.items = cart.items.map((line) => {
    const id = liveVariantForLine(line);
    if (!id) return line;
    if (Number(line.variantId) === id && line.shopify) return line;
    changed = true;
    return { ...line, variantId: id, shopify: true, key: String(id) };
  });
  if (changed) saveLocal(cart);
  emit();
  return cart;
}

function liveLines(state = cart) {
  return state.items.filter((line) => line.shopify && Number(line.variantId) > 0);
}

export function checkoutPermalink(state = cart) {
  const qtyById = new Map();
  for (const line of liveLines(state)) {
    const id = Number(line.variantId);
    qtyById.set(id, (qtyById.get(id) ?? 0) + line.quantity);
  }
  const parts = [...qtyById].map(([id, qty]) => `${id}:${qty}`);
  if (!parts.length) return "";
  return `${STORE_ORIGIN}/cart/${parts.join(",")}?checkout`;
}

export function goToCheckout(state = cart) {
  if (useShopifyAjax() && isShopifyHost()) {
    window.location.href = SHOPIFY.checkout;
    return true;
  }
  const permalink = checkoutPermalink(state);
  if (permalink) {
    window.location.href = permalink;
    return true;
  }
  return false;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderLines(root, state) {
  root.innerHTML = state.items
    .map((line) => {
      const kind = line.kind === "component" ? "Digital" : "Print";
      const option = line.option && line.option !== "Digital" ? ` · ${escapeHtml(line.option)}` : "";
      return `<article class="cart-line" data-variant="${line.variantId}" data-key="${escapeHtml(line.key)}">
        <div class="cart-line-copy">
          <p class="cart-line-kind">${kind}${option}</p>
          <h3>${escapeHtml(line.title)}</h3>
          <p class="cart-line-price">${formatMoney(line.pricePence)}</p>
        </div>
        <div class="cart-line-qty">
          <button type="button" data-cart-qty="-1" aria-label="Remove one">−</button>
          <span>${line.quantity}</span>
          <button type="button" data-cart-qty="1" aria-label="Add one">+</button>
        </div>
      </article>`;
    })
    .join("");
}

export function initCartDrawer() {
  const drawer = document.querySelector("[data-cart-drawer]");
  const toggle = document.querySelector("#cart");
  if (!drawer || !toggle) return;

  const panel = drawer.querySelector(".cart-drawer-panel");
  const lines = drawer.querySelector("[data-cart-lines]");
  const empty = drawer.querySelector("[data-cart-empty]");
  const subtotal = drawer.querySelector("[data-cart-subtotal]");
  const countEl = document.querySelector("[data-cart-count]");
  const checkout = drawer.querySelector("[data-cart-checkout]");
  const status = drawer.querySelector("[data-cart-status]");

  const setStatus = (message = "") => {
    if (!status) return;
    const text = message || ajaxBlockReason;
    status.hidden = !text;
    status.textContent = text;
  };

  const open = () => {
    drawer.hidden = false;
    document.body.classList.add("is-cart-open");
    toggle.setAttribute("aria-expanded", "true");
    drawer.querySelector("[data-cart-close]")?.focus();
  };

  const close = () => {
    drawer.hidden = true;
    document.body.classList.remove("is-cart-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  };

  const paint = (state) => {
    const count = cartCount(state);
    if (countEl) {
      countEl.textContent = String(count);
      countEl.hidden = count === 0;
    }
    toggle.setAttribute("aria-label", count ? `Cart, ${count} items` : "Cart");
    const has = state.items.length > 0;
    if (empty) empty.hidden = has;
    if (lines) {
      lines.hidden = !has;
      renderLines(lines, state);
    }
    if (subtotal) subtotal.textContent = formatMoney(cartSubtotal(state));
    if (checkout) checkout.disabled = !has;
  };

  onCartChange(paint);
  cartGet().catch(() => {
    setStatus(ajaxBlockReason || "Could not load the Shopify cart.");
  });

  toggle.addEventListener("click", () => {
    if (drawer.hidden) open();
    else close();
  });

  drawer.querySelector("[data-cart-close]")?.addEventListener("click", close);

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) close();
  });

  panel?.addEventListener("click", (event) => event.stopPropagation());

  lines?.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-cart-qty]");
    const row = event.target.closest(".cart-line");
    if (!btn || !row) return;
    const delta = Number(btn.dataset.cartQty);
    const variantId = Number(row.dataset.variant);
    const key = row.dataset.key;
    const line = cart.items.find((item) => item.key === key || item.variantId === variantId);
    if (!line) return;
    try {
      await cartChange({ variantId, key, quantity: line.quantity + delta });
      setStatus("");
    } catch (err) {
      setStatus(err.message);
    }
  });

  checkout?.addEventListener("click", () => {
    const ready = liveLines();
    const skipped = cart.items.filter((line) => !ready.includes(line));
    if (!ready.length) {
      setStatus(
        `This cart is not on Shopify yet. Create the product in Admin (handle must match, e.g. mirage-229) or paste its variant ID in shopify.config.js. Checkout then opens ${STORE_DOMAIN}.`,
      );
      return;
    }
    if (skipped.length) {
      setStatus(
        `Opening Shopify checkout for ${ready.length} item(s). ${skipped.length} still use local IDs and were skipped.`,
      );
    }
    if (goToCheckout()) return;
    setStatus(`Could not open checkout on ${STORE_DOMAIN}.`);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) close();
  });

  return { open, close, paint, setStatus };
}
