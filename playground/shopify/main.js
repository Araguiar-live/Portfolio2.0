import { PRINTS, COMPONENTS, getPrint, getComponent, printVariant, sheetLabel, refreshCatalog } from "./catalog.js";
import { bindLiveVariantIds, cartAdd, initCartDrawer } from "./cart.js?v=4";
import { STORE_DOMAIN } from "./shopify.config.js";
import { hydrateLiveCatalog } from "./shopify.live.js";

const catalogReady = hydrateLiveCatalog().then((result) => {
  if (result.matched.length) refreshCatalog();
  bindLiveVariantIds();
  return result;
});

const canvas = document.querySelector(".dots");
const stage = document.querySelector(".stage");
const ctx = canvas.getContext("2d", { alpha: true });
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobileDots = window.matchMedia("(max-width: 760px)");
const DOT_PAD = 16;
const DOT_RADIUS = 12;

const pointer = { x: 0.52, y: 0.48, tx: 0.52, ty: 0.48, active: false };
const blobs = [
  { x: 0.16, y: 0.3, rx: 0.2, ry: 0.38, s: 1.05 },
  { x: 0.34, y: 0.18, rx: 0.16, ry: 0.14, s: 1.2 },
  { x: 0.52, y: 0.34, rx: 0.12, ry: 0.22, s: 1.1 },
  { x: 0.7, y: 0.22, rx: 0.24, ry: 0.42, s: 0.92 },
  { x: 0.86, y: 0.48, rx: 0.16, ry: 0.2, s: 1.15 },
  { x: 0.78, y: 0.7, rx: 0.22, ry: 0.18, s: 1.0 },
  { x: 0.42, y: 0.66, rx: 0.28, ry: 0.2, s: 0.88 },
  { x: 0.18, y: 0.72, rx: 0.14, ry: 0.22, s: 1.18 },
  { x: 0.58, y: 0.82, rx: 0.12, ry: 0.14, s: 1.25 },
];

let width = 0;
let height = 0;
let dpr = 1;
let frame = { x: DOT_PAD, y: DOT_PAD, w: 0, h: 0 };
const exclusions = [];

function readBounds() {
  frame = {
    x: DOT_PAD,
    y: DOT_PAD,
    w: Math.max(0, width - DOT_PAD * 2),
    h: Math.max(0, height - DOT_PAD * 2),
  };
  exclusions.length = 0;
  const origin = canvas.getBoundingClientRect();
  document.querySelectorAll("[data-dot-safe], [data-dot-sparse]").forEach((el) => {
    const box = el.getBoundingClientRect();
    const custom = Number.parseFloat(el.dataset.dotPad);
    const pad = Number.isFinite(custom) ? custom : DOT_PAD;
    const keep = Number.parseFloat(el.dataset.dotKeep);
    const fade = Number.parseFloat(el.dataset.dotFade);
    const safe = el.hasAttribute("data-dot-safe");
    exclusions.push({
      x: box.left - origin.left - pad,
      y: box.top - origin.top - pad,
      w: box.width + pad * 2,
      h: box.height + pad * 2,
      r: safe ? 36 : DOT_RADIUS,
      soft: el.hasAttribute("data-dot-sparse"),
      keep: Number.isFinite(keep) ? keep : 0.4,
      fade: Number.isFinite(fade) ? fade : safe ? (mobileDots.matches ? 78 : 56) : 0,
    });
  });
}

