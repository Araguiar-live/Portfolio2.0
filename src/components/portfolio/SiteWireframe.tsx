import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import windowControls from "@/assets/portfolio/window-controls.svg";
import logoIcon from "@/assets/portfolio/logo-icon.svg";
import statusInfo from "@/assets/portfolio/status-info.svg";
import { DesignLabBackdrop } from "@/components/portfolio/DesignLabBackdrop";
import { heroGridPlan, PHONE_CELL_TARGET, type GridPlan } from "@/components/portfolio/tileGridPlan";

/**
 * Exact Figma site-wireframe structure (530:151045 / 552:158232):
 *
 *   [bg #f3f4f6]
 *   ├─ jenga cell band          (1258×630)
 *   ├─ browser plate            (1258×800, UNDER the cells — not over them)
 *   └─ absolute content overlay (header + projects card)
 *
 * Closed canvas: 1262×847 (clips the tall browser plate)
 * Open canvas:   1262×1522 (reveals more browser; overlay scrolls)
 */

export const SITE_WIREFRAME_W = 1262;
export const SITE_WIREFRAME_H_COLLAPSED = 847;
export const SITE_WIREFRAME_H_EXPANDED = 1522;

const CELL_BAND_W = 1258;
const CELL_BAND_H = 630;
/** Jenga grid: 14 columns × 7 rows of cells, 2px gaps. */
export const BAND_COLS = 14;
export const BAND_ROWS = 7;
const BROWSER_PLATE_W = 1258;
const BROWSER_PLATE_H = 800;

export const WIREFRAME_PEEK_BOTTOM = 2;

type Mark = "dot" | "none" | "house" | "modules" | "modules-tall" | "modules-l" | "modules-grid";

/** Soft chip fill — lighter than #d1d5db so the band reads airier */
const MARK = "bg-[#e5e7eb]";
const MARK_SOFT = "bg-[#eceff3]";
const MARK_HERO = "bg-[#d1d5db33]";

type TileTone = "light" | "hero";

function HouseMark({ soft = false, hero = false }: { soft?: boolean; hero?: boolean }) {
  const chip = hero ? MARK_HERO : soft ? MARK_SOFT : MARK;
  return (
    <div className="flex w-4 flex-col items-center" aria-hidden>
      <div className={`mb-[-2px] size-1.5 rounded-[1px] ${chip}`} />
      <div className="flex gap-1">
        <div className={`size-1.5 rounded-[1px] ${chip}`} />
        <div className={`size-1.5 rounded-[1px] ${chip}`} />
      </div>
    </div>
  );
}

function ModulesMark({
  tall = false,
  soft = false,
  hero = false,
}: {
  tall?: boolean;
  soft?: boolean;
  hero?: boolean;
}) {
  const chip = hero ? MARK_HERO : soft ? MARK_SOFT : MARK;
  return (
    <div
      className={
        tall ? "inline-grid grid-cols-2 grid-rows-3 gap-0.5" : "grid size-3.5 grid-cols-2 gap-0.5"
      }
      aria-hidden
    >
      {Array.from({ length: tall ? 6 : 4 }, (_, i) => (
        <div key={i} className={`size-1.5 rounded-[1px] ${chip}`} />
      ))}
    </div>
  );
}

/** Figma 613:1387 — inverted-L of four chips */
function ModulesLMark({ soft = false, hero = false }: { soft?: boolean; hero?: boolean }) {
  const chip = hero ? MARK_HERO : soft ? MARK_SOFT : MARK;
  return (
    <div
      className="inline-grid shrink-0 gap-0.5"
      style={{
        gridTemplateColumns: "repeat(3, max-content)",
        gridTemplateRows: "max-content max-content",
      }}
      aria-hidden
    >
      <div className={`size-1.5 rounded-[1px] ${chip}`} />
      <div className={`size-1.5 rounded-[1px] ${chip}`} />
      <div className={`size-1.5 rounded-[1px] ${chip}`} />
      <div className={`col-start-1 size-1.5 rounded-[1px] ${chip}`} />
    </div>
  );
}

/** Figma 613:1393 — 3×3 chip grid */
function ModulesGridMark({ soft = false, hero = false }: { soft?: boolean; hero?: boolean }) {
  const chip = hero ? MARK_HERO : soft ? MARK_SOFT : MARK;
  return (
    <div className="inline-grid grid-cols-3 gap-0.5" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className={`size-1.5 rounded-[1px] ${chip}`} />
      ))}
    </div>
  );
}

