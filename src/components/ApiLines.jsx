import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/gsap.js';
import fallback from '../assets/api-lines.webp';

const COLORS = ['#2179e0', '#60a9e1', '#aeb8dc', '#e2cbb6', '#e7b6c9'];
const OFFSETS = [0, 0.6, 0.2, 0.8, 0.4];
const LEAD_IN = 40;
const DRAW_SECONDS = 3.4;
const DRAW_DELAYS = [0.3, 0.15, 0, 0.15, 0.3];
const DRAWN = -160;

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uDpr;
uniform float uTail;
uniform float uLeft[5];
uniform float uRight[5];
uniform float uFronts[5];
uniform vec3 uColors[5];

float spread, core, inner, outer, height;

float ease(float x) {
  float t = x;
  for (int n = 0; n < 5; n++) {
    float u = 1.0 - t;
    float at = 1.71 * u * u * t + 0.972 * u * t * t + t * t * t;
    float slope = 1.71 * u * u - 1.476 * u * t + 2.028 * t * t;
    t = clamp(t - (at - x) / slope, 0.0, 1.0);
  }
  return t * t * (3.0 - 2.0 * t);
}

float fanAt(float x) {
  float reach = outer - inner;
  return ease(clamp((abs(x) - inner + 0.153 * reach) / (1.216 * reach), 0.0, 1.0));
}

float wireY(float x, float i, float fan) {
  float e = max(abs(x) - core, 0.0) / (0.77 * (inner - core));
  float braid = cos(x * 10.7 / inner + 0.288 + i * 1.258) * exp(-e * e);
  return spread * (i - 2.0) * 0.5 * fan + height * braid;
}

float bell(float d, float s) { return exp(-(d * d) / (2.0 * s * s)); }

float beam(float across, float behind, float blurred, float size) {
  float blur = mix(1.1, 9.0 * size, blurred);
  float reach = length(vec2(across, max(-behind, 0.0) * mix(1.0, 0.28, blurred)));
  float light = bell(reach, blur) * mix(1.9, 0.38, sqrt(blurred));
  light += bell(reach, 7.0 * size + blur * 1.4) * mix(0.25, 0.15, blurred);
  return light * exp(-max(behind, 0.0) / uTail);
}

void main() {
  vec2 p = (gl_FragCoord.xy / uDpr - uSize * 0.5) * vec2(1.0, -1.0);
  float scale = min(uSize.x / 1732.0, 1.0);
  float small = 1.0 - smoothstep(0.6, 1.0, scale);
  spread = uSize.y * 0.342;
  core = 98.0 * small;
  inner = max(246.0 * scale, min(170.0, uSize.x * 0.35));
  outer = inner + max(445.0 * scale, 90.0);
  height = spread * mix(0.1, 0.135, small);

  float size = clamp(spread / 191.5, 0.5, 1.0);
  float away = min(abs(p.x) / mix(inner, outer, 0.818), 1.0);
  float blurred = 1.0 - away * away;
  float width = mix(14.4 * size, 1.04, away);
  float strength = 0.547 / mix(14.4, 1.04, away);

  float fan = fanAt(p.x);
  float before = fanAt(p.x - 0.5);
  float after = fanAt(p.x + 0.5);

  vec3 dark = vec3(1.0);
  for (int n = 0; n < 5; n++) {
    float i = float(n);
    float slope = wireY(p.x + 0.5, i, after) - wireY(p.x - 0.5, i, before);
    float d = abs(p.y - wireY(p.x, i, fan));
    float across = d / sqrt(1.0 + slope * slope);

    float ribbon = mix(d, across, away) / width;
    float wire = strength * exp(-0.693 * pow(ribbon, mix(7.0, 2.0, away)));
    wire += bell(across, 8.2 * size) * 0.026 * away;
    wire += bell(across, 121.0 * size) * mix(0.0021, 0.0043, away);
    float front = uFronts[n];
    wire *= smoothstep(front, front + mix(30.0, 150.0, blurred), abs(p.x));
    dark *= 1.0 - uColors[n] * wire;

    float head = p.x < 0.0 ? uLeft[n] : uRight[n];
    float light = beam(across, abs(p.x) - head, blurred, size) * smoothstep(10.0, 98.0, abs(p.x));
    light += beam(across, abs(p.x) - front, blurred, size) * smoothstep(${DRAWN}.0, 0.0, front);
    dark *= exp(-mix(uColors[n], vec3(1.0), 0.25) * light);
  }

  vec3 light = 1.0 - dark;
  light += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  light = max(light, 0.0);
  gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
}`;

function createProgram(gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export default function ApiLines({ className }) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return undefined;
    const el = host.current;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
    const program = gl && createProgram(gl);
    if (!program) {
      setFailed(true);
      return undefined;
    }
    el.appendChild(canvas);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name) => gl.getUniformLocation(program, name);
    const uSize = uniform('uSize');
    const uDpr = uniform('uDpr');
    const uTail = uniform('uTail');
    const uLeft = uniform('uLeft');
    const uRight = uniform('uRight');
    const uFronts = uniform('uFronts');
    gl.uniform3fv(uniform('uColors'), COLORS.flatMap(toRgb));

    const still = prefersReducedMotion();
    const left = new Float32Array(COLORS.length);
    const right = new Float32Array(COLORS.length);
    const fronts = new Float32Array(COLORS.length);
    let width = 0;
    let time = 0;
    let entered = false;
    let drawing = 0;
    let last = 0;
    let frame = 0;

    const draw = () => {
      if (!width) return;
      const tail = Math.max(110 * Math.min(width / 1732, 1), 44);
      const loop = 3.4 + Math.min(width, 2600) / 700;
      const headAt = (offset) => {
        const progress = time / loop - offset;
        if (still || progress < 0) return width * 2;
        return width / 2 + LEAD_IN - (progress % 1) * (width + LEAD_IN + tail * 6);
      };
      OFFSETS.forEach((offset, i) => {
        left[i] = headAt(offset);
        right[i] = headAt((offset + 0.5) % 1);
      });
      DRAW_DELAYS.forEach((delay, i) => {
        const undrawn = 1 - Math.min(Math.max((drawing - delay) / DRAW_SECONDS, 0), 1);
        fronts[i] = still ? DRAWN : DRAWN + (width / 2 + LEAD_IN - DRAWN) * undrawn ** 3;
      });
      gl.uniform1f(uTail, tail);
      gl.uniform1fv(uLeft, left);
      gl.uniform1fv(uRight, right);
      gl.uniform1fv(uFronts, fronts);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now) => {
      const step = Math.min((now - last) / 1000, 0.05);
      if (entered) drawing += step;
      if (drawing > DRAW_SECONDS * 0.7) time += step;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const sizeObserver = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, width, canvas.clientHeight);
      gl.uniform1f(uDpr, dpr);
      draw();
    });
    sizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting || still) return;
      if (entry.intersectionRatio >= 0.4) entered = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }, { threshold: [0, 0.4] });
    visibility.observe(el);

    const onLost = () => setFailed(true);
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [failed]);

  return (
    <div className={className} ref={host} aria-hidden="true">
      {failed && <img src={fallback} alt="" />}
    </div>
  );
}
