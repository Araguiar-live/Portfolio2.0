/** Padding and gap the tile fields use (px). */
export const TILE_PAD = 2;
export const TILE_GAP = 2;

/**
 * Phone tile size (px): the wireframe stage's own cell size on a 390px phone
 * (14 columns across the 1113px stage band, about 77.6px per cell).
 */
export const PHONE_CELL_TARGET = (1113 - 26) / 14;

export type GridPlan = { cols: number; rows: number; gapX: number; gapY: number };

const PLAN_GAP_MIN = 1.5;
const PLAN_GAP_MAX = 3;
const PLAN_GAP_MAX_FIXED = 4;
const PLAN_COLS_MAX = 48;
const PLAN_ROWS_MAX = 64;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * Finds a cols × rows grid of square cells that fills a frame exactly. Gaps stay between
 * PLAN_GAP_MIN and PLAN_GAP_MAX so the 2px rhythm holds. The cell size is pulled toward `target`
 * (default: about 1/14 of the width, clamped). `width`/`height` are the outer size of the box,
 * padding included.
 */
export function heroGridPlan(
  width: number,
  height: number,
  target?: number,
  fixedCols?: number,
): GridPlan | null {
  const W = width - TILE_PAD * 2;
  const H = height - TILE_PAD * 2;
  if (W < 16 || H < 16) return null;
  const aim = target ?? (fixedCols ? (W - (fixedCols - 1) * TILE_GAP) / fixedCols : clamp(W / 14, 56, 140));
  let best: (GridPlan & { score: number }) | null = null;
  const colsFrom = fixedCols ?? 2;
  const colsTo = fixedCols ?? PLAN_COLS_MAX;
  for (let cols = colsFrom; cols <= colsTo; cols++) {
    // With a fixed column count the horizontal gap may open a little more, so the rows still fill the height.
    const loW = (W - (cols - 1) * (fixedCols ? PLAN_GAP_MAX_FIXED : PLAN_GAP_MAX)) / cols;
    const hiW = (W - (cols - 1) * PLAN_GAP_MIN) / cols;
    for (let rows = 2; rows <= PLAN_ROWS_MAX; rows++) {
      const loH = (H - (rows - 1) * PLAN_GAP_MAX) / rows;
      const hiH = (H - (rows - 1) * PLAN_GAP_MIN) / rows;
      const lo = Math.max(loW, loH);
      const hi = Math.min(hiW, hiH);
      if (lo > hi || hi <= 0) continue;
      const s = clamp(aim, lo, hi);
      const gapX = (W - cols * s) / (cols - 1);
      const gapY = (H - rows * s) / (rows - 1);
      const score =
        Math.abs(s - aim) / aim + 0.25 * (Math.abs(gapX - TILE_GAP) + Math.abs(gapY - TILE_GAP));
      if (!best || score < best.score) best = { cols, rows, gapX, gapY, score };
    }
  }
  return best ? { cols: best.cols, rows: best.rows, gapX: best.gapX, gapY: best.gapY } : null;
}
