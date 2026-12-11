// The sky behind the app in Glass: a nebula drawn on the GPU, one of its
// own for each subject (the owner, 10 Dec 2026: "a nebula like thing, same
// backdrop and based on the subject selected there will be transition and
// a particular nebula with high definition and detail").
//
// How: one hidden WebGL canvas paints a nebula (domain-warped noise, dark
// dust lanes, stars) once, at the screen's own resolution, and the frame
// is copied onto one of two plain canvases. Choosing another subject paints
// the next one onto the other canvas and cross-fades with a slow push in
// CSS, so the heavy drawing happens once per change, never per frame.
// Without WebGL nothing is made and the painted wallpaper stays.
// (sky.js is the public pages' starfield; this is the app's.)
// Called by shell.js (the wall), plan.js (the chosen guardian) and now.js
// (the next step's subject).

import { reducedMotion } from "./motion.js";
import { GUARDIANS } from "./art.js";

const MAX_PIXELS = 4_200_000; // about 2560 x 1640: sharp, still one quick frame
const MAX_DPR = 2;
const RESIZE_WAIT_MS = 220;
const HOME_ACCENT = "#7fd6c2"; // a calm mint when no subject is chosen

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// Three colours a sky (dust, glow, filaments) and where in the noise it sits.
// No violet: the owner asked for it to go on 10 Dec 2026.
const SKIES = {
  home: { c: ["#1f8f9a", "#e0607e", "#f0a64a"], seed: [0.0, 0.0] },
  physics: { c: ["#1d4fb8", "#5fd0ff", "#ffd59a"], seed: [3.1, 7.4] },
  chemistry: { c: ["#d9701f", "#2fb7a8", "#ff6f7d"], seed: [8.2, 1.9] },
  biology: { c: ["#13875a", "#3cc7c0", "#e8d36a"], seed: [5.6, 11.3] },
  maths: { c: ["#d8483c", "#ffc56a", "#3aa0c8"], seed: [12.4, 4.2] },
  computing: { c: ["#d63a7e", "#39d0e0", "#3d6bff"], seed: [2.2, 15.8] },
  commerce: { c: ["#b9822a", "#5cc28a", "#2a8fa0"], seed: [15.1, 9.6] },
  words: { c: ["#1f9e9a", "#2d7fd6", "#ff8aa0"], seed: [9.9, 13.7] },
  art: { c: ["#e0682a", "#ff5f8f", "#2ab0a0"], seed: [6.8, 18.2] },
  // The calendar's own: gold, teal and a warm rose, the colours of a day.
  calendar: { c: ["#c7861f", "#46c8b0", "#ff7f6a"], seed: [20.3, 6.1] },
};

