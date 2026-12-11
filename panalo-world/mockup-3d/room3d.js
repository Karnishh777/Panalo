// Panalo World: the room in real 3D (three.js r160). The page (ui.js, adapt.js)
// drives it through window.PanaloRoom; it answers with window events:
// room:ready, room:pick, room:hover, room:home, room:fail. Every model is built
// here in code and every texture is painted on a canvas: nothing to download.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const gsap = window.gsap;
const stage = document.getElementById("stage");
const host = document.getElementById("gl");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SMALL = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
const DEG = Math.PI / 180;
const AZ_MIN = -12;
const AZ_MAX = 96;
const POL_MIN = 40;
const POL_MAX = 76;
const HOME = { az: 40, pol: 57, r: 8.6, tx: 0, ty: 0.75, tz: 0, fov: 30 };
const APERTURE_HOME = 0.0006;
const APERTURE_CLOSE = 0.0022;
const BOARDS = [1.46, 1.06, 1.86]; // shelf boards, filled in this order
const BULB_COUNT = 18;
const WEATHER = { sun: 1, soft: 0.6, grey: 0.18 };

// Where the camera goes when a piece is picked.
const VIEWS = {
  desk: { t: [1.0, 0.88, -1.5], az: 18, pol: 63, r: 3.3 },
  shelf: { t: [-1.85, 1.45, -0.55], az: 74, pol: 76, r: 2.9 },
  plant: { t: [-1.55, 0.6, -1.5], az: 30, pol: 66, r: 3.1 },
  beanbag: { t: [-1.05, 0.3, 0.72], az: 34, pol: 58, r: 2.9 },
  kit: { t: [1.3, 0.4, 1.1], az: 44, pol: 60, r: 2.9 },
  easel: { t: [1.5, 1.1, -0.05], az: 52, pol: 76, r: 3.1 },
  window: { t: [-0.6, 1.5, -2.0], az: 6, pol: 79, r: 3.7 },
  lights: { t: [-1.5, 2.05, -0.9], az: 58, pol: 84, r: 4.3 },
  frames: { t: [-1.95, 1.58, 0.95], az: 88, pol: 80, r: 2.9 },
  clock: { t: [1.05, 1.82, -2.0], az: 10, pol: 83, r: 2.3 },
};

const PERSONA = {
  aarav: { accent: "#ff6a3d", fabric: "#d9573a", wall: "#efdcc4", block: "Physics · Current electricity", plaque: "Aarav's room", rug: ["#ece0c8", "#d9774f", "#f3e9d6", "#2f6f73", "#ece0c8", "#e2b35a"] },
  meera: { accent: "#2f8fd8", fabric: "#2f7fc4", wall: "#e3e7dc", block: "SAT Math · Linear equations", plaque: "Meera's room", rug: ["#ebe5d6", "#4f9bd6", "#f4eee0", "#d6a24a", "#ebe5d6", "#7fae8a"] },
};

const GROWTH = [
  { wood: "plywood", books: 7, plant: 0.45, bulbs: 0, frames: 0 },
  { wood: "pine", books: 10, plant: 0.7, bulbs: 6, frames: 1 },
  { wood: "oak", books: 14, plant: 0.85, bulbs: 10, frames: 2 },
  { wood: "walnut", books: 20, plant: 1, bulbs: 14, frames: 3 },
  { wood: "teak", books: 28, plant: 1.15, bulbs: 18, frames: 4 },
];

const TIMES = {
  morning: { sun: 3.0, sunC: "#ffd2a1", sunP: [-3.4, 3.4, -6.2], hemi: 0.55, sky: "#ffe7cc", ground: "#6b5038", env: 0.6, lamp: 0, bulbs: 0.5, screen: 0.8, motes: 0.8, exposure: 1.0, bgL: "#f7efe3", bgD: "#1b1611" },
  day: { sun: 3.6, sunC: "#fff1dc", sunP: [-1.4, 4.6, -6.8], hemi: 0.65, sky: "#fff3e0", ground: "#6b5038", env: 0.75, lamp: 0, bulbs: 0.4, screen: 0.8, motes: 0.6, exposure: 1.0, bgL: "#f5eee3", bgD: "#1a1511" },
  evening: { sun: 2.8, sunC: "#ff9a55", sunP: [1.6, 2.3, -6.6], hemi: 0.42, sky: "#ffcf9e", ground: "#4a3424", env: 0.42, lamp: 2.4, bulbs: 1.8, screen: 1.2, motes: 0.5, exposure: 1.05, bgL: "#f1e0cc", bgD: "#1c140f" },
  night: { sun: 0.55, sunC: "#a9c3d3", sunP: [-1.8, 4.2, -6.4], hemi: 0.16, sky: "#40525e", ground: "#1d1712", env: 0.16, lamp: 3.6, bulbs: 3.6, screen: 1.7, motes: 0, exposure: 1.12, bgL: "#2a2520", bgD: "#120f0c" },
};

const SKIES = {
  morning: { stops: ["#8fc3e6", "#ffd6ae", "#ffe9cc"], sun: [0.22, 0.6, "#fff1c9"], hill: "#7c9a5c" },
  day: { stops: ["#5aa9e6", "#a9d4f2", "#eef3e6"], sun: [0.74, 0.26, "#fffbe8"], hill: "#6f9a4f" },
  evening: { stops: ["#4d6a86", "#ef8a5a", "#ffc987"], sun: [0.7, 0.62, "#ffb070"], hill: "#4f6440" },
  night: { stops: ["#08121b", "#14242f", "#223038"], sun: [0.7, 0.24, "#e9efe9"], hill: "#141c18", moon: true },
};

const WOODS = { plywood: ["#dcc196", "#a7834f"], pine: ["#e6c38a", "#b5854a"], oak: ["#bf8853", "#7a522f"], walnut: ["#734b2f", "#3b2416"], teak: ["#a3632f", "#5a3214"] };
const BOOK_COLORS = ["#b5452f", "#2f6f73", "#d9a441", "#3d5a40", "#e7dcc8", "#8a4f3d", "#23302f", "#c96f53", "#6b8f71", "#f0c9a8", "#1f4d5c", "#a37b2c"];

