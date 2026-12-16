import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { MountWhenVisible } from "@/components/portfolio/PrototypeBoundary";
import { FirstDesignMobileInspectorOverlay } from "@/components/portfolio/firstDesign/FirstDesignMobileInspectorOverlay";
import { INSPECTOR_FRAMES } from "@/components/portfolio/firstDesign/inspectorTypes";
import { ProductiveDesignFileFrame } from "@/components/portfolio/firstDesign/ProductiveDesignFileFrame";
import { ProductiveFrameScreen } from "@/components/portfolio/firstDesign/ProductiveScreens";
import {
  PRODUCTIVE_WIREFRAME_PHONE_H,
  PRODUCTIVE_WIREFRAME_PHONE_W,
  ProductiveWireframePhone,
} from "@/components/portfolio/firstDesign/ProductiveWireframePhone";

const MOBILE_STRIP_ORDER = [0, 1, 2, 3, 4, 5] as const;

function activateOnKey(event: KeyboardEvent, activate: () => void) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  activate();
}

/**
 * Scale for one phone so its full height fits the strip row. The row is the viewport's content box,
 * which already carries the 12px top/bottom inset, so the phone fills that height exactly.
 * Scaled with transform (no zoom); the phone keeps its 402×874 proportions.
 */
function useStripPhoneScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const row = ref.current?.parentElement;
    if (!row) return;
    const measure = () => {
      const h = row.clientHeight;
      setScale(h > 0 ? h / PRODUCTIVE_WIREFRAME_PHONE_H : 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return { ref, scale };
}

function MobileStripPhone({
  frameIndex,
  onOpen,
  suspended,
}: {
  frameIndex: number;
  onOpen: (index: number) => void;
  /** Inspector is open — drop the screen so its layers are not live under the sheet. */
  suspended: boolean;
}) {
  const frame = INSPECTOR_FRAMES[frameIndex];
  const { ref, scale } = useStripPhoneScale();
  return (
    // Not a <button>: the artboard contains buttons, and nested buttons break SSR hydration.
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(frameIndex)}
      onKeyDown={(event) => activateOnKey(event, () => onOpen(frameIndex))}
      className="productive-mobile-showcase__phone productive-mobile-showcase__phone--tap ml-0 shrink-0 cursor-pointer rounded-[58px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80"
      style={{ width: PRODUCTIVE_WIREFRAME_PHONE_W * scale, height: PRODUCTIVE_WIREFRAME_PHONE_H * scale }}
      aria-label={`Inspect ${frame.label}`}
    >
      <div
        style={{
          width: PRODUCTIVE_WIREFRAME_PHONE_W,
          height: PRODUCTIVE_WIREFRAME_PHONE_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <ProductiveWireframePhone className="ml-0 pointer-events-none">
          {/* Only the phone actually in view mounts its screen. A side margin kept
              neighbors alive and stacked their backdrop layers. */}
          {suspended ? null : (
            <MountWhenVisible fill rootMargin="0px">
              <ProductiveFrameScreen frameId={frame.id} compact standalone />
            </MountWhenVisible>
          )}
        </ProductiveWireframePhone>
      </div>
    </div>
  );
}

function MobileBrowseStrip({
  onOpenFrame,
  suspended,
}: {
  onOpenFrame: (index: number) => void;
  suspended: boolean;
}) {
  return (
    <ProductiveDesignFileFrame strip>
      {MOBILE_STRIP_ORDER.map((index) => (
        <MobileStripPhone
          key={INSPECTOR_FRAMES[index].id}
          frameIndex={index}
          onOpen={onOpenFrame}
          suspended={suspended}
        />
      ))}
    </ProductiveDesignFileFrame>
  );
}

/** Mobile case study — aerial browse in-frame; inspector in a full-viewport overlay. */
export function FirstDesignMobileShowcase() {
  const [inspectOpen, setInspectOpen] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const [devMode, setDevMode] = useState(false);
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const openFrame = (index: number) => {
    setFrameIndex(index);
    setActiveAnnotationId(null);
    setDevMode(true);
    setInspectOpen(true);
  };

  const handleOverlayClosed = () => {
    setInspectOpen(false);
    setActiveAnnotationId(null);
    setDevMode(false);
  };

  const toggleDev = () => {
    setDevMode((v) => {
      if (v) setActiveAnnotationId(null);
      return !v;
    });
  };

  return (
    <>
      <section
        aria-label="Productive wireframe preview"
        className="productive-mobile-showcase relative w-full min-w-0 overflow-hidden rounded-[20px] border border-white/10 bg-[#1b1b1b] shadow-[0_10px_20px_rgba(0,0,0,0.28)] p-0"
      >
        <MobileBrowseStrip onOpenFrame={openFrame} suspended={inspectOpen} />
      </section>

      <FirstDesignMobileInspectorOverlay
        open={inspectOpen}
        frameIndex={frameIndex}
        devMode={devMode}
        activeAnnotationId={activeAnnotationId}
        onFrameIndexChange={setFrameIndex}
        onToggleDevMode={toggleDev}
        onActiveChange={setActiveAnnotationId}
        onClosed={handleOverlayClosed}
      />
    </>
  );
}