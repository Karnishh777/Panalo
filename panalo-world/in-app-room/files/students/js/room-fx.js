// The Comfy Zone's pops (js/room.js): flat confetti when you tap, an ink ring
// and a sticker that slaps on when a piece levels up, and names that drop in
// letter by letter. Flat shapes with ink edges, no glow. Every word goes in
// through textContent. Callers skip all of this under reduced motion, except
// the sticker, which then simply appears.
import { el } from "../../src/util.js";

const BIT_COLOURS = ["#e06a43", "#f2c14e", "#5c6b2e", "#2f7f86", "#d94f6a", "#faf7f2"];
const BIT_SHAPES = ["square", "dot", "bar"];
const BIT_MS = 760;
const RING_MS = 620;
const STICKER_MS = 2300;
const STICKER_OUT_MS = 320;
const LETTER_STAGGER = 18; // ms between letters dropping in
const NBSP = " ";

const nth = (list, i) => list[i % list.length];
const letters = (text) => [...text].map((ch) => (ch === " " ? NBSP : ch));
const settle = (anim, node) => anim.finished.catch(() => {}).finally(() => node.remove());

/** A pop of flat confetti at (x, y) in the layer's own pixels. */
export function burst(layer, x, y, { count = 12, power = 1 } = {}) {
  for (let i = 0; i < count; i++) {
    const turn = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const far = (30 + Math.random() * 40) * power;
    const spin = (Math.random() - 0.5) * 540;
    const bit = el("i", { class: "rm-bit", "data-shape": nth(BIT_SHAPES, i), style: `left:${x}px;top:${y}px;--c:${nth(BIT_COLOURS, i)}` });
    layer.append(bit);
    const dx = Math.cos(turn) * far;
    const dy = Math.sin(turn) * far - 14 * power;
    const anim = bit.animate(
      [
        { transform: "translate(-50%, -50%) rotate(0deg) scale(0.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) rotate(${spin * 0.7}deg) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 16}px)) rotate(${spin}deg) scale(0.9)`, opacity: 0 },
      ],
      { duration: BIT_MS * (0.8 + Math.random() * 0.4), easing: "cubic-bezier(.2,.7,.3,1)" }
    );
    settle(anim, bit);
  }
}

/** A thin ink ring opening out from (x, y). */
export function ring(layer, x, y) {
  const r = el("i", { class: "rm-ring", style: `left:${x}px;top:${y}px` });
  layer.append(r);
  settle(r.animate([{ transform: "translate(-50%, -50%) scale(0.3)", opacity: 1 }, { transform: "translate(-50%, -50%) scale(3)", opacity: 0 }], { duration: RING_MS, easing: "cubic-bezier(.2,.8,.3,1)" }), r);
}

/** A sticker ("LEVEL UP", a line under it) slapped on the stage; peels off after a while. Returns a cancel. */
export function banner(layer, title, sub) {
  const word = el("b", { class: "rm-banner-word", "aria-hidden": "true" }, letters(title).map((ch, i) => el("span", { style: `--i:${i}`, text: ch })));
  const node = el("div", { class: "rm-banner", role: "status" }, [el("span", { class: "sr-only", text: `${title}: ${sub}` }), word, el("small", { "aria-hidden": "true", text: sub })]);
  layer.querySelector(".rm-banner")?.remove();
  layer.append(node);
  let gone = 0;
  const timer = setTimeout(() => {
    node.classList.add("is-out");
    gone = setTimeout(() => node.remove(), STICKER_OUT_MS);
  }, STICKER_MS);
  return () => {
    clearTimeout(timer);
    clearTimeout(gone);
    node.remove();
  };
}

/** Set a heading's words so its letters drop in; the full text is its name. */
export function typeIn(node, text, animate) {
  node.setAttribute("aria-label", text);
  if (!animate) {
    node.textContent = text;
    return;
  }
  // Word by word, so a long name still wraps between words.
  let i = 0;
  const words = text.split(" ").map((w) => el("span", { class: "rm-word", "aria-hidden": "true" }, [...w].map((ch) => el("span", { class: "rm-ch", style: `animation-delay:${i++ * LETTER_STAGGER}ms`, text: ch }))));
  node.replaceChildren(...words.flatMap((w, k) => (k ? [" ", w] : [w])));
}