const FILM = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: SMALL ? 0.03 : 0.045 }, vignette: { value: 0.3 } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time; uniform float grain; uniform float vignette; varying vec2 vUv;
    float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      c.rgb += (rand(vUv * vec2(1931.0, 1087.0) + fract(time * 7.13)) - 0.5) * grain;
      float v = smoothstep(0.86, 0.22, length((vUv - 0.5) * vec2(1.12, 1.0)));
      c.rgb *= mix(1.0 - vignette, 1.0, v);
      gl_FragColor = c;
    }`,
};

// ---------------------------------------------------------------- helpers
let seed = 20261203;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pickOne = (list) => list[Math.floor(rnd() * list.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
const tone = (hex, dl) => {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, clamp(hsl.l + dl, 0, 1));
  return "#" + c.getHexString();
};

const MATS = [];
const parts = {};
const pickables = [];
const look = { sun: 3.6, hemi: 0.65, env: 0.75, lamp: 0, bulbs: 0.4, screen: 0.8, motes: 0.6, exposure: 1, wk: 1, intro: 1 };
const cam = { ...HOME };
const state = { persona: "aarav", growth: 2, bonus: 0, time: "day", sky: "sun", dark: false, focused: null, locked: false, bulbN: 10 };
let renderer, scene, camera, composer, bloom, bokeh, film, sun, hemi, lamp, bulbGlow, clock, dotTex;
let ANISO = 4;
let fitK = 1;

function material(kind, opts, envK = 1) {
  const m = kind === "phys" ? new THREE.MeshPhysicalMaterial(opts) : new THREE.MeshStandardMaterial(opts);
  m.userData.env = envK;
  MATS.push(m);
  return m;
}
const applyEnv = () => MATS.forEach((m) => (m.envMapIntensity = look.env * m.userData.env));

function mesh(geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true, receive = true, parent } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  m.receiveShadow = receive;
  if (parent) parent.add(m);
  return m;
}

function rod(a, b, r, mat, parent) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const o = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), mat, { parent });
  o.position.copy(A).add(B).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return o;
}

function pickGroup(id, x, y, z, parent = scene) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.pick = id;
  parent.add(g);
  pickables.push(g);
  return g;
}

function tweenColor(color, hex, d) {
  const t = new THREE.Color(hex);
  if (!d) return color.copy(t);
  gsap.to(color, { r: t.r, g: t.g, b: t.b, duration: d, ease: "power2.inOut" });
}

// ---------------------------------------------------------------- textures
function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

const cache = new Map();
const cached = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

function woodTex(name) {
  return cached("wood:" + name, () => {
    const [base, dark] = WOODS[name];
    return canvasTex(1024, 512, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) {
        const y0 = rnd() * h, amp = 3 + rnd() * 16, f = 0.003 + rnd() * 0.008, ph = rnd() * 6;
        g.strokeStyle = dark;
        g.globalAlpha = 0.06 + rnd() * 0.2;
        g.lineWidth = 0.6 + rnd() * 2.6;
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.3 + ph) * amp * 0.25;
          if (x) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.stroke();
      }
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = rnd() > 0.5 ? dark : "#ffffff";
        g.globalAlpha = 0.025 + rnd() * 0.04;
        g.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 40, 1);
      }
      g.globalAlpha = 1;
    });
  });
}

function planksTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    const rows = 12, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rnd() * 400;
      while (x < w) {
        const len = 300 + rnd() * 380;
        g.fillStyle = tone("#c99c6b", (rnd() - 0.5) * 0.1);
        g.fillRect(x, r * rh, len, rh);
        g.strokeStyle = "rgba(70,40,18,.13)";
        for (let k = 0; k < 8; k++) {
          const yy = r * rh + rnd() * rh;
          g.lineWidth = 0.8 + rnd() * 1.6;
          g.beginPath();
          g.moveTo(x, yy);
          g.bezierCurveTo(x + len * 0.3, yy + (rnd() - 0.5) * 12, x + len * 0.7, yy + (rnd() - 0.5) * 12, x + len, yy + (rnd() - 0.5) * 6);
          g.stroke();
        }
        g.fillStyle = "rgba(50,28,12,.5)";
        g.fillRect(x, r * rh, 2.5, rh);
        x += len;
      }
      g.fillStyle = "rgba(50,28,12,.45)";
      g.fillRect(0, r * rh, w, 2.5);
    }
  }, { repeat: [1.6, 1.6] });
}

function plasterTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#f4f4f2";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.35)" : "rgba(90,80,70,.07)";
      const s = 1 + rnd() * 2.2;
      g.fillRect(rnd() * w, rnd() * h, s, s);
    }
  }, { repeat: [2.5, 1.5] });
}

function rugTex(p) {
  return cached("rug:" + p, () => canvasTex(512, 512, (g, w) => {
    const colors = PERSONA[p].rug, c = w / 2, rings = 14;
    for (let i = rings; i > 0; i--) {
      g.fillStyle = colors[i % colors.length];
      g.beginPath();
      g.arc(c, c, (i / rings) * c, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 16000; i++) {
      g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.07)";
      g.fillRect(rnd() * w, rnd() * w, 1.5, 1.5);
    }
  }));
}

function screenTex(p) {
  return cached("screen:" + p, () => canvasTex(512, 330, (g, w) => {
    const A = PERSONA[p];
    g.fillStyle = "#14110e";
    g.fillRect(0, 0, w, 330);
    g.fillStyle = "#211b16";
    g.fillRect(0, 0, w, 34);
    ["#ff6a3d", "#ffe066", "#43c48b"].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(20 + i * 18, 17, 5, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = "#a99d8f";
    g.font = "600 16px 'Geist Mono', monospace";
    g.fillText("panalo · focus", 80, 23);
    g.fillStyle = "#f4ede2";
    g.font = "800 96px 'Bricolage Grotesque', sans-serif";
    g.fillText("24:12", 34, 160);
    g.fillStyle = A.accent;
    g.font = "700 22px 'Geist', sans-serif";
    g.fillText(A.block, 38, 205);
    g.fillStyle = "#3a312a";
    g.fillRect(38, 236, 436, 14);
    g.fillStyle = A.accent;
    g.fillRect(38, 236, 436 * 0.52, 14);
    g.fillStyle = "#a99d8f";
    g.font = "500 15px 'Geist Mono', monospace";
    g.fillText("BLOCK 2 OF 4 · BREAK AT 4:50", 38, 286);
  }));
}

function plaqueTex(p) {
  return cached("plaque:" + p, () => canvasTex(640, 96, (g, w, h) => {
    g.fillStyle = "#1c1814";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e9c46a";
    g.lineWidth = 3;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#e9c46a";
    g.font = "700 34px 'Geist Mono', monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(PERSONA[p].plaque.toUpperCase(), w / 2, h / 2 + 2);
  }));
}

function boardTex() {
  return canvasTex(768, 512, (g, w, h) => {
    g.fillStyle = "#f7f6f1";
    g.fillRect(0, 0, w, h);
    g.lineCap = "round";
    g.lineJoin = "round";
    const pen = (c, lw) => { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw; };
    g.font = "italic 600 46px 'Newsreader', Georgia, serif";
    pen("#1d5fa8", 4);
    g.fillText("V = IR", 40, 82);
    pen("#c2412b", 4);
    g.fillText("R = 4 + 2 = 6 Ω", 40, 152);
    pen("#1d5fa8", 4);
    g.fillText("I = 12 ÷ 6 = 2 A", 40, 222);
    pen("#2b2b2b", 5);
    g.beginPath();
    g.moveTo(480, 70);
    g.lineTo(520, 70);
    for (let i = 0; i < 6; i++) g.lineTo(530 + i * 14, i % 2 ? 56 : 84);
    g.lineTo(620, 70);
    g.lineTo(720, 70);
    g.lineTo(720, 210);
    g.lineTo(480, 210);
    g.lineTo(480, 160);
    g.moveTo(460, 160);
    g.lineTo(500, 160);
    g.moveTo(468, 140);
    g.lineTo(492, 140);
    g.moveTo(480, 140);
    g.lineTo(480, 70);
    g.stroke();
    g.font = "italic 600 40px 'Newsreader', Georgia, serif";
    pen("#2b8a57", 4);
    g.fillText("x² − 5x + 6 = 0", 40, 330);
    g.fillText("(x − 2)(x − 3) = 0", 40, 395);
    pen("#c2412b", 4);
    g.fillText("α² + β² = 13", 430, 395);
    g.beginPath();
    g.moveTo(690, 372);
    g.lineTo(704, 390);
    g.lineTo(734, 350);
    g.stroke();
    pen("#1d5fa8", 3);
    g.font = "italic 500 30px 'Newsreader', Georgia, serif";
    g.fillText("n = m ÷ M = 22 ÷ 44", 40, 470);
  });
}

function paintingTex() {
  return canvasTex(512, 400, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#f3b27a");
    sky.addColorStop(0.55, "#f7d9a8");
    sky.addColorStop(1, "#e9c79a");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff1c9";
    g.beginPath();
    g.arc(w * 0.68, h * 0.36, 46, 0, Math.PI * 2);
    g.fill();
    [["#7f9b6a", 0.6], ["#4f7a5a", 0.72], ["#2f5d62", 0.85]].forEach(([c, y]) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, h * y + Math.sin(x * 0.012 + y * 9) * 22 + Math.sin(x * 0.035) * 8);
      g.lineTo(w, h);
      g.fill();
    });
    for (let i = 0; i < 300; i++) {
      g.globalAlpha = 0.09;
      g.strokeStyle = pickOne(["#ffffff", "#2f5d62", "#d9773f"]);
      g.lineWidth = 2 + rnd() * 5;
      const x = rnd() * w, y = rnd() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 10 + rnd() * 30, y + (rnd() - 0.5) * 8);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = "#fbf8f1"; // the corner still to paint
    g.beginPath();
    g.moveTo(w, h * 0.62);
    g.quadraticCurveTo(w * 0.82, h * 0.8, w * 0.7, h);
    g.lineTo(w, h);
    g.fill();
  });
}

function ballTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, w, h);
    const t = (1 + Math.sqrt(5)) / 2;
    const verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    g.fillStyle = "#1b1a19";
    verts.forEach(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      const lat = Math.asin(y / len), lon = Math.atan2(z, x);
      const u = (lon / (2 * Math.PI) + 0.5) * w, v = (0.5 - lat / Math.PI) * h;
      const sx = 1 / Math.max(0.25, Math.cos(lat));
      for (const off of [-w, 0, w]) {
        g.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
          const px = u + off + Math.cos(a) * 44 * sx, py = v + Math.sin(a) * 44;
          if (k) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
        g.closePath();
        g.fill();
      }
    });
  });
}

function frameArt(i) {
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = ["#ffe066", "#cfe0ff", "#ffe1c2", "#43c48b"][i];
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#161412";
    if (i === 0) {
      g.font = "800 118px 'Bricolage Grotesque', sans-serif";
      g.fillText("10h", 18, 190);
      g.font = "600 19px 'Geist Mono', monospace";
      g.fillText("FIRST TEN HOURS", 22, 250);
    } else if (i === 1) {
      g.fillStyle = "#ff6a3d";
      g.beginPath();
      g.arc(w * 0.62, h * 0.34, 50, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2f6f73";
      g.beginPath();
      g.moveTo(0, h);
      g.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.72);
      g.quadraticCurveTo(w * 0.85, h * 0.6, w, h * 0.7);
      g.lineTo(w, h);
      g.fill();
    } else if (i === 2) {
      g.font = "italic 700 64px 'Newsreader', Georgia, serif";
      g.fillText("keep", 30, 140);
      g.fillText("going.", 30, 210);
    } else {
      for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 5; x++) {
          g.fillStyle = (x + y) % 3 ? "#161412" : "#fffdf8";
          g.beginPath();
          g.arc(36 + x * 46, 40 + y * 46, 14, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });
}

function clockTex() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#fbf8f1";
    g.fillRect(0, 0, w, w);
    g.translate(w / 2, w / 2);
    for (let i = 0; i < 60; i++) {
      const big = i % 5 === 0;
      g.save();
      g.rotate((i / 60) * Math.PI * 2);
      g.fillStyle = "#161412";
      g.fillRect(big ? -3 : -1, -118, big ? 6 : 2, big ? 18 : 8);
      g.restore();
    }
    g.fillStyle = "#161412";
    g.font = "800 30px 'Bricolage Grotesque', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    [["12", 0, -78], ["3", 80, 0], ["6", 0, 80], ["9", -80, 0]].forEach(([s, x, y]) => g.fillText(s, x, y));
    g.font = "600 13px 'Geist Mono', monospace";
    g.fillStyle = "#6b6157";
    g.fillText("panalo", 0, 40);
  });
}

function skyTex(time, weather) {
  const S = SKIES[time];
  return canvasTex(640, 340, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    S.stops.forEach((c, i) => grd.addColorStop(i / 2, c));
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    if (S.moon) {
      for (let i = 0; i < 80; i++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`;
        g.fillRect(rnd() * w, rnd() * h * 0.6, 1.6, 1.6);
      }
    }
    if (weather !== "grey") {
      const [sx, sy, sc] = S.sun;
      const glow = g.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, 130);
      glow.addColorStop(0, sc);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      g.globalAlpha = weather === "soft" ? 0.45 : 0.8;
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
      g.fillStyle = sc;
      g.beginPath();
      g.arc(sx * w, sy * h, S.moon ? 18 : 28, 0, Math.PI * 2);
      g.fill();
    }
    const clouds = { sun: 2, soft: 6, grey: 14 }[weather];
    for (let i = 0; i < clouds; i++) {
      const cx = rnd() * w, cy = rnd() * h * 0.55, s = 30 + rnd() * 50;
      g.fillStyle = weather === "grey" ? (S.moon ? "rgba(60,70,76,.85)" : "rgba(176,184,188,.92)") : S.moon ? "rgba(40,52,60,.7)" : "rgba(255,255,255,.88)";
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(cx + k * s * 0.45, cy + (k % 2) * 6, s * 0.5, s * 0.32, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (weather === "grey") {
      g.fillStyle = S.moon ? "rgba(20,26,30,.45)" : "rgba(150,158,162,.45)";
      g.fillRect(0, 0, w, h);
    }
    [[S.hill, 0.74, 0], [tone(S.hill, -0.08), 0.84, 2]].forEach(([c, y, ph]) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) g.lineTo(x, h * y + Math.sin(x * 0.011 + ph) * 16 + Math.sin(x * 0.04 + ph) * 5);
      g.lineTo(w, h);
      g.fill();
    });
    g.fillStyle = S.moon ? "#3a2a22" : "#d9573a";
    g.beginPath();
    g.moveTo(w * 0.17, h * 0.745);
    g.lineTo(w * 0.205, h * 0.69);
    g.lineTo(w * 0.24, h * 0.745);
    g.fill();
    g.fillRect(w * 0.175, h * 0.74, w * 0.06, h * 0.05);
    if (S.moon) {
      g.fillStyle = "#ffd98a";
      g.fillRect(w * 0.2, h * 0.75, 6, 6);
    }
  });
}

