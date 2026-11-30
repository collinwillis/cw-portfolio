'use client';

import { useEffect, useRef, type MutableRefObject, type RefObject } from 'react';
import { BEAT } from '@/src/lib/beats';
import { gsap } from '@/src/lib/gsap';

/**
 * The daybreak wallpaper: a mesh gradient of azure sky with the sun coming up
 * at the right edge, drifting slowly under a faint silk sheen and leaning
 * toward the pointer. Given the lock timeline's progress, it plays the
 * unlock as a sunrise: light spreads from the sun until the whole frame is
 * the page's paper.
 *
 * Cheap by design: a capped resolution, about 30 fps on GSAP's ticker, and no
 * drawing at all off screen, in a hidden tab, or once the sunrise has reached
 * paper. Without WebGL, or while the context is lost, the CSS sky behind it
 * (--daybreak) shows.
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
// A spot the sky keeps legible for white type (Contact's header): its center, then how far across it is held
// entirely and how far out it lets go, in the same units as p. Nothing held without the second distance.
uniform vec4 u_hold;

const vec3 COBALT = vec3(0.106, 0.341, 0.871);
const vec3 AZURE = vec3(0.208, 0.533, 1.0);
const vec3 SKY = vec3(0.533, 0.776, 1.0);
const vec3 DEEP = vec3(0.09, 0.3, 0.82);
// The light, in the order it meets the sky: a pale clear blue, the horizon
// (#fff1df), then the sun's gold and coral.
const vec3 AIR = vec3(0.8, 0.89, 1.0);
const vec3 HORIZON = vec3(1.0, 0.9451, 0.8745);
const vec3 SUN = vec3(1.0, 0.765, 0.318);
const vec3 CORAL = vec3(1.0, 0.482, 0.373);
const vec3 SATIN = vec3(1.0, 0.98, 0.95);
// The page's paper, #f6f5f2 exactly: where the sunrise ends.
const vec3 PAPER = vec3(0.9647, 0.9608, 0.949);
// The unlock's progress at which paper has covered every screen: the cut.
const float COVERED = ${BEAT.cut.toFixed(3)};

float aspect;
// 0 on landscape screens, 1 on portrait ones.
float portrait;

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

// Where a light sits: x as a fraction of the width, y up from the bottom,
// in the landscape layout and in the portrait one.
vec2 place(vec2 landscape, vec2 tall) {
  vec2 c = mix(landscape, tall, portrait);
  return vec2(c.x * aspect, c.y);
}

// One soft light in the mesh.
float blob(vec2 p, vec2 center, float radius) {
  vec2 d = p - center;
  return exp(-dot(d, d) / (radius * radius));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  aspect = u_resolution.x / u_resolution.y;
  portrait = 1.0 - smoothstep(0.8, 1.2, aspect);
  float scale = mix(1.0, 0.75, portrait);
  vec2 p = vec2(uv.x * aspect, uv.y);
  // The held spot runs half as far again up and down as across, the way the light's band runs, so the light
  // only stands back from it rather than curving around it. Measured before the warp, so it stays on its type.
  float hold = u_hold.w > 0.0 ? 1.0 - smoothstep(u_hold.z, u_hold.w, length((p - u_hold.xy) * vec2(1.0, 0.65))) : 0.0;
  float t = u_time * 0.05;

  // Warp the space softly so the colors flow like silk instead of sitting in circles.
  vec2 warp = vec2(fbm(p * 1.4 + vec2(t, -t)), fbm(p * 1.4 + vec2(3.1 - t, 1.7 + t))) - 0.5;
  p += warp * 0.24 * scale + u_pointer * vec2(0.05, 0.03);

  // The sky: cobalt up top for the clock, azure, a lighter blue to the left,
  // and the deepest blue low in the middle, so the account always reads.
  float cobalt = blob(p, place(vec2(0.24, 1.0), vec2(0.1, 1.08)) + vec2(0.04 * sin(t * 1.3) * aspect, 0.03 * cos(t)), 0.62 * scale);
  float azure = blob(p, place(vec2(0.56, 0.76), vec2(0.85, 0.85)) + vec2(0.05 * cos(t * 0.9) * aspect, 0.04 * sin(t * 1.1)), 0.44 * scale);
  float sky = blob(p, place(vec2(0.04, 0.36), vec2(-0.1, 0.72)) + vec2(0.0, 0.05 * sin(t * 0.7)), 0.42 * scale);
  float deep = 2.5 * blob(p, place(vec2(0.47, -0.12), vec2(0.5, 0.02)) + vec2(0.015 * cos(t * 1.1) * aspect, 0.0), 0.58 * scale);
  float skyWeight = cobalt + azure + sky + deep;
  vec3 color = (COBALT * cobalt + AZURE * azure + SKY * sky + DEEP * deep) / max(skyWeight, 1e-5);
  // In the held spot the blue stays deep enough for white type: where the drift brings a lighter blue there, it
  // deepens toward the sky's deepest blue, only as far as a luminance of 0.15 (over 5:1 for white). Blue meets
  // blue here, before any light comes in.
  if (hold > 0.0) {
    float lum = dot(pow(color, vec3(2.2)), vec3(0.2126, 0.7152, 0.0722));
    color = mix(color, DEEP, hold * clamp((lum - 0.15) / max(lum - 0.1, 1e-3), 0.0, 1.0));
  }

  // The sun comes up at the right edge: low in the corner on wide screens,
  // between the notifications and the account on tall ones. It keeps to its
  // side of the screen at every width.
  float span = scale * mix(clamp(aspect / 1.6, 0.8, 1.25), 1.0, portrait);
  vec2 sun = place(vec2(0.99, 0.04), vec2(1.22, 0.5)) + vec2(0.03 * cos(t * 0.8) * aspect, 0.0);
  float glow = blob(p, place(vec2(0.86, 0.28), vec2(1.0, 0.5)) + vec2(0.03 * sin(t * 0.8) * aspect, 0.03 * cos(t)), 0.26 * span)
    + blob(p, place(vec2(0.92, 0.62), vec2(0.98, 0.42)) + vec2(0.02 * cos(t) * aspect, 0.0), 0.16 * span);
  float gold = blob(p, sun, 0.4 * span);
  float coral = blob(p, place(vec2(1.05, 0.34), vec2(1.18, 0.6)) + vec2(0.0, 0.04 * sin(t * 1.2)), 0.3 * span);
  float warmWeight = gold + coral;
  float lightWeight = glow + warmWeight;

  // How much of each point is light rather than sky. On wide screens the
  // edge is softened, since the band runs long there.
  float soften = mix(0.7, 1.0, portrait);
  float a = pow(max(lightWeight, 1e-6), soften);
  float b = pow(max(skyWeight, 1e-6), soften);
  // The light keeps away from the held spot, so the white type there reads wherever it drifts. Its colors
  // leave in the order they always fade, so the sky there is its own.
  float light = a / (a + b) * (1.0 - hold);
  float share = lightWeight / max(lightWeight + skyWeight, 1e-5) * (1.0 - hold);

  // Blue never meets warm: it brightens into a pale clear blue, then the
  // horizon, and the sun's color comes in only where the horizon already holds.
  color = mix(color, AIR, smoothstep(0.0, 0.6, light));
  color = mix(color, HORIZON, smoothstep(0.3, 0.75, light));
  vec3 warm = (SUN * gold + CORAL * coral) / max(warmWeight, 1e-5);
  color = mix(color, warm, warmWeight / max(lightWeight, 1e-5) * smoothstep(0.5, 0.88, share));

  // A faint sheen, like light across satin; none where the sky is deepest, or in the held spot.
  float f = fbm(p * 2.1 + warp * 2.2 + t);
  float shade = max(deep / max(skyWeight, 1e-5) * (1.0 - light), hold);
  color = mix(color, SATIN, smoothstep(0.56, 0.92, f) * 0.16 * (1.0 - shade));

  // Slightly deeper at the very top so the clock always reads. The sky only:
  // deepened, the pale light turns grey and the coral muddy.
  color *= mix(1.0, 0.9, smoothstep(0.72, 1.0, uv.y) * (1.0 - smoothstep(0.0, 0.5, light)));

  // The unlock: light spreads from the sun, a wide pale band ahead of paper.
  // The front keeps an even pace: eased, it would linger where it can't be
  // seen (behind the sun), then rush the screen. The pace is set by how far
  // the screen reaches from the sun, so a phone and an ultrawide are covered
  // at the same beat: paper reaches the farthest corner at the cut, as the
  // lock layer finishes dissolving into the paper behind it, and nowhere
  // does the light finish early and leave blank paper before the title.
  // Applied last, so nothing tints the paper. Without WebGL, the lock
  // screen's CSS bloom draws this same front: keep the two in step.
  float reach = length(vec2(max(sun.x, aspect - sun.x), max(sun.y, 1.0 - sun.y)));
  float front = mix(-0.3, reach + 0.35, max(u_unlock - 0.08, 0.0) / (COVERED - 0.08));
  float d = distance(p, sun);
  // A slight waver; it only matters inside the moving band.
  if (d > front - 0.4 && d < front + 0.55) d += (fbm(p * 3.0 + t) - 0.5) * 0.08;
  float lead = (1.0 - smoothstep(front, front + 0.5, d)) * smoothstep(0.0, 0.08, u_unlock);
  float core = 1.0 - smoothstep(front - 0.35, front, d);
  color = mix(color, mix(AIR, HORIZON, light), lead * 0.85);
  color = mix(color, PAPER, core);

  gl_FragColor = vec4(color, 1.0);
}
`;

/** Drawing-buffer budgets. The field is soft, so nobody sees the difference. */
const FINE_PIXELS = 350_000;
const COARSE_PIXELS = 200_000;
/** About 30 fps while the sky drifts. The slack absorbs ticker jitter, so 60 Hz draws every other frame. */
const FRAME_MS = 33;
const SLACK_MS = 4;
/** The drift starts somewhere pretty rather than at 0; the CSS sky matches this frame. */
const START_SECONDS = 30;

