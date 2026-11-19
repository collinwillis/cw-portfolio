'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { prefersReducedMotion } from '@/src/lib/hooks';

/**
 * A live wallpaper: a mesh gradient of daybreak colors, azure sky with warm
 * coral and gold light, drifting slowly under a faint silk sheen and leaning
 * toward the pointer. Renders at a capped resolution, pauses off screen, and
 * falls back to the CSS gradient behind it when WebGL is unavailable.
 */

const VERTEX = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_unlock;

const vec3 COBALT = vec3(0.106, 0.341, 0.871);
const vec3 AZURE = vec3(0.208, 0.533, 1.0);
const vec3 SKY = vec3(0.533, 0.776, 1.0);
const vec3 HORIZON = vec3(1.0, 0.95, 0.87);
const vec3 SUN = vec3(1.0, 0.765, 0.318);
const vec3 CORAL = vec3(1.0, 0.482, 0.373);
const vec3 LIGHT = vec3(1.0, 0.98, 0.95);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotation = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = rotation * p * 2.03 + 0.11;
    amplitude *= 0.5;
  }
  return value;
}

// One soft light source in the mesh.
vec3 blob(vec2 p, vec2 center, float radius, vec3 color, inout float weight) {
  vec2 d = p - center;
  float k = exp(-dot(d, d) / (radius * radius));
  weight += k;
  return color * k;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = u_time * 0.05;

  // Warp the space softly so the colors flow like silk instead of sitting in circles.
  vec2 warp = vec2(fbm(p * 1.4 + vec2(t, -t)), fbm(p * 1.4 + vec2(3.1 - t, 1.7 + t))) - 0.5;
  p += warp * 0.24 + u_pointer * vec2(0.05, 0.03);

  float w = 0.0;
  vec3 c = vec3(0.0);
  // Sky across the top and left; the sun comes up in the lower right.
  // Blue never meets warm directly: a pale horizon sits between them,
  // so the blend runs blue, white, gold, the way a real sunrise does.
  c += blob(p, vec2((0.24 + 0.04 * sin(t * 1.3)) * aspect, 1.0 + 0.03 * cos(t)), 0.62, COBALT, w);
  c += blob(p, vec2((0.56 + 0.05 * cos(t * 0.9)) * aspect, 0.76 + 0.04 * sin(t * 1.1)), 0.44, AZURE, w);
  c += blob(p, vec2(0.04 * aspect, 0.36 + 0.05 * sin(t * 0.7)), 0.42, SKY, w);
  c += blob(p, vec2((0.4 + 0.04 * cos(t * 1.1)) * aspect, 0.0), 0.38, AZURE, w);
  c += blob(p, vec2((0.76 + 0.03 * sin(t * 0.8)) * aspect, 0.32 + 0.03 * cos(t)), 0.26, HORIZON, w);
  c += blob(p, vec2((0.88 + 0.02 * cos(t)) * aspect, 0.6), 0.16, HORIZON, w);
  c += blob(p, vec2((0.97 + 0.03 * cos(t * 0.8)) * aspect, 0.06), 0.37, SUN, w);
  c += blob(p, vec2(1.03 * aspect, 0.33 + 0.04 * sin(t * 1.2)), 0.28, CORAL, w);
  vec3 color = c / max(w, 0.0001);

  // A faint sheen, like light across satin.
  float f = fbm(p * 2.1 + warp * 2.2 + t);
  color = mix(color, LIGHT, smoothstep(0.56, 0.92, f) * 0.16);

  // Slightly deeper at the very top so the clock always reads.
  color *= mix(0.9, 1.0, smoothstep(1.0, 0.72, uv.y));
  color = mix(color, color * 0.9, u_unlock * 0.4);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface WallpaperProps {
  className?: string;
  /** 0 to 1 as the lock screen dissolves; deepens the color a touch. */
  unlockRef?: MutableRefObject<number>;
}

export default function Wallpaper({ className, unlockRef }: WallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertex || !fragment) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle that covers the screen.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uPointer = gl.getUniformLocation(program, 'u_pointer');
    const uUnlock = gl.getUniformLocation(program, 'u_unlock');

    const reduced = prefersReducedMotion();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let frame = 0;
    let visible = true;
    let running = false;
    // Start somewhere pretty rather than at t = 0.
    const epoch = performance.now() - 30_000;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // Cap the pixel count; the field is soft enough that nobody sees the difference.
      const scale = Math.min(dpr, Math.sqrt(900_000 / Math.max(1, w * h)));
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
    };

    const draw = (now: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      gl.uniform1f(uTime, (now - epoch) / 1000);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uUnlock, unlockRef?.current ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = event.clientX / window.innerWidth - 0.5;
      pointer.ty = 0.5 - event.clientY / window.innerHeight;
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);

    resize();
    draw(performance.now());
    canvas.dataset.ready = '';
    start();

    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [unlockRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