function dotTexture() {
  return canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.4, "rgba(255,255,255,.5)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }, { srgb: false });
}

// ---------------------------------------------------------------- the build
function buildShell() {
  const ped = material("std", { color: "#d8c3a3", roughness: 0.72 }, 0.8);
  parts.pedMat = ped;
  mesh(new RoundedBoxGeometry(4.7, 0.34, 4.7, 4, 0.05), ped, { y: -0.25, parent: scene });
  parts.plaque = material("std", { map: plaqueTex("aarav"), roughness: 0.35, metalness: 0.4 }, 1);
  mesh(new THREE.BoxGeometry(1.2, 0.16, 0.012), parts.plaque, { y: -0.25, z: 2.356, parent: scene, cast: false });

  const floor = material("std", { map: planksTex(), roughness: 0.42 }, 1.1);
  mesh(new THREE.BoxGeometry(4.12, 0.08, 4.12), floor, { y: -0.04, parent: scene, cast: false });

  const wall = material("std", { map: plasterTex(), color: PERSONA.aarav.wall, roughness: 0.95 }, 0.9);
  parts.wallMat = wall;
  const T = 0.14, Z = -2 - T / 2, X = -2 - T / 2;
  const seg = (w, h, x, y) => mesh(new THREE.BoxGeometry(w, h, T), wall, { x, y, z: Z, parent: scene });
  seg(0.84, 2.4, -1.72, 1.2);
  seg(1.9, 2.4, 1.05, 1.2);
  seg(1.4, 0.95, -0.6, 0.475);
  seg(1.4, 0.35, -0.6, 2.225);
  mesh(new THREE.BoxGeometry(T, 2.4, 4.0), wall, { x: X, y: 1.2, parent: scene });

  const cap = material("std", { color: "#4a3626", roughness: 0.8 }, 0.5);
  mesh(new THREE.BoxGeometry(4.142, 0.012, T + 0.004), cap, { x: -0.07, y: 2.406, z: Z, parent: scene, cast: false });
  mesh(new THREE.BoxGeometry(T + 0.004, 0.012, 4.0), cap, { x: X, y: 2.406, parent: scene, cast: false });

  const trim = material("std", { color: "#f3ede2", roughness: 0.5 }, 1);
  mesh(new THREE.BoxGeometry(4.0, 0.09, 0.02), trim, { y: 0.045, z: -1.99, parent: scene });
  mesh(new THREE.BoxGeometry(0.02, 0.09, 4.0), trim, { x: -1.99, y: 0.045, parent: scene });

  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ color: "#2a1c10", opacity: 0.2 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = -0.421;
  catcher.receiveShadow = true;
  scene.add(catcher);
}

function buildWindow() {
  const g = pickGroup("window", 0, 0, 0);
  const paint = material("std", { color: "#f5f0e6", roughness: 0.45 }, 1);
  const Z = -2.07;
  const bar = (w, h, x, y, d = 0.17) => mesh(new THREE.BoxGeometry(w, h, d), paint, { x, y, z: Z, parent: g });
  bar(1.4, 0.06, -0.6, 2.02);
  bar(1.4, 0.06, -0.6, 0.98);
  bar(0.06, 1.1, -1.27, 1.5);
  bar(0.06, 1.1, 0.07, 1.5);
  bar(0.035, 1.0, -0.6, 1.5, 0.06);
  bar(1.34, 0.035, -0.6, 1.5, 0.06);
  mesh(new THREE.BoxGeometry(1.6, 0.04, 0.3), paint, { x: -0.6, y: 0.93, z: -1.92, parent: g });
  const skyMat = (transparent) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent, opacity: transparent ? 0 : 1, depthWrite: !transparent });
  parts.skyA = mesh(new THREE.PlaneGeometry(2.8, 1.4), skyMat(false), { x: -0.6, y: 1.5, z: -2.36, parent: g, cast: false, receive: false });
  parts.skyB = mesh(new THREE.PlaneGeometry(2.8, 1.4), skyMat(true), { x: -0.6, y: 1.5, z: -2.355, parent: g, cast: false, receive: false });
}

function buildDesk(metal, brass) {
  const g = pickGroup("desk", 1.0, 0, -1.6);
  const wood = material("phys", { map: woodTex("oak"), roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4, emissive: "#ffcf6a", emissiveIntensity: 0 }, 1);
  parts.deskMat = wood;
  mesh(new RoundedBoxGeometry(1.5, 0.05, 0.68, 2, 0.012), wood, { y: 0.75, parent: g });
  [[-0.71, -0.3], [-0.71, 0.3]].forEach(([x, z]) => mesh(new THREE.BoxGeometry(0.04, 0.725, 0.04), metal, { x, y: 0.3625, z, parent: g }));
  mesh(new RoundedBoxGeometry(0.44, 0.72, 0.62, 2, 0.01), wood, { x: 0.5, y: 0.36, parent: g });
  [0.16, 0.38, 0.6].forEach((y) => {
    mesh(new RoundedBoxGeometry(0.4, 0.2, 0.014, 2, 0.005), wood, { x: 0.5, y, z: 0.315, parent: g });
    mesh(new THREE.SphereGeometry(0.013, 12, 8), brass, { x: 0.5, y: y + 0.04, z: 0.33, parent: g });
  });

  buildLaptop(g);
  buildLamp(g, metal);
  buildMug(g);
  const spineA = material("std", { color: "#2f6f73", roughness: 0.7 }, 0.8);
  const spineB = material("std", { color: "#d9a441", roughness: 0.7 }, 0.8);
  mesh(new RoundedBoxGeometry(0.24, 0.035, 0.18, 1, 0.005), spineA, { x: -0.55, y: 0.793, z: 0.12, ry: 0.2, parent: g });
  mesh(new RoundedBoxGeometry(0.22, 0.03, 0.16, 1, 0.005), spineB, { x: -0.54, y: 0.825, z: 0.11, ry: -0.1, parent: g });
  buildChair(g, metal);
}

function buildLaptop(g) {
  const alu = material("std", { color: "#c7cacf", metalness: 0.7, roughness: 0.32 }, 1.1);
  mesh(new RoundedBoxGeometry(0.36, 0.018, 0.25, 2, 0.006), alu, { x: -0.18, y: 0.784, z: 0.02, parent: g });
  const keys = material("std", { color: "#2b2b2e", roughness: 0.6 }, 0.5);
  mesh(new THREE.PlaneGeometry(0.3, 0.1), keys, { x: -0.18, y: 0.7935, z: -0.01, rx: -Math.PI / 2, parent: g, cast: false });
  const lid = new THREE.Group();
  lid.position.set(-0.18, 0.79, -0.105);
  lid.rotation.x = -0.28;
  g.add(lid);
  mesh(new RoundedBoxGeometry(0.36, 0.24, 0.012, 2, 0.005), alu, { y: 0.12, parent: lid });
  const screen = new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: screenTex("aarav"), emissiveIntensity: 0.8, roughness: 0.25 });
  screen.userData.env = 0.3;
  MATS.push(screen);
  parts.screen = screen;
  mesh(new THREE.PlaneGeometry(0.33, 0.21), screen, { y: 0.122, z: 0.0065, parent: lid, cast: false });
}

