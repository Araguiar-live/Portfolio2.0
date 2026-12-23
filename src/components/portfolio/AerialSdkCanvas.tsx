import { useEffect, useRef } from "react";
import "./aerial-sdk-canvas.css";

const ASSET = "/aerial-assets/figma";
const DW = 1512;
const DH = 982;
const LINE = "Why not add a loupe?";
const CHAT_OPENING =
  "Small personal study in Notes-style magnification\u2014mostly here to show taste, craft, and how I prototype.\n\nWhat are my details?\na.arafaela.aguiar@outlook.com\n07931256050";
const CLUSTER = { x: 490, y: 300, w: 450, h: 300 };
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4.5;

type Point = { x: number; y: number };

/**
 * Aerial SDK canvas study. Pan, zoom, loupe, and the Notes card match the
 * standalone reference, scoped to the design-lab stage.
 */
export function AerialSdkCanvas() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return mountAerialCanvas(root);
  }, []);

  return (
    <div ref={rootRef} className="aerial-sdk">
      <div className="aerial-sdk-desktop">
        <section className="aerial-sdk-window" aria-label="Aerial Canvas">
          <div className="aerial-sdk-stage">
            <canvas className="aerial-sdk-view" aria-label="Dotted canvas" />
            <div className="aerial-sdk-board">
              <div className="aerial-sdk-world">
                <img
                  className="aerial-sdk-sprite aerial-sdk-sway aerial-sdk-sway-tree"
                  src={`${ASSET}/tree.svg`}
                  alt=""
                  width={117.572}
                  height={124.479}
                  style={{ left: 533.223, top: 318.273, width: 117.572, height: 124.479 }}
                />
                <img
                  className="aerial-sdk-sprite"
                  src={`${ASSET}/cloud-fill.svg`}
                  alt=""
                  width={70.0314}
                  height={70}
                  style={{ left: 501, top: 381, width: 70.0314, height: 70 }}
                />
                <img
                  className="aerial-sdk-sprite aerial-sdk-cloud-drift"
                  src={`${ASSET}/cloud-line.svg`}
                  alt=""
                  width={70.0314}
                  height={70}
                  style={{ left: 854, top: 311, width: 70.0314, height: 70 }}
                />
                <div className="aerial-sdk-mascot">
                  <div className="aerial-sdk-mascot-motion">
                    <div className="aerial-sdk-mascot-body">
                      <img src={`${ASSET}/eye.svg`} alt="" width={16.2078} height={16.2078} />
                      <img src={`${ASSET}/eye.svg`} alt="" width={16.2078} height={16.2078} />
                    </div>
                    <div className="aerial-sdk-mascot-feet" aria-hidden="true">
                      <i />
                      <i />
                    </div>
                  </div>
                </div>
                <img
                  className="aerial-sdk-sprite aerial-sdk-sway aerial-sdk-sway-hyacinth"
                  src={`${ASSET}/hyacinth.svg`}
                  alt=""
                  width={91}
                  height={91}
                  style={{ left: 770, top: 490, width: 91, height: 91 }}
                />
                <img
                  className="aerial-sdk-sprite aerial-sdk-sway aerial-sdk-sway-flower"
                  src={`${ASSET}/flower.svg`}
                  alt=""
                  width={29.4361}
                  height={45.2716}
                  style={{ left: 834.284, top: 529.582, width: 29.4361, height: 45.2716 }}
                />
                <p className="aerial-sdk-headline">
                  <span className="aerial-sdk-typed" />
                  <i className="aerial-sdk-caret" aria-hidden="true" />
                </p>
              </div>
              <button
                className="aerial-sdk-loupe-btn"
                type="button"
                aria-pressed="false"
                aria-label="Magnifying glass"
              >
                <img src={`${ASSET}/loupe.svg`} alt="" width={44.171} height={51.528} />
              </button>
              <button
                className="aerial-sdk-guide"
                type="button"
                aria-expanded="false"
                aria-label="About this study"
              >
                <span className="aerial-sdk-guide-motion">
                  <img
                    className="aerial-sdk-guide-pixel"
                    src="/aerial-assets/mascot-pixel.png"
                    alt=""
                    width={13}
                    height={14}
                  />
                </span>
              </button>
              <div className="aerial-sdk-chat" role="dialog" aria-label="Notes" aria-hidden="true" inert>
                <div className="aerial-sdk-note">
                  <header className="aerial-sdk-note-head">
                    <p className="aerial-sdk-note-title">Notes</p>
                    <button className="aerial-sdk-note-close" type="button" aria-label="Close">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M4 4l8 8M12 4 4 12"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </header>
                  <div className="aerial-sdk-chat-log">
                    <p className="aerial-sdk-bubble">{CHAT_OPENING}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="aerial-sdk-loupe" aria-hidden="true">
              <canvas width={184} height={184} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error("Aerial canvas markup is missing");
  return value;
}

