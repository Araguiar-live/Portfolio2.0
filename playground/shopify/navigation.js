const STIFFNESS = 210;
const DAMPING = 8.2;
const MASS = 0.86;
const REST_POS = 0.004;
const REST_VEL = 0.08;
const MAX_VEL = 28;
const KICK_EXPAND = 6.4;
const KICK_COLLAPSE = 5.1;
const HOLD_EXPANDED_MS = 1600;
const HOLD_DEFAULT_MS = 900;
const RESUME_IDLE_MS = 5200;

const ACTIONS = [
  { name: "location", collapseX: 0, collapseY: 88, delay: 0 },
  { name: "voice", collapseX: 80, collapseY: 24, delay: 0.07 },
  { name: "image", collapseX: -80, collapseY: 24, delay: 0.12 },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function initNavigation(root) {
  const cluster = root.querySelector(".fab-cluster");
  const hub = root.querySelector(".fab-hub");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const buttons = ACTIONS.map((action) => ({
    ...action,
    el: cluster.querySelector(`[data-action="${action.name}"]`),
    pos: 0,
    vel: 0,
    delay: action.delay,
  }));

  let expanded = false;
  let hubScale = 1;
  let hubVel = 0;
  let raf = 0;
  let lastTime = 0;
  let looping = !reduceMotion.matches;
  let holdTimer = 0;
  let resumeTimer = 0;
  let clock = 0;

  function render() {
    buttons.forEach((button) => {
      const p = button.pos;
      const x = (1 - p) * button.collapseX;
      const y = (1 - p) * button.collapseY;
      const scale = clamp(p, 0, 1.28);
      const opacity = clamp(p * 1.35, 0, 1);
      button.el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      button.el.style.opacity = String(opacity);
      button.el.setAttribute("aria-hidden", p < 0.45 ? "true" : "false");
      button.el.tabIndex = p < 0.45 ? -1 : 0;
    });
    hub.style.transform = `scale(${hubScale})`;
    cluster.dataset.state = expanded ? "expanded" : "default";
    hub.setAttribute("aria-expanded", expanded ? "true" : "false");
  }

  function settled() {
    const hubRest = Math.abs(hubScale - 1) < REST_POS && Math.abs(hubVel) < REST_VEL;
    return (
      hubRest &&
      buttons.every((button) => {
        const target = expanded ? 1 : 0;
        return Math.abs(button.pos - target) < REST_POS && Math.abs(button.vel) < REST_VEL;
      })
    );
  }

  function stopSpring() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    clock += dt;

    buttons.forEach((button) => {
      const waiting = expanded ? clock < button.delay : clock < 0.02;
      if (waiting && !reduceMotion.matches) return;
      const target = expanded ? 1 : 0;
      const accel = (-STIFFNESS * (button.pos - target) - DAMPING * button.vel) / MASS;
      button.vel = clamp(button.vel + accel * dt, -MAX_VEL, MAX_VEL);
      button.pos += button.vel * dt;
      if (!expanded) {
        button.pos = Math.max(button.pos, -0.08);
      }
    });

    const hubAccel = (-420 * (hubScale - 1) - 16 * hubVel) / 0.55;
    hubVel = clamp(hubVel + hubAccel * dt, -12, 12);
    hubScale += hubVel * dt;

    render();

    if (settled()) {
      buttons.forEach((button) => {
        button.pos = expanded ? 1 : 0;
        button.vel = 0;
      });
      hubScale = 1;
      hubVel = 0;
      render();
      return;
    }

    raf = requestAnimationFrame(tick);
  }

  function spring() {
    if (reduceMotion.matches) {
      stopSpring();
      buttons.forEach((button) => {
        button.pos = expanded ? 1 : 0;
        button.vel = 0;
      });
      hubScale = 1;
      hubVel = 0;
      render();
      return;
    }
    if (!raf) {
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function setExpanded(next, { kick = true } = {}) {
    if (next === expanded && !kick) {
      spring();
      return;
    }
    expanded = next;
    clock = 0;
    if (reduceMotion.matches) {
      spring();
      return;
    }
    if (kick) {
      const dir = expanded ? 1 : -1;
      const impulse = expanded ? KICK_EXPAND : KICK_COLLAPSE;
      buttons.forEach((button, index) => {
        const lag = index * 0.35;
        button.vel += dir * (impulse - lag);
      });
      hubScale = expanded ? 0.72 : 1.22;
      hubVel = expanded ? 8.4 : -6.2;
    }
    spring();
  }

  function clearHold() {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = 0;
    }
  }

  function scheduleLoopStep() {
    clearHold();
    if (!looping) return;
    const wait = expanded ? HOLD_EXPANDED_MS : HOLD_DEFAULT_MS;
    holdTimer = window.setTimeout(() => {
      setExpanded(!expanded);
      scheduleLoopStep();
    }, wait);
  }

  function pauseLoop() {
    looping = false;
    clearHold();
    if (resumeTimer) {
      clearTimeout(resumeTimer);
      resumeTimer = 0;
    }
  }

  function resumeLoopSoon() {
    if (reduceMotion.matches) return;
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      looping = true;
      scheduleLoopStep();
    }, RESUME_IDLE_MS);
  }

  function toggleFromUser() {
    pauseLoop();
    setExpanded(!expanded);
    resumeLoopSoon();
  }

  render();
  spring();

  hub.addEventListener("click", toggleFromUser);
  hub.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleFromUser();
  });

  reduceMotion.addEventListener("change", () => {
    pauseLoop();
    if (reduceMotion.matches) {
      setExpanded(expanded, { kick: false });
      return;
    }
    looping = true;
    scheduleLoopStep();
  });

  if (looping) {
    holdTimer = window.setTimeout(() => {
      setExpanded(true);
      scheduleLoopStep();
    }, 480);
  }
}

document.querySelectorAll(".nav-card").forEach(initNavigation);