function Tile({
  mark = "dot",
  className = "",
  style,
  tone = "light",
  dim = false,
}: {
  mark?: Mark;
  className?: string;
  style?: CSSProperties;
  tone?: TileTone;
  dim?: boolean | "mid";
}) {
  const hero = tone === "hero";
  const fill = hero
    ? dim === "mid"
      ? "bg-[#ffffff12]"
      : dim
        ? "bg-[#ffffff0d]"
        : "bg-[#ffffff1a]"
    : "bg-white";
  return (
    <div
      data-wire-tile=""
      className={"relative flex items-center justify-center rounded-[12px] " + fill + " " + className}
      style={style}
    >
      {mark === "none" ? null : mark === "house" ? (
        <HouseMark hero={hero} />
      ) : mark === "modules" || mark === "modules-tall" ? (
        <ModulesMark tall={mark === "modules-tall"} soft={mark === "modules"} hero={hero} />
      ) : mark === "modules-l" ? (
        <ModulesLMark soft hero={hero} />
      ) : mark === "modules-grid" ? (
        <ModulesGridMark soft hero={hero} />
      ) : (
        <span className={`size-1 rounded-full ${hero ? MARK_HERO : MARK_SOFT}`} />
      )}
    </div>
  );
}

/** One cell of the 14-column jenga, placed on explicit grid lines (1-based). */
function GridTile({
  column,
  row,
  columnSpan = 1,
  rowSpan = 1,
  mark = "dot",
  tone = "light",
  dim = false,
}: {
  column: number;
  row: number;
  columnSpan?: number;
  rowSpan?: number;
  mark?: Mark;
  tone?: TileTone;
  dim?: boolean | "mid";
}) {
  return (
    <Tile
      mark={mark}
      tone={tone}
      dim={dim}
      className="min-h-0 min-w-0"
      style={{
        gridColumn: `${column} / span ${columnSpan}`,
        gridRow: `${row} / span ${rowSpan}`,
      }}
    />
  );
}

/** A run of 1-wide tiles starting at `column` on `row`. `marks` and `dims` are indexed within the run. */
function GridTileRun({
  row,
  column,
  count,
  marks,
  dims,
  tone = "light",
}: {
  row: number;
  column: number;
  count: number;
  marks?: Partial<Record<number, Mark>>;
  dims?: Partial<Record<number, boolean | "mid">>;
  tone?: TileTone;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <GridTile
          key={`${row}-${column + i}`}
          row={row}
          column={column + i}
          mark={marks?.[i] ?? "dot"}
          dim={dims?.[i] ?? false}
          tone={tone}
        />
      ))}
    </>
  );
}

/**
 * Figma 530:151777 — 14 columns × 7 authored rows (88, 88, 88, 90, 88, 88, 88).
 * One shared CSS grid keeps every seam on the same lines. Nested flex groups
 * drifted by a few pixels, so the top row stopped meeting the rows under it.
 * Marks stay in their cells. Nothing is moved after paint.
 */