// Now's sky (the owner, 11 Dec 2026: "the collection of galaxies and
// nebula of the subjects and the calendar nebula"): the student's subjects
// as objects in one field, a cloud or a spiral galaxy each in its own
// colours, around the calendar's nebula, the home sky faint behind them.
// Slots are [x, y, radius, kind] in the shader's units (the shorter side
// is 1; y up); kind 0 is a nebula, 1 a galaxy, the next numbers its tilt
// and turn. Portrait screens swap x and y.
const GALLERY_MAX = 6;
const SLOTS = [
  [-0.62, 0.26, 0.36, 0, 0, 0],
  [0.56, 0.3, 0.27, 1, 0.42, 0.5],
  [0.72, -0.24, 0.34, 0, 0, 0],
  [-0.16, 0.04, 0.26, 0, 0, 0],
  [-0.6, -0.3, 0.24, 1, 0.5, -0.8],
  [0.14, -0.36, 0.24, 1, 0.62, 1.2],
];

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uSeed;
uniform vec3 uC0, uC1, uC2;
uniform float uScale;
uniform float uN;
uniform vec4 uObj[6];
uniform vec2 uObjT[6];
uniform vec3 uObjC[18];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 8; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
// A star in each cell of a grid of 'cell' pixels, if the cell draws one.
float stars(vec2 px, float cell, float keep, float size) {
  vec2 g = floor(px / cell);
  float h = hash(g);
  if (h < keep) return 0.0;
  vec2 at = (g + vec2(hash(g + 3.7), hash(g + 9.1))) * cell;
  float d = length(px - at) / size;
  float twinkle = 0.35 + 0.65 * hash(g + 1.3);
  return exp(-d * d * 1.6) * twinkle;
}
// A few bright stars with four-point diffraction spikes, as a telescope
// sees them: the sky's landmarks.
float spiked(vec2 px, float cell, float keep, float s) {
  vec2 g = floor(px / cell);
  if (hash(g + 5.5) < keep) return 0.0;
  vec2 at = (g + 0.2 + 0.6 * vec2(hash(g + 2.1), hash(g + 7.7))) * cell;
  vec2 d = abs(px - at);
  float core = exp(-dot(d, d) / (2.6 * s * s));
  float spikes = exp(-d.x / (0.7 * s)) * exp(-d.y / (22.0 * s)) + exp(-d.y / (0.7 * s)) * exp(-d.x / (22.0 * s));
  float halo = exp(-length(d) / (9.0 * s)) * 0.18;
  return (core * 1.4 + spikes * 0.55 + halo) * (0.6 + 0.4 * hash(g + 4.4));
}
// A subject's nebula, a cloud that thins out to the edge of its circle.
vec3 cloud(vec2 d, vec3 c0, vec3 c1, vec3 c2, vec2 seed) {
  vec2 p = d * 1.5 + seed;
  vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));
  float f = fbm(p + 2.8 * q);
  float fall = smoothstep(1.1, 0.12, length(d + (q - 0.5) * 0.8));
  float dens = pow(smoothstep(0.3, 0.95, f), 1.3) * fall;
  vec3 col = mix(c0, c1, smoothstep(0.3, 0.9, length(q))) * dens * 2.8;
  col += c2 * pow(max(0.0, f - 0.55) * 2.4, 2.4) * fall * 1.4;
  float ridge = pow(1.0 - abs(2.0 * fbm(p * 2.6 + q * 2.0 + 17.0) - 1.0), 6.0);
  col += mix(c1, c2, 0.5) * ridge * 0.4 * fall;
  col += vec3(1.0, 0.95, 0.88) * exp(-dot(d, d) * 40.0) * 0.35;
  return col;
}
// A subject's galaxy: two arms on a log spiral, a bright bulge, dust lanes
// along the arms and pink knots where stars are born. t = (tilt, turn).
vec3 galaxy(vec2 d, vec3 c0, vec3 c1, vec3 c2, vec2 t, vec2 seed) {
  float cs = cos(t.y), sn = sin(t.y);
  d = mat2(cs, -sn, sn, cs) * d;
  d.y /= max(0.25, t.x);
  float r = length(d);
  float a = atan(d.y, d.x);
  float wind = 2.0 * (a + 4.2 * log(r + 0.03));
  float arms = pow(0.5 + 0.5 * cos(wind), 3.0);
  float n = fbm(d * 6.0 + seed);
  float edge = smoothstep(1.0, 0.15, r);
  vec3 col = c1 * arms * exp(-r * 2.0) * (0.45 + 0.9 * n) * edge * 2.0;
  col += mix(c2, vec3(1.0, 0.93, 0.82), 0.6) * (exp(-r * 8.0) * 0.9 + exp(-r * r * 90.0) * 1.5);
  col += c1 * exp(-r * 3.4) * 0.18;
  float lane = pow(0.5 + 0.5 * cos(wind - 0.9), 6.0);
  col *= 1.0 - 0.6 * lane * smoothstep(0.05, 0.25, r) * smoothstep(0.9, 0.3, r);
  float knots = smoothstep(0.74, 0.92, fbm(d * 18.0 + seed * 3.0)) * arms * smoothstep(0.85, 0.12, r);
  col += c0 * knots * 1.5;
  return col;
}
vec3 gallery(vec2 uv) {
  vec3 col = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    if (float(i) >= uN) break;
    vec4 o = uObj[i];
    vec2 d = (uv - o.xy) / o.z;
    if (dot(d, d) > 2.4) continue;
    vec2 seed = o.xy * 13.0 + float(i) * 7.3;
    if (o.w > 0.5) col += galaxy(d, uObjC[i * 3], uObjC[i * 3 + 1], uObjC[i * 3 + 2], uObjT[i], seed);
    else col += cloud(d, uObjC[i * 3], uObjC[i * 3 + 1], uObjC[i * 3 + 2], seed);
  }
  return col;
}
void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = (px - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec2 p = uv * 2.1 + uSeed;
  vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));
  vec2 r = vec2(fbm(p + 3.6 * q + vec2(1.7, 9.2)), fbm(p + 3.6 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 3.2 * r);
  float lanes = fbm(p * 2.4 + r * 1.7 + 11.0);

  vec3 col = mix(uC0, uC1, smoothstep(0.25, 0.95, length(q)));
  col = mix(col, uC2, smoothstep(0.5, 1.0, r.x) * 0.85);
  float density = pow(smoothstep(0.22, 1.0, f), 1.45);
  col *= density * 2.1;
  float many = step(0.5, uN);
  // fine wisps on top of the large forms: the detail up close
  float wisps = fbm(p * 5.5 + r * 2.2 + 31.0);
  col *= 0.75 + 0.5 * wisps;
  col *= mix(1.0, smoothstep(0.3, 0.7, lanes), 0.75);
  col += uC1 * pow(max(0.0, f - 0.52) * 2.3, 2.6) * 0.9;
  col += uC2 * pow(max(0.0, r.y - 0.6) * 2.5, 3.0) * 0.35 * density;
  col += vec3(1.0, 0.96, 0.9) * pow(max(0.0, f - 0.66) * 3.0, 4.0) * 0.4;

  // Character (the owner, 10 Dec 2026: "the backdrop needs more
  // character"): thin bright filaments where the gas folds,
  float ridge = 1.0 - abs(2.0 * fbm(p * 2.8 + r * 2.4 + 47.0) - 1.0);
  ridge = pow(ridge, 7.0);
  col += mix(uC1, uC2, smoothstep(0.3, 0.8, q.y)) * ridge * 0.42 * smoothstep(0.05, 0.5, density + 0.15);
  // dark pillars of dust standing in front, lit along their edges,
  float pil = fbm(p * 1.25 + r * 0.6 + 21.0);
  float body = smoothstep(0.6, 0.72, pil);
  float rim = smoothstep(0.55, 0.6, pil) - smoothstep(0.6, 0.66, pil);
  col *= 1.0 - 0.72 * body;
  col += mix(uC2, vec3(1.0, 0.95, 0.85), 0.35) * rim * 0.55 * smoothstep(0.1, 0.6, density + 0.25);
  // and a warm glow at the heart of the cloud.
  col += uC1 * exp(-length(uv - vec2(0.18, 0.12)) * 2.4) * 0.22 * (0.4 + density);
  // With the subjects' objects, the home sky goes faint behind them.
  col = mix(col, col * 0.22 + gallery(uv), many);

  float s = uScale;
  float st = stars(px, 5.0 * s, 0.985, 0.7 * s) * 0.75
           + stars(px + 37.0, 23.0 * s, 0.93, 1.1 * s)
           + stars(px + 91.0, 71.0 * s, 0.9, 1.7 * s) * 1.2;
  col += vec3(0.92, 0.95, 1.0) * st * (1.0 - density * 0.6);
  col += mix(vec3(1.0), uC1, 0.25) * spiked(px + 13.0, 290.0 * s, 0.62, 1.6 * s) * (1.0 - body * 0.8);

  // Quiet at the edges and towards the bottom, where the text sits.
  vec2 e = px / uRes;
  float vignette = smoothstep(1.15, 0.25, length((e - vec2(0.5, 0.62)) * vec2(1.0, 1.25)));
  col *= mix(mix(0.3, 0.6, many), 1.0, vignette);
  col *= mix(mix(0.4, 0.62, many), 1.0, smoothstep(0.0, 0.5, e.y));
  col = col / (1.0 + col * 0.45);
  gl_FragColor = vec4(col + vec3(0.012, 0.014, 0.024), 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "nebula shader");
  return s;
}

