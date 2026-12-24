import { useEffect, useRef } from "react";
import designLabBg from "@/assets/portfolio/design-lab-bg.jpg";

type Lobe = { x: number; y: number; rx: number; ry: number };
type Cloud = {
  x: number;
  y: number;
  speed: number;
  bob: number;
  phase: number;
  lobes: Lobe[];
};

/** Dot pitch and radius, in CSS pixels. Matches the wallpaper's tight white grid. */
const PITCH = 9;
const DOT_R = 1.45;
const FIELD_EDGE = 1.35;
const FIELD_CORE = 3.1;
const DESKTOP_MIN = 768;
const DESKTOP_SCALE = 1.85;
/** Soft falloff widths in CSS px. Density eases out over these, with no visible edge. */
const HEADER_FADE = 120;
/** App-icon dock: clear margin (px) around the icon, and how far the dots fade in past it. */
const DOCK_CLEAR = 18;
const DOCK_FADE = 36;
const HALF_FADE_UP = 60;
const HALF_FADE_DOWN = 150;
/** Dots are batched into this many alpha steps, so each frame makes one fill per step, not per dot. */
const ALPHA_BINS = 12;
/** Mobile draws at 30 fps and 1x so the clouds do not keep the GPU busy. */
const MOBILE_FRAME_MS = 1000 / 30;
/** Mobile: smaller clouds, a tighter keep-out around the header and wrap edge, and a slightly faster drift. */
const MOBILE_CLOUD_SCALE = 0.62;
const MOBILE_HEADER_FADE = 40;
const MOBILE_WRAP_PAD = 48;
const MOBILE_SPEED = 1.3;
const MOBILE_ALPHA = 1.18;

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Cloud silhouettes as overlapping ellipses. Positions are fractions of the stage,
 * so the clusters keep their spread on wide and narrow screens.
 */
