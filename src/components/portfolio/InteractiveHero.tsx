import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Hangman } from "@/components/craft/Hangman";
import { HeroTileField } from "@/components/portfolio/SiteWireframe";
import heroMark from "@/assets/hero/hero-mark.svg";
import toggleKnobHover from "@/assets/hero/hero-toggle-knob-hover.svg";
import toggleRest from "@/assets/hero/hero-toggle-rest.svg";
const HEADLINE = "Looking for a designer?";
const LEDE =
  "Product Designer specialising in complex B2B platforms, design systems, and interactive prototypes.";

const COLS = 14;
const GRID_PAD = 2;
const GRID_GAP = 2;
const BG = "#0d1315";
const MOBILE_MAX_W = 768;
/** Below this width the grid switches to ~64px tiles instead of a fixed 14 columns. */
const MOBILE_GRID_MAX_W = 640;
const MOBILE_TILE_STEP = 66;
/** iOS Safari kills tabs on GPU memory; phones get a lighter backing store and ~30fps idle loop. */
const MOBILE_CANVAS_DPR = 1.5;
const MOBILE_FRAME_MS = 32;

/** Cursor influence radii (px). */
const PUSH_RADIUS = 240;
const PUSH_STRENGTH = 10;
const DOT_GLOW_RADIUS = 220;
const RELAX_RADIUS = 256;
const RELAX_PASSES = 6;
const BLOB_PULL_RADIUS = 480;

type Cell = { x: number; y: number; w: number; h: number; cx: number; cy: number };
type Offset = { x: number; y: number; glow: number; dotDist: number };
type Blob = { homeX: number; homeY: number; x: number; y: number; r: number; phase: number };
type Sprite = { canvas: HTMLCanvasElement; css: number };

