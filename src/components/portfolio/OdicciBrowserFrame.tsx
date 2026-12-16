import { ChevronDown, Moon, Sun } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { CrcleScreenToolbar, DemoToolbar } from "@/components/portfolio/CrcleDemoToolbar";
import { useOdicciMobileLayout } from "@/components/portfolio/OdicciMobileLayout";
import { cn } from "@/lib/utils";

/** Figma Odicci onboarding viewport (65:94009 and siblings). */
export const ODICCI_FRAME_W = 1512;
export const ODICCI_FRAME_H = 982;
/** Desktop browser shell width (`max-w-[980px]`). Mobile renders this layout and scales it. */
export const ODICCI_DESKTOP_FRAME_W = 980;
/** Inset kept clear around the scaled mobile prototype (top, bottom, left, right). */
const MOBILE_FIT_INSET_PX = 12;

const FONT = "Poppins, ui-sans-serif, system-ui, sans-serif";
const ACCENT = "#FF5126";

type Theme = "dark" | "light";

/**
 * Mobile: the desktop-width layout is scaled with `transform` (never CSS zoom) to fit the card width
 * minus the inset. The outer box takes the scaled height so nothing below overlaps.
 */
function useMobileFitFrame(enabled: boolean) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height: number }>({ scale: 0, height: 0 });

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!enabled || !outer || !inner) return;

    const measure = () => {
      const available = outer.clientWidth - MOBILE_FIT_INSET_PX * 2;
      const scale = Math.max(0, available / ODICCI_DESKTOP_FRAME_W);
      // offsetHeight is the layout height, so it ignores the transform.
      const height = inner.offsetHeight * scale + MOBILE_FIT_INSET_PX * 2;
      setFit((prev) => (prev.scale === scale && prev.height === height ? prev : { scale, height }));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [enabled]);

  return { outerRef, innerRef, scale: fit.scale, height: fit.height };
}

interface OdicciBrowserFrameProps {
  tabLabel: string;
  stepLabel?: string;
  url: string;
  canvasClassName?: string;
  theme?: Theme;
  onToggleTheme?: () => void;
  showThemeToggle?: boolean;
  toolbarExtra?: ReactNode;
  stageRef?: RefObject<HTMLDivElement | null>;
  onStagePointerDown?: () => void;
  demo?: {
    playing: boolean;
    codeOn: boolean;
    onPlay: () => void;
    onDesign: () => void;
    onCode: () => void;
  };
  /** Mobile embed — hover the browser shell to arm PhoneDevInspection (same as CRCLE preview card). */
  prototypeDevHover?: {
    onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
    onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
    onPointerUp?: (event: PointerEvent<HTMLElement>) => void;
  };
  children: ReactNode;
}

/**
 * Shared carousel shell for every Odicci tab:
 * browser chrome + fixed 1512×982 artboard scaled uniformly (object-fit: contain).
 */