function mountAerialCanvas(root: HTMLElement) {
  const stage = required(root.querySelector<HTMLElement>(".aerial-sdk-stage"));
  const board = required(root.querySelector<HTMLElement>(".aerial-sdk-board"));
  const view = required(root.querySelector<HTMLCanvasElement>(".aerial-sdk-view"));
  const loupe = required(root.querySelector<HTMLElement>(".aerial-sdk-loupe"));
  const loupeView = required(loupe.querySelector("canvas"));
  const loupeBtn = required(root.querySelector<HTMLButtonElement>(".aerial-sdk-loupe-btn"));
  const guide = required(root.querySelector<HTMLButtonElement>(".aerial-sdk-guide"));
  const chat = required(root.querySelector<HTMLElement>(".aerial-sdk-chat"));
  const typed = required(root.querySelector<HTMLElement>(".aerial-sdk-typed"));
  const caret = required(root.querySelector<HTMLElement>(".aerial-sdk-caret"));
  const windowFrame = root.querySelector<HTMLElement>(".aerial-sdk-window");

  // Keep chrome fixed to the stage while the board pans and zooms.
  stage.append(loupeBtn, guide, chat);

  const viewCtx = required(view.getContext("2d"));
  const loupeCtx = required(loupeView.getContext("2d"));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phoneQuery = {
    get matches() {
      return stage.getBoundingClientRect().width <= 420;
    },
    addEventListener(_type: string, _listener: () => void, _options?: AddEventListenerOptions) {},
    removeEventListener() {},
  };
  const abort = new AbortController();
  const { signal } = abort;

  let loupeOn = false;
  let loupeZoom = 2.5;
  let fit = 1;
  let ox = 0;
  let oy = 0;
  let baseFit = 1;
  let baseOx = 0;
  let baseOy = 0;
  let userZoom = 1;
  let panX = 0;
  let panY = 0;
  let phone = false;
  let wasPhone = false;
  let pointer: { x: number; y: number; overButton: boolean } | null = null;
  let laidOut = { w: 0, h: 0 };
  let loupeFrame = 0;
  let typeTimer = 0;
  const pointers = new Map<number, Point>();
  let panning = false;
  let pinch: { dist: number; mid: Point } | null = null;

  function pinPhoneChrome(rect: DOMRect) {
    const inset = 24 / fit;
    const viewLeft = -ox / fit;
    const viewTop = -oy / fit;
    const viewRight = (rect.width - ox) / fit;
    const headline = board.querySelector<HTMLElement>(".aerial-sdk-headline");
    if (!headline) return;
    const guideClear = 84 / fit;
    const maxW = Math.max(140, viewRight - viewLeft - inset - guideClear);
    headline.style.left = `${viewLeft + inset}px`;
    headline.style.top = `${viewTop + inset + (24 + 30) / fit}px`;
    headline.style.width = "max-content";
    headline.style.maxWidth = `${maxW}px`;
    headline.style.height = "auto";
    headline.style.whiteSpace = "nowrap";
    headline.style.fontSize = `${22 / fit}px`;
    if (headline.scrollWidth > headline.clientWidth + 1) {
      const fitted = (22 / fit) * (headline.clientWidth / headline.scrollWidth);
      headline.style.fontSize = `${fitted}px`;
    }
  }

  function paintDots(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    originX: number,
    originY: number,
    scale: number,
    color: string,
  ) {
    ctx.fillStyle = color;
    const radius = Math.max(0.45, 1.5 * scale);
    const step = 19 * scale;
    if (step < 0.5) return;
    const startCol = Math.floor(((-4 - originX) / scale + 486) / 19) - 1;
    const endCol = Math.ceil(((width + 4 - originX) / scale + 486) / 19) + 1;
    for (let i = startCol; i <= endCol; i++) {
      const x = originX + (-486 + i * 19) * scale;
      const odd = i % 2 === 1;
      let y = originY + (-926 + (odd ? 28.5 : 0)) * scale;
      if (y < -4) y += Math.ceil((-4 - y) / step) * step;
      for (; y < height + 4; y += step) {
        ctx.beginPath();
        ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function roundBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function keyboardInset() {
    const vv = window.visualViewport;
    if (!vv) return 0;
    return Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  }

  function lockStageScroll() {
    if (root.scrollLeft || root.scrollTop) {
      root.scrollLeft = 0;
      root.scrollTop = 0;
    }
    if (stage.scrollLeft || stage.scrollTop) {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    }
    if (windowFrame && (windowFrame.scrollLeft || windowFrame.scrollTop)) {
      windowFrame.scrollLeft = 0;
      windowFrame.scrollTop = 0;
    }
  }

  function placeLoupeClearOfDrawer() {
    if (!phone || !chat.classList.contains("is-open")) return;
    const stageRect = stage.getBoundingClientRect();
    const gap = 12;
    const clearance = chat.offsetHeight + gap;
    const maxClearance = Math.max(24, stageRect.height - loupeBtn.offsetHeight - 16);
    loupeBtn.style.bottom = `${Math.min(maxClearance, clearance)}px`;
  }

  function clampView(rect: DOMRect) {
    const margin = 120;
    const bw = DW * fit;
    const bh = DH * fit;
    ox = Math.min(rect.width - margin, Math.max(margin - bw, ox));
    oy = Math.min(rect.height - margin, Math.max(margin - bh, oy));
  }

  function syncPan(rect: DOMRect) {
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const worldCx = (cx - baseOx) / baseFit;
    const worldCy = (cy - baseOy) / baseFit;
    panX = ox - (cx - worldCx * fit);
    panY = oy - (cy - worldCy * fit);
  }

  function renderView() {
    const rect = stage.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    fit = baseFit * userZoom;
    const worldCx = (cx - baseOx) / baseFit;
    const worldCy = (cy - baseOy) / baseFit;
    ox = cx - worldCx * fit + panX;
    oy = cy - worldCy * fit + panY;
    clampView(rect);
    syncPan(rect);
    board.style.transform = `translate3d(${ox}px, ${oy}px, 0) scale(${fit})`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bitmapW = Math.max(1, Math.round(rect.width * dpr));
    const bitmapH = Math.max(1, Math.round(rect.height * dpr));
    if (view.width !== bitmapW || view.height !== bitmapH) {
      view.width = bitmapW;
      view.height = bitmapH;
    }
    viewCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    viewCtx.clearRect(0, 0, rect.width, rect.height);
    paintDots(viewCtx, rect.width, rect.height, ox, oy, fit, "rgba(145, 144, 141, 0.4)");
    if (pointer && loupeOn) placeLoupe(pointer.x, pointer.y);
  }

  function layout() {
    phone = phoneQuery.matches;
    loupeBtn.style.left = "";
    loupeBtn.style.top = "";
    loupeBtn.style.bottom = "";
    if (!phone) {
      const headline = board.querySelector<HTMLElement>(".aerial-sdk-headline");
      if (headline) {
        headline.style.left = "";
        headline.style.top = "";
        headline.style.width = "";
        headline.style.maxWidth = "";
        headline.style.height = "";
        headline.style.whiteSpace = "";
        headline.style.fontSize = "";
      }
    }
    if (phone !== wasPhone) {
      userZoom = 1;
      panX = 0;
      panY = 0;
      wasPhone = phone;
      laidOut = { w: 0, h: 0 };
    }
    const rect = stage.getBoundingClientRect();
    const keyboard = phone ? keyboardInset() : 0;
    if (keyboard > 80 && laidOut.w && Math.abs(rect.width - laidOut.w) < 1) return;
    if (phone) {
      const pad = 24;
      const topReserve = 64 + pad;
      const bottomReserve = 112 + pad;
      const innerW = Math.max(120, rect.width - pad * 2);
      const availH = Math.max(120, rect.height - topReserve - bottomReserve);
      fit = Math.min(innerW / CLUSTER.w, availH / CLUSTER.h);
      ox = pad + innerW / 2 - (CLUSTER.x + CLUSTER.w / 2) * fit;
      oy = topReserve + availH / 2 - (CLUSTER.y + CLUSTER.h / 2) * fit;
      baseFit = fit;
      baseOx = ox;
      baseOy = oy;
      pinPhoneChrome(rect);
    } else {
      fit = Math.min(rect.width / DW, rect.height / DH);
      ox = (rect.width - DW * fit) / 2;
      oy = (rect.height - DH * fit) / 2;
      baseFit = fit;
      baseOx = ox;
      baseOy = oy;
    }
    laidOut = { w: rect.width, h: rect.height };
    lockStageScroll();
    renderView();
    placeLoupeClearOfDrawer();
  }

  function zoomAt(sx: number, sy: number, factor: number) {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, userZoom * factor));
    if (Math.abs(next - userZoom) < 0.0001) return false;
    const wx = (sx - ox) / fit;
    const wy = (sy - oy) / fit;
    userZoom = next;
    fit = baseFit * userZoom;
    ox = sx - wx * fit;
    oy = sy - wy * fit;
    const rect = stage.getBoundingClientRect();
    clampView(rect);
    syncPan(rect);
    renderView();
    return true;
  }

  function drawLoupe(x: number, y: number, radius: number) {
    const zoom = loupeZoom;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = radius * 2;
    const bitmap = Math.round(size * dpr);
    if (loupeView.width !== bitmap) {
      loupeView.width = bitmap;
      loupeView.height = bitmap;
    }
    loupeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    loupeCtx.clearRect(0, 0, size, size);
    loupeCtx.save();
    loupeCtx.beginPath();
    loupeCtx.arc(radius, radius, radius, 0, Math.PI * 2);
    loupeCtx.clip();
    const stageRect = stage.getBoundingClientRect();
    const place = (rect: DOMRect) => ({
      x: radius + (rect.left - stageRect.left - x) * zoom,
      y: radius + (rect.top - stageRect.top - y) * zoom,
      w: rect.width * zoom,
      h: rect.height * zoom,
    });
    const world = board.querySelector<HTMLElement>(".aerial-sdk-world");
    if (!world) {
      loupeCtx.restore();
      return;
    }
    const body = world.querySelector<HTMLElement>(".aerial-sdk-mascot-body");
    if (body) {
      const box = place(body.getBoundingClientRect());
      loupeCtx.fillStyle = "#272727";
      roundBox(loupeCtx, box.x, box.y, box.w, box.h, Math.min(box.w, box.h) / 2);
      loupeCtx.fill();
    }
    world.querySelectorAll<HTMLElement>(".aerial-sdk-mascot-feet i").forEach((foot) => {
      const box = place(foot.getBoundingClientRect());
      loupeCtx.fillStyle = "#272727";
      roundBox(loupeCtx, box.x, box.y, box.w, box.h, Math.min(box.w, box.h) / 2);
      loupeCtx.fill();
    });
    world.querySelectorAll("img").forEach((img) => {
      if (!img.complete || !img.naturalWidth) return;
      const box = place(img.getBoundingClientRect());
      loupeCtx.drawImage(img, box.x, box.y, box.w, box.h);
    });
    const headline = world.querySelector<HTMLElement>(".aerial-sdk-headline");
    if (headline && headline.innerText.trim()) {
      const box = place(headline.getBoundingClientRect());
      const style = getComputedStyle(headline);
      loupeCtx.fillStyle = "#3b3b3b";
      loupeCtx.font = `${parseFloat(style.fontSize) * zoom}px ${style.fontFamily}`;
      loupeCtx.textBaseline = "middle";
      loupeCtx.fillText(headline.innerText.replace(/\n/g, ""), box.x, box.y + box.h / 2);
    }
    loupeCtx.restore();
  }

  function placeLoupe(x: number, y: number) {
    let lx = (x - ox) / fit;
    let ly = (y - oy) / fit;
    let inside = lx >= 0 && ly >= 0 && lx <= DW && ly <= DH;
    if (phone) {
      lx = Math.min(DW, Math.max(0, lx));
      ly = Math.min(DH, Math.max(0, ly));
      inside = true;
    }
    const overButton = Boolean(pointer?.overButton);
    const show = loupeOn && inside && !overButton;
    loupe.classList.toggle("is-on", show);
    stage.classList.toggle("is-loupe", show);
    const world = board.querySelector<HTMLElement>(".aerial-sdk-world");
    if (!show || !world) return;
    const radius = 92;
    const rim = 11;
    const pad = 8;
    const stageRect = stage.getBoundingClientRect();
    let minX = radius + rim + pad;
    let maxX = stageRect.width - radius - rim - pad;
    let minY = radius + rim + pad;
    let maxY = stageRect.height - radius - rim - pad;
    if (phone && window.visualViewport) {
      const visibleBottom = window.visualViewport.height - stageRect.top;
      maxY = Math.min(maxY, visibleBottom - radius - rim - pad);
    }
    if (maxX < minX) {
      const mid = stageRect.width / 2;
      minX = mid;
      maxX = mid;
    }
    if (maxY < minY) {
      const mid = Math.max(radius, stageRect.height / 2);
      minY = mid;
      maxY = mid;
    }
    x = Math.min(maxX, Math.max(minX, x));
    y = Math.min(maxY, Math.max(minY, y));
    lx = (x - ox) / fit;
    ly = (y - oy) / fit;
    world.style.setProperty("--lx", `${lx}px`);
    world.style.setProperty("--ly", `${ly}px`);
    world.style.setProperty("--lr", `${radius / fit}px`);
    loupe.style.transform = `translate3d(${x - radius}px, ${y - radius}px, 0)`;
    drawLoupe(x, y, radius);
    if (!reduceMotion && !loupeFrame) {
      const follow = () => {
        if (!loupeOn || !pointer) {
          loupeFrame = 0;
          return;
        }
        placeLoupe(pointer.x, pointer.y);
        loupeFrame = requestAnimationFrame(follow);
      };
      loupeFrame = requestAnimationFrame(follow);
    }
  }

  function setLoupe(on: boolean) {
    loupeOn = on;
    loupeBtn.setAttribute("aria-pressed", on ? "true" : "false");
    if (!on) {
      loupe.classList.remove("is-on");
      stage.classList.remove("is-loupe");
      if (loupeFrame) cancelAnimationFrame(loupeFrame);
      loupeFrame = 0;
    } else if (pointer) {
      placeLoupe(pointer.x, pointer.y);
    }
  }

  function setChat(open: boolean) {
    chat.classList.toggle("is-open", open);
    chat.inert = !open;
    chat.setAttribute("aria-hidden", open ? "false" : "true");
    guide.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) placeLoupeClearOfDrawer();
    else loupeBtn.style.bottom = "";
  }

  function stagePoint(event: PointerEvent | WheelEvent) {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onChrome(event: Event) {
    const target = event.target;
    return target instanceof Element && Boolean(target.closest(".aerial-sdk-loupe-btn, .aerial-sdk-guide, .aerial-sdk-chat, button, input, textarea"));
  }

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (onChrome(event)) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      pointers.set(event.pointerId, stagePoint(event));
      if (pointers.size === 1 && !loupeOn) {
        panning = true;
        stage.classList.add("is-panning");
        stage.setPointerCapture(event.pointerId);
      }
      if (pointers.size === 2) {
        panning = false;
        stage.classList.remove("is-panning");
        const pts = [...pointers.values()];
        pinch = {
          dist: Math.max(1, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
          mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
        };
      }
    },
    { signal },
  );

  stage.addEventListener(
    "pointermove",
    (event) => {
      const point = stagePoint(event);
      pointer = { x: point.x, y: point.y, overButton: onChrome(event) };
      const prev = pointers.get(event.pointerId);
      if (prev) pointers.set(event.pointerId, point);
      if (pointers.size >= 2 && pinch) {
        const pts = [...pointers.values()];
        const dist = Math.max(1, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        panX += mid.x - pinch.mid.x;
        panY += mid.y - pinch.mid.y;
        renderView();
        zoomAt(mid.x, mid.y, dist / pinch.dist);
        pinch = { dist, mid };
        return;
      }
      if (panning && prev) {
        panX += point.x - prev.x;
        panY += point.y - prev.y;
        renderView();
        return;
      }
      if (loupeOn) placeLoupe(pointer.x, pointer.y);
    },
    { signal },
  );

  const endPointer = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      panning = false;
      stage.classList.remove("is-panning");
    }
  };
  stage.addEventListener("pointerup", endPointer, { signal });
  stage.addEventListener("pointercancel", endPointer, { signal });
  stage.addEventListener(
    "pointerleave",
    () => {
      pointer = null;
      loupe.classList.remove("is-on");
      stage.classList.remove("is-loupe");
    },
    { signal },
  );

  stage.addEventListener(
    "wheel",
    (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".aerial-sdk-chat, .aerial-sdk-guide, input, textarea")) return;
      const point = stagePoint(event);
      if (loupeOn && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        const step = event.deltaY < 0 ? 0.1 : -0.1;
        loupeZoom = Math.min(5, Math.max(1.5, Math.round((loupeZoom + step) * 10) / 10));
        if (pointer) placeLoupe(pointer.x, pointer.y);
        return;
      }
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const unit = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
        zoomAt(point.x, point.y, Math.exp(-unit * 0.0016));
        return;
      }
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      const beforeX = panX;
      const beforeY = panY;
      panX -= event.deltaX * scale;
      panY -= event.deltaY * scale;
      renderView();
      if (panX !== beforeX || panY !== beforeY) event.preventDefault();
    },
    { passive: false, signal },
  );

  loupeBtn.addEventListener("click", () => setLoupe(!loupeOn), { signal });
  guide.addEventListener(
    "click",
    (event) => {
      event.stopPropagation();
      setChat(!chat.classList.contains("is-open"));
    },
    { signal },
  );
  chat.querySelector(".aerial-sdk-note-close")?.addEventListener(
    "click",
    (event) => {
      event.stopPropagation();
      setChat(false);
    },
    { signal },
  );

  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && chat.classList.contains("is-open")) {
        setChat(false);
        return;
      }
      if (event.key.toLowerCase() !== "l" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea")) return;
      setLoupe(!loupeOn);
    },
    { signal },
  );

  root.addEventListener("scroll", lockStageScroll, { signal });
  stage.addEventListener("scroll", lockStageScroll, { signal });
  windowFrame?.addEventListener("scroll", lockStageScroll, { signal });

  const syncViewportLock = () => {
    if (pointer && loupeOn) placeLoupe(pointer.x, pointer.y);
  };
  window.visualViewport?.addEventListener("resize", syncViewportLock, { signal });
  window.visualViewport?.addEventListener("scroll", syncViewportLock, { signal });

  if (reduceMotion) {
    typed.textContent = LINE;
    caret.classList.add("is-done");
  } else {
    let index = 0;
    const tick = () => {
      index += 1;
      typed.textContent = LINE.slice(0, index);
      if (index < LINE.length) typeTimer = window.setTimeout(tick, 58);
      else caret.classList.add("is-done");
    };
    typeTimer = window.setTimeout(tick, 240);
  }

  layout();
  const observer = new ResizeObserver(layout);
  observer.observe(stage);
  const onPhoneChange = () => layout();
  phoneQuery.addEventListener("change", onPhoneChange, { signal });

  return () => {
    abort.abort();
    observer.disconnect();
    if (loupeFrame) cancelAnimationFrame(loupeFrame);
    if (typeTimer) window.clearTimeout(typeTimer);
  };
}