function gridGeometry(width: number, height: number) {
  const innerW = Math.max(0, width - GRID_PAD * 2);
  const innerH = Math.max(0, height - GRID_PAD * 2);
  const cols =
    width < MOBILE_GRID_MAX_W
      ? Math.max(4, Math.round((innerW + GRID_GAP) / MOBILE_TILE_STEP))
      : COLS;
  const cellW = (innerW - GRID_GAP * (cols - 1)) / cols;
  const rows = Math.max(1, Math.round((innerH + GRID_GAP) / Math.max(cellW + GRID_GAP, 1)));
  const cellH = (innerH - GRID_GAP * (rows - 1)) / rows;
  return { rows, cols, cellW, cellH };
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

type GridPlan = { cols: number; rows: number; gapX: number; gapY: number };

const PLAN_GAP_MIN = 1.5;
const PLAN_GAP_MAX = 3;
const PLAN_COLS_MAX = 48;
const PLAN_ROWS_MAX = 64;

/**
 * Finds a cols × rows grid of square cells that fills the frame exactly. Gaps stay between
 * PLAN_GAP_MIN and PLAN_GAP_MAX so the 2px rhythm holds. The cell size is pulled toward a target
 * (about 1/14 of the width, clamped), so the density stays steady across screens. `width`/`height`
 * are the outer size of the stack box, padding included.
 */
function heroGridPlan(width: number, height: number): GridPlan | null {
  const W = width - GRID_PAD * 2;
  const H = height - GRID_PAD * 2;
  if (W < 16 || H < 16) return null;
  const target = clamp(W / 14, 56, 140);
  let best: (GridPlan & { score: number }) | null = null;
  for (let cols = 2; cols <= PLAN_COLS_MAX; cols++) {
    const loW = (W - (cols - 1) * PLAN_GAP_MAX) / cols;
    const hiW = (W - (cols - 1) * PLAN_GAP_MIN) / cols;
    for (let rows = 2; rows <= PLAN_ROWS_MAX; rows++) {
      const loH = (H - (rows - 1) * PLAN_GAP_MAX) / rows;
      const hiH = (H - (rows - 1) * PLAN_GAP_MIN) / rows;
      const lo = Math.max(loW, loH);
      const hi = Math.min(hiW, hiH);
      if (lo > hi || hi <= 0) continue;
      const s = clamp(target, lo, hi);
      const gapX = (W - cols * s) / (cols - 1);
      const gapY = (H - rows * s) / (rows - 1);
      const score = Math.abs(s - target) / target + 0.25 * (Math.abs(gapX - GRID_GAP) + Math.abs(gapY - GRID_GAP));
      if (!best || score < best.score) best = { cols, rows, gapX, gapY, score };
    }
  }
  return best ? { cols: best.cols, rows: best.rows, gapX: best.gapX, gapY: best.gapY } : null;
}

/** `roundRect` throws on negative radii and is missing before iOS 16. */
function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = clamp(radius, 0, Math.min(w, h) / 2);
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Full-viewport dark hero (araguiar.design): canvas tile grid that parts around the cursor,
 * drifting glow blobs, a liquid lens and frosted glass. The toggle hands off to `#work`.
 */
function lockMobileHeroViewport(host: HTMLElement | null) {
  if (!host) return;
  if (window.innerWidth >= MOBILE_MAX_W) {
    delete host.dataset.heroLockW;
    document.documentElement.style.removeProperty("--hero-mobile-vh");
    host.style.removeProperty("height");
    host.style.removeProperty("min-height");
    host.style.removeProperty("max-height");
    const shell = host.closest(".portfolio-interactive-hero-shell");
    if (shell instanceof HTMLElement) {
      shell.style.removeProperty("height");
      shell.style.removeProperty("min-height");
      shell.style.removeProperty("max-height");
    }
    return;
  }
  // Safari's toolbar collapse changes only the height; re-locking then shoves every section below.
  const lockW = String(window.innerWidth);
  if (host.dataset.heroLockW === lockW) return;
  host.dataset.heroLockW = lockW;
  const vvh = Math.round(window.visualViewport?.height ?? window.innerHeight);
  document.documentElement.style.setProperty("--hero-mobile-vh", `${vvh}px`);
  host.style.setProperty("height", `${vvh}px`, "important");
  host.style.setProperty("min-height", `${vvh}px`, "important");
  host.style.setProperty("max-height", `${vvh}px`, "important");
  const shell = host.closest(".portfolio-interactive-hero-shell");
  if (shell instanceof HTMLElement) {
    shell.style.setProperty("min-height", `${vvh}px`, "important");
    shell.style.setProperty("height", `${vvh}px`, "important");
    shell.style.setProperty("max-height", `${vvh}px`, "important");
  }
}

export function InteractiveHero({ onEnterWork }: { onEnterWork?: () => void }) {
  const hostRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hangmanRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: -1000, y: -1000, active: false });
  const [gridPlan, setGridPlan] = useState<GridPlan | null>(null);
  const remeasureRef = useRef<(() => void) | null>(null);

  // Solve the tile grid for the frame before first paint, so the pattern fills it with square cells.
  useLayoutEffect(() => {
    const host = hostRef.current;
    const jengaEl = host?.querySelector<HTMLElement>(".interactive-hero__jenga");
    if (!host || !jengaEl) return;
    const update = () => {
      const w = jengaEl.clientWidth;
      const h = jengaEl.clientHeight;
      const next = w > 0 && h > 0 ? heroGridPlan(w, h) : null;
      setGridPlan((prev) => {
        if (!prev && !next) return prev;
        if (
          prev &&
          next &&
          prev.cols === next.cols &&
          prev.rows === next.rows &&
          Math.abs(prev.gapX - next.gapX) < 0.01 &&
          Math.abs(prev.gapY - next.gapY) < 0.01
        ) {
          return prev;
        }
        return next;
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(jengaEl);
    return () => ro.disconnect();
  }, []);

  // The grid changed the DOM tiles: measure them again so the physics follows the new tiles.
  useLayoutEffect(() => {
    remeasureRef.current?.();
  }, [gridPlan]);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const sync = () => lockMobileHeroViewport(host);
    sync();
    window.visualViewport?.addEventListener("resize", sync);
    window.visualViewport?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      window.visualViewport?.removeEventListener("resize", sync);
      window.visualViewport?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let teardown = () => {};
    let frame = 0;
    let running = false;
    let visible = false;
    let width = 0;
    let height = 0;
    let isMobile = window.innerWidth < MOBILE_MAX_W;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvasDpr = () => (isMobile ? Math.min(dpr, MOBILE_CANVAS_DPR) : dpr);
    let backingKey = "";
    let lastDrawAt = 0;
    const pointer = pointerRef.current;
    let lensX = 0;
    let lensY = 0;
    let time = 0;
    let cells: Cell[] = [];
    let cols = COLS;
    let cornerRadius = 12;
    let hostRect = host.getBoundingClientRect();
    let hangmanIndex = -1;
    let hangmanKey = "";
    type TileMotion = {
      el: HTMLElement;
      cx: number;
      cy: number;
      x: number;
      y: number;
      w: number;
      h: number;
      ox: number;
      oy: number;
      slot: boolean;
    };
    let tileMotion: TileMotion[] = [];
    let hangmanBox: { x: number; y: number; w: number; h: number } | null = null;
    let measuredW = 0;
    let measuredH = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const blobs: Blob[] = [
      { homeX: 0.08, homeY: 0.12, x: 0, y: 0, r: 92, phase: 0 },
      { homeX: 0.14, homeY: 0.07, x: 0, y: 0, r: 68, phase: 1.4 },
      { homeX: 0.05, homeY: 0.22, x: 0, y: 0, r: 56, phase: 2.8 },
    ];
    const sprites = new Map<number, Sprite>();

    const resetBlobs = () => {
      for (const b of blobs) {
        b.x = b.homeX * width;
        b.y = b.homeY * height;
      }
      lensX = width * 0.5;
      lensY = height * 0.5;
    };

    const buildSprite = (radius: number) => {
      const size = Math.ceil((radius + 84) * 2);
      const scale = canvasDpr();
      const sprite = document.createElement("canvas");
      sprite.width = Math.max(1, Math.ceil(size * scale));
      sprite.height = Math.max(1, Math.ceil(size * scale));
      const sctx = sprite.getContext("2d");
      if (!sctx) return;
      sctx.setTransform(scale, 0, 0, scale, 0, 0);
      sctx.filter = "blur(28px)";
      const c = size / 2;
      const g = sctx.createRadialGradient(c, c, 0, c, c, radius);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.55, "rgba(255,255,255,0.35)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(c, c, radius, 0, Math.PI * 2);
      sctx.fill();
      sprites.set(radius, { canvas: sprite, css: size });
    };

    let lastVars = "";
    const writeVars = () => {
      const shiftX = pointer.active ? (lensX / Math.max(width, 1) - 0.5) * 14 : 0;
      const shiftY = pointer.active ? (lensY / Math.max(height, 1) - 0.5) * 10 : 0;
      const next = `${lensX.toFixed(1)}|${lensY.toFixed(1)}|${pointer.active ? 1 : 0}|${shiftX.toFixed(1)}|${shiftY.toFixed(1)}`;
      if (next === lastVars) return;
      lastVars = next;
      host.style.setProperty("--hero-lens-x", `${lensX}px`);
      host.style.setProperty("--hero-lens-y", `${lensY}px`);
      host.style.setProperty("--hero-cursor-active", pointer.active ? "1" : "0");
      host.style.setProperty("--hero-frost-shift-x", `${shiftX}px`);
      host.style.setProperty("--hero-frost-shift-y", `${shiftY}px`);
    };

    const updateScroll = () => {
      const rect = host.getBoundingClientRect();
      hostRect = rect;
      const progress = clamp(-rect.top / Math.max(rect.height, 1), 0, 1);
      if (progress === scrollProgressRef.current) return;
      scrollProgressRef.current = progress;
      host.style.setProperty("--hero-scroll", progress.toFixed(3));
    };

    const buildCells = () => {
      const g = gridGeometry(width, height);
      const stepX = g.cellW + GRID_GAP;
      const stepY = g.cellH + GRID_GAP;
      const next: Cell[] = [];
      for (let row = 0; row < g.rows; row++) {
        for (let col = 0; col < g.cols; col++) {
          const x = GRID_PAD + col * stepX;
          const y = GRID_PAD + row * stepY;
          next.push({ x, y, w: g.cellW, h: g.cellH, cx: x + g.cellW / 2, cy: y + g.cellH / 2 });
        }
      }
      cells = next;
      cols = g.cols;
      cornerRadius = g.cols === COLS ? Math.min(12, g.cellW * 0.18) : g.cellW * 0.137;
      chooseHangman();
      hangmanKey = "";
    };

    /** Top-left 2×2. The glass mark no longer occupies this corner. */
    const chooseHangman = () => {
      const rows = Math.floor(cells.length / cols);
      hangmanIndex = !isMobile && cols >= 2 && rows >= 2 ? 0 : -1;
    };

    const hangmanCells = () => {
      if (hangmanIndex < 0) return [];
      return [hangmanIndex, hangmanIndex + 1, hangmanIndex + cols, hangmanIndex + cols + 1];
    };

    /** Keep the four cells moving as one block so the pendulum stays on the gap. */
    const stickHangman = (list: Offset[]) => {
      const group = hangmanCells();
      const src = list[hangmanIndex];
      if (!src || group.some((index) => !list[index])) return;
      let glow = 0;
      for (const index of group) glow = Math.max(glow, list[index].glow);
      for (const index of group) {
        list[index].x = src.x;
        list[index].y = src.y;
        list[index].glow = glow;
      }
    };

    const placeCraftTile = (
      tile: HTMLDivElement | null,
      index: number,
      key: string,
      setKey: (next: string) => void,
      off?: Offset,
      span = 1,
    ) => {
      if (!tile) return;
      if (index < 0 || !cells[index]) {
        tile.style.display = "none";
        return;
      }
      const cell = cells[index];
      const widthPx = cell.w * span + GRID_GAP * (span - 1);
      const heightPx = cell.h * span + GRID_GAP * (span - 1);
      const next = `${index}|${span}|${cell.x.toFixed(1)}|${cell.y.toFixed(1)}|${widthPx.toFixed(1)}|${heightPx.toFixed(1)}|${cornerRadius.toFixed(1)}`;
      if (next !== key) {
        setKey(next);
        tile.style.display = "block";
        tile.style.left = `${cell.x}px`;
        tile.style.top = `${cell.y}px`;
        tile.style.width = `${widthPx}px`;
        tile.style.height = `${heightPx}px`;
        tile.style.borderRadius = `${cornerRadius}px`;
        tile.style.setProperty("--tile-radius", `${cornerRadius}px`);
      }
      tile.style.transform = `translate3d(${off?.x ?? 0}px, ${off?.y ?? 0}px, 0)`;
      tile.style.backgroundColor = "transparent";
      tile.style.boxShadow = "none";
    };

    const placeHangmanSlot = () => {
      const hangman = hangmanRef.current;
      hangmanBox = null;
      for (const tile of tileMotion) {
        tile.slot = false;
        tile.el.classList.remove("is-hangman-slot");
      }
      if (!hangman || isMobile || tileMotion.length === 0) {
        if (hangman) hangman.style.display = "none";
        return;
      }
      const rows: TileMotion[][] = [];
      const sorted = [...tileMotion].sort((a, b) => a.y - b.y || a.x - b.x);
      for (const tile of sorted) {
        const row = rows.find((entry) => Math.abs(entry[0].y - tile.y) < 2);
        if (row) row.push(tile);
        else rows.push([tile]);
      }
      const slot = [...(rows[0] ?? []).slice(0, 2), ...(rows[1] ?? []).slice(0, 2)];
      if (slot.length < 4) {
        hangman.style.display = "none";
        return;
      }
      const x = Math.min(...slot.map((tile) => tile.x));
      const y = Math.min(...slot.map((tile) => tile.y));
      const right = Math.max(...slot.map((tile) => tile.x + tile.w));
      const bottom = Math.max(...slot.map((tile) => tile.y + tile.h));
      hangmanBox = { x, y, w: right - x, h: bottom - y };
      for (const tile of slot) {
        tile.slot = true;
        tile.el.classList.add("is-hangman-slot");
      }
      hangman.style.display = "block";
      hangman.style.left = `${x}px`;
      hangman.style.top = `${y}px`;
      hangman.style.width = `${right - x}px`;
      hangman.style.height = `${bottom - y}px`;
      hangman.style.borderRadius = `${cornerRadius}px`;
      hangman.style.transform = "";
    };

    const measureHeroTiles = () => {
      hostRect = host.getBoundingClientRect();
      const nodes = host.querySelectorAll<HTMLElement>(
        ".interactive-hero__jenga [data-wire-tile]",
      );
      tileMotion = [];
      for (const el of nodes) {
        el.style.transform = "";
        const rect = el.getBoundingClientRect();
        const x = rect.left - hostRect.left;
        const y = rect.top - hostRect.top;
        tileMotion.push({
          el,
          cx: x + rect.width / 2,
          cy: y + rect.height / 2,
          x,
          y,
          w: rect.width,
          h: rect.height,
          ox: 0,
          oy: 0,
          slot: false,
        });
      }
      placeHangmanSlot();
      measuredW = width;
      measuredH = height;
    };

    const pushFromPointer = (cx: number, cy: number) => {
      if (reduceMotion || !pointer.active) return { x: 0, y: 0 };
      const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
      const glow = Math.max(0, 1 - dist / PUSH_RADIUS);
      if (glow <= 0) return { x: 0, y: 0 };
      const angle = Math.atan2(cy - pointer.y, cx - pointer.x);
      return {
        x: Math.cos(angle) * glow * PUSH_STRENGTH,
        y: Math.sin(angle) * glow * PUSH_STRENGTH,
      };
    };

    const separateBoxes = (
      a: { x: number; y: number; w: number; h: number; ox: number; oy: number },
      b: { x: number; y: number; w: number; h: number; ox: number; oy: number },
      moveB: boolean,
    ) => {
      const gap = GRID_GAP;
      const ax0 = a.x + a.ox;
      const ay0 = a.y + a.oy;
      const bx0 = b.x + b.ox;
      const by0 = b.y + b.oy;
      const overlapX = Math.min(ax0 + a.w, bx0 + b.w) - Math.max(ax0, bx0);
      const overlapY = Math.min(ay0 + a.h, by0 + b.h) - Math.max(ay0, by0);
      if (overlapX <= -1 || overlapY <= -1) return;
      const pushX = overlapX + gap;
      const pushY = overlapY + gap;
      const axis = pushX <= pushY ? "x" : "y";
      const dir = axis === "x"
        ? Math.sign(bx0 + b.w / 2 - (ax0 + a.w / 2)) || 1
        : Math.sign(by0 + b.h / 2 - (ay0 + a.h / 2)) || 1;
      const amount = axis === "x" ? pushX : pushY;
      if (moveB) {
        if (axis === "x") {
          a.ox -= (amount / 2) * dir;
          b.ox += (amount / 2) * dir;
        } else {
          a.oy -= (amount / 2) * dir;
          b.oy += (amount / 2) * dir;
        }
      } else if (axis === "x") {
        a.ox -= amount * dir;
      } else {
        a.oy -= amount * dir;
      }
    };

    const keepTileInHero = (tile: TileMotion) => {
      const inside =
        tile.x >= -0.5 &&
        tile.y >= -0.5 &&
        tile.x + tile.w <= width + 0.5 &&
        tile.y + tile.h <= height + 0.5;
      if (!inside) return;
      tile.ox = clamp(tile.ox, -tile.x, Math.max(-tile.x, width - tile.w - tile.x));
      tile.oy = clamp(tile.oy, -tile.y, Math.max(-tile.y, height - tile.h - tile.y));
    };

    const displaceHeroTiles = () => {
      const scroll = scrollProgressRef.current;
      const hangman = hangmanRef.current;
      let hangX = 0;
      let hangY = 0;
      if (hangman && hangmanBox && hangman.style.display !== "none" && !reduceMotion) {
        const push = pushFromPointer(
          hangmanBox.x + hangmanBox.w / 2,
          hangmanBox.y + hangmanBox.h / 2,
        );
        hangX = push.x;
        hangY = push.y;
        if (scroll > 0.001) {
          const cx = hangmanBox.x + hangmanBox.w / 2;
          const cy = hangmanBox.y + hangmanBox.h / 2;
          hangX += width ? ((cx / width - 0.5) * scroll * 22) / dpr : 0;
          hangY += height ? ((cy / height - 0.5) * scroll * 22 * 0.55) / dpr : 0;
        }
        hangX = clamp(hangX, -hangmanBox.x, Math.max(-hangmanBox.x, width - hangmanBox.w - hangmanBox.x));
        hangY = clamp(hangY, -hangmanBox.y, Math.max(-hangmanBox.y, height - hangmanBox.h - hangmanBox.y));
      }

      for (const tile of tileMotion) {
        if (tile.slot) {
          tile.ox = 0;
          tile.oy = 0;
          continue;
        }
        const push = pushFromPointer(tile.cx, tile.cy);
        tile.ox = push.x;
        tile.oy = push.y;
        if (scroll > 0.001) {
          tile.ox += width ? ((tile.cx / width - 0.5) * scroll * 22) / dpr : 0;
          tile.oy += height ? ((tile.cy / height - 0.5) * scroll * 22 * 0.55) / dpr : 0;
        }
      }

      const live = tileMotion.filter((tile) => !tile.slot);
      const moved =
        Boolean(hangX || hangY) || live.some((tile) => tile.ox !== 0 || tile.oy !== 0);
      for (let pass = 0; moved && pass < 4; pass++) {
        for (let i = 0; i < live.length; i++) {
          const a = live[i];
          for (let j = i + 1; j < live.length; j++) {
            const b = live[j];
            if (Math.hypot(a.cx + a.ox - (b.cx + b.ox), a.cy + a.oy - (b.cy + b.oy)) > 240) continue;
            separateBoxes(a, b, true);
          }
          if (hangmanBox) {
            separateBoxes(
              a,
              { ...hangmanBox, ox: hangX, oy: hangY },
              false,
            );
          }
          keepTileInHero(a);
        }
      }

      for (const tile of tileMotion) {
        const next = tile.ox || tile.oy ? `translate3d(${tile.ox.toFixed(2)}px, ${tile.oy.toFixed(2)}px, 0)` : "";
        if (tile.el.style.transform !== next) tile.el.style.transform = next;
      }
      if (!hangman || !hangmanBox) return;
      hangman.style.transform =
        hangX || hangY ? `translate3d(${hangX.toFixed(2)}px, ${hangY.toFixed(2)}px, 0)` : "";
    };

    const drawBlobs = () => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const b of blobs) {
        const sprite = sprites.get(b.r);
        if (!sprite) continue;
        ctx.globalAlpha = isMobile ? 0.14 + Math.sin(time + b.phase) * 0.04 : 0.22;
        ctx.drawImage(
          sprite.canvas,
          b.x - sprite.css / 2,
          b.y - sprite.css / 2,
          sprite.css,
          sprite.css,
        );
      }
      ctx.restore();
    };

    const shouldContinue = () => {
      if (!visible) return false;
      if (isMobile || pointer.active) return true;
      if (Math.hypot(lensX - width * 0.5, lensY - height * 0.5) > 0.6) return true;
      return blobs.some((b) => Math.hypot(b.x - b.homeX * width, b.y - b.homeY * height) > 0.6);
    };

    const render = () => {
      if (width <= 0 || height <= 0) {
        running = false;
        return;
      }
      const scroll = scrollProgressRef.current;
      const interactive = pointer.active;
      const now = performance.now();
      const step = lastDrawAt ? clamp((now - lastDrawAt) / 16.67, 0, 4) : 1;
      lastDrawAt = now;

      if (interactive) {
        lensX += (pointer.x - lensX) * 0.11;
        lensY += (pointer.y - lensY) * 0.11;
      } else {
        lensX += (width * 0.5 - lensX) * 0.04;
        lensY += (height * 0.5 - lensY) * 0.04;
      }
      writeVars();

      ctx.clearRect(0, 0, width, height);
      time += 0.014 * step;

      if (cells.length === 0) buildCells();
      if (tileMotion.length === 0 || measuredW !== width || measuredH !== height) measureHeroTiles();
      const parallax = scroll * 22;
      const rows = Math.floor(cells.length / cols);

      const offsets: Offset[] = cells.map((cell) => {
        let x = width ? ((cell.cx / width - 0.5) * parallax) / dpr : 0;
        let y = height ? ((cell.cy / height - 0.5) * parallax * 0.55) / dpr : 0;
        let glow = 0;
        let dotDist = 0;
        if (interactive) {
          const dist = Math.hypot(cell.cx - pointer.x, cell.cy - pointer.y);
          glow = Math.max(0, 1 - dist / PUSH_RADIUS);
          dotDist = dist;
          const angle = Math.atan2(cell.cy - pointer.y, cell.cx - pointer.x);
          x += Math.cos(angle) * glow * PUSH_STRENGTH;
          y += Math.sin(angle) * glow * PUSH_STRENGTH;
        }
        return { x, y, glow, dotDist };
      });
      stickHangman(offsets);

      const keepInViewport = (cell: Cell, off: Offset) => {
        const minX = -cell.x;
        const minY = -cell.y;
        off.x = clamp(off.x, minX, Math.max(minX, width - cell.w - cell.x));
        off.y = clamp(off.y, minY, Math.max(minY, height - cell.h - cell.y));
      };
      for (let i = 0; i < cells.length; i++) keepInViewport(cells[i], offsets[i]);

      // Push overlapping neighbours apart along the axis that needs the least travel.
      const separate = (ai: number, bi: number) => {
        const a = cells[ai];
        const b = cells[bi];
        const oa = offsets[ai];
        const ob = offsets[bi];
        if (!a || !b || !oa || !ob) return;
        const ax0 = a.x + oa.x;
        const ay0 = a.y + oa.y;
        const ax1 = ax0 + a.w;
        const ay1 = ay0 + a.h;
        const bx0 = b.x + ob.x;
        const by0 = b.y + ob.y;
        const bx1 = bx0 + b.w;
        const by1 = by0 + b.h;
        const overlapX = Math.min(ax1, bx1) - Math.max(ax0, bx0);
        const overlapY = Math.min(ay1, by1) - Math.max(ay0, by0);
        const gapX = overlapX > 0 ? -overlapX : Math.max(ax0, bx0) - Math.min(ax1, bx1);
        const gapY = overlapY > 0 ? -overlapY : Math.max(ay0, by0) - Math.min(ay1, by1);
        if (gapX >= 1 || gapY >= 1) return;

        const needX = 1 - gapX;
        const needY = 1 - gapY;
        const axis: "x" | "y" = needX <= needY ? "x" : "y";
        const need = axis === "x" ? needX : needY;
        const aMid = axis === "x" ? (ax0 + ax1) / 2 : (ay0 + ay1) / 2;
        const bMid = axis === "x" ? (bx0 + bx1) / 2 : (by0 + by1) / 2;
        let dir = Math.sign(bMid - aMid);
        if (dir === 0) dir = axis === "x" ? (b.x >= a.x ? 1 : -1) : b.y >= a.y ? 1 : -1;

        const aMin = axis === "x" ? -a.x : -a.y;
        const aMax =
          axis === "x" ? Math.max(aMin, width - a.w - a.x) : Math.max(aMin, height - a.h - a.y);
        const bMin = axis === "x" ? -b.x : -b.y;
        const bMax =
          axis === "x" ? Math.max(bMin, width - b.w - b.x) : Math.max(bMin, height - b.h - b.y);
        const aCur = oa[axis];
        const bCur = ob[axis];
        let aNext = clamp(aCur - (need / 2) * dir, aMin, aMax);
        let bNext = clamp(bCur + (need / 2) * dir, bMin, bMax);
        let remaining = need - dir * (bNext - bCur - (aNext - aCur));
        if (remaining > 0) {
          const pushed = clamp(bNext + dir * remaining, bMin, bMax);
          remaining -= dir * (pushed - bNext);
          bNext = pushed;
        }
        if (remaining > 0) aNext = clamp(aNext - dir * remaining, aMin, aMax);
        oa[axis] = aNext;
        ob[axis] = bNext;
      };

      let near: Uint8Array | null = null;
      if (interactive && scroll <= 0.001) {
        const seed = new Uint8Array(cells.length);
        for (let i = 0; i < cells.length; i++) {
          if (Math.hypot(cells[i].cx - pointer.x, cells[i].cy - pointer.y) <= RELAX_RADIUS)
            seed[i] = 1;
        }
        near = seed.slice();
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const i = row * cols + col;
            if (!seed[i]) continue;
            if (col + 1 < cols) near[i + 1] = 1;
            if (col > 0) near[i - 1] = 1;
            if (row + 1 < rows) near[i + cols] = 1;
            if (row > 0) near[i - cols] = 1;
          }
        }
      }

      if ((interactive || scroll > 0.001) && rows > 0 && cells.length === rows * cols) {
        for (let pass = 0; pass < RELAX_PASSES; pass++) {
          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
              const i = row * cols + col;
              const pair = (j: number) => {
                if (near && !near[i] && !near[j]) return;
                separate(i, j);
              };
              if (col + 1 < cols) pair(i + 1);
              if (row + 1 < rows) pair(i + cols);
              if (col + 1 < cols && row + 1 < rows) pair(i + cols + 1);
              if (col > 0 && row + 1 < rows) pair(i + cols - 1);
            }
          }
          for (let i = 0; i < cells.length; i++) keepInViewport(cells[i], offsets[i]);
          stickHangman(offsets);
        }
      }
      stickHangman(offsets);

      if (!hangmanBox) placeHangmanSlot();
      displaceHeroTiles();

      if (scroll > 0) {
        ctx.save();
        ctx.globalAlpha = 0.28 * scroll;
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      for (const b of blobs) {
        const homeX = b.homeX * width;
        const homeY = b.homeY * height;
        if (interactive) {
          const dx = pointer.x - b.x;
          const dy = pointer.y - b.y;
          const pull = Math.max(0, 1 - Math.hypot(dx, dy) / BLOB_PULL_RADIUS) * 0.045;
          b.x += dx * pull;
          b.y += dy * pull;
        }
        const wobble = isMobile ? Math.sin(time + b.phase) * 10 : 0;
        b.x += (homeX + wobble - b.x) * 0.05;
        b.y += (homeY + wobble * 0.4 - b.y) * 0.05;
      }
      if (visible && shouldContinue()) {
        running = true;
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    /** Idle mobile pulse only needs ~30fps; touch-driven frames stay at full rate. */
    const tick = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      if (isMobile && !pointer.active && now - lastDrawAt < MOBILE_FRAME_MS) {
        frame = requestAnimationFrame(tick);
        return;
      }
      render();
    };

    const wake = () => {
      if (!visible || running) return;
      running = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };

    const sleep = () => {
      visible = false;
      running = false;
      cancelAnimationFrame(frame);
    };

    const resize = () => {
      isMobile = window.innerWidth < MOBILE_MAX_W;
      lockMobileHeroViewport(host);
      const nextW = host.clientWidth;
      const nextH = host.clientHeight;
      const scale = canvasDpr();
      // visualViewport fires on every Safari scroll; reassigning canvas.width reallocates the GPU buffer.
      const nextKey = `${nextW}|${nextH}|${scale}`;
      if (nextKey === backingKey) {
        hostRect = host.getBoundingClientRect();
        if (tileMotion.length === 0) measureHeroTiles();
        return;
      }
      backingKey = nextKey;
      width = nextW;
      height = nextH;
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      resetBlobs();
      updateScroll();
      buildCells();
      measureHeroTiles();
      hostRect = host.getBoundingClientRect();
      if (visible) {
        cancelAnimationFrame(frame);
        running = false;
        render();
      }
    };

    let lastTouchAt = 0;

    const pointAt = (clientX: number, clientY: number) => {
      pointer.x = clientX - hostRect.left;
      pointer.y = clientY - hostRect.top;
      pointer.active = true;
      if (visible && !running) {
        running = true;
        render();
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      // Touch browsers fire a synthetic mousemove after a tap; it would pin the push in place.
      if (event.timeStamp - lastTouchAt < 800) return;
      pointAt(event.clientX, event.clientY);
    };

    const onMouseLeave = () => {
      pointer.active = false;
      wake();
    };

    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      lastTouchAt = event.timeStamp;
      hostRect = host.getBoundingClientRect();
      pointAt(touch.clientX, touch.clientY);
    };

    const onTouchEnd = (event: TouchEvent) => {
      lastTouchAt = event.timeStamp;
      if (event.touches.length > 0) return;
      pointer.active = false;
      wake();
    };

    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        updateScroll();
        wake();
      });
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        visible = true;
        wake();
        if (!running) render();
      } else {
        sleep();
      }
    });
    const ro = new ResizeObserver(resize);
    const jenga = host.querySelector(".interactive-hero__jenga");
    const jengaRo = new ResizeObserver(() => {
      measureHeroTiles();
      if (visible) render();
    });

    remeasureRef.current = () => {
      measureHeroTiles();
      if (visible) render();
    };

    const boot = requestAnimationFrame(() => {
      for (const b of blobs) buildSprite(b.r);
      resize();
      requestAnimationFrame(() => {
        measureHeroTiles();
        if (visible) render();
      });
      const rect = host.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        visible = true;
        render();
      }
      ro.observe(host);
      if (jenga) jengaRo.observe(jenga);
      io.observe(host);
      window.addEventListener("resize", resize);
      window.visualViewport?.addEventListener("resize", resize);
      window.visualViewport?.addEventListener("scroll", resize);
      window.addEventListener("scroll", onScroll, { passive: true });
      host.addEventListener("mousemove", onMouseMove);
      host.addEventListener("mouseleave", onMouseLeave);
      host.addEventListener("touchstart", onTouch, { passive: true });
      host.addEventListener("touchmove", onTouch, { passive: true });
      host.addEventListener("touchend", onTouchEnd, { passive: true });
      host.addEventListener("touchcancel", onTouchEnd, { passive: true });
      teardown = () => {
        sleep();
        io.disconnect();
        ro.disconnect();
        jengaRo.disconnect();
        window.removeEventListener("resize", resize);
        window.visualViewport?.removeEventListener("resize", resize);
        window.visualViewport?.removeEventListener("scroll", resize);
        window.removeEventListener("scroll", onScroll);
        host.removeEventListener("mousemove", onMouseMove);
        host.removeEventListener("mouseleave", onMouseLeave);
        host.removeEventListener("touchstart", onTouch);
        host.removeEventListener("touchmove", onTouch);
        host.removeEventListener("touchend", onTouchEnd);
        host.removeEventListener("touchcancel", onTouchEnd);
      };
    });

    return () => {
      cancelAnimationFrame(boot);
      teardown();
      remeasureRef.current = null;
    };
  }, []);

  return (
    <section
      ref={hostRef}
      className="interactive-hero relative flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full max-w-full shrink-0 flex-col overflow-hidden bg-[#0d1315] font-sans text-white max-md:items-stretch max-md:justify-center max-md:overflow-hidden"
      data-name="interactive-hero"
      style={
        {
          backgroundColor: BG,
          color: "#ffffff",
          "--hero-scroll": 0,
          "--hero-lens-x": "50vw",
          "--hero-lens-y": "42vh",
          "--hero-cursor-active": 0,
        } as CSSProperties
      }
    >
      <div aria-hidden className="interactive-hero__jenga">
        <HeroTileField
          cols={gridPlan?.cols ?? 14}
          rows={gridPlan?.rows ?? 7}
          gapX={gridPlan?.gapX ?? GRID_GAP}
          gapY={gridPlan?.gapY ?? GRID_GAP}
        />
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] size-full max-h-none max-w-none"
      />
      <div aria-hidden className="interactive-hero__frost pointer-events-none absolute inset-0 z-[2]" />
      <div ref={hangmanRef} className="hero-craft-tile hero-craft-tile--span" data-hangman-tile="">
        <Hangman embedded />
      </div>

      <nav className="pointer-events-none absolute inset-0 z-10 sm:pointer-events-auto sm:relative sm:inset-auto sm:flex sm:w-full sm:items-center sm:justify-between sm:px-9 sm:pt-[139px]">
        <span
          aria-hidden
          className="interactive-hero__mark absolute bottom-[max(31px,env(safe-area-inset-bottom))] left-[max(2rem,env(safe-area-inset-left))] shrink-0 sm:hidden"
          style={{ maskImage: `url("${heroMark}")`, WebkitMaskImage: `url("${heroMark}")` }}
        />
        <div className="absolute right-[max(18px,env(safe-area-inset-right))] top-[max(3.5rem,env(safe-area-inset-top))] flex flex-col gap-0.5 text-center font-sans leading-normal text-[rgba(255,255,255,0.6)] sm:static sm:ml-auto sm:gap-0 sm:text-right">
          <p className="text-[20px]">Ana.R Design</p>
          <p className="text-[12px]">Product Designer</p>
        </div>
      </nav>

      <div className="interactive-hero__content relative z-10 mx-auto flex min-h-0 w-full max-w-[593px] flex-1 flex-col items-center justify-center gap-[42px] px-[max(18px,env(safe-area-inset-left))] pb-[max(18px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))] text-center max-md:flex-none max-md:justify-center sm:px-6 sm:pb-12 sm:pt-6">
        <div className="flex w-full flex-col items-center gap-5">
          <h1 className="w-full text-balance text-[clamp(32px,9.5vw,40px)] font-normal leading-normal text-[rgba(255,255,255,0.6)] sm:text-[clamp(36px,6vw,56px)]">
            {HEADLINE}
          </h1>
          <p className="max-w-[min(34rem,calc(100vw-36px))] text-balance px-1 text-sm font-normal leading-6 text-[rgba(255,255,255,0.4)] sm:px-0 sm:text-base sm:leading-7">
            {LEDE}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onEnterWork?.()}
          aria-label="Scroll to selected work"
          className="interactive-hero__toggle relative h-[42px] w-[87px] shrink-0 cursor-pointer active:scale-[0.94]"
        >
          <img
            src={toggleRest}
            alt=""
            aria-hidden
            className="interactive-hero__toggle-rest absolute inset-0 size-full max-w-none"
          />
          <span className="interactive-hero__toggle-hover" aria-hidden>
            <img src={toggleKnobHover} alt="" className="size-8 shrink-0" />
            <span>Press</span>
          </span>
        </button>
      </div>
    </section>
  );
}