export function JengaCellBand({
  tone = "light",
  cellSize,
  className = "",
}: {
  tone?: TileTone;
  /**
   * Hero only: square cell size in px. The band is sized from it (14 columns × 7 rows, 2px gaps),
   * so every cell stays square at any screen size. Omit it for the Figma 1258:630 ratio.
   */
  cellSize?: number;
  className?: string;
}) {
  const hero = tone === "hero";
  return (
    <div
      className={`relative grid shrink-0 gap-[2px] ${className}`}
      style={{
        ...(cellSize !== undefined
          ? {
              width: BAND_COLS * cellSize + (BAND_COLS - 1) * 2,
              height: BAND_ROWS * cellSize + (BAND_ROWS - 1) * 2,
            }
          : { width: "100%", aspectRatio: `${CELL_BAND_W} / ${CELL_BAND_H}` }),
        gridTemplateColumns: `repeat(${BAND_COLS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${BAND_ROWS}, minmax(0, 1fr))`,
      }}
    >
      {/* Row 1 — 14 × 1 */}
      <GridTileRun
        row={1}
        column={1}
        count={14}
        tone={tone}
        dims={hero ? { 8: true } : undefined}
        marks={{
          0: "house",
          2: "none",
          4: "none",
          5: "modules-grid",
          7: "none",
          9: "none",
          11: "modules-l",
          13: "none",
        }}
      />

      {/* Upper 178: 7 | tall (1 col, rows 2–3) | 5. Right tower (col 14) spans rows 2–4. */}
      <GridTileRun row={2} column={1} count={7} tone={tone} marks={{ 1: "none", 3: "modules-tall", 5: "none" }} />
      <GridTileRun
        row={3}
        column={1}
        count={7}
        tone={tone}
        marks={{ 0: "none", 2: "none", 4: "modules-l", 6: "none" }}
      />
      <GridTile tone={tone} dim={hero ? "mid" : false} mark="none" column={8} row={2} rowSpan={2} />
      <GridTileRun row={2} column={9} count={5} tone={tone} marks={{ 0: "none", 3: "house" }} />
      <GridTileRun
        row={3}
        column={9}
        count={5}
        tone={tone}
        marks={{ 1: "none", 2: "modules-l", 4: "none" }}
      />
      <GridTile tone={tone} mark="none" column={14} row={2} rowSpan={3} />

      {/* Lower 90: 4 | wide (2 cols) | 7 */}
      <GridTileRun row={4} column={1} count={4} tone={tone} marks={{ 0: "none", 2: "modules-grid" }} />
      <GridTile tone={tone} mark="none" column={5} row={4} columnSpan={2} />
      <GridTileRun
        row={4}
        column={7}
        count={7}
        tone={tone}
        marks={{ 1: "none", 3: "none", 5: "modules-grid", 6: "none" }}
      />

      {/* Lower band row 5 — 14 × 1 */}
      <GridTileRun
        row={5}
        column={1}
        count={14}
        tone={tone}
        dims={hero ? { 11: "mid" } : undefined}
        marks={{
          1: "none",
          3: "modules-l",
          5: "none",
          7: "none",
          9: "modules-grid",
          11: "none",
          12: "none",
        }}
      />

      {/* Row 6: wide (2 cols) | 12 */}
      <GridTile tone={tone} mark="none" column={1} row={6} columnSpan={2} />
      <GridTileRun
        row={6}
        column={3}
        count={12}
        tone={tone}
        marks={{ 1: "modules", 3: "none", 5: "none", 8: "none", 10: "modules-grid" }}
      />

      {/* Row 7 — 14 × 1 */}
      <GridTileRun
        row={7}
        column={1}
        count={14}
        tone={tone}
        dims={hero ? { 4: true } : undefined}
        marks={{
          0: "none",
          2: "modules-grid",
          4: "none",
          6: "none",
          8: "modules-l",
          10: "none",
          13: "none",
        }}
      />
    </div>
  );
}

/** Deterministic hero marks so a generated grid keeps the same look on every reload. */
function heroMarkAt(r: number, c: number): Mark {
  const k = (r * 7 + c * 13 + ((r * c) % 5)) % 17;
  if (k === 0) return "modules-grid";
  if (k === 4) return "modules-l";
  if (k === 9) return "house";
  if (k === 3 || k === 12) return "none";
  return "dot";
}

/**
 * Phones: a square-cell tile field sized to the frame (about the stage's 78px cells), filling it
 * exactly with 2px gaps and 4px corners. Measures its own box, so it follows the stage height.
 */
