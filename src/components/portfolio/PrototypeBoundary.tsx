import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Spinner spokes for the loading state (Figma 3124:4030). */
const SPOKES = Array.from({ length: 8 }, (_, i) => i);

/**
 * Neutral loading state for a prototype or screen that is not mounted yet. Fills its parent,
 * so the parent's size decides the footprint and nothing shifts when the real content arrives.
 */
export function PrototypeLoadingState({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading prototype"
      className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#f4f4f5] ${className}`}
    >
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
    </div>
  );
}

type BoundaryProps = {
  children: ReactNode;
  /** Name used in the console when a boundary catches an error. */
  name: string;
  /** When this value changes, a previous error is cleared (e.g. the active tab). */
  resetKey?: unknown;
  /** Shown instead of the children after an error. Defaults to a quiet message in the same box. */
  fallback?: ReactNode;
};

type BoundaryState = { error: Error | null; resetKey: unknown };

/**
 * Keeps one prototype or case-study section from taking the whole mobile page down. Errors from
 * lazy chunks (failed loads) are caught too.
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
          <div
            role="alert"
            className="flex min-h-[160px] w-full items-center justify-center rounded-[14px] border border-zinc-200 bg-[#f4f4f5] px-4 text-center text-[12px] text-zinc-500"
          >
            This preview couldn&apos;t load. Refresh the page to try again.
          </div>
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
 * Mounts its children only while they are on or near screen. Off-screen prototypes unmount, so
 * their animation and demo loops stop. The wrapper keeps the same footprint in both states.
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
  const [width, setWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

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
      <div ref={wrapRef} className="h-full w-full min-w-0">
        {visible ? children : <PrototypeLoadingState />}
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
    </div>
  );
}
