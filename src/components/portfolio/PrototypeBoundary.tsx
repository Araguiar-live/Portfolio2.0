import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DesignFileDotGrid } from "@/components/portfolio/firstDesign/DesignFileDotGrid";

/** Time the frosted overlay stays up after a prototype mounts, so the first heavy frames are hidden. */
const SETTLE_MS = 350;

/** How long a lazy prototype may take to load before its placeholder shows a message instead. */
export const PROTOTYPE_TIMEOUT_MS = 12000;

/** Spinner spokes (Figma 3124:4030). */
const SPOKES = Array.from({ length: 8 }, (_, i) => i);

function Spinner() {
  return (
    <span className="relative block size-6" aria-hidden>
      {SPOKES.map((i) => (
        <span
          key={i}
          className="absolute left-1/2 top-0 h-[7px] w-[2px] origin-[50%_12px] -translate-x-1/2 rounded-full bg-zinc-500 motion-safe:animate-pulse"
          style={{
            transform: `translateX(-50%) rotate(${i * 45}deg)`,
            opacity: 0.25 + (i / SPOKES.length) * 0.75,
            animationDelay: `${(i * 120) % 960}ms`,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Frosted backdrop with a centred spinner. The blur is small on purpose: large backdrop-filter
 * radii are the expensive part on mobile Safari.
 */
function FrostedOverlay({ visible, label }: { visible: boolean; label: string }) {
  return (
    <div
      role={visible ? "status" : undefined}
      aria-label={visible ? label : undefined}
      aria-hidden={!visible}
      className={`absolute inset-0 z-10 flex items-center justify-center bg-white/55 backdrop-blur-[6px] transition-opacity duration-300 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {visible ? <Spinner /> : null}
    </div>
  );
}

/**
 * Shared frame for every placeholder: the Figma dot grid (static, no pointer glow) under one
 * frosted layer. It fills its parent, so the parent's size sets the footprint.
 */
function PrototypeFrame({
  children,
  className = "",
  role,
  label,
}: {
  children?: ReactNode;
  className?: string;
  role?: "status" | "alert";
  label?: string;
}) {
  return (
    <div
      role={role}
      aria-label={label}
      className={`relative flex h-full w-full overflow-hidden rounded-[14px] ${className}`}
    >
      <DesignFileDotGrid static tone="light" />
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/55 px-6 text-center backdrop-blur-[6px]">
        {children}
      </div>
    </div>
  );
}

/**
 * Loading state for a prototype or screen that is not mounted yet. It fills its parent, so the
 * parent's size decides the footprint and nothing shifts when the real content arrives.
 *
 * With `timeoutMs` (used for Suspense fallbacks), a chunk that never arrives turns the spinner into
 * a static message instead of spinning forever.
 */
export function PrototypeLoadingState({
  className = "",
  timeoutMs,
}: {
  className?: string;
  timeoutMs?: number;
}) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!timeoutMs) return;
    const timer = window.setTimeout(() => setTimedOut(true), timeoutMs);
    return () => window.clearTimeout(timer);
  }, [timeoutMs]);

  if (timedOut) {
    return (
      <PrototypeFrame role="alert" className={className}>
        <p className="text-[12px] text-zinc-600">Preview took too long to load. Refresh the page to try again.</p>
      </PrototypeFrame>
    );
  }

  return (
    <PrototypeFrame role="status" label="Loading prototype" className={className}>
      <Spinner />
    </PrototypeFrame>
  );
}

type BoundaryProps = {
  children: ReactNode;
  /** Name used in the console when a boundary catches an error. */
  name: string;
  /** When this value changes, a previous error is cleared (e.g. the active tab). */
  resetKey?: unknown;
  /** Shown instead of the children after an error. Defaults to the static frame with a message. */
  fallback?: ReactNode;
};

type BoundaryState = { error: Error | null; resetKey: unknown };

/**
 * Keeps one prototype or case-study section from taking the whole mobile page down. Errors from
 * lazy chunks (failed loads) are caught too. The fallback keeps the same footprint as the frame.
 */
export class PrototypeErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(props: BoundaryProps, state: BoundaryState): Partial<BoundaryState> | null {
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey };
    return null;
  }

  componentDidCatch(error: Error) {
    console.error(`[prototype:${this.props.name}]`, error);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <PrototypeFrame role="alert" className="min-h-[160px]">
            <p className="text-[12px] text-zinc-600">Preview paused. Refresh the page to try again.</p>
          </PrototypeFrame>
        )
      );
    }
    return this.props.children;
  }
}

type MountProps = {
  children: ReactNode;
  /**
   * Height before the content has been measured, from the wrapper width. Once the content has
   * mounted, its measured height is kept, so remounts do not change the footprint.
   */
  placeholderHeight?: (width: number) => number;
  /** Fill the parent (height 100%) instead of sizing from the content. */
  fill?: boolean;
  /** Mount/unmount margin around the viewport. */
  rootMargin?: string;
};

/**
 * Mounts its children only while they are on or near screen, so off-screen demo and animation
 * loops stop. While the content mounts it sits under a frosted loading overlay for SETTLE_MS.
 * The wrapper keeps the same footprint in every state.
 */
export function MountWhenVisible({
  children,
  placeholderHeight,
  fill = false,
  rootMargin = "320px 0px",
}: MountProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // Always start unmounted so server and client render the same markup (no hydration mismatch).
  const [visible, setVisible] = useState(false);
  const [settling, setSettling] = useState(false);
  const [width, setWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSettling(true);
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSettling(true);
        setVisible(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  // Drop the overlay once the content has had a couple of frames to paint.
  useEffect(() => {
    if (!visible || !settling) return;
    let raf = 0;
    let timer = 0;
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        timer = window.setTimeout(() => setSettling(false), SETTLE_MS);
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [visible, settling]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || !visible) return;
    const measure = () => {
      const h = el.offsetHeight;
      if (h > 0) setContentHeight(h);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  // Never drop below the placeholder: a Suspense fallback measured while loading must not shrink
  // the footprint, or the page jumps again when the real content arrives.
  const placeholder = placeholderHeight && width > 0 ? placeholderHeight(width) : 0;
  const height = Math.max(contentHeight ?? 0, placeholder) || undefined;

  if (fill) {
    return (
      <div ref={wrapRef} className="relative h-full w-full min-w-0">
        {visible ? children : <PrototypeLoadingState />}
        {visible ? <FrostedOverlay visible={settling} label="Loading prototype" /> : null}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative w-full min-w-0" style={height ? { height } : undefined}>
      {visible ? (
        <div ref={contentRef} className="w-full min-w-0">
          {children}
        </div>
      ) : (
        <PrototypeLoadingState />
      )}
      {visible ? <FrostedOverlay visible={settling} label="Loading prototype" /> : null}
    </div>
  );
}
