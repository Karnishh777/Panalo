// Progress rings, in the manner of a fitness app's: a faint track in the
// colour, the filled arc over it, rounded ends. With depth (the owner, 10
// Dec 2026: "the rings are too flat"): the arc runs from a lighter tint to
// the full colour, ends in a bright cap, and a full ring glows. Plan uses them for a
// subject's readiness and for how full each day of the week is (the
// owner's choice, 10 Dec 2026). Pure DOM, no state. (The Study timer's
// dial is its own drawing, study.js svgRing.)

const SVG = "http://www.w3.org/2000/svg";
const MIN_ARC = 0.02;
let ids = 0;

/**
 * @param {{ value?: number, colour?: string, size?: number, stroke?: number, label?: string, inner?: Node|string|null }} opts
 *   value: 0..1, clamped; anything not a number draws the track alone.
 * @returns {HTMLSpanElement}
 */
export function ring({ value = 0, colour = "var(--accent)", size = 44, stroke = 5, label = "", inner = null } = {}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  const circle = (cls, part) => {
    const n = document.createElementNS(SVG, "circle");
    n.setAttribute("class", cls);
    n.setAttribute("cx", String(size / 2));
    n.setAttribute("cy", String(size / 2));
    n.setAttribute("r", String(r));
    n.setAttribute("stroke-width", String(stroke));
    if (part != null) {
      n.setAttribute("stroke-dasharray", `${c} ${c}`);
      n.style.setProperty("--full", String(c));
      n.style.setProperty("--off", String(c * (1 - part)));
    }
    return n;
  };
  // The arc's shade: a lighter tint at its start, the colour at its end.
  const gid = `rg-g${++ids}`;
  const defs = document.createElementNS(SVG, "defs");
  const grad = document.createElementNS(SVG, "linearGradient");
  grad.setAttribute("id", gid);
  grad.setAttribute("x1", "0");
  grad.setAttribute("y1", "0");
  grad.setAttribute("x2", "0");
  grad.setAttribute("y2", "1");
  for (const [at, cls] of [["0", "rg-stop-a"], ["1", "rg-stop-b"]]) {
    const stop = document.createElementNS(SVG, "stop");
    stop.setAttribute("offset", at);
    stop.setAttribute("class", cls);
    grad.append(stop);
  }
  defs.append(grad);
  svg.append(defs, circle("rg-track"));
  if (v > 0) {
    const part = Math.max(MIN_ARC, v);
    const arc = circle("rg-arc", part);
    arc.setAttribute("stroke", `url(#${gid})`);
    // A bright cap where the arc ends (the svg is turned so 0 is at the top).
    const a = 2 * Math.PI * part;
    const cap = document.createElementNS(SVG, "circle");
    cap.setAttribute("class", "rg-cap");
    cap.setAttribute("cx", String(size / 2 + r * Math.cos(a)));
    cap.setAttribute("cy", String(size / 2 + r * Math.sin(a)));
    cap.setAttribute("r", String(Math.max(1.2, stroke * 0.28)));
    svg.append(arc, cap);
  }
  const box = document.createElement("span");
  box.className = v >= 1 ? "rg rg-full" : "rg";
  box.style.setProperty("--rg", colour);
  box.style.setProperty("--rg-size", `${size}px`);
  if (label) {
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", label);
  }
  box.append(svg);
  if (inner != null) {
    const mid = document.createElement("span");
    mid.className = "rg-in";
    mid.append(inner);
    box.append(mid);
  }
  return box;
}