export function PhoneTileField({
  tone = "light",
  className = "",
}: {
  tone?: TileTone;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<GridPlan | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const next = heroGridPlan(el.clientWidth, el.clientHeight, PHONE_CELL_TARGET);
      setPlan((prev) =>
        prev &&
        next &&
        prev.cols === next.cols &&
        prev.rows === next.rows &&
        Math.abs(prev.gapX - next.gapX) < 0.01 &&
        Math.abs(prev.gapY - next.gapY) < 0.01
          ? prev
          : next,
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className={`absolute inset-0 overflow-hidden [&_[data-wire-tile]]:rounded-[8.76px] ${className}`}
    >
      {plan ? (
        <div className="absolute inset-[2px]">
          <HeroTileField
            cols={plan.cols}
            rows={plan.rows}
            gapX={plan.gapX}
            gapY={plan.gapY}
            tone={tone}
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Hero pattern: a cols × rows grid of square cells that fills its frame exactly. The grid is solved
 * per screen (see InteractiveHero), so it has no margins and no stretching.
 */
export function HeroTileField({
  cols,
  rows,
  gapX,
  gapY,
  tone = "hero",
}: {
  cols: number;
  rows: number;
  gapX: number;
  gapY: number;
  tone?: TileTone;
}) {
  const tiles: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dim: boolean | "mid" = (r * 3 + c * 5) % 11 === 0 ? true : (r + c) % 13 === 0 ? "mid" : false;
      tiles.push(
        <Tile
          key={`${r}-${c}`}
          tone={tone}
          mark={heroMarkAt(r, c)}
          dim={dim}
          className="min-h-0 min-w-0"
        />,
      );
    }
  }
  return (
    <div
      className="relative grid h-full w-full"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        columnGap: `${gapX}px`,
        rowGap: `${gapY}px`,
      }}
    >
      {tiles}
    </div>
  );
}

function WireframeBrowserShell() {
  return (
    <div className="flex size-full flex-col overflow-hidden rounded-[12px] border border-[#d1d5db] bg-white">
      <div className="flex h-[7.22%] min-h-[36px] shrink-0 items-center justify-between border-b border-[#e5e7eb] px-5">
        <img src={windowControls} alt="" className="h-2.5 w-[42px]" width={42} height={10} />
        <div className="mx-4 hidden max-w-[480px] flex-1 items-center justify-center rounded-md border border-[#e5e7eb] bg-[#f3f4f6] px-4 py-1.5 sm:flex">
          <span className="truncate font-mono text-[11px] text-[#9ca3af]">
            https://scraping-wireframe-tool.internal
          </span>
        </div>
        <div className="hidden w-[60px] sm:block" />
      </div>

      <div className="flex h-[8.47%] min-h-[40px] shrink-0 items-center justify-between border-b border-[#e5e7eb] px-8">
        <div className="flex items-center gap-2 rounded-md border border-[#d1d5db] px-3 py-1.5">
          <img src={logoIcon} alt="" className="size-3.5" width={14} height={14} />
          <span className="text-xs font-bold text-[#1f2937]">Logo</span>
        </div>
        <div className="hidden rounded-md border border-[#e5e7eb] bg-[#f3f4f6] px-4 py-1.5 sm:block">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">
            Navigation
          </span>
        </div>
        <div className="rounded-md border border-[#d1d5db] bg-[#f3f4f6] px-4 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">
            Button
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-8 overflow-hidden p-8">
        <div className="flex w-[40.7%] max-w-[480px] shrink-0 flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-12 rounded-[3px] bg-[#ff5126]" />
            <div className="h-1.5 w-20 rounded-[3px] bg-[#e5e7eb]" />
          </div>
          <div className="flex flex-col gap-5 rounded-[12px] border border-[#d1d5db] p-6">
            <div className="flex gap-3">
              <div className="size-8 shrink-0 rounded-2xl border border-[#e5e7eb] bg-[#f3f4f6]" />
              <div className="flex flex-1 flex-col gap-1.5 pt-0.5">
                <div className="h-2.5 w-[60%] rounded-[5px] bg-[#6b7280]" />
                <div className="h-1.5 w-[35%] rounded-[3px] bg-[#e5e7eb]" />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex h-8 flex-1 items-center rounded-md border border-[#e5e7eb] bg-[#f3f4f6] px-3">
                <div className="h-2 w-16 rounded bg-[#e5e7eb]" />
              </div>
              <div className="flex h-8 flex-1 items-center rounded-md border border-[#e5e7eb] bg-[#f3f4f6] px-3">
                <div className="h-2 w-20 rounded bg-[#e5e7eb]" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-2 w-full rounded bg-[#e5e7eb]" />
              <div className="h-2 w-full rounded bg-[#e5e7eb]" />
              <div className="h-2 w-[55%] rounded bg-[#e5e7eb]" />
            </div>
          </div>
          <div className="w-fit rounded-full border border-[#e5e7eb] bg-[#f3f4f6] px-4 py-2">
            <div className="h-2 w-[60px] rounded bg-[#e5e7eb]" />
          </div>
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-[#d1d5db] bg-[#f3f4f6]">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#e5e7eb] bg-white px-5">
            <img src={windowControls} alt="" className="h-2.5 w-[42px]" width={42} height={10} />
            <span className="font-mono text-[11px] font-bold text-[#6b7280]">[ ..JSON ]</span>
          </div>
          <div className="flex min-h-0 flex-1 gap-4 overflow-hidden bg-white p-6 font-mono text-xs leading-relaxed">
            <div className="flex w-5 shrink-0 flex-col gap-2.5 text-right text-[#9ca3af]">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>
            <div className="min-w-0 flex-1 space-y-2.5 overflow-hidden text-[#999]">
              <p>{"{"}</p>
              <p className="truncate whitespace-pre">{`  "url": "https://example.com",`}</p>
              <p className="truncate whitespace-pre">{`  "markdown": "- G*!aazg ?*aZt9d...",`}</p>
              <p className="truncate whitespace-pre">{`  "json": { "title": "Gui-e", "docs": "..." },`}</p>
              <p className="truncate whitespace-pre">{`  "screenshot": "@tzz=://!97m@=ez-o?-z9-?.png"`}</p>
              <p>{"}"}</p>
            </div>
          </div>
          <div className="flex h-[68px] shrink-0 items-center justify-between border-t border-[#e5e7eb] bg-[#f3f4f6] px-6">
            <img src={statusInfo} alt="" className="h-2 w-[136px]" width={136} height={8} />
            <div className="rounded-lg border border-[#d1d5db] bg-white px-4 py-2.5">
              <span className="font-mono text-[11px] font-bold text-[#1f2937]">Sc*ping...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Figma 532:35527 — browser plate sits BELOW the cell band in the column stack.
 * Aspect 1258×800 with ~40px padding → inner window fills the plate.
 */
function BrowserPlate() {
  return (
    <div
      className="relative flex w-full shrink-0 items-stretch justify-center rounded-[12px] bg-white p-[3.18%]"
      style={{ aspectRatio: `${BROWSER_PLATE_W} / ${BROWSER_PLATE_H}` }}
    >
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <WireframeBrowserShell />
      </div>
    </div>
  );
}

/**
 * Full Figma stage: cells → browser plate (under pattern) → content overlay.
 * Closed: exact 1262×847 aspect.
 * Open: height follows accordion content; bottom seam to marquee is a sibling
 * 2px spacer in index (not padding here — padding was visually collapsing).
 */
export function WireframeStage({
  expanded,
  fillTiles = false,
  designLab = false,
  decorations,
  children,
  className,
}: {
  expanded: boolean;
  /** Repeat the Figma tile field down the page instead of one band plus a flat fill. */
  fillTiles?: boolean;
  /** Replace the wireframe field with the design-lab wash and drifting dot clouds. */
  designLab?: boolean;
  decorations?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const expandedStage =
    fillTiles
      ? "wireframe-stage relative w-full overflow-visible bg-[#f3f4f6] pb-0 pt-[96px]"
      : "wireframe-stage relative w-full overflow-x-hidden bg-[#f3f4f6] pb-0 pt-[96px]";
  const labClass = designLab ? " wireframe-stage-design-lab" : "";

  return (
    <div
      className={
        expanded
          ? `${expandedStage}${labClass}${className ? ` ${className}` : ""}`
          : `wireframe-stage wireframe-stage-closed relative aspect-[1262/847] w-full overflow-hidden bg-[#f3f4f6] max-md:z-10 max-md:aspect-auto max-md:min-h-[100dvh] max-md:overflow-x-hidden max-sm:overflow-visible${labClass}`
      }
    >
        {/*
        Background fills the full stage (including expanded top padding).
        Cell band + browser plate stay top-aligned; solid #f3f4f6 covers the rest.
        A project page repeats the tile band so the field continues under the folder.
        Design mode swaps that field for the lab wash and dotted clouds.
      */}
      {designLab ? (
        <DesignLabBackdrop />
      ) : (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f3f4f6] ${fillTiles ? "" : "max-md:hidden"}`}
        >
          {/* Phones: whole bands that fit the stage width and height, no crops. */}
          <PhoneTileField tone="light" className="sm:hidden" />
          <div className="absolute inset-x-0 top-0 flex w-full flex-col gap-[2px] p-[2px] max-sm:hidden">
            {fillTiles ? (
              Array.from({ length: 6 }, (_, i) => <JengaCellBand key={i} />)
            ) : (
              <>
                <JengaCellBand />
                <div className="contents max-sm:hidden">
                  <BrowserPlate />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Content overlay — Figma 530:151856 */}
      {expanded ? (
        <div className="wireframe-stage-expanded-content pointer-events-none relative z-10 w-full min-h-0">{children}</div>
      ) : (
        <div className="wireframe-stage-content pointer-events-none absolute inset-0 z-10 overflow-hidden max-md:relative max-md:inset-auto max-md:overflow-visible">
          {children}
        </div>
      )}
      {decorations ? (
        <div className="wireframe-stage-deco pointer-events-none absolute inset-0 z-[1] overflow-visible">
          {decorations}
        </div>
      ) : null}
    </div>
  );
}