function buildLamp(g, metal) {
  const accent = material("std", { color: PERSONA.aarav.accent, roughness: 0.35, metalness: 0.2 }, 1);
  const shadeMat = material("std", { color: PERSONA.aarav.accent, roughness: 0.4, side: THREE.DoubleSide }, 1);
  parts.lampMats = [accent, shadeMat];
  const L = new THREE.Group();
  L.position.set(0.55, 0.775, -0.2);
  g.add(L);
  mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.025, 32), accent, { y: 0.0125, parent: L });
  const p0 = [0, 0.025, 0], p1 = [-0.04, 0.38, 0.06], p2 = [-0.2, 0.46, 0.16];
  rod(p0, p1, 0.011, metal, L);
  rod(p1, p2, 0.011, metal, L);
  mesh(new THREE.SphereGeometry(0.02, 16, 12), accent, { x: p1[0], y: p1[1], z: p1[2], parent: L });
  const dir = new THREE.Vector3(-0.45, -1, 0.35).normalize();
  const P2 = new THREE.Vector3(...p2);
  const shade = mesh(new THREE.CylinderGeometry(0.028, 0.08, 0.13, 32, 1, true), shadeMat, { parent: L, cast: false });
  shade.position.copy(P2).addScaledVector(dir, 0.05);
  shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  parts.lampBulb = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffd9a0", emissiveIntensity: 0.2 });
  const bulb = mesh(new THREE.SphereGeometry(0.024, 16, 12), parts.lampBulb, { parent: L, cast: false });
  bulb.position.copy(P2).addScaledVector(dir, 0.075);
  lamp = new THREE.SpotLight("#ffd29a", 0, 3.2, 0.75, 0.65, 1.6);
  lamp.position.copy(bulb.position);
  lamp.target.position.copy(bulb.position).addScaledVector(dir, 1);
  L.add(lamp, lamp.target);
  if (!SMALL) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(512, 512);
    lamp.shadow.bias = -0.002;
    lamp.shadow.camera.near = 0.05;
  }
}

function buildMug(g) {
  const ceramic = material("phys", { color: "#f4efe6", roughness: 0.25, clearcoat: 0.6 }, 1);
  const prof = [[0, 0], [0.038, 0], [0.042, 0.004], [0.045, 0.095], [0.041, 0.095], [0.038, 0.008], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  const mug = mesh(new THREE.LatheGeometry(prof, 32), ceramic, { x: 0.22, y: 0.775, z: 0.16, parent: g });
  const handle = mesh(new THREE.TorusGeometry(0.026, 0.0065, 10, 24, Math.PI), ceramic, { parent: mug });
  handle.position.set(0.044, 0.05, 0);
  handle.rotation.z = -Math.PI / 2;
  mesh(new THREE.CircleGeometry(0.039, 24), material("std", { color: "#3b2416", roughness: 0.2 }, 1), { y: 0.082, rx: -Math.PI / 2, parent: mug, cast: false });
}

function buildChair(g, metal) {
  const C = new THREE.Group();
  C.position.set(-0.1, 0, 0.72);
  C.rotation.y = 0.35;
  g.add(C);
  const fabric = material("phys", { color: "#2d2a27", roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color("#6b6157") }, 0.6);
  mesh(new RoundedBoxGeometry(0.5, 0.08, 0.48, 3, 0.035), fabric, { y: 0.48, parent: C });
  mesh(new RoundedBoxGeometry(0.48, 0.52, 0.07, 3, 0.03), fabric, { y: 0.84, z: 0.25, rx: 0.12, parent: C });
  rod([0, 0.08, 0], [0, 0.44, 0], 0.022, metal, C);
  rod([0, 0.46, 0.18], [0, 0.62, 0.24], 0.016, metal, C);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    rod([0, 0.075, 0], [Math.cos(a) * 0.28, 0.035, Math.sin(a) * 0.28], 0.014, metal, C);
    mesh(new THREE.SphereGeometry(0.025, 12, 8), metal, { x: Math.cos(a) * 0.28, y: 0.025, z: Math.sin(a) * 0.28, parent: C });
  }
}

const BOOK_SPECS = Array.from({ length: 60 }, () => ({ t: 0.026 + rnd() * 0.03, h: 0.18 + rnd() * 0.09, d: 0.15 + rnd() * 0.06, c: pickOne(BOOK_COLORS), lean: (rnd() - 0.5) * 0.04 }));
const bookMats = {};
const bookMat = (c) => (bookMats[c] ||= material("std", { color: c, roughness: 0.66 }, 0.8));

function buildShelf(brass) {
  const g = pickGroup("shelf", 0, 0, 0);
  const wood = material("phys", { map: woodTex("walnut"), roughness: 0.5, clearcoat: 0.2 }, 1);
  BOARDS.forEach((y) => {
    mesh(new RoundedBoxGeometry(0.27, 0.03, 1.32, 2, 0.008), wood, { x: -1.865, y, z: -0.55, parent: g });
    [-1.1, 0.0].forEach((z) => mesh(new THREE.BoxGeometry(0.2, 0.05, 0.015), brass, { x: -1.9, y: y - 0.04, z, parent: g }));
  });
  parts.books = new THREE.Group();
  g.add(parts.books);
  const pot = material("std", { color: "#e7dcc8", roughness: 0.6 }, 0.8);
  mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 20), pot, { x: -1.86, y: 1.915, z: -0.1, parent: g });
  const succ = material("std", { color: "#6b8f71", roughness: 0.6 }, 0.8);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    mesh(new THREE.SphereGeometry(0.022, 10, 8), succ, { x: -1.86 + Math.cos(a) * 0.022, y: 1.965, z: -0.1 + Math.sin(a) * 0.022, parent: g });
  }
}

function bookLayout(n) {
  const out = [];
  let b = 0, z = -1.18;
  for (let i = 0; i < n; i++) {
    const s = BOOK_SPECS[i];
    if (z + s.t > 0.06) {
      b++;
      z = -1.18;
    }
    if (b >= BOARDS.length) break;
    out.push({ s, b, x: -2 + 0.03 + s.d / 2, y: BOARDS[b] + 0.015 + s.h / 2, z: z + s.t / 2, rx: s.lean });
    z += s.t + 0.002;
  }
  const last = out[out.length - 1];
  if (last && z < -0.1) {
    // the last book on a half-filled board leans on its neighbour
    const prevEnd = last.z - last.s.t / 2;
    const a = 0.3;
    Object.assign(last, { rx: -a, z: prevEnd + (last.s.h / 2) * Math.sin(a) + (last.s.t / 2) * Math.cos(a), y: BOARDS[last.b] + 0.015 + (last.s.h / 2) * Math.cos(a) + (last.s.t / 2) * Math.sin(a) });
  }
  return out;
}

function setBooks(n, animate) {
  const lay = bookLayout(n);
  const grp = parts.books;
  while (grp.children.length > lay.length) grp.remove(grp.children[grp.children.length - 1]);
  let fresh = 0;
  lay.forEach((L, i) => {
    let m = grp.children[i];
    const isNew = !m;
    if (isNew) m = mesh(new RoundedBoxGeometry(L.s.d, L.s.h, L.s.t, 1, 0.004), bookMat(L.s.c), { parent: grp });
    if (!animate) {
      m.position.set(L.x, L.y, L.z);
      m.rotation.set(L.rx, 0, 0);
      return;
    }
    if (isNew) {
      m.position.set(L.x + 0.42, L.y + 0.1, L.z);
      m.rotation.set(L.rx, 0.5, 0);
      m.scale.setScalar(0.6);
      const delay = fresh++ * 0.11;
      gsap.to(m.position, { x: L.x, y: L.y, z: L.z, duration: 1.2, ease: "expo.out", delay });
      gsap.to(m.rotation, { x: L.rx, y: 0, duration: 1.2, ease: "expo.out", delay });
      gsap.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: "expo.out", delay });
    } else {
      gsap.to(m.position, { x: L.x, y: L.y, z: L.z, duration: 0.9, ease: "expo.out" });
      gsap.to(m.rotation, { x: L.rx, duration: 0.9, ease: "expo.out" });
    }
  });
}

