import { useEffect, useRef } from "react";
import "./gooey-study.css";

const BLOB_COUNT = 6;
const INK = "#272727";
/** Below this width (the mobile layout) the study renders at 1x and 30 fps to keep GPU load down. */
const MOBILE_MAX = 768;
const MOBILE_FRAME_MS = 1000 / 30;

type GlLocations = {
  pos: number;
  res: WebGLUniformLocation | null;
  blob: WebGLUniformLocation | null;
  vel: WebGLUniformLocation | null;
  ink: WebGLUniformLocation | null;
};

type Blob = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  ax: number;
  ay: number;
  phase: number;
  drift: number;
};

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform vec3 u_blob[${BLOB_COUNT}];
uniform vec2 u_vel[${BLOB_COUNT}];
uniform vec3 u_ink;

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  float field = 0.0;
  for (int i = 0; i < ${BLOB_COUNT}; i++) {
    vec2 d = p - u_blob[i].xy;
    vec2 v = u_vel[i];
    float speed = length(v);
    // Stretch ramps in smoothly with speed. At rest it is the identity, so there is no jump.
    vec2 dir = speed > 0.01 ? v / speed : vec2(1.0, 0.0);
    vec2 perpDir = vec2(-dir.y, dir.x);
    float s = min(speed * 0.010, 0.5);
    float along = dot(d, dir);
    float perp = dot(d, perpDir);
    d = dir * (along / (1.0 + s)) + perpDir * (perp * (1.0 + s));
    float R = u_blob[i].z * 2.2;
    float q = dot(d, d) / (R * R);
    // Compact, C2-smooth falloff: merges form soft necks instead of hard seams.
    if (q < 1.0) {
      float k = 1.0 - q;
      field += k * k * k;
    }
  }
  float edge = smoothstep(0.46, 0.54, field);
  gl_FragColor = vec4(u_ink, edge);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function seedBlobs(width: number, height: number): Blob[] {
  const spots = [
    [0.28, 0.38, 46],
    [0.42, 0.46, 34],
    [0.58, 0.34, 52],
    [0.7, 0.5, 30],
    [0.46, 0.68, 40],
    [0.62, 0.66, 28],
  ] as const;
  return spots.map(([ax, ay, r], index) => ({
    x: ax * width,
    y: ay * height,
    vx: 0,
    vy: 0,
    r: r * Math.min(1, Math.max(width, 320) / 640),
    ax: ax * width,
    ay: ay * height,
    phase: index * 1.15,
    drift: 18 + index * 3,
  }));
}

/**
 * Design-lab study: dark metaballs on the aerial card colour.
 * Blobs drift on springs, stretch with speed, and merge through a summed field.
 */
export function GooeyStudy() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return mountGooeyStudy(root);
  }, []);

  return (
    <div ref={rootRef} className="gooey-study">
      <canvas className="gooey-study-canvas" aria-label="Gooey metaball study" />
      <p className="gooey-study-label">Gooey blobs</p>
    </div>
  );
}

