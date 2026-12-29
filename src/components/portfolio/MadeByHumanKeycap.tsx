import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion, useSpring, useTransform, type MotionStyle } from "framer-motion";
import personIcon from "@/assets/portfolio/made-by-human-person.svg";
import "./made-by-human-keycap.css";

type KeycapPosition = "top-left" | "bottom-left";

type MadeByHumanKeycapProps = {
  position?: KeycapPosition;
  className?: string;
};

/*
 * Springs, tuned for a gooey, responsive feel:
 * - blobs: each blob has its own stiffness, so the pool lags and stretches, and the goo filter merges
 *   them into one liquid body.
 * - squash: the cap bounces in place on hover, press and release.
 * - cap nudge: the whole cap leans a few px toward the cursor (no rotation).
 */
const BLOB_A = { stiffness: 320, damping: 13, mass: 0.45 };
const BLOB_B = { stiffness: 200, damping: 11, mass: 0.55 };
const BLOB_C = { stiffness: 120, damping: 9, mass: 0.7 };
const SQUASH_SPRING = { stiffness: 300, damping: 10, mass: 0.6 };
const SINK_SPRING = { stiffness: 480, damping: 30, mass: 0.6 };
const NUDGE_SPRING = { stiffness: 260, damping: 18, mass: 0.5 };
/** The shell corners lag the cursor, so the outer shape swells and settles like liquid. */
const MORPH_SPRING = { stiffness: 160, damping: 12, mass: 0.55 };

/** Resting corner radius of the outer shell, in px. */
const SHELL_RADIUS = 22;
/** How far a corner can swell or tighten from rest, in px. */
const MORPH_PX = 28;

/** How far the liquid travels, in px, at the edge of the cap. */
const POOL_TRAVEL = { ax: 22, ay: 11, bx: 16, by: 9, cx: 12, cy: 8 };
/** How far the cap nudges toward the cursor, in px. */
const NUDGE_PX = { x: 3, y: 2 };
/** Minimum gap between a blob and the pool's edge, in px, so the goo never meets the rim. */
const POOL_EDGE = 3;

/**
 * "Made by human" keycap, built from the Figma glass shell (node 420:548).
 * - Shell: a translucent pink-to-navy glass cap with no outline, and a hollow well.
 * - Liquid: a pink pool inside the well, made of three blobs that chase the cursor at different speeds.
 *   An SVG goo filter merges them, so the pool stretches, pulls and rejoins as it moves.
 * - Cursor: the cap nudges a few px toward the pointer. It never rotates.
 * - Press: the blobs splash further and the cap squashes; release springs back with overshoot.
 * Nothing clips the liquid: the blobs are kept inside the pool, and the goo filter region is wider than the pool.
 * Reduced motion keeps the press state and drops the liquid motion and bounce.
 */