function buildPlant() {
  const g = pickGroup("plant", -1.55, 0, -1.48);
  const clay = material("std", { color: "#c4673f", roughness: 0.88 }, 0.7);
  const prof = [[0, 0], [0.12, 0], [0.135, 0.02], [0.16, 0.3], [0.178, 0.31], [0.178, 0.34], [0.15, 0.34], [0.142, 0.06], [0, 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(prof, 40), clay, { parent: g });
  mesh(new THREE.CircleGeometry(0.15, 32), material("std", { color: "#3a2a1e", roughness: 1 }, 0.4), { y: 0.3, rx: -Math.PI / 2, parent: g });
  const foliage = new THREE.Group();
  foliage.position.y = 0.3;
  g.add(foliage);
  parts.foliage = foliage;
  const leafGeo = new THREE.SphereGeometry(1, 20, 12);
  leafGeo.scale(0.085, 0.012, 0.2);
  leafGeo.translate(0, 0, 0.19);
  const leafMats = ["#3f7a45", "#4f8a4f", "#2f6b3c"].map((c) => material("std", { color: c, roughness: 0.5, side: THREE.DoubleSide }, 0.8));
  const stemMat = material("std", { color: "#4f7a3a", roughness: 0.7 }, 0.6);
  for (let i = 0; i < 16; i++) {
    const yaw = rnd() * Math.PI * 2, tilt = 0.12 + rnd() * 0.55, len = 0.3 + rnd() * 0.55;
    const stem = new THREE.Group();
    stem.rotation.y = yaw;
    foliage.add(stem);
    const tip = [0, Math.cos(tilt) * len, Math.sin(tilt) * len];
    rod([0, 0, 0], tip, 0.006, stemMat, stem);
    const leaf = mesh(leafGeo, pickOne(leafMats), { x: tip[0], y: tip[1], z: tip[2], rx: -0.6 + rnd() * 0.9, rz: (rnd() - 0.5) * 0.6, parent: stem });
    leaf.scale.setScalar(0.7 + rnd() * 0.5);
  }
}

function buildBeanbag() {
  const g = pickGroup("beanbag", -1.05, 0, 0.72);
  const geo = new THREE.SphereGeometry(0.5, 72, 48);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ang = Math.atan2(v.z, v.x);
    const wob = 1 + 0.025 * Math.sin(ang * 7 + v.y * 9) + 0.015 * Math.sin(ang * 13);
    v.x *= wob;
    v.z *= wob;
    v.y *= 0.66;
    if (v.y < -0.2) {
      const k = v.y + 0.2;
      v.y = -0.2 + k * 0.25;
      v.x *= 1 - k * 1.2;
      v.z *= 1 - k * 1.2;
    }
    if (v.y > 0) v.y -= 0.16 * Math.exp(-((v.x + 0.06) ** 2 + (v.z - 0.04) ** 2) / 0.05) * (v.y / 0.33);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  parts.bagMat = material("phys", { color: PERSONA.aarav.fabric, roughness: 0.82, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color("#ffd9c9") }, 0.7);
  mesh(geo, parts.bagMat, { y: 0.232, parent: g });
}

function buildRug() {
  parts.rugMat = material("std", { map: rugTex("aarav"), roughness: 1 }, 0.5);
  mesh(new THREE.CircleGeometry(1.0, 96), parts.rugMat, { x: -0.35, y: 0.006, z: 0.5, rx: -Math.PI / 2, parent: scene, cast: false });
}

function buildKit(metal) {
  const g = pickGroup("kit", 1.32, 0, 1.12);
  g.rotation.y = -0.4;
  const pine = material("phys", { map: woodTex("pine"), roughness: 0.6 }, 0.8);
  mesh(new RoundedBoxGeometry(0.52, 0.3, 0.38, 2, 0.012), pine, { y: 0.15, parent: g });
  parts.kitA = new THREE.Group();
  parts.kitM = new THREE.Group();
  g.add(parts.kitA, parts.kitM);
  buildKitAarav(parts.kitA);
  buildKitMeera(parts.kitM, metal);
}

function buildKitAarav(A) {
  const ball = mesh(new THREE.SphereGeometry(0.11, 48, 32), material("phys", { map: ballTex(), roughness: 0.35, clearcoat: 0.5 }, 1), { x: -0.44, y: 0.11, z: 0.2, parent: A });
  ball.rotation.set(0.4, 0.8, 0.2);
  const bat = new THREE.Group();
  bat.position.set(0.12, 0, 0.27);
  bat.rotation.x = -0.23;
  A.add(bat);
  mesh(new RoundedBoxGeometry(0.11, 0.52, 0.04, 2, 0.012), material("phys", { color: "#e6cf9a", roughness: 0.55, clearcoat: 0.3 }, 0.9), { y: 0.27, parent: bat });
  mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.26, 16), material("std", { color: "#1f1d1b", roughness: 0.8 }, 0.5), { y: 0.66, parent: bat });
  const shoe = material("phys", { color: "#f3f1ec", roughness: 0.6 }, 0.8);
  parts.soleMat = material("std", { color: PERSONA.aarav.accent, roughness: 0.6 }, 0.8);
  [-0.07, 0.07].forEach((x, i) => {
    mesh(new RoundedBoxGeometry(0.1, 0.075, 0.27, 2, 0.03), shoe, { x, y: 0.357, z: -0.02 + i * 0.02, ry: (i - 0.5) * 0.2, parent: A });
    mesh(new RoundedBoxGeometry(0.105, 0.02, 0.275, 2, 0.008), parts.soleMat, { x, y: 0.31, z: -0.02 + i * 0.02, ry: (i - 0.5) * 0.2, parent: A });
  });
}

function buildKitMeera(M, metal) {
  const guitar = new THREE.Group();
  guitar.position.set(-0.46, 0, 0.12);
  guitar.rotation.set(-0.22, 0.5, 0);
  M.add(guitar);
  const spruce = material("phys", { color: "#d9a35c", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }, 1.2);
  const sides = material("phys", { color: "#6b3a1e", roughness: 0.4, clearcoat: 0.6 }, 1);
  const body = [sides, spruce, spruce];
  mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 48), body, { y: 0.31, rx: Math.PI / 2, parent: guitar });
  mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 48), body, { y: 0.55, rx: Math.PI / 2, parent: guitar });
  const dark = material("std", { color: "#1a120c", roughness: 0.5 }, 0.5);
  mesh(new THREE.CircleGeometry(0.05, 32), dark, { y: 0.47, z: 0.0455, parent: guitar, cast: false });
  mesh(new THREE.BoxGeometry(0.05, 0.52, 0.03), dark, { y: 0.92, z: 0.02, parent: guitar });
  mesh(new RoundedBoxGeometry(0.075, 0.15, 0.025, 2, 0.008), sides, { y: 1.24, z: 0.015, rx: -0.15, parent: guitar });
  mesh(new THREE.BoxGeometry(0.1, 0.015, 0.012), dark, { y: 0.25, z: 0.05, parent: guitar });
  const string = material("std", { color: "#d8d4cc", metalness: 1, roughness: 0.3 }, 1);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.0015, 0.92, 0.0015), string, { x: -0.019 + i * 0.0076, y: 0.71, z: 0.048, parent: guitar, cast: false });
  rod([-0.15, 0, -0.12], [0, 0.62, -0.1], 0.008, metal, guitar);
  rod([0.15, 0, -0.12], [0, 0.62, -0.1], 0.008, metal, guitar);
  rod([-0.16, 0.12, 0.04], [0.16, 0.12, 0.04], 0.008, metal, guitar);
  ["#2f6f73", "#f0c9a8", "#d9a441"].forEach((c, i) => {
    mesh(new RoundedBoxGeometry(0.3, 0.022, 0.22, 1, 0.006), material("std", { color: c, roughness: 0.8 }, 0.7), { x: 0.05, y: 0.312 + i * 0.023, ry: (i - 1) * 0.18, parent: M });
  });
  mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.17, 8), material("std", { color: "#e0b048", roughness: 0.5 }, 1), { x: 0.06, y: 0.385, rz: Math.PI / 2, ry: 0.4, parent: M });
}

function buildEasel(metal) {
  const g = pickGroup("easel", 1.52, 0, -0.05);
  g.rotation.y = -0.75;
  parts.easelA = new THREE.Group();
  parts.easelM = new THREE.Group();
  g.add(parts.easelA, parts.easelM);
  const A = parts.easelA;
  [-0.42, 0.42].forEach((x) => {
    rod([x, 0, 0], [x, 1.62, 0], 0.014, metal, A);
    rod([x, 0.02, -0.22], [x, 0.02, 0.22], 0.014, metal, A);
  });
  mesh(new RoundedBoxGeometry(0.92, 0.64, 0.03, 2, 0.01), material("std", { color: "#c9ccd0", metalness: 0.8, roughness: 0.3 }, 1), { y: 1.25, parent: A });
  mesh(new THREE.PlaneGeometry(0.86, 0.58), material("std", { map: boardTex(), roughness: 0.22 }, 0.7), { y: 1.25, z: 0.0155, parent: A, cast: false });
  mesh(new THREE.BoxGeometry(0.5, 0.02, 0.05), metal, { y: 0.92, z: 0.03, parent: A });
  ["#1d5fa8", "#c2412b", "#2b8a57"].forEach((c, i) => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10), material("std", { color: c, roughness: 0.5 }, 0.8), { x: -0.12 + i * 0.1, y: 0.94, z: 0.035, rz: Math.PI / 2, parent: A }));

  const M = parts.easelM;
  const beech = material("phys", { map: woodTex("pine"), roughness: 0.55 }, 0.9);
  rod([-0.3, 0, 0.15], [0, 1.75, -0.02], 0.018, beech, M);
  rod([0.3, 0, 0.15], [0, 1.75, -0.02], 0.018, beech, M);
  rod([0, 0, -0.45], [0, 1.6, -0.05], 0.018, beech, M);
  mesh(new THREE.BoxGeometry(0.7, 0.03, 0.07), beech, { y: 0.78, z: 0.1, parent: M });
  const canvas = new THREE.Group();
  canvas.position.set(0, 1.05, 0.09);
  canvas.rotation.x = -0.097;
  M.add(canvas);
  mesh(new RoundedBoxGeometry(0.64, 0.5, 0.03, 2, 0.006), material("std", { color: "#f4efe4", roughness: 0.8 }, 0.7), { parent: canvas });
  mesh(new THREE.PlaneGeometry(0.62, 0.48), material("std", { map: paintingTex(), roughness: 0.7 }, 0.7), { z: 0.0155, parent: canvas, cast: false });
  const jar = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 20), material("phys", { color: "#cfe0ff", roughness: 0.1, transmission: 0.6, thickness: 0.02 }, 1), { x: 0.35, y: 0.06, z: 0.3, parent: M });
  ["#ff6a3d", "#ffe066", "#2f6f73"].forEach((c, i) => rod([0, 0, 0], [(i - 1) * 0.03, 0.2, 0.02 * i], 0.004, material("std", { color: c, roughness: 0.6 }, 0.8), jar));
}