const CLOUDS: Cloud[] = [
  {
    x: 0.1,
    y: 0.14,
    speed: 11,
    bob: 7,
    phase: 0.2,
    lobes: [
      { x: 0, y: 4, rx: 46, ry: 28 },
      { x: 34, y: -8, rx: 32, ry: 24 },
      { x: -30, y: 2, rx: 28, ry: 22 },
      { x: 12, y: 16, rx: 26, ry: 18 },
      { x: 58, y: 6, rx: 18, ry: 14 },
      { x: -52, y: 12, rx: 14, ry: 11 },
    ],
  },
  {
    x: 0.33,
    y: 0.09,
    speed: 7,
    bob: 5,
    phase: 1.4,
    lobes: [
      { x: 0, y: 0, rx: 34, ry: 22 },
      { x: 26, y: -6, rx: 22, ry: 18 },
      { x: -22, y: 6, rx: 20, ry: 16 },
      { x: 8, y: 12, rx: 16, ry: 12 },
    ],
  },
  {
    x: 0.6,
    y: 0.18,
    speed: 13,
    bob: 8,
    phase: 2.1,
    lobes: [
      { x: 0, y: 2, rx: 42, ry: 26 },
      { x: 32, y: -10, rx: 28, ry: 22 },
      { x: -28, y: 8, rx: 26, ry: 20 },
      { x: 14, y: 16, rx: 22, ry: 16 },
      { x: -50, y: -2, rx: 14, ry: 12 },
    ],
  },
  {
    x: 0.84,
    y: 0.11,
    speed: 9,
    bob: 6,
    phase: 0.8,
    lobes: [
      { x: 0, y: 0, rx: 40, ry: 24 },
      { x: 30, y: 8, rx: 26, ry: 20 },
      { x: -26, y: -6, rx: 22, ry: 16 },
      { x: 8, y: 14, rx: 18, ry: 14 },
      { x: 52, y: -4, rx: 12, ry: 10 },
    ],
  },
  {
    x: 0.16,
    y: 0.46,
    speed: 8,
    bob: 9,
    phase: 2.8,
    lobes: [
      { x: 0, y: 0, rx: 54, ry: 30 },
      { x: 40, y: -12, rx: 34, ry: 24 },
      { x: -38, y: 8, rx: 32, ry: 22 },
      { x: 16, y: 18, rx: 28, ry: 18 },
      { x: 68, y: 4, rx: 16, ry: 13 },
      { x: -62, y: -6, rx: 14, ry: 11 },
    ],
  },
  {
    x: 0.48,
    y: 0.4,
    speed: 12,
    bob: 6,
    phase: 3.5,
    lobes: [
      { x: 0, y: 0, rx: 30, ry: 20 },
      { x: 24, y: -4, rx: 20, ry: 16 },
      { x: -20, y: 6, rx: 18, ry: 14 },
      { x: 6, y: 12, rx: 14, ry: 11 },
    ],
  },
  {
    x: 0.76,
    y: 0.5,
    speed: 6,
    bob: 8,
    phase: 4.2,
    lobes: [
      { x: 0, y: 2, rx: 48, ry: 28 },
      { x: 36, y: -10, rx: 30, ry: 22 },
      { x: -34, y: 8, rx: 28, ry: 20 },
      { x: 10, y: 16, rx: 24, ry: 16 },
      { x: 60, y: 6, rx: 14, ry: 12 },
    ],
  },
  {
    x: 0.26,
    y: 0.76,
    speed: 10,
    bob: 7,
    phase: 1.1,
    lobes: [
      { x: 0, y: 0, rx: 56, ry: 28 },
      { x: 42, y: -8, rx: 32, ry: 22 },
      { x: -40, y: 6, rx: 30, ry: 20 },
      { x: 14, y: 16, rx: 24, ry: 16 },
      { x: -66, y: 10, rx: 14, ry: 11 },
    ],
  },
  {
    x: 0.57,
    y: 0.72,
    speed: 7.5,
    bob: 5,
    phase: 5,
    lobes: [
      { x: 0, y: 0, rx: 36, ry: 22 },
      { x: 28, y: 6, rx: 24, ry: 18 },
      { x: -24, y: -4, rx: 20, ry: 15 },
      { x: 8, y: 14, rx: 16, ry: 12 },
    ],
  },
  {
    x: 0.88,
    y: 0.8,
    speed: 11.5,
    bob: 6,
    phase: 2.4,
    lobes: [
      { x: 0, y: 0, rx: 44, ry: 26 },
      { x: 32, y: -8, rx: 26, ry: 20 },
      { x: -28, y: 8, rx: 24, ry: 18 },
      { x: 10, y: 14, rx: 18, ry: 13 },
    ],
  },
  {
    x: 0.05,
    y: 0.68,
    speed: 5.5,
    bob: 4,
    phase: 3.1,
    lobes: [
      { x: 0, y: 0, rx: 26, ry: 18 },
      { x: 20, y: 4, rx: 16, ry: 13 },
      { x: -16, y: 6, rx: 12, ry: 10 },
    ],
  },
  {
    x: 0.42,
    y: 0.26,
    speed: 9.5,
    bob: 5,
    phase: 4.7,
    lobes: [
      { x: 0, y: 0, rx: 22, ry: 15 },
      { x: 16, y: -3, rx: 14, ry: 12 },
      { x: -14, y: 4, rx: 12, ry: 10 },
    ],
  },
  {
    x: 0.7,
    y: 0.32,
    speed: 8.5,
    bob: 6,
    phase: 1.9,
    lobes: [
      { x: 0, y: 0, rx: 24, ry: 16 },
      { x: 18, y: 5, rx: 15, ry: 12 },
      { x: -16, y: -2, rx: 12, ry: 10 },
    ],
  },
  {
    x: 0.22,
    y: 0.3,
    speed: 6.5,
    bob: 4,
    phase: 3.8,
    lobes: [
      { x: 0, y: 0, rx: 20, ry: 14 },
      { x: 14, y: 3, rx: 12, ry: 10 },
    ],
  },
  {
    x: 0.94,
    y: 0.38,
    speed: 10.5,
    bob: 5,
    phase: 0.5,
    lobes: [
      { x: 0, y: 0, rx: 28, ry: 18 },
      { x: 20, y: -4, rx: 16, ry: 13 },
      { x: -18, y: 6, rx: 14, ry: 11 },
    ],
  },
];

