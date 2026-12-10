// A word after a result (the owner, 10 Dec 2026): full marks get "nice
// one, bud"; a low mark gets "no problem, dude, let's crack the next one".
// One card over the page with the score as a ring, Pan, and what the plan
// does with it. It closes on a tap, Esc, or the button.
//
// Calm by design (users include minors): no flash, no sound, no counts,
// no comparing with anyone. A low mark is never a failure, only "next".
import { el } from "./ui.js";
import { panArt } from "./pan-art.js";
import { ring } from "./rings.js";
import { reducedMotion } from "./motion.js";
import { starBurstOn } from "./stars.js";
import { verdict } from "./model/verdict.js";

export { verdict };

const LEAVE_MS = 320;
const GREAT = 0.8;
const FULL = 1;

let open = false;

/**
 * Show the card for a result.
 * @param {{ score: number, outOf: number, title?: string, colour?: string }} r
 * @returns {Promise<void>} resolves when it closes
 */
export function cheerResult({ score, outOf, title = "", colour = "var(--sky)" }) {
  if (open || !(outOf > 0)) return Promise.resolve();
  open = true;
  const frac = Math.max(0, Math.min(1, score / outOf));
  const v = verdict(frac);
  const still = reducedMotion();
  return new Promise((resolve) => {
    const btn = el("button", { type: "button", class: "btn btn-primary", id: "cheer-on", text: v.button, onClick: () => close() });
    const score1 = el("span", { class: "cheer-score" }, [el("b", { class: "num", text: `${Math.round(frac * 100)}%` }), el("small", { class: "num", text: `${trim(score)}/${trim(outOf)}` })]);
    const card = el("div", { class: `cheer-card band-${v.band}`, style: `--subj:${colour}` }, [
      el("div", { class: "cheer-art" }, [ring({ value: frac, colour, size: 132, stroke: 11, inner: score1 }), panArt(v.pose, { cls: "cheer-pan", size: 88, decorative: true })]),
      title ? el("p", { class: "kicker cheer-what", text: title }) : null,
      el("h2", { class: "cheer-title", id: "cheer-title", text: v.title }),
      el("p", { class: "cheer-line", text: v.line }),
      btn,
    ]);
    const root = el("div", { class: `cheer-layer${still ? " still" : ""}`, role: "dialog", "aria-modal": "true", "aria-labelledby": "cheer-title" }, [card]);
    root.addEventListener("pointerdown", (e) => e.target === root && close());
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.append(root);
    btn.focus({ preventScroll: true });
    if (frac >= GREAT && !still) setTimeout(() => starBurstOn(card.querySelector(".rg"), { count: frac >= FULL ? 22 : 12, reach: frac >= FULL ? 140 : 90, big: true }), 650);
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey);
      root.classList.add("leaving");
      setTimeout(
        () => {
          root.remove();
          open = false;
          resolve();
        },
        still ? 0 : LEAVE_MS
      );
    }
  });
}

function trim(n) {
  return String(Math.round(Number(n) * 10) / 10);
}