interface Scene {
  program: WebGLProgram;
  shaders: WebGLShader[];
  buffer: WebGLBuffer;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  pointer: WebGLUniformLocation | null;
  unlock: WebGLUniformLocation | null;
  hold: WebGLUniformLocation | null;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  // A lost context fails every call quietly; only a real compile error is worth a warning.
  if (!gl.isContextLost()) console.warn(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

/** The program, the one triangle that covers the screen, and the uniforms. Null if the context can't build them. */
function createScene(gl: WebGLRenderingContext): Scene | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  // Frees whatever was made, so a failed build leaves nothing behind.
  const fail = () => {
    gl.deleteBuffer(buffer);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteProgram(program);
    return null;
  };
  if (!vertex || !fragment || !program || !buffer) return fail();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  return {
    program,
    shaders: [vertex, fragment],
    buffer,
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    time: gl.getUniformLocation(program, 'u_time'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    unlock: gl.getUniformLocation(program, 'u_unlock'),
    hold: gl.getUniformLocation(program, 'u_hold'),
  };
}

function destroyScene(gl: WebGLRenderingContext, scene: Scene) {
  gl.deleteBuffer(scene.buffer);
  for (const shader of scene.shaders) gl.deleteShader(shader);
  gl.deleteProgram(scene.program);
}

interface WallpaperProps {
  className?: string;
  /** The lock timeline's progress, 0 to 1: the sunrise that ends in paper. */
  unlockRef?: MutableRefObject<number>;
  /**
   * An element the sky keeps legible behind: the light stays away from it and the blue stays deep, so white
   * type on it reads wherever the sky drifts. Its CSS says how far across from its center: `--hold-inner` (held
   * fully) and `--hold-outer` (let go by). Unset, nothing is held.
   */
  holdRef?: RefObject<HTMLElement | null>;
}

export default function Wallpaper({ className, unlockRef, holdRef }: WallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    let reduced = reducedQuery.matches;

    let gl: WebGLRenderingContext | null = null;
    let scene: Scene | null = null;
    let onScreen = false;
    // Set past the cut, where the sky is paper and the lock layer has handed over to the stage.
    let parked = false;
    let needsResize = true;
    let dirty = true;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    // Seconds of drift. The clock only runs while drawing, so the sky picks up where it left off.
    let clock = START_SECONDS;
    let lastDraw = 0;
    let lastUnlock = -1;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    // The held spot (see u_hold). Its reach in px comes from its CSS, read when the layout changes; where it
    // is comes from the page every frame, so it follows a reply lifting Contact's header.
    const holdReach = { inner: 0, outer: 0 };
    const hold = [0, 0, 0, 0];

    const unlockValue = () => (unlockRef ? Math.min(Math.max(unlockRef.current, 0), 1) : 0);

    const readHold = () => {
      const el = holdRef?.current;
      if (!el) return;
      const style = getComputedStyle(el);
      holdReach.inner = parseFloat(style.getPropertyValue('--hold-inner')) || 0;
      holdReach.outer = parseFloat(style.getPropertyValue('--hold-outer')) || 0;
    };

    /** Finds the held spot again, in the shader's units (the canvas is 1 tall, y runs up). True if it changed. */
    const placeHold = () => {
      if (!holdRef) return false;
      const el = holdRef.current;
      const frame = canvas.getBoundingClientRect();
      const box =
        el && holdReach.outer && frame.height && el.getClientRects().length ? el.getBoundingClientRect() : null;
      const next = box
        ? [
            (box.left + box.width / 2 - frame.left) / frame.height,
            1 - (box.top + box.height / 2 - frame.top) / frame.height,
            holdReach.inner / frame.height,
            holdReach.outer / frame.height,
          ]
        : [0, 0, 0, 0];
      if (next.every((v, i) => Math.abs(v - hold[i]) < 1e-4)) return false;
      hold.splice(0, 4, ...next);
      return true;
    };

    const resize = (context: WebGLRenderingContext, current: Scene) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const budget = coarseQuery.matches ? COARSE_PIXELS : FINE_PIXELS;
      const scale = Math.min(dpr, Math.sqrt(budget / Math.max(1, width * height)));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      context.viewport(0, 0, w, h);
      context.uniform2f(current.resolution, w, h);
      needsResize = false;
    };

    const draw = (now: number, unlock: number) => {
      if (!gl || !scene) return;
      if (needsResize) resize(gl, scene);
      // Clamped, so a pause (off screen, hidden tab) resumes smoothly instead of jumping.
      const dt = lastDraw ? Math.min(now - lastDraw, 100) : 0;
      lastDraw = now;
      if (!reduced) {
        clock += dt / 1000;
        const k = 1 - Math.pow(0.96, dt / 16.7);
        pointer.x += (pointer.tx - pointer.x) * k;
        pointer.y += (pointer.ty - pointer.y) * k;
      }
      gl.uniform1f(scene.time, clock);
      gl.uniform2f(scene.pointer, pointer.x, pointer.y);
      gl.uniform1f(scene.unlock, unlock);
      if (holdRef) gl.uniform4f(scene.hold, hold[0], hold[1], hold[2], hold[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      lastUnlock = unlock;
      dirty = false;
    };

    const tick = () => {
      if (!scene || !onScreen || document.hidden) return;
      const unlock = unlockValue();
      const now = performance.now();
      if (unlock >= BEAT.cut) {
        // Paper from here on: one last frame, then nothing until the lock comes back.
        if (!parked) draw(now, unlock);
        parked = true;
        return;
      }
      parked = false;
      if (placeHold()) dirty = true;
      const changed = unlock !== lastUnlock;
      if (reduced) {
        if (changed || dirty || needsResize) draw(now, unlock);
        return;
      }
      // Every tick while the unlock scrubs, about 30 fps otherwise.
      if (!changed && !dirty && !needsResize && now - lastDraw < FRAME_MS - SLACK_MS) return;
      draw(now, unlock);
    };

    // GSAP's ticker calls listeners in the order they were added, and Lenis
    // adds its own after this effect. Joining on the first tick puts the sky
    // after Lenis, so each frame reads that frame's scroll.
    const join = () => {
      gsap.ticker.remove(join);
      gsap.ticker.add(tick);
    };

    const build = () => {
      if (!gl) return;
      scene = createScene(gl);
      if (!scene) return;
      needsResize = true;
      lastDraw = 0;
      readHold();
      placeHold();
      draw(performance.now(), unlockValue());
      canvas.style.visibility = '';
      canvas.dataset.ready = '';
    };

    const onLost = (event: Event) => {
      // Lets the browser restore the context. Until then the CSS sky shows:
      // at once, since a lost canvas paints blank and shouldn't fade out.
      event.preventDefault();
      scene = null;
      canvas.style.visibility = 'hidden';
      delete canvas.dataset.ready;
    };

    const onRestored = () => build();

    const start = () => {
      if (gl) return;
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      });
      // No WebGL: the CSS sky stays.
      if (!gl) return;
      canvas.addEventListener('webglcontextlost', onLost);
      canvas.addEventListener('webglcontextrestored', onRestored);
      if (!gl.isContextLost()) build();
      gsap.ticker.add(join);
    };

    const onPointer = (event: PointerEvent) => {
      // Touch moves are scrolls, not a hand over the sky.
      if (event.pointerType === 'touch') return;
      pointer.tx = event.clientX / window.innerWidth - 0.5;
      pointer.ty = 0.5 - event.clientY / window.innerHeight;
    };

    const onReducedChange = () => {
      reduced = reducedQuery.matches;
      dirty = true;
    };

    const resizeObserver = new ResizeObserver(entries => {
      const entry = entries[entries.length - 1];
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      needsResize = true;
      readHold();
    });
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(entries => {
      onScreen = entries[entries.length - 1].isIntersecting;
    });
    visibility.observe(canvas);

    // The lock screen's sky draws at once. Any other (Contact's) compiles only
    // once it comes within a screen of view, so a first visit compiles one shader.
    let approach: IntersectionObserver | null = null;
    if (unlockRef) start();
    else {
      approach = new IntersectionObserver(
        entries => {
          if (!entries[entries.length - 1].isIntersecting) return;
          approach?.disconnect();
          start();
        },
        { rootMargin: '100% 0px' }
      );
      approach.observe(canvas);
    }

    window.addEventListener('pointermove', onPointer, { passive: true });
    reducedQuery.addEventListener('change', onReducedChange);

    return () => {
      gsap.ticker.remove(join);
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
      visibility.disconnect();
      approach?.disconnect();
      window.removeEventListener('pointermove', onPointer);
      reducedQuery.removeEventListener('change', onReducedChange);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      // React keeps this canvas (StrictMode runs effects twice), so free what
      // this run built and leave the context alive for the next run.
      if (gl && scene && !gl.isContextLost()) destroyScene(gl, scene);
      scene = null;
      canvas.style.visibility = '';
      delete canvas.dataset.ready;
    };
  }, [unlockRef, holdRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