function painter() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "nebula program");
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u("uRes"), seed: u("uSeed"), c0: u("uC0"), c1: u("uC1"), c2: u("uC2"), scale: u("uScale"), n: u("uN"), obj: u("uObj"), objT: u("uObjT"), objC: u("uObjC") };
  return {
    // Paints a sky at w x h device pixels onto the 2D canvas 'into'.
    paint(sky, w, h, scale, into) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.res, w, h);
      gl.uniform2f(U.seed, sky.seed[0], sky.seed[1]);
      gl.uniform3fv(U.c0, hex(sky.c[0]));
      gl.uniform3fv(U.c1, hex(sky.c[1]));
      gl.uniform3fv(U.c2, hex(sky.c[2]));
      gl.uniform1f(U.scale, scale);
      const objs = galleryObjects(sky.members || [], w / h);
      gl.uniform1f(U.n, objs.n);
      gl.uniform4fv(U.obj, objs.obj);
      gl.uniform2fv(U.objT, objs.turn);
      gl.uniform3fv(U.objC, objs.colours);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      into.width = w;
      into.height = h;
      into.getContext("2d").drawImage(canvas, 0, 0);
    },
  };
}

/** The uniforms for a field of subjects' objects at an aspect ratio. */
function galleryObjects(members, aspect) {
  const list = members.slice(0, GALLERY_MAX);
  const obj = new Float32Array(GALLERY_MAX * 4);
  const turn = new Float32Array(GALLERY_MAX * 2);
  const colours = new Float32Array(GALLERY_MAX * 9);
  list.forEach((m, i) => {
    const [x, y, r, kind, tilt, rot] = SLOTS[i];
    const [sx, sy] = aspect >= 1 ? [x * Math.min(1, aspect / 1.6), y] : [y * 0.9, x * Math.min(1, 1 / aspect / 1.6)];
    obj.set([sx, sy, r, kind], i * 4);
    turn.set([tilt, rot], i * 2);
    colours.set((SKIES[m] || SKIES.home).c.flatMap(hex), i * 9);
  });
  return { n: list.length, obj, turn, colours };
}

