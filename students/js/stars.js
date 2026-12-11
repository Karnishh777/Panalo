// Star light for presses and good moments (the owner, 10 Dec 2026: "clicking
// a button feels like scrubbing a star"). A press strikes a short streak of
// light across the button and throws a few sparks from the finger, in the
// colour of the subject at hand. A good result bursts a wider ring of them.
//
// Small and quick: under half a second, no sound, no flashing, nothing over
// the content for long. Off entirely under reduced motion.
import { el } from "./ui.js";
import { reducedMotion } from "./motion.js";

const PRESSABLE = ".btn, .pl-tab, .chip, .st-face, .icon-btn, .look-btn, .warp-btn, .me-btn, .dock a, .nav a, .bar-nav a";
const SPARK_MS = 650;
const STREAK_MS = 520;

function colourAt(node) {
  const c = getComputedStyle(node).getPropertyValue("--subj").trim() || getComputedStyle(document.documentElement).getPropertyValue("--sky").trim();
  return c || "#ffffff";
}

/**
 * Throw sparks from a point on the screen.
 * @param {number} x  client x
 * @param {number} y  client y
 * @param {{ count?: number, reach?: number, colour?: string, big?: boolean }} [o]
 */
export function starBurst(x, y, { count = 7, reach = 34, colour = "#ffffff", big = false } = {}) {
  if (reducedMotion()) return;
  const layer = el("div", { class: `star-burst${big ? " big" : ""}`, "aria-hidden": "true", style: `left:${Math.round(x)}px;top:${Math.round(y)}px;--c:${colour}` });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 360 + Math.random() * (360 / count);
    const d = reach * (0.55 + Math.random() * 0.6);
    const s = (big ? 7 : 5) * (0.6 + Math.random() * 0.7);
    layer.append(el("i", { style: `--a:${a.toFixed(1)}deg;--d:${d.toFixed(1)}px;--s:${s.toFixed(1)}px;--t:${Math.round(Math.random() * 90)}ms` }));
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), SPARK_MS + 120);
}

/** A burst from the middle of an element. */
export function starBurstOn(node, o = {}) {
  if (!node) return;
  const r = node.getBoundingClientRect();
  starBurst(r.left + r.width / 2, r.top + r.height / 2, { colour: colourAt(node), ...o });
}

function strike(btn, e) {
  const r = btn.getBoundingClientRect();
  const streak = el("span", { class: "star-streak", "aria-hidden": "true", style: `--x:${Math.round(e.clientX - r.left)}px;--c:${colourAt(btn)}` });
  btn.append(streak);
  setTimeout(() => streak.remove(), STREAK_MS);
  starBurst(e.clientX, e.clientY, { colour: colourAt(btn) });
}

let installed = false;
/** Once, for the whole app: every press on a button strikes a little star. */
export function installStarPress() {
  if (installed) return;
  installed = true;
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (reducedMotion() || e.button > 0) return;
      const btn = e.target.closest?.(PRESSABLE);
      if (!btn || btn.disabled || btn.getAttribute("aria-disabled") === "true") return;
      strike(btn, e);
    },
    { passive: true }
  );
}
