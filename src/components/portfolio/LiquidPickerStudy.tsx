import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import handIcon from "@/assets/portfolio/hand-duocolor.svg";
import "./liquid-picker-study.css";

const OPTIONS = ["Peach", "Pear", "Plum", "Kiwi", "Watermelon"] as const;
const DEFAULT_INDEX = OPTIONS.length - 1;
/** Row and field pitch in px. Must match the heights in the stylesheet. */
const ROW = 48;
const FIELD = 52;
/** Each change of choice moves one option at a time, on a fixed escapement-like beat. */
const TICK_MS = 90;
/** Dwell on each option before the next tick, so the loop reads as deliberate. */
const HOLD_MS = 300;
const LIQUID_MS = 900;
/** Loop order: sweep back through the list one step at a time, then forward again to the start. */
const LOOP_STEPS = [3, 2, 1, 0, 1, 2, 3, 4];

const CLOSED = { width: 48, height: 44, borderRadius: 16, backgroundColor: "#313131" };
const OPEN = { width: 278, height: 310, borderRadius: 22, backgroundColor: "#ECECEC" };

function shapeFor(open: boolean) {
  const base = open ? OPEN : CLOSED;
  return { ...base, x: -base.width / 2, y: -base.height / 2 };
}

/**
 * Design-lab study: the aerial hand icon liquid-morphs into a fruit picker, centred in the card.
 * It loops on its own until the visitor interacts. Choices step one at a time, like the beat
 * of a Swiss watch movement.
 */
export function LiquidPickerStudy() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [liquid, setLiquid] = useState(false);
  const [index, setIndex] = useState(DEFAULT_INDEX);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const reduceMotion = useReducedMotion();

  const indexRef = useRef(DEFAULT_INDEX);
  const tickTimer = useRef(0);
  const liquidTimer = useRef(0);
  const loopTimers = useRef<number[]>([]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(tickTimer.current);
      window.clearTimeout(liquidTimer.current);
      loopTimers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  function clearLoop() {
    loopTimers.current.forEach((t) => window.clearTimeout(t));
    loopTimers.current = [];
    window.clearTimeout(tickTimer.current);
  }

  function toggle(next: boolean) {
    setOpen(next);
    if (reduceMotion) return;
    setLiquid(true);
    window.clearTimeout(liquidTimer.current);
    liquidTimer.current = window.setTimeout(() => setLiquid(false), LIQUID_MS);
  }

  function stepTo(target: number) {
    window.clearTimeout(tickTimer.current);
    if (reduceMotion) {
      indexRef.current = target;
      setIndex(target);
      return;
    }
    const tick = () => {
      const from = indexRef.current;
      if (from === target) return;
      const next = from + Math.sign(target - from);
      indexRef.current = next;
      setIndex(next);
      tickTimer.current = window.setTimeout(tick, TICK_MS);
    };
    tick();
  }

  /** One full loop: open, step through the choices, close, rest, then repeat. */
  function runCycle() {
    clearLoop();
    setOpen(false);
    const at = (ms: number, fn: () => void) => {
      loopTimers.current.push(window.setTimeout(fn, ms));
    };
    let t = 300;
    at(t, () => toggle(true));
    t += LIQUID_MS + 100;
    let pos = indexRef.current;
    for (const target of LOOP_STEPS) {
      const when = t;
      at(when, () => stepTo(target));
      t += Math.abs(target - pos) * TICK_MS + HOLD_MS;
      pos = target;
    }
    at(t, () => toggle(false));
    t += LIQUID_MS + 1600;
    at(t, runCycle);
  }

  useEffect(() => {
    if (!auto || !inView || reduceMotion) return;
    runCycle();
    return () => clearLoop();
  }, [auto, inView, reduceMotion]);

  function stopAuto() {
    setAuto(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      stopAuto();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      stepTo(Math.min(OPTIONS.length - 1, Math.max(0, indexRef.current + delta)));
    } else if (event.key === "Escape") {
      stopAuto();
      toggle(false);
    }
  }

  const shape = shapeFor(open);
  const shapeTransition = reduceMotion ? { duration: 0 } : undefined;

  return (
    <div className="liquid-picker-study" ref={rootRef}>
      <svg className="liquid-picker-filter" aria-hidden="true" focusable="false">
        <defs>
          <filter id="liquid-picker-goo" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className={`liquid-picker${liquid ? " is-liquid" : ""}`} onKeyDown={onKeyDown}>
        <div className="liquid-picker-anchor">
          {/* The trail lags behind the panel; under the goo filter the two fuse into one liquid body. */}
          <motion.div
            aria-hidden="true"
            className="liquid-picker-shape liquid-picker-trail"
            animate={shape}
            transition={shapeTransition ?? { type: "spring", stiffness: 110, damping: 19 }}
          />

          <motion.div
            className="liquid-picker-shape liquid-picker-panel"
            animate={shape}
            transition={shapeTransition ?? { type: "spring", stiffness: 240, damping: 25 }}
          >
            <motion.button
              type="button"
              className="liquid-picker-trigger"
              aria-label="Open menu"
              aria-expanded={open}
              tabIndex={open ? -1 : 0}
              onClick={() => {
                stopAuto();
                toggle(true);
              }}
              animate={{ opacity: open ? 0 : 1 }}
              transition={{ duration: 0.12 }}
              style={{ pointerEvents: open ? "none" : "auto" }}
            >
              <img src={handIcon} alt="" width={24} height={24} />
            </motion.button>

            <motion.div
              className="liquid-picker-menu"
              role="listbox"
              aria-label="Fruit"
              animate={{ opacity: open ? 1 : 0 }}
              transition={{ duration: open ? 0.2 : 0.08, delay: open ? 0.16 : 0 }}
              style={{ pointerEvents: open ? "auto" : "none" }}
            >
              <button
                type="button"
                className="liquid-picker-field"
                aria-label="Close menu"
                aria-expanded={open}
                onClick={() => {
                  stopAuto();
                  toggle(false);
                }}
                tabIndex={open ? 0 : -1}
              >
                {/* A reel: every option sits in one column and the window slides to the current one. */}
                <span className="liquid-picker-value">
                  <motion.span
                    className="liquid-picker-reel"
                    animate={{ y: -index * FIELD }}
                    transition={reduceMotion ? { duration: 0 } : { duration: TICK_MS / 1000, ease: [0.4, 0, 0.2, 1] }}
                  >
                    {OPTIONS.map((option, i) => (
                      <span key={option} className={`liquid-picker-reel-item${i === index ? " is-current" : ""}`}>
                        {option}
                        <span className="liquid-picker-caret" aria-hidden="true" />
                      </span>
                    ))}
                  </motion.span>
                </span>
                <svg className="liquid-picker-chevrons" viewBox="0 0 10 14" aria-hidden="true">
                  <path
                    d="M1.5 5.2 5 1.7l3.5 3.5M1.5 8.8 5 12.3l3.5-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="liquid-picker-list">
                {/* One highlight steps between rows, so the selection moves in discrete beats. */}
                <motion.span
                  aria-hidden="true"
                  className="liquid-picker-highlight"
                  animate={{ y: index * ROW }}
                  transition={reduceMotion ? { duration: 0 } : { duration: TICK_MS / 1000, ease: [0.4, 0, 0.2, 1] }}
                >
                  <span className="liquid-picker-dot" />
                </motion.span>

                {OPTIONS.map((option, i) => (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={i === index}
                    className={`liquid-picker-row${i === index ? " is-selected" : ""}`}
                    onClick={() => {
                      stopAuto();
                      stepTo(i);
                    }}
                    tabIndex={open ? 0 : -1}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