function buildFrames() {
  const g = pickGroup("frames", 0, 0, 0);
  const frameMat = material("std", { color: "#1d1a17", roughness: 0.5 }, 1);
  const FR = [[0.55, 1.6, 0.3, 0.4], [0.98, 1.78, 0.34, 0.24], [0.98, 1.4, 0.34, 0.34], [1.45, 1.58, 0.32, 0.44]];
  parts.frames = FR.map(([z, y, w, h], i) => {
    const f = new THREE.Group();
    f.position.set(-1.985, y, z);
    f.rotation.y = Math.PI / 2;
    g.add(f);
    mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.025), frameMat, { parent: f });
    mesh(new THREE.PlaneGeometry(w, h), material("std", { map: frameArt(i), roughness: 0.6 }, 0.6), { z: 0.0135, parent: f, cast: false });
    return f;
  });
}

function buildClock(accentHex) {
  const g = pickGroup("clock", 1.05, 1.82, -1.985);
  mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 48), material("std", { color: "#1d1a17", roughness: 0.4, metalness: 0.3 }, 1), { rx: Math.PI / 2, parent: g });
  mesh(new THREE.CircleGeometry(0.15, 48), material("std", { map: clockTex(), roughness: 0.5 }, 0.6), { z: 0.0205, parent: g, cast: false });
  const hand = (len, w, c, z) => {
    const p = new THREE.Group();
    p.position.z = z;
    g.add(p);
    mesh(new THREE.BoxGeometry(w, len, 0.004), material("std", { color: c, roughness: 0.4 }, 0.5), { y: len / 2 - 0.015, parent: p, cast: false });
    return p;
  };
  parts.hands = { h: hand(0.08, 0.012, "#161412", 0.024), m: hand(0.12, 0.008, "#161412", 0.027), s: hand(0.13, 0.003, accentHex, 0.03) };
}

function buildStringLights() {
  const g = pickGroup("lights", 0, 0, 0);
  const Y = 2.22, W = -1.96;
  const hooks = [[1.9, Y, W], [0.95, Y, W], [0, Y, W], [-0.95, Y, W], [W, Y, W], [W, Y, -0.95], [W, Y, 0], [W, Y, 0.95], [W, Y, 1.9]];
  const pts = [];
  hooks.forEach((h, i) => {
    pts.push(new THREE.Vector3(...h));
    const n = hooks[i + 1];
    if (n) pts.push(new THREE.Vector3((h[0] + n[0]) / 2 + 0.02, h[1] - 0.15, (h[2] + n[2]) / 2 + 0.02));
  });
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  mesh(new THREE.TubeGeometry(curve, 320, 0.004, 6), material("std", { color: "#1d1a17", roughness: 0.6 }, 0.5), { parent: g, cast: false });
  parts.bulbMat = new THREE.MeshStandardMaterial({ color: "#fff4dc", emissive: "#ffc77a", emissiveIntensity: 1.5, roughness: 0.3 });
  parts.bulbs = Array.from({ length: BULB_COUNT }, (_, i) => {
    const p = curve.getPointAt((i + 0.5) / BULB_COUNT);
    return mesh(new THREE.SphereGeometry(0.026, 16, 12), parts.bulbMat, { x: p.x, y: p.y - 0.035, z: p.z, parent: g, cast: false });
  });
  bulbGlow = new THREE.PointLight("#ffbf73", 0, 6, 1.8);
  bulbGlow.position.set(-1.3, 1.9, -1.2);
  scene.add(bulbGlow);
}

function buildMotes() {
  const N = SMALL ? 160 : 320;
  const pos = new Float32Array(N * 3);
  const A = new THREE.Vector3(-0.6, 1.5, -1.95);
  const B = new THREE.Vector3(-0.15, 0.1, 0.4);
  const p = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    p.lerpVectors(A, B, rnd());
    pos.set([p.x + (rnd() - 0.5) * 0.9, p.y + (rnd() - 0.5) * 0.7, p.z + (rnd() - 0.5) * 0.6], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos.slice(), 3));
  const m = new THREE.PointsMaterial({ map: dotTex, color: "#fff1d6", size: 0.016, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, m);
  points.frustumCulled = false;
  scene.add(points);
  parts.motes = { points, base: pos, N, m };
}

function buildSpark() {
  const N = 180;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const m = new THREE.PointsMaterial({ map: dotTex, size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  m.color.setRGB(4, 2.6, 0.9);
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  scene.add(pts);
  parts.spark = { pts, m, seeds: Array.from({ length: N }, () => [rnd() * Math.PI * 2, 0.15 + rnd() * 0.45, rnd() * 0.4, 0.6 + rnd() * 0.8]), t0: -1, c: new THREE.Vector3() };
}

function buildRig() {
  hemi = new THREE.HemisphereLight("#fff3e0", "#6b5038", 0.65);
  scene.add(hemi);
  sun = new THREE.DirectionalLight("#fff1dc", 3.6);
  sun.position.set(-1.4, 4.6, -6.8);
  sun.target.position.set(-0.2, 0, 0.3);
  scene.add(sun, sun.target);
  sun.castShadow = true;
  const size = SMALL ? 1024 : 2048;
  sun.shadow.mapSize.set(size, size);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
}

function buildPost() {
  const w = host.clientWidth || 600, h = host.clientHeight || 400;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: SMALL ? 2 : 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  if (!SMALL) {
    bokeh = new BokehPass(scene, camera, { focus: HOME.r, aperture: APERTURE_HOME, maxblur: 0.006 });
    composer.addPass(bokeh);
  }
  bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.6, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  film = new ShaderPass(FILM);
  composer.addPass(film);
}

// ---------------------------------------------------------------- the look
function applyLook() {
  const wk = look.wk;
  sun.intensity = look.sun * wk;
  hemi.intensity = look.hemi * (0.8 + 0.2 * wk);
  lamp.intensity = look.lamp;
  parts.lampBulb.emissiveIntensity = look.lamp > 0.05 ? 2 + look.lamp : 0.2;
  parts.bulbMat.emissiveIntensity = 0.5 + look.bulbs * 1.3;
  bulbGlow.intensity = look.bulbs * (state.bulbN / BULB_COUNT);
  parts.screen.emissiveIntensity = look.screen;
  parts.motes.m.opacity = 0.5 * look.motes * wk;
  renderer.toneMappingExposure = look.exposure * look.intro;
  applyEnv();
}

let skyFade = null;
function updateSky(d) {
  const tex = skyTex(state.time, state.sky);
  const A = parts.skyA.material, B = parts.skyB.material;
  if (skyFade) skyFade.progress(1);
  if (!A.map || !d) {
    A.map?.dispose();
    A.map = tex;
    A.needsUpdate = true;
    return;
  }
  B.map = tex;
  B.needsUpdate = true;
  B.opacity = 0;
  skyFade = gsap.to(B, {
    opacity: 1,
    duration: d,
    ease: "power2.inOut",
    onComplete: () => {
      const old = A.map;
      A.map = tex;
      B.opacity = 0;
      old?.dispose();
      skyFade = null;
    },
  });
}

function autoTime() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h >= 5.5 && h < 10) return "morning";
  if (h >= 10 && h < 16.5) return "day";
  if (h >= 16.5 && h < 19.5) return "evening";
  return "night";
}

function setTime(name = "auto", animate = true) {
  const key = name === "auto" || !TIMES[name] ? autoTime() : name;
  state.time = key;
  const T = TIMES[key];
  const d = animate && !STILL ? 1.8 : 0;
  gsap.to(look, { sun: T.sun, hemi: T.hemi, env: T.env, lamp: T.lamp, bulbs: T.bulbs, screen: T.screen, motes: T.motes, exposure: T.exposure, duration: d, ease: "power2.inOut", onUpdate: applyLook, overwrite: "auto" });
  tweenColor(sun.color, T.sunC, d);
  tweenColor(hemi.color, T.sky, d);
  tweenColor(hemi.groundColor, T.ground, d);
  tweenColor(scene.background, state.dark ? T.bgD : T.bgL, d);
  if (d) gsap.to(sun.position, { x: T.sunP[0], y: T.sunP[1], z: T.sunP[2], duration: d, ease: "power2.inOut" });
  else sun.position.set(...T.sunP);
  updateSky(d);
  applyLook();
  return key;
}

