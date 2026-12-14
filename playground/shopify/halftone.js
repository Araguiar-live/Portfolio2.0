import {
  noise,
  spline,
  hsl,
  vec2,
  rand,
} from 'https://unpkg.com/@thi.ng/shader-ast@0.4.0/src/index.js';
import {
  halfstep,
} from 'https://unpkg.com/@thi.ng/shader-ast@0.4.0/src/ops.js';

// Constants for dot sizes & clustering behavior.
const BLOBS = [
  // Large dots with slight opacity for a diffused, hazy background effect.
  {
    radius: 0.8,
    min: 0.05,
    max: 0.15,
    color: hsl(0, 0, 0.7),
  },
  // Medium dots for overall fill with a noticeable presence.
  {
    radius: 0.4,
    min: 0.1,
    max: 0.25,
    color: hsl(0, 0, 0.8),
  },
  // Small, bright dots for sparkle and detail.
  {
    radius: 0.2,
    min: 0.15,
    max: 0.3,
    color: hsl(0, 0, 0.9),
  },
];

const SPEED = 0.000005; // Overall animation speed.
const MAX_DISPERSION = 2.0; // Increased dispersion for a more spread-out effect.
const BOTTOM_FRAME_HEIGHT = 0.3; // Normalized height for the bottom frame effect.
const BLUR_STRENGTH = 0.6; // Halftone blur strength

/**
 * Creates a halftone shader function.
 * This function generates a pattern of dots with varying sizes, opacities, and positions,
 * influenced by time, cursor position, and noise.
 *
 * @param {object} props - The properties for the halftone effect.
 * @param {HTMLCanvasElement} props.canvas - The canvas element to render on.
 * @param {Array<number>} props.resolution - The [width, height] of the canvas.
 * @returns {function(number, Array<number>): void} A function to render the halftone effect.
 */
export function halftone({
  canvas,
  resolution
}) {
  const gl = canvas.getContext('webgl');
  if (!gl) {
    console.error('WebGL not supported');
    return () => {};
  }

  const vsSource = `
        attribute vec2 position;
        void main() {
            gl_Position = vec4(position, 0, 1);
        }
    `;

  const fsSource = `
        precision highp float;
        uniform vec2 resolution;
        uniform float time;
        uniform vec2 pointer;

        // Custom noise function for more organic patterns
        float N(vec2 p) {
            return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
        }

        // Halftone dot rendering
        float dot(vec2 uv, float radius, float minOpacity, float maxOpacity) {
            float d = length(uv);
            float f = halfstep(radius, d);
            return mix(minOpacity, maxOpacity, f);
        }

        void main() {
            vec2 uv = gl_FragCoord.xy / resolution.xy;
            uv.y = 1.0 - uv.y; // Flip Y for typical UV coordinates

            vec3 color = vec3(0.0);

            // Time-based animation and pointer influence
            vec2 offset = vec2(
                N(vec2(time * ${SPEED}, 0.0)) * ${MAX_DISPERSION},
                N(vec2(0.0, time * ${SPEED})) * ${MAX_DISPERSION}
            );
            vec2 center = vec2(0.5, 0.5) + offset * 0.1 + (pointer - 0.5) * 0.2;

            // Varying cluster centers and sizes
            ${BLOBS.map((blob, i) => `
                vec2 blobCenter${i} = center + vec2(
                    sin(time * ${SPEED * (i + 1)} + ${rand(i) * 10.0}) * ${MAX_DISPERSION * (0.1 + i * 0.05)},
                    cos(time * ${SPEED * (i + 1)} + ${rand(i) * 10.0}) * ${MAX_DISPERSION * (0.1 + i * 0.05)}
                );
                float dotVal${i} = dot(uv - blobCenter${i}, ${blob.radius}, ${blob.min}, ${blob.max});
                color += vec3(${blob.color.h}, ${blob.color.s}, ${blob.color.l}) * dotVal${i};
            `).join('')}

            // Apply vignette for edge fading
            float vignette = smoothstep(0.0, 0.8, length(uv - 0.5));
            color *= vignette;

            // Create a bottom frame effect by reducing dots in the upper part
            float bottomFrameMask = smoothstep(0.0, 0.1, uv.y - (1.0 - ${BOTTOM_FRAME_HEIGHT}));
            color *= bottomFrameMask;

            gl_FragColor = vec4(color, 1.0);
        }
    `;

  const program = createProgram(gl, vsSource, fsSource);
  gl.useProgram(program);

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const positionLoc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(positionLoc);
  gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

  const resolutionLoc = gl.getUniformLocation(program, 'resolution');
  const timeLoc = gl.getUniformLocation(program, 'time');
  const pointerLoc = gl.getUniformLocation(program, 'pointer');

  gl.uniform2f(resolutionLoc, resolution[0], resolution[1]);

  let pointerPos = [0.5, 0.5]; // Normalized pointer position

  // Handle pointer movement to influence the halftone
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerPos = [(e.clientX - rect.left) / rect.width, 1.0 - (e.clientY - rect.top) / rect.height];
  });

  function render(time) {
    gl.uniform1f(timeLoc, time);
    gl.uniform2f(pointerLoc, pointerPos[0], pointerPos[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  return render;
}

function createProgram(gl, vsSource, fsSource) {
  const vs = loadShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(`Unable to initialize the shader program: ${gl.getProgramInfoLog(program)}`);
    return null;
  }
  return program;
}

function loadShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(`An error occurred compiling the shaders: ${gl.getShaderInfoLog(shader)}`);
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}
