/**
 * Demo cursor coordinates for CRCLE prototypes.
 *
 * The phone screen can be shrunk with a CSS transform (mobile tile fit). Bounding
 * rects are in screen pixels, but the demo cursor is absolutely positioned in the
 * screen's own (unscaled) CSS pixels. Dividing rect deltas by the screen scale
 * converts them back so the cursor lands on the element.
 */

/** Total scale applied to `root` (its own transform plus any ancestor transform). */
export function crcleScreenScale(root: HTMLElement): number {
  const layoutWidth = root.offsetWidth;
  const renderedWidth = root.getBoundingClientRect().width;
  if (layoutWidth <= 0 || renderedWidth <= 0) return 1;
  return renderedWidth / layoutWidth;
}

/** Point inside `root`'s unscaled coordinate space, at `el`'s center (or `xBias` across its width). */
export function crcleLocalPoint(
  root: HTMLElement,
  el: HTMLElement,
  xBias = 0.5,
): { x: number; y: number } {
  const scale = crcleScreenScale(root);
  const box = el.getBoundingClientRect();
  const frame = root.getBoundingClientRect();
  return {
    x: (box.left - frame.left + box.width * xBias) / scale,
    y: (box.top - frame.top + box.height / 2) / scale,
  };
}

/**
 * Keep the demo cursor on a target for `ms` while it settles (sheets, chips and
 * overlays spring in), updating its position every frame so it never freezes on
 * where the target used to be.
 */
export function followCursor(
  getPoint: () => { x: number; y: number } | null,
  ms: number,
  update: (point: { x: number; y: number }) => void,
  alive: () => boolean,
): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    let last: { x: number; y: number } | null = null;
    const frame = () => {
      if (!alive()) return resolve();
      const point = getPoint();
      if (point && (!last || Math.abs(point.x - last.x) > 0.25 || Math.abs(point.y - last.y) > 0.25)) {
        last = point;
        update(point);
      }
      if (performance.now() - start >= ms) return resolve();
      requestAnimationFrame(frame);
    };
    frame();
  });
}