function setSky(s, animate = true) {
  if (!WEATHER[s]) return;
  state.sky = s;
  const d = animate && !STILL ? 1.4 : 0;
  gsap.to(look, { wk: WEATHER[s], duration: d, ease: "power2.inOut", onUpdate: applyLook });
  updateSky(d);
  applyLook();
}

function setTheme(dark, animate = true) {
  state.dark = !!dark;
  const d = animate && !STILL ? 0.8 : 0;
  const T = TIMES[state.time];
  tweenColor(scene.background, state.dark ? T.bgD : T.bgL, d);
  tweenColor(parts.pedMat.color, state.dark ? "#4a3a2c" : "#d8c3a3", d);
}

function swapGroup(a, b, showA, go) {
  const on = showA ? a : b, off = showA ? b : a;
  if (!go) {
    on.visible = true;
    on.scale.setScalar(1);
    off.visible = false;
    return;
  }
  gsap.to(off.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: "power3.in", onComplete: () => (off.visible = false) });
  on.visible = true;
  on.scale.setScalar(0.001);
  gsap.to(on.scale, { x: 1, y: 1, z: 1, duration: 1.2, delay: 0.4, ease: "expo.out" });
}

function setPersona(p, animate = true) {
  const P = PERSONA[p];
  if (!P) return;
  const go = animate && !STILL && state.persona !== p;
  const d = go ? 1.2 : 0;
  state.persona = p;
  swapGroup(parts.kitA, parts.kitM, p === "aarav", go);
  swapGroup(parts.easelA, parts.easelM, p === "aarav", go);
  tweenColor(parts.bagMat.color, P.fabric, d);
  parts.lampMats.forEach((m) => tweenColor(m.color, P.accent, d));
  tweenColor(parts.soleMat.color, P.accent, d);
  tweenColor(parts.wallMat.color, P.wall, d);
  parts.rugMat.map = rugTex(p);
  parts.screen.emissiveMap = screenTex(p);
  parts.plaque.map = plaqueTex(p);
}

function setBulbs(n, go) {
  state.bulbN = n;
  parts.bulbs.forEach((b, i) => {
    const on = Math.floor(((i + 1) * n) / BULB_COUNT) > Math.floor((i * n) / BULB_COUNT);
    const s = on ? 1 : 0.0001;
    if (go) gsap.to(b.scale, { x: s, y: s, z: s, duration: 0.7, delay: i * 0.045, ease: on ? "back.out(2.4)" : "power2.in" });
    else b.scale.setScalar(s);
  });
  applyLook();
}

function setFrames(n, go) {
  parts.frames.forEach((f, i) => {
    const s = i < n ? 1 : 0.0001;
    if (go) gsap.to(f.scale, { x: s, y: s, z: s, duration: 1.0, delay: 0.2 + i * 0.12, ease: "expo.out" });
    else f.scale.setScalar(s);
  });
}

const currentBooks = () => GROWTH[state.growth].books + state.bonus;

function setGrowth(i, animate = true) {
  const G = GROWTH[clamp(Math.round(i), 0, GROWTH.length - 1)];
  state.growth = GROWTH.indexOf(G);
  const go = animate && !STILL;
  const tex = woodTex(G.wood);
  const m = parts.deskMat;
  if (m.map !== tex) {
    if (go) {
      gsap.timeline()
        .to(m, { emissiveIntensity: 0.5, duration: 0.35, ease: "power2.in" })
        .call(() => (m.map = tex))
        .to(m, { emissiveIntensity: 0, duration: 1.1, ease: "power2.out" });
    } else m.map = tex;
  }
  gsap.to(parts.foliage.scale, { x: G.plant, y: G.plant, z: G.plant, duration: go ? 1.8 : 0, ease: "expo.out" });
  setBooks(currentBooks(), go);
  setBulbs(G.bulbs, go);
  setFrames(G.frames, go);
}

// ---------------------------------------------------------------- the camera
const TARGET = new THREE.Vector3();
const drag = { on: false, x: 0, y: 0, sx: 0, sy: 0, t0: 0, vel: 0, moved: false, touch: false };
let inertia = false, swaying = false, swayT0 = 0, swayAmt = 0, swayVal = 0, idleSince = 0, introTl = null;

function applyCam(t) {
  const hz = STILL ? 0 : 0.2 * Math.sin(t * 0.53) + 0.08 * Math.sin(t * 1.31);
  const hp = STILL ? 0 : 0.12 * Math.sin(t * 0.71);
  const az = (cam.az + swayVal + hz) * DEG, pol = (cam.pol + hp) * DEG, r = cam.r * fitK;
  TARGET.set(cam.tx, cam.ty, cam.tz);
  camera.position.set(TARGET.x + r * Math.sin(pol) * Math.sin(az), TARGET.y + r * Math.cos(pol), TARGET.z + r * Math.sin(pol) * Math.cos(az));
  camera.lookAt(TARGET);
  if (Math.abs(camera.fov - cam.fov) > 1e-4) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
}

function markIdle() {
  idleSince = clock.elapsedTime;
}

function stopSway() {
  if (swaying) cam.az += swayVal;
  swaying = false;
  swayVal = 0;
  swayAmt = 0;
}

function updateSway(t, dt) {
  if (STILL) return;
  const idle = !drag.on && !inertia && !state.locked && t - idleSince > 3;
  if (!idle) {
    if (swaying) stopSway();
    return;
  }
  if (!swaying) {
    swaying = true;
    swayT0 = t;
    swayAmt = 0;
  }
  swayAmt = Math.min(1, swayAmt + dt * 0.35);
  swayVal = swayAmt * 5 * Math.sin((t - swayT0) / 3.4);
}

function interrupt() {
  if (state.locked) return false;
  gsap.killTweensOf(cam);
  stopSway();
  inertia = false;
  return true;
}

function settleBounds() {
  if (cam.az < AZ_MIN || cam.az > AZ_MAX) gsap.to(cam, { az: clamp(cam.az, AZ_MIN, AZ_MAX), duration: STILL ? 0 : 0.9, ease: "expo.out", onComplete: markIdle });
}

function stepInertia(dt) {
  if (!inertia) return;
  cam.az += drag.vel * dt * 60;
  drag.vel *= Math.pow(0.9, dt * 60);
  if (cam.az < AZ_MIN || cam.az > AZ_MAX) drag.vel *= 0.6;
  if (Math.abs(drag.vel) < 0.02) {
    inertia = false;
    settleBounds();
    markIdle();
  }
}

function fly(to, d, aperture) {
  const dur = STILL ? 0 : d;
  gsap.to(cam, { ...to, duration: dur, ease: "expo.inOut", overwrite: true, onComplete: markIdle });
  if (bokeh) gsap.to(bokeh.uniforms.aperture, { value: aperture, duration: dur, ease: "power2.inOut", overwrite: true });
}

function focus(id) {
  const v = VIEWS[id];
  if (!v || !interrupt()) return;
  state.focused = id;
  stage.classList.add("is-focused");
  fly({ az: v.az, pol: v.pol, r: v.r, tx: v.t[0], ty: v.t[1], tz: v.t[2], fov: 30 }, 1.7, APERTURE_CLOSE);
}

function home() {
  if (!interrupt()) return;
  state.focused = null;
  stage.classList.remove("is-focused");
  fly(HOME, 1.6, APERTURE_HOME);
  emit("room:home");
}

function turn(dir) {
  if (!interrupt()) return;
  gsap.to(cam, { az: clamp(cam.az + dir * 28, AZ_MIN, AZ_MAX), duration: STILL ? 0 : 1.1, ease: "expo.out", onComplete: markIdle });
}

// ---------------------------------------------------------------- picking
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const shown = (o) => {
  for (let n = o; n; n = n.parent) if (!n.visible || n.scale.x < 0.01) return false;
  return true;
};

function hitAt(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  for (const h of ray.intersectObjects(pickables, true)) {
    if (!shown(h.object)) continue;
    let o = h.object;
    while (o && !o.userData.pick) o = o.parent;
    if (o) return o.userData.pick;
  }
  return null;
}

let hoverAt = null, hoverId = null;
function wirePointer() {
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (e) => {
    if (introTl?.isActive()) introTl.timeScale(3);
    if (!interrupt()) return;
    Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t0: performance.now(), vel: 0, moved: false, touch: e.pointerType === "touch" });
    cv.setPointerCapture(e.pointerId);
    stage.classList.add("grab", "touched");
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag.on) {
      hoverAt = [e.clientX, e.clientY];
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
    const resist = cam.az < AZ_MIN || cam.az > AZ_MAX ? 0.35 : 1;
    cam.az -= dx * 0.28 * resist;
    if (!drag.touch) cam.pol = clamp(cam.pol - dy * 0.18, POL_MIN, POL_MAX);
    drag.vel = -dx * 0.28;
  });
  const end = (e, cancelled) => {
    if (!drag.on) return;
    drag.on = false;
    stage.classList.remove("grab");
    markIdle();
    if (!cancelled && !drag.moved && performance.now() - drag.t0 < 500) {
      const id = hitAt(e.clientX, e.clientY);
      if (id) {
        focus(id);
        emit("room:pick", { id });
      } else if (state.focused) home();
      return;
    }
    inertia = !STILL && Math.abs(drag.vel) > 0.2;
    if (!inertia) settleBounds();
  };
  cv.addEventListener("pointerup", (e) => end(e, false));
  cv.addEventListener("pointercancel", (e) => end(e, true));
  cv.addEventListener("pointerleave", () => {
    hoverAt = null;
    if (hoverId) emit("room:hover", { id: (hoverId = null) });
  });
}