function inRoundedRect(px, py, x, y, w, h, r) {
  if (w <= 0 || h <= 0) return false;
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  if (px < x || py < y || px > x + w || py > y + h) return false;
  const cx = Math.min(Math.max(px, x + radius), x + w - radius);
  const cy = Math.min(Math.max(py, y + radius), y + h - radius);
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function insideBounds(x, y) {
  return inRoundedRect(x, y, frame.x, frame.y, frame.w, frame.h, DOT_RADIUS);
}

function signedRoundRect(px, py, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  const qx = Math.abs(px - (x + w / 2)) - w / 2 + radius;
  const qy = Math.abs(py - (y + h / 2)) - h / 2 + radius;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - radius;
}

function keepForZone(zone, px, py) {
  if (zone.soft) {
    const rx = Math.max(1, zone.w / 2);
    const ry = Math.max(1, zone.h / 2);
    const d = Math.hypot((px - (zone.x + rx)) / rx, (py - (zone.y + ry)) / ry);
    if (d >= 1) return 1;
    const t = 1 - d;
    const smooth = t * t * (3 - 2 * t);
    return 1 - smooth * (1 - zone.keep);
  }
  const d = signedRoundRect(px, py, zone.x, zone.y, zone.w, zone.h, zone.r ?? DOT_RADIUS);
  if (d <= 0) return 0;
  const fade = zone.fade;
  if (!(fade > 0)) return 1;
  const ragged = (hash(Math.round(px * 0.21 + 3), Math.round(py * 0.19 + 5)) - 0.5) * fade * 0.32;
  const t = Math.min(1, Math.max(0, (d + ragged) / fade));
  return t * t * (3 - 2 * t);
}

function coverageKeep(px, py) {
  let keep = 1;
  for (const zone of exclusions) {
    const local = keepForZone(zone, px, py);
    if (local < keep) keep = local;
  }
  return keep;
}

function shouldDrawDot(x, y) {
  if (!insideBounds(x, y)) return false;
  const keep = coverageKeep(x, y);
  if (keep <= 0.02) return false;
  if (keep >= 0.995) return true;
  return hash(Math.round(x * 0.37 + 11), Math.round(y * 0.41 + 7)) < keep;
}

function hash(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  return (
    hash(x0, y0) * (1 - u) * (1 - v) +
    hash(x0 + 1, y0) * u * (1 - v) +
    hash(x0, y0 + 1) * (1 - u) * v +
    hash(x0 + 1, y0 + 1) * u * v
  );
}

function fbm(x, y) {
  let sum = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 5; i += 1) {
    sum += amp * valueNoise(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

function blobField(nx, ny) {
  let peak = 0;
  for (const blob of blobs) {
    const dx = (nx - blob.x) / blob.rx;
    const dy = (ny - blob.y) / blob.ry;
    const falloff = 1 - Math.hypot(dx, dy) * blob.s;
    if (falloff > peak) peak = falloff;
  }
  return Math.max(0, peak);
}

function densityAt(nx, ny, t) {
  const warpX = fbm(nx * 1.8 + t, ny * 1.8) - 0.5;
  const warpY = fbm(nx * 1.8 + 4.1, ny * 1.8 - t) - 0.5;
  const x = nx + warpX * 0.34;
  const y = ny + warpY * 0.3;
  const continents = blobField(x, y);
  const erosion = fbm(x * 5.2 + t * 0.4, y * 5.2);
  const holes = fbm(x * 8.4 - t * 0.25, y * 8.4);
  const coast = continents * (0.28 + erosion * 1.05) - Math.max(0, holes - 0.62) * 0.55;
  return Math.max(0, coast);
}

function resize() {
  const box = stage.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = Math.max(1, Math.floor(box.width));
  height = Math.max(1, Math.floor(box.height));
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  readBounds();
}

function displace(x, y, px, py, influence, amount) {
  const dx = x - px;
  const dy = y - py;
  const dist = Math.hypot(dx, dy) || 1;
  const falloff = Math.max(0, 1 - dist / influence);
  const disperse = pointer.active ? falloff * falloff : 0;
  return {
    x: x + (dx / dist) * disperse * amount,
    y: y + (dy / dist) * disperse * amount,
    disperse,
  };
}

function clipDotField() {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(frame.x, frame.y, frame.w, frame.h, DOT_RADIUS);
  } else {
    ctx.rect(frame.x, frame.y, frame.w, frame.h);
  }
  ctx.clip();
}

function draw(time) {
  const t = reduceMotion ? 0 : time * 0.00006;
  ctx.clearRect(0, 0, width, height);
  readBounds();
  ctx.save();
  clipDotField();

  const compact = mobileDots.matches;
  const gap = compact
    ? Math.max(8, Math.min(10, Math.round(width / 42)))
    : Math.max(12, Math.min(16, Math.round(Math.min(width, height) / 90)));
  const mistGap = gap * 1.35;
  const sizeScale = compact ? 0.72 : 1;
  const alphaScale = compact ? 0.94 : 1;
  const px = pointer.x * width;
  const py = pointer.y * height;
  const influence = Math.min(width, height) * 0.3;

  ctx.fillStyle = "#f3f5f3";

  for (let row = 0, y = frame.y; y < frame.y + frame.h; y += mistGap, row += 1) {
    const stagger = row % 2 === 0 ? 0 : mistGap * 0.5;
    for (let x = frame.x + stagger; x < frame.x + frame.w; x += mistGap) {
      if (!shouldDrawDot(x, y)) continue;
      const n = hash(Math.round(x / 3), Math.round(y / 3));
      if (n < 0.18) continue;
      const grain = fbm(x / height * 2.8 + t * 0.5, y / height * 2.8);
      const moved = displace(x, y, px, py, influence, 22);
      if (!shouldDrawDot(moved.x, moved.y)) continue;
      ctx.globalAlpha = (0.1 + grain * 0.12) * (0.45 + coverageKeep(moved.x, moved.y) * 0.55) * alphaScale;
      ctx.beginPath();
      ctx.arc(moved.x, moved.y, (0.85 + grain * 0.45) * sizeScale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (let row = 0, y = frame.y; y < frame.y + frame.h; y += gap, row += 1) {
    const stagger = row % 2 === 0 ? 0 : gap * 0.5;
    for (let x = frame.x + stagger; x < frame.x + frame.w; x += gap) {
      if (!shouldDrawDot(x, y)) continue;
      const nx = x / width;
      const ny = y / height;
      const density = densityAt(nx, ny, t);
      if (density < (compact ? 0.07 : 0.12)) continue;

      const moved = displace(x, y, px, py, influence, 54);
      if (!shouldDrawDot(moved.x, moved.y)) continue;
      const pack = Math.min(1, density / 0.55);
      const size = (0.55 + pack * 1.7) * sizeScale * (1 - moved.disperse * 0.62);
      if (size < (compact ? 0.18 : 0.28)) continue;
      const keep = coverageKeep(moved.x, moved.y);

      ctx.globalAlpha = (0.12 + pack * 0.82) * (1 - moved.disperse * 0.4) * (0.4 + keep * 0.6) * alphaScale;
      ctx.beginPath();
      ctx.arc(moved.x, moved.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

function tick(now) {
  pointer.x += (pointer.tx - pointer.x) * 0.1;
  pointer.y += (pointer.ty - pointer.y) * 0.1;
  draw(now);
  if (!reduceMotion) requestAnimationFrame(tick);
}

function onPointer(event) {
  const origin = canvas.getBoundingClientRect();
  pointer.tx = (event.clientX - origin.left) / Math.max(width, 1);
  pointer.ty = (event.clientY - origin.top) / Math.max(height, 1);
  pointer.active = true;
  if (reduceMotion) draw(0);
}

function onLeave() {
  pointer.active = false;
  if (reduceMotion) draw(0);
}

resize();
draw(0);
if (!reduceMotion) requestAnimationFrame(tick);

window.addEventListener("pointermove", onPointer, { passive: true });
window.addEventListener("pointerleave", onLeave);
window.addEventListener("blur", onLeave);
window.addEventListener("resize", () => {
  resize();
  draw(reduceMotion ? 0 : performance.now());
});
if (typeof mobileDots.addEventListener === "function") {
  mobileDots.addEventListener("change", () => {
    resize();
    draw(reduceMotion ? 0 : performance.now());
  });
}

if (typeof ResizeObserver !== "undefined") {
  new ResizeObserver(() => {
    resize();
    draw(reduceMotion ? 0 : performance.now());
  }).observe(stage);
}

function createSpring(value, { stiffness = 260, damping = 16, mass = 1, rest = 0.08 } = {}) {
  let current = value;
  let target = value;
  let velocity = 0;
  return {
    set(next) {
      target = next;
    },
    snap(next = target) {
      target = next;
      current = next;
      velocity = 0;
    },
    get() {
      return current;
    },
    vel() {
      return velocity;
    },
    settled() {
      return Math.abs(target - current) < rest && Math.abs(velocity) < rest;
    },
    step(dt) {
      const accel = (-stiffness * (current - target) - damping * velocity) / mass;
      velocity += accel * dt;
      current += velocity * dt;
      if (Math.abs(target - current) < rest && Math.abs(velocity) < rest) {
        current = target;
        velocity = 0;
      }
      return current;
    },
  };
}

function initPill() {
  const pill = document.querySelector(".pill");
  if (!pill) return;

  const left = { components: 8, prints: 132 };
  const blob = createSpring(left.components, { stiffness: 240, damping: 14, mass: 1 });
  const trail = createSpring(left.components, { stiffness: 92, damping: 11, mass: 1.15 });
  let prints = false;
  let hover = false;
  let ticking = false;
  let last = performance.now();
  const stage = document.querySelector(".stage");
  const uiGallery = document.querySelector("[data-ui-gallery]");
  const printsGallery = document.querySelector("[data-prints-gallery]");
  const heroTitle = document.querySelector("[data-hero-title]");
  const heroSub = document.querySelector("[data-hero-sub]");
  const LIGHT_SURFACES = ".ui-card, .print-card, .print-mockup, .site-footer, .print-detail-sheet, .component-detail-sheet, .cart-drawer-panel";
  const footer = document.querySelector(".site-footer");
  const FOOTER_GAP = 8;
  let contrastFrame = 0;

  const parseRgb = (value) => {
    const match = String(value).match(/rgba?\(([^)]+)\)/i);
    if (!match) return null;
    const parts = match[1].split(/[,\s\/]+/).map(Number).filter((n) => !Number.isNaN(n));
    if (parts.length < 3) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
  };

  const luma = (color) => (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b) / 255;

  const sampleBehind = (x, y) => {
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if (!(el instanceof Element) || pill.contains(el)) continue;
      if (el.closest("[hidden]")) continue;
      if (el.closest(LIGHT_SURFACES)) return 0.86;
      if (el.tagName === "IMG" || el.tagName === "CANVAS" || el.tagName === "VIDEO" || el.tagName === "SVG" || el.tagName === "IFRAME") continue;
      const color = parseRgb(getComputedStyle(el).backgroundColor);
      if (!color || color.a < 0.18) continue;
      return luma(color);
    }
    return 0.28;
  };

  const syncFooterDock = () => {
    if (getComputedStyle(pill).position !== "fixed") {
      pill.style.setProperty("--pill-footer-bottom", "0px");
      return;
    }
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    const footerTop = footer?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
    const lift = Math.max(0, viewport - footerTop + FOOTER_GAP);
    pill.style.setProperty("--pill-footer-bottom", `${lift}px`);
  };

  const syncContrast = () => {
    const box = pill.getBoundingClientRect();
    if (box.width < 8 || box.height < 8) return;
    const y = box.top + box.height * 0.55;
    const samples = [0.2, 0.5, 0.8].map((t) => sampleBehind(box.left + box.width * t, y));
    const avg = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    const wasLight = pill.classList.contains("is-on-light");
    const onLight = wasLight ? avg >= 0.5 || samples.some((value) => value >= 0.68) : avg >= 0.58 || samples.some((value) => value >= 0.72);
    pill.classList.toggle("is-on-light", onLight);
  };

  const scheduleContrast = () => {
    if (contrastFrame) return;
    contrastFrame = requestAnimationFrame(() => {
      contrastFrame = 0;
      syncFooterDock();
      syncContrast();
    });
  };

  const setGallery = () => {
    stage?.classList.toggle("is-prints", prints);
    if (uiGallery) {
      uiGallery.setAttribute("aria-hidden", prints ? "true" : "false");
    }
    if (printsGallery) {
      printsGallery.setAttribute("aria-hidden", prints ? "false" : "true");
    }
    if (heroTitle) heroTitle.textContent = prints ? "Objects, live" : "UI, live";
    if (heroSub) {
      heroSub.textContent = prints
        ? "Things that started as experiments and ended up on walls."
        : "Components you can buy, then copy — source arrives after checkout.";
    }
    scheduleContrast();
    if (!prints) {
      const detail = document.querySelector("[data-print-detail]");
      if (detail) {
        detail.hidden = true;
        document.body.classList.remove("is-print-open");
      }
    }
  };

  const apply = (instant = false) => {
    const want = hover || prints;
    const x = want ? left.prints : left.components;
    blob.set(x);
    trail.set(x);
    if (instant || reduceMotion) {
      blob.snap(x);
      trail.snap(x);
    }
    paint();
    if (!reduceMotion && !ticking) {
      ticking = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
  };

  const paint = () => {
    const x = blob.get();
    const tx = trail.get();
    const progress = Math.min(1, Math.max(0, (x - left.components) / (left.prints - left.components)));
    const stretch = Math.min(0.58, Math.abs(blob.vel()) * 0.0036);
    pill.style.setProperty("--blob-x", `${x}px`);
    pill.style.setProperty("--trail-x", `${tx}px`);
    pill.style.setProperty("--trail-opacity", stretch > 0.02 ? "1" : "0");
    pill.style.setProperty("--stretch-x", `${1 + stretch}`);
    pill.style.setProperty("--stretch-y", `${1 / (1 + stretch * 0.72)}`);
    pill.style.setProperty("--progress", `${progress}`);
    pill.classList.toggle("is-prints", progress > 0.5);
    pill.setAttribute("aria-pressed", prints ? "true" : "false");
    pill.setAttribute("aria-label", progress > 0.5 ? "Prints" : "UI Components");
  };

  const tick = (now) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    blob.step(dt);
    trail.step(dt);
    paint();
    if (blob.settled() && trail.settled()) {
      ticking = false;
      pill.style.setProperty("--stretch-x", "1");
      pill.style.setProperty("--stretch-y", "1");
      return;
    }
    requestAnimationFrame(tick);
  };

  pill.addEventListener("pointerenter", () => {
    hover = true;
    apply();
  });
  pill.addEventListener("pointerleave", () => {
    hover = false;
    apply();
  });
  pill.addEventListener("click", () => {
    prints = !prints;
    setGallery();
    apply();
  });
  pill.addEventListener("pointermove", (event) => {
    const box = pill.getBoundingClientRect();
    pill.style.setProperty("--mx", `${event.clientX - box.left}px`);
    pill.style.setProperty("--my", `${event.clientY - box.top}px`);
  });

  document.querySelectorAll("[data-footer-action]").forEach((button) => {
    button.addEventListener("click", () => {
      prints = button.dataset.footerAction === "prints";
      hover = false;
      setGallery();
      apply();
    });
  });

  window.addEventListener("scroll", scheduleContrast, { passive: true });
  window.addEventListener("resize", scheduleContrast);
  window.visualViewport?.addEventListener("scroll", scheduleContrast, { passive: true });
  window.visualViewport?.addEventListener("resize", scheduleContrast);
  document.addEventListener("scroll", scheduleContrast, { capture: true, passive: true });

  paint();
  setGallery();
  scheduleContrast();
}

initPill();

function initCarousel() {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const track = root.querySelector(".carousel-track");
  const dots = [...root.querySelectorAll(".pager-dot")];
  const count = dots.length;
  if (!track || count < 2) return;

  let index = 0;
  let dir = 1;

  const go = (next) => {
    index = next;
    track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
    });
  };

  go(0);
  if (reduceMotion) return;

  window.setInterval(() => {
    if (index >= count - 1) dir = -1;
    else if (index <= 0) dir = 1;
    go(index + dir);
  }, 2200);
}

initCarousel();

function initAccordion() {
  const root = document.querySelector("[data-accordion]");
  if (!root) return;

  const rows = [...root.querySelectorAll(".accordion-row")];
  const shots = [...root.querySelectorAll(".accordion-panel img")];
  if (!rows.length) return;

  let index = Math.max(
    0,
    rows.findIndex((row) => row.classList.contains("is-open")),
  );
  let timer = 0;

  const open = (next) => {
    index = (next + rows.length) % rows.length;
    rows.forEach((row, i) => {
      const on = i === index;
      row.classList.toggle("is-open", on);
      const button = row.querySelector(".accordion-open-head");
      if (button) button.setAttribute("aria-expanded", on ? "true" : "false");
    });
    shots.forEach((shot, i) => {
      shot.classList.toggle("is-active", i === index);
    });
  };

  const loop = () => {
    timer = window.setTimeout(() => {
      open(index + 1);
      loop();
    }, 2200);
  };

  rows.forEach((row, i) => {
    const button = row.querySelector(".accordion-open-head");
    if (!button) return;
    button.setAttribute("aria-expanded", row.classList.contains("is-open") ? "true" : "false");
    button.addEventListener("click", () => {
      window.clearTimeout(timer);
      open(i);
      if (!reduceMotion) loop();
    });
  });

  if (reduceMotion) return;
  loop();
}

initAccordion();

const cartUi = initCartDrawer();

catalogReady.then((result) => {
  bindLiveVariantIds();
  if (!cartUi?.setStatus) return;
  if (!result.ok) return;
  if (result.count === 0) {
    cartUi.setStatus(
      `No products on ${STORE_DOMAIN} yet. Create them with the handles in shopify.config.js. Cart stays local until then.`,
    );
  } else if (result.matched.length === 0) {
    cartUi.setStatus(
      `${STORE_DOMAIN} has ${result.count} products, but none match playground handles yet.`,
    );
  }
});

async function addPrintToCart(print, iso) {
  await catalogReady;
  const live = getPrint(print.id) ?? print;
  const variant = printVariant(live, iso);
  try {
    await cartAdd({
      variantId: variant.id,
      quantity: 1,
      product: { ...live, kind: "print", shopify: variant.shopify },
      option: variant.option,
      properties: {
        _kind: "print",
        _size: variant.option,
        _sku: variant.sku,
        _room: live.room,
      },
    });
    cartUi?.setStatus("");
  } catch (err) {
    cartUi?.setStatus(err.message);
  }
  cartUi?.open();
}

async function addComponentToCart(component) {
  await catalogReady;
  const live = getComponent(component.id) ?? component;
  try {
    await cartAdd({
      variantId: live.variantId,
      quantity: 1,
      product: { ...live, kind: "component" },
      option: "Digital",
      properties: {
        _kind: "component",
        _sku: live.sku,
      },
    });
    cartUi?.setStatus("");
  } catch (err) {
    cartUi?.setStatus(err.message);
  }
  cartUi?.open();
}

function initPrints() {
  const detail = document.querySelector("[data-print-detail]");
  const gallery = document.querySelector("[data-prints-gallery]");
  if (!detail || !gallery) return;

  const art = detail.querySelector("[data-print-art]");
  const title = detail.querySelector("[data-print-title]");
  const edition = detail.querySelector("[data-print-edition]");
  const note = detail.querySelector("[data-print-note]");
  const size = detail.querySelector("[data-print-size]");
  const paper = detail.querySelector("[data-print-paper]");
  const price = detail.querySelector("[data-print-price]");
  const panel = detail.querySelector(".print-detail-sheet");
  const printSheet = detail.querySelector("[data-print-sheet]");
  const sizeBtns = [...detail.querySelectorAll("[data-size-pick]")];
  let index = 0;
  let iso = "A4";

  const applySize = (key) => {
    const item = PRINTS[index];
    iso = item.variants[key] ? key : item.iso;
    if (size) size.textContent = sheetLabel(item, iso);
    sizeBtns.forEach((btn) => {
      const on = btn.dataset.sizePick === iso;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  };

  const show = (id) => {
    const item = getPrint(id) ?? PRINTS[0];
    index = PRINTS.indexOf(item);
    art.src = item.src;
    art.alt = `${item.title} ${item.edition}`;
    title.textContent = item.title;
    edition.textContent = item.edition;
    note.textContent = item.note;
    paper.textContent = item.paper;
    price.textContent = item.price;
    printSheet?.classList.toggle("is-landscape", Boolean(item.landscape));
    applySize(item.iso);
    detail.hidden = false;
    document.body.classList.add("is-print-open");
    history.replaceState(null, "", `#print/${item.id}`);
    detail.querySelector("[data-print-close]")?.focus();
  };

  const close = () => {
    detail.hidden = true;
    document.body.classList.remove("is-print-open");
    if (location.hash.startsWith("#print/")) {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
  };

  gallery.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-print-open]");
    if (!opener) return;
    event.preventDefault();
    show(opener.dataset.printOpen);
  });

  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      applySize(btn.dataset.sizePick);
    });
  });

  detail.querySelector("[data-print-close]")?.addEventListener("click", close);
  detail.querySelector("[data-print-add]")?.addEventListener("click", async (event) => {
    event.stopPropagation();
    await addPrintToCart(PRINTS[index], iso);
  });

  detail.addEventListener("click", (event) => {
    if (event.target === detail) close();
  });

  document.addEventListener("keydown", (event) => {
    if (detail.hidden) return;
    if (event.key !== "Escape") return;
    if (document.body.classList.contains("is-cart-open")) return;
    close();
  });

  if (panel) panel.addEventListener("click", (event) => event.stopPropagation());

  const openFromHash = () => {
    const id = location.hash.replace("#print/", "");
    if (id && getPrint(id)) {
      document.querySelector(".stage")?.classList.add("is-prints");
      show(id);
      return true;
    }
    return false;
  };

  window.addEventListener("hashchange", () => {
    if (!openFromHash() && !location.hash.startsWith("#print/")) close();
  });

  if (openFromHash()) {
    const pill = document.querySelector("#ui-components");
    if (pill && pill.getAttribute("aria-pressed") !== "true") {
      pill.click();
    }
  }
}

function initComponents() {
  const gallery = document.querySelector("[data-ui-gallery]");
  const detail = document.querySelector("[data-component-detail]");
  if (!gallery || !detail) return;

  const title = detail.querySelector("[data-component-title]");
  const badge = detail.querySelector("[data-component-badge]");
  const note = detail.querySelector("[data-component-note]");
  const price = detail.querySelector("[data-component-price]");
  const teaser = detail.querySelector("[data-code-teaser]");
  const panel = detail.querySelector(".component-detail-sheet");
  let current = COMPONENTS[0];

  const show = (id) => {
    const item = getComponent(id);
    if (!item) return;
    current = item;
    if (title) title.textContent = item.title;
    if (badge) badge.textContent = item.badge;
    if (note) note.textContent = item.note;
    if (price) price.textContent = item.price;
    if (teaser) teaser.textContent = item.teaser;
    detail.hidden = false;
    document.body.classList.add("is-print-open");
    detail.querySelector("[data-component-close]")?.focus();
  };

  const close = () => {
    detail.hidden = true;
    document.body.classList.remove("is-print-open");
  };

  gallery.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add-component]");
    if (add) {
      event.preventDefault();
      event.stopPropagation();
      const item = getComponent(add.dataset.addComponent);
      if (item) addComponentToCart(item);
      return;
    }
    const card = event.target.closest("[data-component]");
    if (!card || event.target.closest("iframe, button, a")) return;
    show(card.dataset.component);
  });

  detail.querySelector("[data-component-close]")?.addEventListener("click", close);
  detail.querySelector("[data-component-add]")?.addEventListener("click", async (event) => {
    event.stopPropagation();
    await addComponentToCart(current);
  });
  detail.addEventListener("click", (event) => {
    if (event.target === detail) close();
  });
  if (panel) panel.addEventListener("click", (event) => event.stopPropagation());

  document.addEventListener("keydown", (event) => {
    if (detail.hidden) return;
    if (event.key !== "Escape") return;
    if (document.body.classList.contains("is-cart-open")) return;
    close();
  });
}

