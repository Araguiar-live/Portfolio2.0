import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { GraduateWorkOverlay } from "@/components/portfolio/GraduateWorkOverlay";
import { isPhoneViewport } from "@/lib/viewport";
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Top-right corner chamfered at 45°, with rounded joints on either side of the cut. The other
 * corners keep the dock's own border radius (the clip path only trims this corner).
 */
const DOCK_TOP_CHAMFER =
  "polygon(0% 0%, 76% 0%, 81.56% 1.06%, 86.24% 4.24%, 95.76% 13.76%, 98.94% 18.44%, 100% 24%, 100% 100%, 0% 100%)";

interface Props {
  /** Optional — plus control opens the profile inspector. */
  onPlus?: () => void;
}

/** Top-left floating folder launcher (Figma 615:1406) — opens the graduate work overlay. */
export function ProjectDock({ onPlus }: Props) {
  const [folderOpen, setFolderOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [overCanvas, setOverCanvas] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeFolder = useCallback(() => setFolderOpen(false), []);
  const openFolder = () => setFolderOpen(true);

  // Flip the dock to a dark tone while it sits over the light Aerial canvas card.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const nav = navRef.current;
      const canvas = document.querySelector<HTMLElement>(".aerial-sdk-window");
      if (!nav || !canvas) {
        setOverCanvas(false);
        return;
      }
      const a = nav.getBoundingClientRect();
      const b = canvas.getBoundingClientRect();
      const hit = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      setOverCanvas(hit);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        className="relative z-50"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence>
          {hovered && !folderOpen && !isPhoneViewport() ? (
            <motion.div
              key="dock-tooltip"
              role="tooltip"
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="pointer-events-none absolute left-1/2 top-[calc(100%+10px)] z-[60] w-max -translate-x-1/2 rounded-full border border-white/40 bg-zinc-900/90 px-3.5 py-1.5 text-[12px] font-medium tracking-tight text-white shadow-[0_10px_28px_rgba(11,14,20,0.22)] backdrop-blur-md"
            >
              Industrial Design Graduate Work
            </motion.div>
          ) : null}
        </AnimatePresence>

        <nav
          ref={navRef}
          aria-label="Industrial Design Graduate Work"
          title="Industrial Design Graduate Work"
          data-name="app-icon"
          data-over-canvas={overCanvas || undefined}
          className="project-dock-app-icon pointer-events-auto relative flex flex-col items-center justify-center overflow-hidden border border-zinc-400/45 shadow-[0px_16px_24px_rgba(11,14,20,0.12),inset_0px_1px_0_rgba(255,255,255,0.55)]"
          style={{
            clipPath: DOCK_TOP_CHAMFER,
            transition: "background-color 0.3s ease",
            ...(overCanvas ? { backgroundColor: "rgba(44,49,58,0.92)", borderColor: "rgba(255,255,255,0.16)" } : {}),
          }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('[data-dock-action="profile"]')) return;
            openFolder();
          }}
        >
          <button
            type="button"
            aria-expanded={folderOpen}
            aria-haspopup="dialog"
            aria-label="Open Industrial Design Graduate Work"
            onClick={openFolder}
            className="project-dock-app-icon__hit absolute inset-0 z-0"
          />

          <motion.div
            initial={{ y: 0, rotate: 0 }}
            animate={
              folderOpen
                ? { y: 0, rotate: 0 }
                : {
                    y: [0, -7, 0, -3, 0],
                    rotate: [0, -1.4, 0.8, -0.6, 0],
                  }
            }
            whileHover={{
              y: -4,
              rotate: 0,
              transition: { type: "spring", stiffness: 420, damping: 16 },
            }}
            whileTap={{ y: 0, rotate: -2 }}
            transition={
              folderOpen
                ? { duration: 0.2 }
                : {
                    y: { duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.35 },
                    rotate: { duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.35 },
                  }
            }
            className="project-dock-app-icon__grid pointer-events-none relative z-[1] grid w-full grid-cols-3 motion-reduce:animate-none"
          >
            <span className="project-dock-icon-cell pointer-events-none" aria-hidden />
            <span className="project-dock-icon-cell pointer-events-none" aria-hidden />
          </motion.div>

          {/* Static top-left profile circle (outside the bouncing grid so it stays in the corner). */}
          <GlossyCircleButton
            accent={overCanvas ? "#E9582C" : undefined}
            onClick={(e) => {
              e.stopPropagation();
              onPlus?.();
            }}
          />

          {/* Static label (outside the bouncing grid so the text stays still). */}
          <div
            className="pointer-events-none absolute bottom-[calc(15px*var(--dock-scale,1))] right-[calc(15px*var(--dock-scale,1))] z-[1] flex flex-col items-end text-right font-mono transition-colors duration-300"
            style={{ color: overCanvas ? "#ffffff" : "#2c313a" }}
          >
            <p className="text-[18px] font-semibold leading-6 tracking-[-0.3px]">+ID</p>
            <p className="text-[12px] leading-[15px] tracking-[-0.1px] opacity-50">Undergrad projects</p>
          </div>
        </nav>
      </div>

      <GraduateWorkOverlay open={folderOpen} onClose={closeFolder} />
    </>
  );
}

/** White glossy circle that opens the profile inspector. */
function GlossyCircleButton({
  onClick,
  accent,
}: {
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  /** Overrides the default black fill (used when the dock sits over the light canvas). */
  accent?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open profile"
      data-dock-action="profile"
      className="pointer-events-auto absolute left-[calc(15px*var(--dock-scale,1))] top-[calc(15px*var(--dock-scale,1))] z-[2] flex items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95"
    >
      <span
        aria-hidden
        className="relative block size-[27px] overflow-hidden rounded-full bg-[#14161b] shadow-[0px_3px_6px_rgba(11,14,20,0.35),inset_0px_-2px_3px_rgba(0,0,0,0.4)] transition-colors duration-300"
        style={accent ? { backgroundColor: accent } : undefined}
      >
        <span className="absolute inset-x-[16%] top-[10%] h-[38%] rounded-full bg-gradient-to-b from-white/45 to-white/0" />
      </span>
    </button>
  );
}
