const TAB_WIDTH = 91;
const TAB_GAP = 12;
const STRIDE = TAB_WIDTH + TAB_GAP;
const DRAG_THRESHOLD = 4;

const SPRING_STIFFNESS = 210;
const SPRING_DAMPING = 13;
const WALL_BOUNCE = 0.58;
const FOLLOW = 0.78;
const MAX_VELOCITY = 2400;
const REST_POS = 0.12;
const REST_VEL = 8;
const STRETCH_GAIN = 0.0009;
const MAX_STRETCH = 0.16;
const KICK = 2.4;
const MAX_KICK = 520;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function initComponentTab(root) {
  const track = root.querySelector(".tab-track");
  const row = root.querySelector(".tab-row");
  const lens = root.querySelector(".tab-lens");
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const maxX = STRIDE * (tabs.length - 1);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true")
  );
  let lensX = activeIndex * STRIDE;
  let targetX = lensX;
  let velocity = 0;
  let raf = 0;
  let lastTime = 0;
  let lastPointerX = 0;
  let lastPointerTime = 0;
  let pointerId = null;
  let dragging = false;
  let didDrag = false;
  let grabOffset = 0;
  let startX = 0;
  let ignoreClick = false;

  function localX(clientX) {
    const rect = row.getBoundingClientRect();
    return clientX - rect.left;
  }

  function nearestIndex(x) {
    return clamp(Math.round(x / STRIDE), 0, tabs.length - 1);
  }

  function indexFromPoint(x) {
    for (let i = 0; i < tabs.length; i += 1) {
      const start = i * STRIDE;
      if (x >= start && x < start + TAB_WIDTH) return i;
    }
    return nearestIndex(x);
  }

  function stretchFromVelocity(v) {
    return 1 + Math.min(Math.abs(v) * STRETCH_GAIN, MAX_STRETCH);
  }

  function renderLens() {
    let sx = stretchFromVelocity(velocity);
    const room = Math.min(lensX, maxX - lensX);
    const extra = ((sx - 1) * TAB_WIDTH) / 2;
    if (extra > room) {
      sx = 1 + (2 * Math.max(room, 0)) / TAB_WIDTH;
    }
    if (room < 1) {
      const squash = Math.min(Math.abs(velocity) * 0.00045, 0.1);
      sx = Math.min(sx, 1 - squash);
    }
    const sy = 1 / Math.max(sx, 0.82);
    lens.style.transform = `translateX(${lensX}px) scale(${sx}, ${sy})`;
  }

  function bounceWithinBounds() {
    if (lensX < 0) {
      lensX = 0;
      if (velocity < 0) velocity = -velocity * WALL_BOUNCE;
    } else if (lensX > maxX) {
      lensX = maxX;
      if (velocity > 0) velocity = -velocity * WALL_BOUNCE;
    }
  }

  function stopSpring() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function tick(now) {
    raf = 0;
    if (dragging) return;

    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;

    const spring = -SPRING_STIFFNESS * (lensX - targetX) - SPRING_DAMPING * velocity;
    velocity = clamp(velocity + spring * dt, -MAX_VELOCITY, MAX_VELOCITY);
    lensX += velocity * dt;
    bounceWithinBounds();
    renderLens();

    const settled =
      Math.abs(lensX - targetX) < REST_POS && Math.abs(velocity) < REST_VEL;
    if (settled) {
      lensX = targetX;
      velocity = 0;
      renderLens();
      return;
    }

    raf = requestAnimationFrame(tick);
  }

  function springTo(x) {
    targetX = clamp(x, 0, maxX);
    if (reduceMotion.matches) {
      stopSpring();
      lensX = targetX;
      velocity = 0;
      renderLens();
      return;
    }
    if (!raf) {
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function setActive(index, { announce = true } = {}) {
    activeIndex = index;
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    if (announce) {
      tabs[index].focus({ preventScroll: true });
    }
  }

  function select(index, { announce = true } = {}) {
    setActive(index, { announce });
    const dest = index * STRIDE;
    const delta = dest - lensX;
    if (Math.abs(velocity) < 80 && Math.abs(delta) > 1) {
      velocity += clamp(delta * KICK, -MAX_KICK, MAX_KICK);
    }
    springTo(dest);
  }

  function startDemo() {
    if (reduceMotion.matches || tabs.length < 2) return;

    let dir = 1;
    let paused = false;
    let timer = 0;

    const clear = () => window.clearTimeout(timer);

    const step = () => {
      if (paused) return;
      let next = activeIndex + dir;
      if (next >= tabs.length - 1) {
        next = tabs.length - 1;
        dir = -1;
      } else if (next <= 0) {
        next = 0;
        dir = 1;
      }
      select(next, { announce: false });
      timer = window.setTimeout(step, 1700);
    };

    const pause = () => {
      paused = true;
      clear();
    };

    const resume = () => {
      if (reduceMotion.matches) return;
      paused = false;
      clear();
      timer = window.setTimeout(step, 1200);
    };

    root.addEventListener("pointerdown", pause);
    root.addEventListener("pointerleave", resume);
    root.addEventListener("focusin", pause);
    reduceMotion.addEventListener("change", () => {
      clear();
      if (!reduceMotion.matches) resume();
    });

    timer = window.setTimeout(step, 900);
  }

  startDemo();

  renderLens();
  setActive(activeIndex, { announce: false });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      if (ignoreClick) {
        event.preventDefault();
        ignoreClick = false;
        return;
      }
      select(index);
    });
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = (activeIndex + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = (activeIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = tabs.length - 1;
      }
      if (next === null) return;
      event.preventDefault();
      select(next);
    });
  });

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const x = localX(event.clientX);
    const overLens = x >= lensX && x <= lensX + TAB_WIDTH;
    if (!overLens) return;

    pointerId = event.pointerId;
    dragging = true;
    didDrag = false;
    grabOffset = x - lensX;
    startX = x;
    lastPointerX = x;
    lastPointerTime = performance.now();
    stopSpring();
    lens.classList.add("is-dragging");
    try {
      track.setPointerCapture(event.pointerId);
    } catch {
      /* capture is unavailable for some synthetic pointers */
    }
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!dragging || event.pointerId !== pointerId) return;
    const x = localX(event.clientX);
    if (!didDrag && Math.abs(x - startX) < DRAG_THRESHOLD) return;
    didDrag = true;

    const now = performance.now();
    const dt = Math.max((now - lastPointerTime) / 1000, 1 / 240);
    const desired = clamp(x - grabOffset, 0, maxX);
    const nextX = lensX + (desired - lensX) * FOLLOW;
    velocity = clamp((nextX - lensX) / dt, -MAX_VELOCITY, MAX_VELOCITY);
    lensX = nextX;
    bounceWithinBounds();
    renderLens();
    setActive(nearestIndex(lensX), { announce: false });
    lastPointerX = x;
    lastPointerTime = now;
  }

  function onPointerUp(event) {
    if (!dragging || event.pointerId !== pointerId) return;
    dragging = false;
    lens.classList.remove("is-dragging");
    if (didDrag) {
      ignoreClick = true;
      const coast = clamp(lensX + velocity * 0.08, 0, maxX);
      select(nearestIndex(coast));
    } else {
      select(indexFromPoint(localX(event.clientX)));
    }
    pointerId = null;
    didDrag = false;
  }

  track.addEventListener("pointerdown", onPointerDown);
  track.addEventListener("pointermove", onPointerMove);
  track.addEventListener("pointerup", onPointerUp);
  track.addEventListener("pointercancel", onPointerUp);
}

document.querySelectorAll(".component-tab").forEach(initComponentTab);