function initLiquidButtons() {
  const mobile = window.matchMedia("(max-width: 760px)");
  const DRAG = 7;
  const MAX = 44;

  const reset = (btn) => {
    btn.classList.remove("is-pressed", "is-dragging");
    btn.style.setProperty("--liquid-x", "0px");
    btn.style.setProperty("--liquid-y", "0px");
    btn.style.setProperty("--liquid-press", "1");
    btn.style.setProperty("--liquid-sx", "1");
    btn.style.setProperty("--liquid-sy", "1");
    btn.style.setProperty("--liquid-rot", "0deg");
    btn.blur();
  };

  document.querySelectorAll(".print-liquid-btn").forEach((btn) => {
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let pressed = false;

    const restShape = () => {
      btn.style.setProperty("--liquid-x", "0px");
      btn.style.setProperty("--liquid-y", "0px");
      btn.style.setProperty("--liquid-sx", "1");
      btn.style.setProperty("--liquid-sy", "1");
      btn.style.setProperty("--liquid-rot", "0deg");
    };

    btn.addEventListener("pointerdown", (event) => {
      if (!mobile.matches || reduceMotion) {
        return;
      }
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      dragging = false;
      pressed = true;
      btn.classList.add("is-pressed");
      btn.classList.remove("is-dragging");
      restShape();
      btn.style.setProperty("--liquid-press", "0.82");
      btn.setPointerCapture?.(event.pointerId);
    });

    btn.addEventListener("pointermove", (event) => {
      if (!pressed || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      const dist = Math.hypot(dx, dy);
      if (!dragging && dist > DRAG) {
        dragging = true;
        btn.classList.add("is-dragging");
        btn.classList.remove("is-pressed");
        btn.style.setProperty("--liquid-press", "1");
      }
      if (!dragging) return;
      const clamp = dist > MAX ? MAX / dist : 1;
      const x = dx * clamp;
      const y = dy * clamp;
      const squash = Math.min(0.34, Math.hypot(x, y) / 64);
      btn.style.setProperty("--liquid-x", `${x}px`);
      btn.style.setProperty("--liquid-y", `${y}px`);
      btn.style.setProperty("--liquid-sx", `${1 + squash * 0.95}`);
      btn.style.setProperty("--liquid-sy", `${1 - squash * 0.48}`);
      btn.style.setProperty("--liquid-rot", `${Math.atan2(y, x)}rad`);
    });

    const end = (event) => {
      if (!pressed || (event && event.pointerId !== pointerId)) return;
      if (dragging) {
        const block = (click) => {
          click.preventDefault();
          click.stopPropagation();
        };
        btn.addEventListener("click", block, { once: true, capture: true });
        setTimeout(() => btn.removeEventListener("click", block, { capture: true }), 400);
      }
      try {
        btn.releasePointerCapture?.(pointerId);
      } catch {
        /* already released */
      }
      pointerId = null;
      pressed = false;
      dragging = false;
      reset(btn);
    };

    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("pointerleave", () => {
      if (pressed) return;
      reset(btn);
    });
    btn.addEventListener("lostpointercapture", () => {
      if (!pressed) return;
      pressed = false;
      dragging = false;
      pointerId = null;
      reset(btn);
    });
  });
}

function initFitPreviews() {
  const boxes = [...document.querySelectorAll("[data-fit]")];
  if (!boxes.length) return;

  const paint = (box) => {
    const w = Number(box.dataset.fitW);
    const h = Number(box.dataset.fitH);
    if (!w || !h) return;
    const inset = Number(box.dataset.fitInset) || 0;
    const scale = Math.min(1, Math.max(0, box.clientWidth - inset) / w);
    box.style.setProperty("--fit-w", String(w));
    box.style.setProperty("--fit-h", String(h));
    box.style.setProperty("--fit-scale", String(scale));
  };

  const paintAll = () => boxes.forEach(paint);
  paintAll();
  window.addEventListener("resize", paintAll, { passive: true });
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => paintAll());
    boxes.forEach((box) => observer.observe(box));
  }
}

initFitPreviews();
initPrints();
initComponents();
initLiquidButtons();