let sky = null; // the one nebula, once made

/**
 * Makes the nebula once. Returns its element (two stacked canvases) to put
 * in the wall, or null without WebGL.
 * @returns {HTMLElement|null}
 */
export function createNebula() {
  if (sky) return sky.el;
  let paint;
  try {
    paint = painter();
  } catch (err) {
    console.warn("panalo: nebula unavailable", err);
    return null;
  }
  if (!paint) return null;
  const layers = [document.createElement("canvas"), document.createElement("canvas")];
  const el = document.createElement("div");
  el.className = "nebula";
  el.setAttribute("aria-hidden", "true");
  layers.forEach((c) => (c.className = "nebula-layer"));
  el.append(...layers);
  let front = 0;
  let name = null;
  let size = "";
  const draw = (next, fade) => {
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    let w = Math.round(window.innerWidth * dpr);
    let h = Math.round(window.innerHeight * dpr);
    const over = Math.sqrt((w * h) / MAX_PIXELS);
    if (over > 1) {
      w = Math.round(w / over);
      h = Math.round(h / over);
    }
    size = `${window.innerWidth}x${window.innerHeight}`;
    const back = fade ? 1 - front : front;
    paint.paint(next.startsWith("gallery:") ? { ...SKIES.home, members: next.slice(8).split(",") } : SKIES[next] || SKIES.home, w, h, w / window.innerWidth, layers[back]);
    if (!fade) {
      layers[back].classList.add("on");
      return;
    }
    layers[front].classList.remove("on");
    layers[back].classList.add("on");
    front = back;
  };
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (`${window.innerWidth}x${window.innerHeight}` !== size) draw(name, false);
    }, RESIZE_WAIT_MS);
  });
  sky = {
    el,
    set(next) {
      const n = SKIES[next] || String(next).startsWith("gallery:") ? next : "home";
      if (n === name) return;
      const first = name === null;
      name = n;
      el.classList.toggle("still", reducedMotion());
      draw(n, !first);
    },
  };
  sky.set("home");
  return el;
}

/**
 * Turns the sky to a subject's nebula (a guardian family: "physics",
 * "chemistry" ...), or the home sky with null, and sets --sky to that
 * subject's own colour: what buttons, links and rings take on hover. The
 * colour follows even without the nebula.
 * @param {string|null} family
 */
export function setSky(family) {
  sky?.set(family);
  document.documentElement.style.setProperty("--sky", GUARDIANS[family] || HOME_ACCENT);
}

/**
 * Turns Now's sky to the student's subjects together: each subject's
 * nebula or galaxy, with the calendar's nebula among them. --sky takes the
 * colour of 'accent' (the next block's subject), or the home colour.
 * @param {string[]} families guardian families, in the student's order
 * @param {string|null} [accent]
 */
export function setGallery(families, accent = null) {
  const unique = [...new Set(families.filter((f) => SKIES[f]))].slice(0, GALLERY_MAX - 1);
  // The calendar's nebula sits in the middle of them, a little apart.
  const members = [...unique.slice(0, 3), "calendar", ...unique.slice(3)];
  sky?.set(`gallery:${members.join(",")}`);
  document.documentElement.style.setProperty("--sky", GUARDIANS[accent] || HOME_ACCENT);
}