function updateHover() {
  if (!hoverAt || drag.on) return;
  const [x, y] = hoverAt;
  hoverAt = null;
  const id = hitAt(x, y);
  renderer.domElement.style.cursor = id ? "pointer" : "";
  if (id || id !== hoverId) emit("room:hover", { id, x, y });
  hoverId = id;
}

// ---------------------------------------------------------------- cinema
function intro() {
  const lb = stage.querySelectorAll(".lb");
  if (STILL) {
    look.intro = 1;
    applyLook();
    return;
  }
  state.locked = true;
  look.intro = 0;
  Object.assign(cam, { az: 14, pol: 74, r: 2.3, tx: 0.9, ty: 0.95, tz: -1.45, fov: 24 });
  if (bokeh) bokeh.uniforms.aperture.value = 0.003;
  gsap.set(lb, { scaleY: 1 });
  introTl = gsap.timeline({
    onComplete: () => {
      state.locked = false;
      markIdle();
    },
  });
  introTl
    .to(look, { intro: 1, duration: 1.9, ease: "power2.out", onUpdate: applyLook }, 0)
    .to(cam, { ...HOME, duration: 3.8, ease: "expo.inOut" }, 0.4)
    .to(lb, { scaleY: 0, duration: 1.3, ease: "expo.inOut" }, 3.0);
  if (bokeh) introTl.to(bokeh.uniforms.aperture, { value: APERTURE_HOME, duration: 3.4, ease: "power2.inOut" }, 0.4);
}

function sparkle(c) {
  parts.spark.c.copy(c);
  parts.spark.t0 = clock.elapsedTime;
}

function updateSpark(t) {
  const S = parts.spark;
  if (S.t0 < 0) return;
  const p = (t - S.t0) / 2.4;
  if (p > 1) {
    S.t0 = -1;
    S.m.opacity = 0;
    return;
  }
  const a = S.pts.geometry.attributes.position;
  S.seeds.forEach(([a0, r0, y0, sp], i) => {
    const ang = a0 + p * 5 * sp, rr = r0 * (0.3 + p);
    a.setXYZ(i, S.c.x + 0.2 + Math.cos(ang) * rr * 0.5, S.c.y - 0.5 + y0 + p * 1.3 * sp, S.c.z + Math.sin(ang) * rr);
  });
  a.needsUpdate = true;
  S.m.opacity = Math.sin(p * Math.PI);
}

function levelUp({ kicker = "Level four", title = "The shelf", books = 3 } = {}) {
  if (!interrupt()) return;
  const lb = stage.querySelectorAll(".lb");
  const card = stage.querySelector(".title-card");
  card.querySelector(".tc-k").textContent = kicker;
  card.querySelector(".tc-t").textContent = title;
  if (STILL) {
    state.bonus += books;
    setBooks(currentBooks(), false);
    emit("room:levelup-done");
    return;
  }
  state.locked = true;
  state.focused = "shelf";
  const v = VIEWS.shelf;
  const tl = gsap.timeline({
    onComplete: () => {
      state.locked = false;
      state.focused = null;
      markIdle();
      emit("room:levelup-done");
    },
  });
  tl.to(lb, { scaleY: 1, duration: 0.7, ease: "power3.inOut" }, 0)
    .to(cam, { az: v.az, pol: v.pol + 2, r: 4.4, tx: v.t[0], ty: v.t[1], tz: v.t[2], fov: 22, duration: 1.5, ease: "expo.inOut" }, 0)
    .to(cam, { r: 2.5, fov: 40, duration: 1.8, ease: "power2.inOut" }, 1.5)
    .to(bloom, { strength: 1.1, duration: 0.9, ease: "power2.out" }, 1.6)
    .call(() => {
      state.bonus += books;
      setBooks(currentBooks(), true);
    }, null, 1.7)
    .call(() => sparkle(new THREE.Vector3(-1.8, 1.5, -0.4)), null, 1.9)
    .fromTo(card, { autoAlpha: 0, filter: "blur(0px)" }, { autoAlpha: 1, duration: 0.3 }, 2.0)
    .fromTo(card.children, { letterSpacing: "0.7em", filter: "blur(14px)", opacity: 0 }, { letterSpacing: (i) => (i ? "-0.02em" : "0.32em"), filter: "blur(0px)", opacity: 1, duration: 1.4, ease: "expo.out", stagger: 0.12 }, 2.0)
    .to(bloom, { strength: 0.35, duration: 1.6, ease: "power2.inOut" }, 2.8)
    .to(card, { autoAlpha: 0, filter: "blur(10px)", duration: 0.7, ease: "power2.in" }, 4.4)
    .to(cam, { ...HOME, duration: 2.1, ease: "expo.inOut" }, 4.6)
    .to(lb, { scaleY: 0, duration: 1.0, ease: "expo.inOut" }, 5.6);
  if (bokeh) {
    tl.to(bokeh.uniforms.aperture, { value: 0.0026, duration: 1.6, ease: "power2.inOut" }, 1.2)
      .to(bokeh.uniforms.aperture, { value: APERTURE_HOME, duration: 1.8, ease: "power2.inOut" }, 4.6);
  }
}

// ---------------------------------------------------------------- the loop
function updateClockHands() {
  const d = new Date();
  const s = d.getSeconds() + d.getMilliseconds() / 1000;
  const m = d.getMinutes() + s / 60;
  const h = (d.getHours() % 12) + m / 60;
  parts.hands.s.rotation.z = -(s / 60) * Math.PI * 2;
  parts.hands.m.rotation.z = -(m / 60) * Math.PI * 2;
  parts.hands.h.rotation.z = -(h / 12) * Math.PI * 2;
}

function updateMotes(t) {
  if (STILL || look.motes * look.wk < 0.01) return;
  const { points, base, N } = parts.motes;
  const a = points.geometry.attributes.position;
  for (let i = 0; i < N; i++) {
    const k = i * 3;
    a.array[k] = base[k] + Math.sin(t * 0.21 + i) * 0.04;
    a.array[k + 1] = base[k + 1] + Math.sin(t * 0.17 + i * 1.7) * 0.05;
    a.array[k + 2] = base[k + 2] + Math.cos(t * 0.13 + i * 0.6) * 0.04;
  }
  a.needsUpdate = true;
}

function resize() {
  const w = host.clientWidth || 600, h = host.clientHeight || 400;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  fitK = Math.max(1, 1.3 / camera.aspect);
}

let onScreen = true;
function frame() {
  if (!onScreen) return;
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  stepInertia(dt);
  updateSway(t, dt);
  applyCam(t);
  updateHover();
  updateClockHands();
  updateMotes(t);
  updateSpark(t);
  if (bokeh) bokeh.uniforms.focus.value = camera.position.distanceTo(TARGET);
  film.uniforms.time.value = t;
  composer.render(dt);
}

// ---------------------------------------------------------------- boot
function glOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function boot() {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SMALL ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  host.append(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(TIMES.day.bgL);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
  camera = new THREE.PerspectiveCamera(HOME.fov, 1, 0.1, 60);
  clock = new THREE.Clock();
  dotTex = dotTexture();

  const metal = material("std", { color: "#2a2623", roughness: 0.35, metalness: 0.8 }, 1);
  const brass = material("std", { color: "#c9a14a", metalness: 1, roughness: 0.3 }, 1.2);
  buildRig();
  buildShell();
  buildWindow();
  buildDesk(metal, brass);
  buildShelf(brass);
  buildPlant();
  buildBeanbag();
  buildRug();
  buildKit(metal);
  buildEasel(metal);
  buildFrames();
  buildClock("#ff6a3d");
  buildStringLights();
  buildMotes();
  buildSpark();
  buildPost();

  const init = window.__roomInit || {};
  setPersona(init.persona || "aarav", false);
  setGrowth(init.growth ?? 2, false);
  state.dark = !!init.dark;
  state.sky = WEATHER[init.sky] ? init.sky : "sun";
  look.wk = WEATHER[state.sky];
  setTime(init.time || "auto", false);
  setTheme(state.dark, false);

  resize();
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([en]) => {
    onScreen = en.isIntersecting;
    if (onScreen) clock.getDelta();
  }).observe(stage);
  wirePointer();

  const api = { focus, home, turn, levelUp, setGrowth, setPersona, setTime, setSky, setTheme, timeOfDay: () => state.time };
  window.PanaloRoom = api;
  const queued = window.__roomQ || [];
  window.__roomQ = null;
  queued.forEach(([m, a]) => api[m]?.(...a));

  intro();
  renderer.setAnimationLoop(frame);
  stage.classList.add("gl-ready");
  emit("room:ready", { time: state.time });
}

function fail(err) {
  console.error("The 3D room could not start:", err);
  stage.classList.add("no-gl");
  emit("room:fail");
}

if (!gsap || !glOK()) fail(new Error(gsap ? "WebGL is unavailable" : "GSAP did not load"));
else {
  const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  fonts.then(boot).catch(fail);
}
