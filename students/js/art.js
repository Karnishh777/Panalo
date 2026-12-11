// The painted art (v0.2): Pan the mascot, the subject guardians, their
// scenes and the wallpapers -- bitmaps made from students/assets/art/
// PROMPTS.md by tools/art/process.py. manifest.json lists what exists; the
// app asks only for those, and every place that shows art has a plain
// fallback, so a missing image never leaves a hole.
const BASE = "assets/art/";
let have = null;
let sizes = {};
let variants = {}; // name -> smaller widths made by tools/art/thumbs.py
let loading = null;
const listeners = new Set();

/** Load the manifest once; resolves when known. */
export function loadArt() {
  if (have) return Promise.resolve(have);
  loading ??= fetch(`${BASE}manifest.json`, { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : { files: [] }))
    .catch(() => ({ files: [] }))
    .then((j) => {
      have = new Set(Array.isArray(j.files) ? j.files : []);
      sizes = j.sizes && typeof j.sizes === "object" ? j.sizes : {};
      variants = j.variants && typeof j.variants === "object" ? j.variants : {};
      listeners.forEach((fn) => fn());
      return have;
    });
  return loading;
}

/** Call `fn` once the manifest is in (at once if it already is). */
export function onArt(fn) {
  if (have) fn();
  else listeners.add(fn);
  loadArt();
}

/** The URL of an image by its name ("pan-cheer"), or null if it isn't there. */
export function art(name) {
  return have?.has(name) ? `${BASE}${name}.webp` : null;
}

// Which guardian looks after a subject, and its colour.
export const GUARDIANS = {
  physics: "#9ad8ff",
  chemistry: "#ffc47a",
  biology: "#7ee2a8",
  maths: "#ff8170", // coral; was lavender until violet went (10 Dec 2026)
  computing: "#ff9db0",
  commerce: "#e7d19b",
  words: "#8fe3e0",
  art: "#f5a46b",
};
const FAMILY = {
  phy: "physics",
  chem: "chemistry",
  bio: "biology",
  sci: "physics",
  math: "maths",
  amath: "maths",
  fmath: "maths",
  cs: "computing",
  ict: "computing",
  it: "computing",
  ip: "computing",
  ai: "computing",
  bst: "commerce",
  eco: "commerce",
  bus: "commerce",
  acc: "commerce",
  art: "art",
  dt: "art",
  psy: "art",
};
export function guardianOf(subjectId) {
  return FAMILY[subjectId] || "words";
}

/**
 * A <img> for a piece of art, or null. Decorative unless given alt text.
 * Given `sizes` (how wide it shows, as for <img sizes>), the browser may
 * pick a smaller copy where one exists, so a phone doesn't fetch a 720 px
 * painting to show it 125 px wide.
 */
export function artImg(name, { cls = "", alt = "", sizes: shown = "" } = {}) {
  const src = art(name);
  if (!src) return null;
  const img = document.createElement("img");
  const full = sizes[name]?.[0];
  const smaller = Array.isArray(variants[name]) ? variants[name].filter((w) => Number.isFinite(w) && w > 0 && (!full || w < full)) : [];
  if (shown && full && smaller.length) {
    img.srcset = [...smaller.map((w) => `${BASE}${name}-${w}.webp ${w}w`), `${src} ${full}w`].join(", ");
    img.sizes = shown;
  }
  img.src = src;
  img.alt = alt;
  img.decoding = "async";
  img.loading = "lazy";
  img.draggable = false;
  // Its shape before it loads: a lazy image with no size in a clipped row
  // never comes into view, so it would never load.
  const wh = sizes[name];
  if (Array.isArray(wh) && wh[0] > 0 && wh[1] > 0) img.style.aspectRatio = `${wh[0]} / ${wh[1]}`;
  if (cls) img.className = cls;
  if (!alt) img.setAttribute("aria-hidden", "true");
  return img;
}
