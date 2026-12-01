import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const DOT_SPACING = 24;
const DOT_RADIUS = 1.5;
const AMBIENT_ALPHA = 0.08;
const GLOW_ALPHA = 0.35;
const GLOW_RADIUS_PX = 280;

export type DotGridTone = "dark" | "light";

const TONE: Record<DotGridTone, { bg: string; rgb: string; alpha: number }> = {
  // Dev Mode / wireframe stage: white dots on #1b1b1b.
  dark: { bg: "bg-[#1b1b1b]", rgb: "255, 255, 255", alpha: AMBIENT_ALPHA },
  // Loading overlays: dark dots on the light page grey.
  // Light needs more ink: the frost layer on top washes the dots out.
  light: { bg: "bg-[#eef0f3]", rgb: "24, 24, 27", alpha: 0.3 },
};

const dots = (alpha: number, rgb: string) =>
  [
    `radial-gradient(circle, rgba(${rgb}, ${alpha}) ${DOT_RADIUS}px, transparent ${DOT_RADIUS}px)`,
    `radial-gradient(circle, rgba(${rgb}, ${alpha}) ${DOT_RADIUS}px, transparent ${DOT_RADIUS}px)`,
  ].join(", ");

const GRID_STYLE = {
  backgroundSize: `${DOT_SPACING}px ${DOT_SPACING}px`,
  backgroundPosition: `0 0, ${DOT_SPACING / 2}px ${DOT_SPACING / 2}px`,
};

const GLOW_MASK = `radial-gradient(circle ${GLOW_RADIUS_PX}px at var(--mouse-x, -9999px) var(--mouse-y, -9999px), black 0%, transparent 80%)`;

/**
 * Figma 2238:175039 — staggered 24px dot grid, with a cursor proximity glow.
 * Shared by the Dev Mode overlay, the wireframe stage, and the mobile loading overlay.
 *
 * `static` skips the glow (no pointer listeners, no mask layer). Use it where the grid is only
 * decoration, such as the loading overlay on mobile.
 */
export function DesignFileDotGrid({
  className,
  tone = "dark",
  static: staticOnly = false,
}: {
  className?: string;
  tone?: DotGridTone;
  static?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const { bg, rgb, alpha } = TONE[tone];

  useEffect(() => {
    if (staticOnly) return;
    const root = rootRef.current;
    const glow = glowRef.current;
    const target = root?.parentElement;
    if (!root || !glow || !target) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const flush = () => {
      frame = 0;
      root.style.setProperty("--mouse-x", `${x}px`);
      root.style.setProperty("--mouse-y", `${y}px`);
    };
    const onMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      glow.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(flush);
    };
    const onLeave = () => {
      glow.style.opacity = "0";
    };

    target.addEventListener("pointermove", onMove, { passive: true });
    target.addEventListener("pointerleave", onLeave);
    return () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [staticOnly]);

  if (staticOnly) {
    return (
      <div aria-hidden className={cn("pointer-events-none absolute inset-0", bg, className)}>
        <div className="absolute inset-0" style={{ ...GRID_STYLE, backgroundImage: dots(alpha, rgb) }} />
      </div>
    );
  }

  return (
    <div ref={rootRef} aria-hidden className={cn("pointer-events-none absolute inset-0", bg, className)}>
      <div className="absolute inset-0" style={{ ...GRID_STYLE, backgroundImage: dots(alpha, rgb) }} />
      <div
        ref={glowRef}
        className="absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          ...GRID_STYLE,
          backgroundImage: dots(GLOW_ALPHA, rgb),
          maskImage: GLOW_MASK,
          WebkitMaskImage: GLOW_MASK,
        }}
      />
    </div>
  );
}