/** Extra desktop clusters so the wider stage does not look sparse. */
const DESKTOP_CLOUDS: Cloud[] = [
  {
    x: 0.07,
    y: 0.28,
    speed: 8,
    bob: 6,
    phase: 0.9,
    lobes: [
      { x: 0, y: 0, rx: 50, ry: 28 },
      { x: 36, y: -8, rx: 30, ry: 22 },
      { x: -32, y: 8, rx: 28, ry: 20 },
      { x: 12, y: 16, rx: 24, ry: 16 },
    ],
  },
  {
    x: 0.5,
    y: 0.12,
    speed: 10,
    bob: 5,
    phase: 2.6,
    lobes: [
      { x: 0, y: 0, rx: 46, ry: 26 },
      { x: 34, y: -6, rx: 28, ry: 20 },
      { x: -30, y: 6, rx: 26, ry: 18 },
      { x: 10, y: 14, rx: 20, ry: 14 },
    ],
  },
  {
    x: 0.72,
    y: 0.08,
    speed: 7,
    bob: 7,
    phase: 4.1,
    lobes: [
      { x: 0, y: 2, rx: 52, ry: 28 },
      { x: 38, y: -10, rx: 32, ry: 22 },
      { x: -34, y: 8, rx: 28, ry: 20 },
      { x: 14, y: 16, rx: 22, ry: 15 },
    ],
  },
  {
    x: 0.38,
    y: 0.58,
    speed: 9,
    bob: 6,
    phase: 1.6,
    lobes: [
      { x: 0, y: 0, rx: 58, ry: 30 },
      { x: 42, y: -10, rx: 34, ry: 24 },
      { x: -38, y: 8, rx: 30, ry: 22 },
      { x: 14, y: 18, rx: 26, ry: 16 },
      { x: 70, y: 4, rx: 16, ry: 12 },
    ],
  },
  {
    x: 0.64,
    y: 0.62,
    speed: 6.5,
    bob: 8,
    phase: 3.3,
    lobes: [
      { x: 0, y: 0, rx: 48, ry: 26 },
      { x: 34, y: 6, rx: 28, ry: 20 },
      { x: -30, y: -6, rx: 24, ry: 18 },
      { x: 8, y: 14, rx: 18, ry: 13 },
    ],
  },
  {
    x: 0.9,
    y: 0.58,
    speed: 11,
    bob: 5,
    phase: 5.4,
    lobes: [
      { x: 0, y: 0, rx: 44, ry: 24 },
      { x: 30, y: -8, rx: 26, ry: 18 },
      { x: -26, y: 8, rx: 22, ry: 16 },
    ],
  },
  {
    x: 0.14,
    y: 0.88,
    speed: 7.5,
    bob: 5,
    phase: 2.2,
    lobes: [
      { x: 0, y: 0, rx: 54, ry: 28 },
      { x: 38, y: -8, rx: 30, ry: 20 },
      { x: -34, y: 6, rx: 28, ry: 18 },
      { x: 12, y: 14, rx: 20, ry: 14 },
    ],
  },
  {
    x: 0.46,
    y: 0.86,
    speed: 8.5,
    bob: 6,
    phase: 0.4,
    lobes: [
      { x: 0, y: 0, rx: 50, ry: 26 },
      { x: 36, y: 4, rx: 28, ry: 20 },
      { x: -32, y: -4, rx: 24, ry: 17 },
      { x: 10, y: 14, rx: 18, ry: 13 },
    ],
  },
  {
    x: 0.78,
    y: 0.9,
    speed: 9.5,
    bob: 4,
    phase: 4.8,
    lobes: [
      { x: 0, y: 0, rx: 42, ry: 24 },
      { x: 28, y: -6, rx: 24, ry: 18 },
      { x: -24, y: 6, rx: 22, ry: 16 },
    ],
  },
];