export function OdicciBrowserFrame({
  tabLabel,
  stepLabel = "V2",
  url,
  canvasClassName = "bg-[#ffe4e4]",
  theme = "dark",
  onToggleTheme,
  showThemeToggle = true,
  toolbarExtra,
  stageRef: stageRefProp,
  onStagePointerDown,
  demo,
  prototypeDevHover,
  children,
}: OdicciBrowserFrameProps) {
  const mobileLayout = useOdicciMobileLayout();
  const embed = mobileLayout?.embed ?? false;
  const toolbarBelow = mobileLayout?.toolbarBelow ?? false;
  const fallbackStageRef = useRef<HTMLDivElement>(null);
  const stageRef = stageRefProp ?? fallbackStageRef;
  const [scale, setScale] = useState(1);
  const fit = useMobileFitFrame(embed);
  const isDark = theme === "dark";

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      // Layout size, not getBoundingClientRect: the mobile frame sits inside a scale transform.
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (width < 2 || height < 2) return;
      setScale(Math.min(width / ODICCI_FRAME_W, height / ODICCI_FRAME_H));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [embed]);

  const toolbar = demo ? (
    <DemoToolbar
      playing={demo.playing}
      codeOn={demo.codeOn}
      onPlay={demo.onPlay}
      onDesign={demo.onDesign}
      onCode={demo.onCode}
      className={embed ? "mt-0" : "mb-3"}
    />
  ) : (
    <CrcleScreenToolbar className={embed ? "mt-0" : "mb-3"} />
  );

  const browserShell = (
    <div
      {...(embed ? prototypeDevHover : {})}
      className={cn(
        "odicci-browser-frame-shell relative w-full min-w-0 overflow-hidden bg-white",
        "rounded-2xl border border-white/10 shadow-2xl shadow-black/40",
      )}
      style={{ fontFamily: FONT }}
    >
      {/* Title bar */}
      <div className="flex h-10 min-w-0 items-center border-b border-zinc-200 bg-white px-4">
        <div className="flex shrink-0 items-center gap-[5px]">
          <span className="size-3 rounded-full bg-[#FF5F57] shadow-inner" />
          <span className="size-3 rounded-full bg-[#FEBC2E] shadow-inner" />
          <span className="size-3 rounded-full bg-[#28C840] shadow-inner" />
        </div>
        <div className="flex h-full min-w-0 flex-1 items-end pl-5">
          <div className="flex min-w-0 items-center gap-2 rounded-t-lg border-x border-t border-zinc-200 bg-zinc-100 h-8 px-3.5">
            <span className="size-3.5 rounded-full" style={{ background: ACCENT }} />
            <span className="min-w-0 truncate text-[12px] font-medium tracking-tight text-zinc-900">
              {tabLabel}
            </span>
            <span className="ml-1 shrink-0 text-[10px] text-zinc-500">✕</span>
          </div>
          <span className="flex size-7 shrink-0 items-center justify-center text-base leading-none text-zinc-800">
            +
          </span>
        </div>
        <div className="shrink-0 tabular-nums text-[11px] text-zinc-500">{stepLabel}</div>
      </div>

      {/* Toolbar */}
      <div className="odicci-browser-frame-nav flex h-11 min-w-0 items-center gap-2 border-b border-zinc-200 bg-white px-3">
        <ChevronDown className="size-4 shrink-0 rotate-90 text-zinc-400" />
        <ChevronDown className="size-4 shrink-0 -rotate-90 text-zinc-900" />
        {toolbarExtra}
        <div className="flex h-[30px] min-w-0 flex-1 basis-0 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-100 px-3">
          <span className="min-w-0 truncate text-[13px] tracking-tight text-zinc-500">{url}</span>
        </div>
        {/* Flex 0.25 : 1 → address bar uses 80% of free toolbar width */}
        <span aria-hidden className="min-w-0 shrink flex-[0.25] basis-0" />
        <span className="shrink-0 text-base leading-none tracking-widest text-zinc-500">···</span>
        {showThemeToggle && onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex size-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        )}
      </div>

      {/* Viewport — aspect locked to Figma; children designed at 1512×982 */}
      <div
        ref={stageRef}
        onPointerDownCapture={onStagePointerDown}
        className={`relative aspect-[1512/982] w-full overflow-hidden ${canvasClassName}`}
      >
        <div
          className="absolute left-1/2 top-1/2 origin-center"
          style={{
            width: ODICCI_FRAME_W,
            height: ODICCI_FRAME_H,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );

  const frameRoot = (
    <div
      ref={embed ? fit.innerRef : undefined}
      className={cn(
        "odicci-browser-frame-root flex w-full min-w-0 flex-col",
        "max-w-[980px] items-center",
      )}
    >
      {!embed && !toolbarBelow ? toolbar : null}
      {browserShell}
      {!embed && toolbarBelow ? toolbar : null}
    </div>
  );

  if (!embed) return frameRoot;

  // Mobile: only the browser shell is scaled. The toolbar sits below at its natural CRCLE size.
  return (
    <div ref={fit.outerRef} className="flex w-full min-w-0 flex-col">
      <div className="relative w-full min-w-0" style={{ height: fit.height || undefined }}>
        <div
          className="absolute"
          style={{
            left: MOBILE_FIT_INSET_PX,
            top: MOBILE_FIT_INSET_PX,
            width: ODICCI_DESKTOP_FRAME_W,
            transform: `scale(${fit.scale})`,
            transformOrigin: "top left",
          }}
        >
          {frameRoot}
        </div>
      </div>
      <div className="flex w-full min-w-0 justify-center">{toolbar}</div>
    </div>
  );
}