function mountGooeyStudy(root: HTMLElement) {
  const found = root.querySelector("canvas");
  if (!found) return () => {};
  const canvas = found;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, inside: false };
  let blobs: Blob[] = [];
  let frame = 0;
  let last = 0;
  let width = 1;
  let height = 1;
  let visible = true;

  // Set up (or re-set up after a context loss) the WebGL program. MSAA is off: the edge is already
  // smoothed in the shader, and antialiasing costs GPU time on every frame.
  let gl: WebGLRenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let loc: GlLocations | null = null;
  let ctx2d: CanvasRenderingContext2D | null = null;

  function initGl() {
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
    program = gl ? createProgram(gl) : null;
    buffer = gl && program ? gl.createBuffer() : null;
    loc = gl && program
      ? {
          pos: gl.getAttribLocation(program, "a_pos"),
          res: gl.getUniformLocation(program, "u_res"),
          blob: gl.getUniformLocation(program, "u_blob"),
          vel: gl.getUniformLocation(program, "u_vel"),
          ink: gl.getUniformLocation(program, "u_ink"),
        }
      : null;
    if (gl && program && buffer && loc) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }
    return false;
  }

  if (!initGl()) ctx2d = canvas.getContext("2d");

  function resize() {
    const rect = root.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, width < MOBILE_MAX ? 1 : 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    if (!blobs.length) blobs = seedBlobs(width, height);
    else {
      const next = seedBlobs(width, height);
      blobs = blobs.map((blob, index) => ({
        ...blob,
        r: next[index].r,
        ax: next[index].ax,
        ay: next[index].ay,
      }));
    }
    draw();
  }

  function step(dt: number, time: number) {
    if (reduceMotion.matches) return;
    const attract = pointer.inside ? 1 : 0;
    for (const blob of blobs) {
      const tx = blob.ax + Math.cos(time * 0.00035 + blob.phase) * blob.drift;
      const ty = blob.ay + Math.sin(time * 0.00042 + blob.phase * 1.3) * blob.drift * 0.8;
      blob.vx += (tx - blob.x) * 8 * dt;
      blob.vy += (ty - blob.y) * 8 * dt;
      blob.vx += Math.sin(time * 0.0007 + blob.phase) * 18 * dt;
      blob.vy += Math.cos(time * 0.0006 + blob.phase) * 14 * dt;
      if (attract) {
        const dx = pointer.x - blob.x;
        const dy = pointer.y - blob.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 220) {
          const pull = (1 - dist / 220) * 90;
          blob.vx += (dx / dist) * pull * dt;
          blob.vy += (dy / dist) * pull * dt;
        }
      }
    }
    // Continuous spring between neighbours: pulls them to an overlapping rest distance and
    // eases off with range. No pull/push flip, so merging and separating stay smooth.
    for (let i = 0; i < blobs.length; i++) {
      for (let j = i + 1; j < blobs.length; j++) {
        const a = blobs[i];
        const b = blobs[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const rest = a.r + b.r - 12;
        const reach = a.r + b.r + 90;
        if (dist >= reach) continue;
        const range = 1 - dist / reach;
        const f = (dist - rest) * 1.4 * range * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        a.vx += nx * f;
        a.vy += ny * f;
        b.vx -= nx * f;
        b.vy -= ny * f;
      }
    }
    for (const blob of blobs) {
      blob.vx *= Math.pow(0.86, dt * 60);
      blob.vy *= Math.pow(0.86, dt * 60);
      blob.x += blob.vx * dt;
      blob.y += blob.vy * dt;
      const pad = blob.r + 8;
      if (blob.x < pad) blob.vx += (pad - blob.x) * 12 * dt;
      if (blob.x > width - pad) blob.vx -= (blob.x - (width - pad)) * 12 * dt;
      if (blob.y < pad) blob.vy += (pad - blob.y) * 12 * dt;
      if (blob.y > height - pad) blob.vy -= (blob.y - (height - pad)) * 12 * dt;
    }
  }

  function draw() {
    if (gl && program && loc) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(loc.pos);
      gl.vertexAttribPointer(loc.pos, 2, gl.FLOAT, false, 0, 0);
      const dpr = canvas.width / width;
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      const packed = new Float32Array(BLOB_COUNT * 3);
      const vel = new Float32Array(BLOB_COUNT * 2);
      blobs.forEach((blob, index) => {
        packed[index * 3] = blob.x * dpr;
        packed[index * 3 + 1] = blob.y * dpr;
        packed[index * 3 + 2] = blob.r * dpr;
        vel[index * 2] = blob.vx;
        vel[index * 2 + 1] = blob.vy;
      });
      gl.uniform3fv(loc.blob, packed);
      gl.uniform2fv(loc.vel, vel);
      gl.uniform3f(loc.ink, 39 / 255, 39 / 255, 39 / 255);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }
    if (!ctx2d) return;
    const dpr = canvas.width / width;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, width, height);
    ctx2d.fillStyle = INK;
    for (const blob of blobs) {
      ctx2d.beginPath();
      ctx2d.ellipse(blob.x, blob.y, blob.r, blob.r, 0, 0, Math.PI * 2);
      ctx2d.fill();
    }
  }

  function tick(now: number) {
    frame = 0;
    if (!visible) return;
    if (width < MOBILE_MAX && last && now - last < MOBILE_FRAME_MS - 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    step(dt, now);
    draw();
    if (!reduceMotion.matches) frame = requestAnimationFrame(tick);
  }

  function start() {
    if (frame || reduceMotion.matches || !visible) {
      draw();
      return;
    }
    last = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  const onPointer = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.inside = true;
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const onMotion = () => {
    stop();
    start();
  };

  // Browsers can drop a WebGL context under memory or GPU pressure. Stop drawing instead of
  // throwing, and rebuild the program when the browser hands the context back.
  const onContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    gl = null;
    program = null;
    buffer = null;
    loc = null;
  };
  const onContextRestored = () => {
    if (!initGl()) ctx2d = canvas.getContext("2d");
    resize();
    start();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root);
  const visibility = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) start();
    else stop();
  });
  visibility.observe(root);

  root.addEventListener("pointermove", onPointer);
  root.addEventListener("pointerleave", onLeave);
  reduceMotion.addEventListener("change", onMotion);
  resize();
  start();

  return () => {
    stop();
    resizeObserver.disconnect();
    visibility.disconnect();
    root.removeEventListener("pointermove", onPointer);
    root.removeEventListener("pointerleave", onLeave);
    reduceMotion.removeEventListener("change", onMotion);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    // Do not call WEBGL_lose_context here: forcing the loss on unmount also killed the next
    // study's context in WebKit, which left the card blank. Let the browser reclaim it.
  };
}

function createProgram(gl: WebGLRenderingContext) {
  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vert || !frag) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  return program;
}