export function MadeByHumanKeycap({ position = "top-left", className = "" }: MadeByHumanKeycapProps) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const pressedRef = useRef(false);
  const pointerRef = useRef({ nx: 0, ny: 0, strength: 1 });
  const poolRef = useRef<HTMLSpanElement>(null);
  const blobRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const squashX = useSpring(1, SQUASH_SPRING);
  const squashY = useSpring(1, SQUASH_SPRING);
  const sink = useSpring(0, SINK_SPRING);

  const blobAX = useSpring(0, BLOB_A);
  const blobAY = useSpring(0, BLOB_A);
  const blobBX = useSpring(0, BLOB_B);
  const blobBY = useSpring(0, BLOB_B);
  const blobCX = useSpring(0, BLOB_C);
  const blobCY = useSpring(0, BLOB_C);

  const nudgeX = useSpring(0, NUDGE_SPRING);
  const nudgeY = useSpring(0, NUDGE_SPRING);
  // Sink and nudge both move the cap vertically, so they are summed into one value.
  const capY = useTransform([sink, nudgeY], ([s, n]) => Number(s) + Number(n));

  const cornerTL = useSpring(SHELL_RADIUS, MORPH_SPRING);
  const cornerTR = useSpring(SHELL_RADIUS, MORPH_SPRING);
  const cornerBR = useSpring(SHELL_RADIUS, MORPH_SPRING);
  const cornerBL = useSpring(SHELL_RADIUS, MORPH_SPRING);
  // Eight-value radius: the side facing the cursor rounds out, the far side tightens.
  const shellRadius = useTransform(
    [cornerTL, cornerTR, cornerBR, cornerBL],
    ([tl, tr, br, bl]) =>
      `${tl}px ${tr}px ${br}px ${bl}px / ${Number(tl) * 1.08}px ${Number(tr) * 0.92}px ${Number(br) * 1.08}px ${Number(bl) * 0.92}px`,
  );
  const wellRadius = useTransform(
    [cornerTL, cornerTR, cornerBR, cornerBL],
    ([tl, tr, br, bl]) =>
      `${Number(tl) * 0.72}px ${Number(tr) * 0.72}px ${Number(br) * 0.72}px ${Number(bl) * 0.72}px`,
  );

  /**
   * Keeps a blob's offset inside the pool, so the goo never travels past the well and gets cut.
   * Uses layout sizes (offsetLeft/Top/Width/Height), which ignore the springs' transforms.
   */
  function fitBlob(index: number, dx: number, dy: number): [number, number] {
    const pool = poolRef.current;
    const blob = blobRefs.current[index];
    if (!pool || !blob) return [dx, dy];
    const left = blob.offsetLeft;
    const top = blob.offsetTop;
    const minX = POOL_EDGE - left;
    const maxX = pool.offsetWidth - POOL_EDGE - (left + blob.offsetWidth);
    const minY = POOL_EDGE - top;
    const maxY = pool.offsetHeight - POOL_EDGE - (top + blob.offsetHeight);
    return [Math.max(minX, Math.min(maxX, dx)), Math.max(minY, Math.min(maxY, dy))];
  }

  function applyLiquid() {
    if (reduceMotion) return;
    const { nx, ny, strength } = pointerRef.current;
    const s = strength;
    const [ax, ay] = fitBlob(0, nx * POOL_TRAVEL.ax * 2 * s, ny * POOL_TRAVEL.ay * 2 * s);
    const [bx, by] = fitBlob(1, -nx * POOL_TRAVEL.bx * 2 * s, ny * POOL_TRAVEL.by * 2 * s);
    const [cx, cy] = fitBlob(2, nx * POOL_TRAVEL.cx * 2 * s, -ny * POOL_TRAVEL.cy * 2 * s);
    blobAX.set(ax);
    blobAY.set(ay);
    blobBX.set(bx);
    blobBY.set(by);
    blobCX.set(cx);
    blobCY.set(cy);
    nudgeX.set(nx * NUDGE_PX.x * 2);
    nudgeY.set(ny * NUDGE_PX.y * 2);
    // nx/ny are -0.5..0.5. A corner facing the cursor grows; the opposite corner pulls in.
    const pull = (cx: number, cy: number) =>
      Math.max(4, Math.min(54, SHELL_RADIUS + (nx * cx + ny * cy) * MORPH_PX * 2 * s));
    cornerTL.set(pull(-1, -1));
    cornerTR.set(pull(1, -1));
    cornerBR.set(pull(1, 1));
    cornerBL.set(pull(-1, 1));
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current.nx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    pointerRef.current.ny = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
    applyLiquid();
  }

  function onPointerLeave() {
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
    applyLiquid();
    release();
  }

  function onHoverStart() {
    if (reduceMotion) return;
    // A stretch then a squash, in place: the cap hops without moving sideways.
    squashY.set(1.06);
    squashX.set(0.97);
    window.setTimeout(() => {
      squashY.set(0.97);
      squashX.set(1.02);
    }, 90);
    window.setTimeout(() => {
      squashY.set(1);
      squashX.set(1);
    }, 200);
  }

  function press() {
    if (pressedRef.current) return;
    pressedRef.current = true;
    if (reduceMotion) return;
    squashX.set(1.14);
    squashY.set(0.82);
    sink.set(3);
    pointerRef.current.strength = 1.6;
    applyLiquid();
  }

  function release() {
    if (!pressedRef.current) return;
    pressedRef.current = false;
    if (reduceMotion) return;
    // Spring back from the squash with overshoot, then ring to rest.
    squashX.set(0.96);
    squashY.set(1.08);
    sink.set(0);
    pointerRef.current.strength = 1;
    applyLiquid();
    window.setTimeout(() => {
      squashX.set(1.02);
      squashY.set(0.98);
    }, 140);
    window.setTimeout(() => {
      squashX.set(1);
      squashY.set(1);
    }, 300);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) setOpen(false);
    if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget.querySelector("button")) {
      press();
    }
  }

  function onKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") release();
  }

  return (
    <div
      className={`made-by-human-keycap made-by-human-keycap--${position} ${className}`}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
    >
      {/* Goo filter: blurs the blobs, then thresholds the alpha so they merge into one liquid body. */}
      <svg className="made-by-human-keycap__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          {/* Region is wider than the pool so the blur never hits the filter edge and gets cut. */}
          <filter id="made-by-human-goo" x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
        </defs>
      </svg>

      <motion.button
        type="button"
        className="made-by-human-keycap__key"
        aria-label="Made by human"
        aria-pressed={open}
        aria-expanded={open}
        aria-controls="made-by-human-note"
        onClick={() => setOpen((v) => !v)}
        onPointerEnter={onHoverStart}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        style={
          {
            scaleX: reduceMotion ? 1 : squashX,
            scaleY: reduceMotion ? 1 : squashY,
            x: reduceMotion ? 0 : nudgeX,
            y: reduceMotion ? 0 : capY,
            borderRadius: reduceMotion ? SHELL_RADIUS : shellRadius,
          } as MotionStyle
        }
      >
        <motion.span
          className="made-by-human-keycap__base"
          aria-hidden="true"
          style={{ borderRadius: reduceMotion ? SHELL_RADIUS : shellRadius } as MotionStyle}
        />
        <motion.span
          className="made-by-human-keycap__face"
          style={{ borderRadius: reduceMotion ? SHELL_RADIUS : shellRadius } as MotionStyle}
        >
          <motion.span
            className="made-by-human-keycap__well"
            style={{ borderRadius: reduceMotion ? 12 : wellRadius } as MotionStyle}
          >
            <span className="made-by-human-keycap__pool" ref={poolRef} aria-hidden="true">
              <motion.span
                ref={(el: HTMLSpanElement | null) => {
                  blobRefs.current[0] = el;
                }}
                className="made-by-human-keycap__blob made-by-human-keycap__blob--a"
                style={{ x: reduceMotion ? 0 : blobAX, y: reduceMotion ? 0 : blobAY } as MotionStyle}
              />
              <motion.span
                ref={(el: HTMLSpanElement | null) => {
                  blobRefs.current[1] = el;
                }}
                className="made-by-human-keycap__blob made-by-human-keycap__blob--b"
                style={{ x: reduceMotion ? 0 : blobBX, y: reduceMotion ? 0 : blobBY } as MotionStyle}
              />
              <motion.span
                ref={(el: HTMLSpanElement | null) => {
                  blobRefs.current[2] = el;
                }}
                className="made-by-human-keycap__blob made-by-human-keycap__blob--c"
                style={{ x: reduceMotion ? 0 : blobCX, y: reduceMotion ? 0 : blobCY } as MotionStyle}
              />
            </span>
            <span className="made-by-human-keycap__content">
              <img className="made-by-human-keycap__icon" src={personIcon} alt="" aria-hidden="true" />
              <span className="made-by-human-keycap__caption">MadebyHuman_</span>
            </span>
          </motion.span>
        </motion.span>
      </motion.button>

      {open ? (
        <p id="made-by-human-note" role="note" className="made-by-human-keycap__note">
          Made by human — Figma, motion &amp; code by Ana
        </p>
      ) : null}
    </div>
  );
}