function scaleCloud(cloud: Cloud, scale: number): Cloud {
  if (scale === 1) return cloud;
  return {
    ...cloud,
    lobes: cloud.lobes.map((lobe) => ({
      x: lobe.x * scale,
      y: lobe.y * scale,
      rx: lobe.rx * scale,
      ry: lobe.ry * scale,
    })),
  };
}

function cloudField(px: number, py: number, cloud: Cloud, ox: number, oy: number) {
  let sum = 0;
  for (const lobe of cloud.lobes) {
    const dx = (px - (ox + lobe.x)) / lobe.rx;
    const dy = (py - (oy + lobe.y)) / lobe.ry;
    sum += 1 / (dx * dx + dy * dy + 0.18);
  }
  return sum;
}

function wrap(value: number, span: number, pad: number) {
  const range = span + pad * 2;
  return ((((value + pad) % range) + range) % range) - pad;
}

function scatterNoise(px: number, py: number) {
  const n = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

/** 0 inside the rect, positive outside. Corners use a rounded falloff. */
function distanceOutside(
  px: number,
  py: number,
  rect: { left: number; top: number; right: number; bottom: number },
) {
  const dx = px < rect.left ? rect.left - px : px > rect.right ? px - rect.right : 0;
  const dy = py < rect.top ? rect.top - py : py > rect.bottom ? py - rect.bottom : 0;
  if (dx === 0 && dy === 0) return 0;
  return Math.hypot(dx, dy);
}

/**
 * Design-lab stage: the teal wash, then white dotted cloud clusters that drift
 * like wind. Dots sit on a fixed grid and only appear inside each cloud.
 */
export function DesignLabBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;
    let onScreen = true;
    let last = performance.now();
    let time = 0;
    let clouds = CLOUDS;
    let origins = CLOUDS.map((cloud) => ({ x: cloud.x, y: cloud.y }));
    let wrapPad = 160;
    let headerFade = HEADER_FADE;
    let speedScale = 1;
    let alphaScale = 1;
    type KeepRect = { left: number; top: number; right: number; bottom: number };
    let keepOuts: { rect: KeepRect; fade: number }[] = [];

    const measureKeepOut = () => {
      keepOuts = [];
      const canvasRect = canvas.getBoundingClientRect();
      const toCanvas = (r: DOMRect): KeepRect => ({
        left: r.left - canvasRect.left,
        top: r.top - canvasRect.top,
        right: r.right - canvasRect.left,
        bottom: r.bottom - canvasRect.top,
      });
      const header = host
        .closest(".wireframe-stage")
        ?.querySelector<HTMLElement>(".work-closed-column > header");
      if (header) keepOuts.push({ rect: toCanvas(header.getBoundingClientRect()), fade: headerFade });
      // The app-icon dock keeps a clear border of dots around it, fading out like the header does.
      const dock = document.querySelector<HTMLElement>(".project-dock-app-icon");
      if (dock) {
        const r = dock.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const m = DOCK_CLEAR;
          keepOuts.push({
            rect: toCanvas(new DOMRect(r.left - m, r.top - m, r.width + m * 2, r.height + m * 2)),
            fade: DOCK_FADE,
          });
        }
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const desktop = width >= DESKTOP_MIN;
      const scale = desktop ? DESKTOP_SCALE : MOBILE_CLOUD_SCALE;
      clouds = (desktop ? [...CLOUDS, ...DESKTOP_CLOUDS] : CLOUDS).map((cloud) =>
        scaleCloud(cloud, scale),
      );
      origins = clouds.map((cloud) => ({ x: cloud.x, y: cloud.y }));
      wrapPad = desktop ? Math.round(160 * scale) : MOBILE_WRAP_PAD;
      headerFade = desktop ? HEADER_FADE : MOBILE_HEADER_FADE;
      speedScale = desktop ? 1 : MOBILE_SPEED;
      alphaScale = desktop ? 1 : MOBILE_ALPHA;
      const dpr = Math.min(window.devicePixelRatio || 1, desktop ? 1.5 : 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureKeepOut();
    };

    const bins: number[][] = Array.from({ length: ALPHA_BINS }, () => []);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const bin of bins) bin.length = 0;
      measureKeepOut();
      const cloudBand = height * 0.5;
      const cols = Math.ceil(width / PITCH) + 1;
      const rows = Math.ceil(height / PITCH) + 1;

      for (let row = 0; row < rows; row++) {
        const py = row * PITCH + PITCH / 2;
        const fadeY = 1 - smoothstep(cloudBand - HALF_FADE_UP, cloudBand + HALF_FADE_DOWN, py);
        if (fadeY <= 0) continue;
        for (let col = 0; col < cols; col++) {
          const px = col * PITCH + PITCH / 2;
          // Density falls off smoothly toward the header and the lower band. Each dot has a fixed
          // random threshold, so the thinning looks scattered and never draws a hard edge.
          let density = fadeY;
          for (const keep of keepOuts) {
            density *= smoothstep(0, keep.fade, distanceOutside(px, py, keep.rect));
          }
          if (density <= 0) continue;
          const noise = scatterNoise(px, py);
          if (noise > density) continue;
          let field = 0;
          for (let i = 0; i < clouds.length; i++) {
            const cloud = clouds[i];
            const ox = wrap(
              origins[i].x * width + (motion.matches ? 0 : time * cloud.speed * speedScale),
              width,
              wrapPad,
            );
            const oy =
              origins[i].y * cloudBand +
              (motion.matches ? 0 : Math.sin(time * 0.35 + cloud.phase) * cloud.bob);
            field = Math.max(field, cloudField(px, py, cloud, ox, oy));
            if (field >= FIELD_CORE) break;
          }
          if (field < FIELD_EDGE) continue;
          const t = Math.min(1, (field - FIELD_EDGE) / (FIELD_CORE - FIELD_EDGE));
          const alpha = Math.min(0.95, (0.28 + t * 0.64) * (0.35 + 0.65 * density) * alphaScale);
          const bin = bins[Math.min(ALPHA_BINS - 1, Math.floor(alpha * ALPHA_BINS))];
          bin.push(px, py);
        }
      }
      // One path per alpha step. Dots never overlap (pitch 9px, radius 1.45px), so batching is exact.
      for (let b = 0; b < ALPHA_BINS; b++) {
        const list = bins[b];
        if (!list.length) continue;
        ctx.fillStyle = `rgba(255,255,255,${((b + 0.5) / ALPHA_BINS).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < list.length; k += 2) {
          ctx.moveTo(list[k] + DOT_R, list[k + 1]);
          ctx.arc(list[k], list[k + 1], DOT_R, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!running || !onScreen) return;
      if (width < DESKTOP_MIN && now - last < MOBILE_FRAME_MS - 1) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!motion.matches) time += dt;
      draw();
      if (!motion.matches) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!running || !onScreen || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      if (onScreen) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    const header = host
      .closest(".wireframe-stage")
      ?.querySelector<HTMLElement>(".work-closed-column > header");

    resize();
    draw();
    io.observe(host);
    ro.observe(host);
    if (header) ro.observe(header);
    wake();

    const onMotion = () => {
      time = 0;
      draw();
      if (!motion.matches) wake();
    };
    motion.addEventListener("change", onMotion);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <div aria-hidden className="design-lab-backdrop pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <img
        alt=""
        src={designLabBg}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
