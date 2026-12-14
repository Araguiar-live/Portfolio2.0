import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Hangman } from "@/components/craft/Hangman";
import { ScannerPillLoop } from "@/components/craft/ScannerPillLoop";
import heroMark from "@/assets/hero/hero-mark.svg";
import toggleKnobHover from "@/assets/hero/hero-toggle-knob-hover.svg";
import toggleRest from "@/assets/hero/hero-toggle-rest.svg";
const HEADLINE = "Looking for a designer?";
const LEDE =
  "Product Designer specialising in complex B2B platforms, design systems, and interactive prototypes.";

const COLS = 14;
const GRID_PAD = 2;
const GRID_GAP = 2;
/** Fallback cells for one tall screen. The canvas replaces this grid on the first frame. */
const FALLBACK_CELLS = COLS * 18;
const BG = "#090e15";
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
  const scannerRef = useRef<HTMLDivElement>(null);
  const hangmanRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: -1000, y: -1000, active: false });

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
    if (!host) return;
    const sizeFallbackGrid = () => {
      const grid = host.querySelector<HTMLElement>(".interactive-hero__grid");
      if (!grid) return;
      const { rows, cols, cellW, cellH } = gridGeometry(host.clientWidth, host.clientHeight);
      grid.style.gridTemplateColumns = `repeat(${cols}, ${cellW}px)`;
      grid.style.gridTemplateRows = `repeat(${rows}, ${cellH}px)`;
    };
    sizeFallbackGrid();
    const ro = new ResizeObserver(sizeFallbackGrid);
    ro.observe(host);
    return () => ro.disconnect();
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
    let fallbackHidden = false;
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
    let scannerIndex = -1;
    let hangmanIndex = -1;
    let placedKey = "";
    let hangmanKey = "";
    let blocked: Array<{ l: number; t: number; r: number; b: number }> = [];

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
      chooseScanner();
      chooseHangman();
      placedKey = "";
      hangmanKey = "";
    };

    const measureBlocked = () => {
      const hostBox = host.getBoundingClientRect();
      const nodes = [
        host.querySelector<HTMLElement>(".interactive-hero__content"),
        host.querySelector<HTMLElement>(".interactive-hero__mark"),
        host.querySelector<HTMLElement>("nav > div"),
      ];
      blocked = [];
      for (const el of nodes) {
        if (!el) continue;
        const box = el.getBoundingClientRect();
        blocked.push({
          l: box.left - hostBox.left - 12,
          t: box.top - hostBox.top - 12,
          r: box.right - hostBox.left + 12,
          b: box.bottom - hostBox.top + 12,
        });
      }
    };

    const hitsBlocked = (cell: Cell) =>
      blocked.some(
        (box) =>
          cell.x < box.r && cell.x + cell.w > box.l && cell.y < box.b && cell.y + cell.h > box.t,
      );

    /** One cell, second row from the bottom and three columns in from the right edge. */
    const chooseScanner = () => {
      measureBlocked();
      if (isMobile || cols < 8 || cells.length === 0) {
        scannerIndex = -1;
        return;
      }
      const rows = Math.floor(cells.length / cols);
      const preferRow = Math.max(0, rows - 2);
      const preferCol = Math.max(0, cols - 3);
      const preferred = preferRow * cols + preferCol;
      if (cells[preferred] && !hitsBlocked(cells[preferred])) {
        scannerIndex = preferred;
        return;
      }
      let best = -1;
      let bestD = Infinity;
      for (let row = Math.max(0, rows - 4); row < rows; row++) {
        for (let col = Math.floor(cols / 2) + 1; col < cols - 1; col++) {
          const cell = cells[row * cols + col];
          if (!cell || hitsBlocked(cell)) continue;
          const distance = Math.abs(row - preferRow) * 4 + Math.abs(col - preferCol);
          if (distance < bestD) {
            bestD = distance;
            best = row * cols + col;
          }
        }
      }
      scannerIndex = best;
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

    const coversHangman = (index: number) => hangmanCells().includes(index);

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
      white = false,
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
        tile.style.borderRadius = white ? "12px" : `${cornerRadius}px`;
        tile.style.setProperty("--tile-radius", `${cornerRadius}px`);
      }
      const glow = off?.glow ?? 0;
      tile.style.transform = `translate3d(${off?.x ?? 0}px, ${off?.y ?? 0}px, 0)`;
      if (span > 1 || white) {
        tile.style.backgroundColor = "#ffffff";
        tile.style.boxShadow = "none";
      } else {
        tile.style.backgroundColor = `rgba(255,255,255,${(0.1 + glow * 0.08).toFixed(3)})`;
        tile.style.boxShadow =
          glow > 0.05 ? `inset 0 0 0 1px rgba(180,210,255,${(glow * 0.22).toFixed(3)})` : "none";
      }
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
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, width, height);
      time += 0.014 * step;

      const mobilePulse = isMobile ? 0.04 + Math.sin(time) * 0.03 : 0;
      if (cells.length === 0) buildCells();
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

      cells.forEach((cell, i) => {
        if (i === scannerIndex || coversHangman(i)) return;
        const off = offsets[i];
        const x = cell.x + off.x;
        const y = cell.y + off.y;
        ctx.fillStyle = `rgba(255,255,255,${0.1 + off.glow * 0.08})`;
        ctx.beginPath();
        roundRectPath(ctx, x, y, cell.w, cell.h, cornerRadius);
        ctx.fill();
        if (off.glow > 0.05 && cell.w > 1 && cell.h > 1) {
          ctx.save();
          ctx.strokeStyle = `rgba(180, 210, 255, ${off.glow * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          roundRectPath(ctx, x + 0.5, y + 0.5, cell.w - 1, cell.h - 1, cornerRadius);
          ctx.stroke();
          ctx.restore();
        }
        let dotAlpha = 0.2;
        if (interactive) dotAlpha = 0.2 + Math.max(0, 1 - off.dotDist / DOT_GLOW_RADIUS) * 0.55;
        else if (isMobile) dotAlpha = 0.2 + mobilePulse;
        ctx.fillStyle = `rgba(209,213,219,${dotAlpha + off.glow * 0.15})`;
        ctx.beginPath();
        ctx.arc(cell.cx + off.x, cell.cy + off.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      placeCraftTile(
        scannerRef.current,
        scannerIndex,
        placedKey,
        (next) => {
          placedKey = next;
        },
        scannerIndex >= 0 ? offsets[scannerIndex] : undefined,
        1,
        true,
      );
      placeCraftTile(
        hangmanRef.current,
        hangmanIndex,
        hangmanKey,
        (next) => {
          hangmanKey = next;
        },
        hangmanIndex >= 0 ? offsets[hangmanIndex] : undefined,
        2,
      );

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
      drawBlobs();

      if (!fallbackHidden) {
        fallbackHidden = true;
        const grid = host.querySelector<HTMLElement>(".interactive-hero__grid");
        if (grid) grid.style.display = "none";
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

    const boot = requestAnimationFrame(() => {
      for (const b of blobs) buildSprite(b.r);
      resize();
      const rect = host.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        visible = true;
        render();
      }
      ro.observe(host);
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
    };
  }, []);

  return (
    <section
      ref={hostRef}
      className="interactive-hero relative flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full max-w-full shrink-0 flex-col overflow-hidden bg-[#090e15] font-sans text-white max-md:items-stretch max-md:justify-center max-md:overflow-hidden"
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
      <div aria-hidden className="interactive-hero__grid">
        {Array.from({ length: FALLBACK_CELLS }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] size-full max-h-none max-w-none"
      />
      <div ref={hangmanRef} className="hero-craft-tile hero-craft-tile--span" data-hangman-tile="">
        <Hangman embedded />
      </div>
      <div
        ref={scannerRef}
        aria-hidden
        className="hero-craft-tile hero-craft-tile--white"
        data-scanner-tile=""
      >
        <ScannerPillLoop embedded />
      </div>
      <div
        aria-hidden
        className="interactive-hero__liquid-lens pointer-events-none absolute z-[2]"
      />
      <div
        aria-hidden
        className="interactive-hero__frost pointer-events-none absolute inset-0 z-[3] bg-[rgba(255,255,255,0.03)]"
      />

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
