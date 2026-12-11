// Plan, between one drawing and the next (the owner, 11 Dec 2026: "build
// both"). Plan redraws its whole body when anything changes, so motion is
// worked out from the difference between the two drawings:
// - a block that left today because it was done (its topic moved on) stays
//   a moment: a ring closes round a tick, then the row folds away;
// - a block that left today otherwise (skipped, moved, a day off) slides
//   out and folds;
// - a block new to today slides in with its subject's glow;
// - a block on screen both times glides from where it was to where it is;
// - the week card's numbers count to their new values (only with lively
//   effects: numbers that count up are decoration, motion.js).
// Nothing moves with reduced motion or lite mode.
import { reducedMotion, lively } from "./motion.js";
import { statValue, statText } from "./model/dash-stats.js";

const SVG = "http://www.w3.org/2000/svg";
const TODAY_TASKS = ".pl-day.today .sl-task[data-key]";
const GLIDE = "cubic-bezier(0.2, 1, 0.3, 1)";
const TICK_HOLD_MS = 950; // the ring and tick, before the row folds
const FOLD_MS = 420;
const MOVE_MS = 520;
const COUNT_MS = 700;
const RECENT_MS = 3 * 60 * 60 * 1000; // a block finished while Plan was out of sight, within this, still ticks off

const still = () => reducedMotion() || document.documentElement.hasAttribute("data-lite");

/** Keys made unique by their order on the page, so a topic twice stays two. */
function keyed(nodes) {
  const seen = new Map();
  return nodes.map((n) => {
    const base = n.dataset.key;
    const k = (seen.get(base) || 0) + 1;
    seen.set(base, k);
    return [`${base}#${k}`, n];
  });
}

const visible = (n) => n.offsetParent !== null && n.getClientRects().length > 0;

// Session cards, keyed by their day and subject: a card glides as one, and
// a task inside it moves only by its own shift within the card.
function rowsOf(body) {
  return [...body.querySelectorAll(".pl-day .sl-row[data-subject]")].map((n) => {
    n.dataset.key = `${n.closest(".pl-day")?.dataset.weekday ?? ""}|${n.dataset.subject}`;
    return n;
  });
}

function placesOf(pairs) {
  const out = new Map();
  for (const [k, n] of pairs) {
    if (!visible(n)) continue;
    const r = n.getBoundingClientRect();
    out.set(k, { x: r.left + scrollX, y: r.top + scrollY });
  }
  return out;
}

const shift = (was, n) => {
  const r = n.getBoundingClientRect();
  return { dx: was.x - (r.left + scrollX), dy: was.y - (r.top + scrollY) };
};

function glide(n, dx, dy) {
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
  n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: MOVE_MS, easing: GLIDE });
}

/**
 * What the page shows before a redraw.
 * @param {HTMLElement} body Plan's body
 * @param {(key: string) => string} sig a block's progress, to tell later whether it was done
 */
export function snapshot(body, sig) {
  const rects = placesOf(keyed([...body.querySelectorAll(".sl-task[data-key]")]));
  const rows = placesOf(keyed(rowsOf(body)));
  const today = new Map();
  for (const [k, n] of keyed([...body.querySelectorAll(TODAY_TASKS)])) {
    const row = n.closest(".sl-row");
    today.set(k, {
      node: n.cloneNode(true),
      row: row ? row.cloneNode(true) : null,
      subject: row?.dataset.subject || "",
      index: [...n.parentElement.children].indexOf(n),
      rowIndex: row ? [...row.parentElement.children].indexOf(row) : 0,
      sig: sig(n.dataset.key),
      shown: visible(n),
    });
  }
  const stats = [...body.querySelectorAll(".pl-stat b")].map((b) => b.textContent);
  return { rects, rows, today, stats, at: Date.now(), day: new Date().toDateString() };
}

/** Plays the difference between `before` and the page as it is now. */
export function play(body, before, sig) {
  if (!before || still()) return;
  const after = new Map(keyed([...body.querySelectorAll(".sl-task[data-key]")]));
  const nowToday = new Set(keyed([...body.querySelectorAll(TODAY_TASKS)]).map(([k]) => k));
  // What left today, put back first so everything else is measured
  // round it: done (a ring closes round a tick) or moved away.
  for (const [k, old] of before.today) {
    if (nowToday.has(k)) continue;
    const done = old.sig !== sig(old.node.dataset.key);
    // Out of sight before (Plan was hidden while it was done in Study):
    // only a block done today, lately, comes back to be ticked off.
    if (!old.shown && !(done && before.day === new Date().toDateString() && Date.now() - before.at < RECENT_MS)) continue;
    const ghost = placeGhost(body, old);
    if (ghost) (done ? tickOff : slideOut)(ghost);
  }
  // Glide what was on screen and still is: cards first, then tasks by
  // what's left of their move once their card has moved.
  const moved = new Map();
  for (const [k, n] of keyed(rowsOf(body))) {
    const was = before.rows.get(k);
    if (!was || !visible(n)) continue;
    const d = shift(was, n);
    moved.set(n, d);
    glide(n, d.dx, d.dy);
  }
  for (const [k, n] of after) {
    const was = before.rects.get(k);
    if (!was || !visible(n)) continue;
    const d = shift(was, n);
    const card = moved.get(n.closest(".sl-row")) || { dx: 0, dy: 0 };
    glide(n, d.dx - card.dx, d.dy - card.dy);
  }
  // What came into today.
  if (before.today.size || before.rects.size) {
    for (const k of nowToday) {
      if (before.today.has(k)) continue;
      const n = after.get(k);
      if (n && visible(n)) arrive(n);
    }
  }
  countStats(body, before.stats);
}

// The old row, put back where it was so it can leave in view.
function placeGhost(body, old) {
  const day = body.querySelector(".pl-day.today");
  if (!day) return null;
  const card = old.subject ? day.querySelector(`.sl-row[data-subject="${CSS.escape(old.subject)}"] .sl-tasks`) : null;
  const ghost = old.node;
  ghost.classList.add("sl-ghost");
  ghost.removeAttribute("data-key");
  ghost.setAttribute("aria-hidden", "true");
  for (const b of ghost.querySelectorAll("button")) b.disabled = true;
  if (card) {
    card.insertBefore(ghost, card.children[old.index] || null);
    return ghost;
  }
  if (!old.row) return null;
  // Its whole session went: bring the session back, with just this task.
  const row = old.row;
  row.classList.add("sl-ghost");
  row.setAttribute("aria-hidden", "true");
  const tasks = row.querySelector(".sl-tasks");
  if (tasks) tasks.replaceChildren(ghost);
  let list = day.querySelector(".session-list");
  if (!list) {
    list = document.createElement("ol");
    list.className = "session-list";
    day.append(list);
  }
  list.insertBefore(row, list.children[old.rowIndex] || null);
  return row;
}

function tickMark() {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 28 28");
  svg.setAttribute("class", "sl-tick");
  svg.setAttribute("aria-hidden", "true");
  const ring = document.createElementNS(SVG, "circle");
  for (const [a, v] of [["cx", 14], ["cy", 14], ["r", 11], ["class", "sl-tick-ring"]]) ring.setAttribute(a, String(v));
  const check = document.createElementNS(SVG, "path");
  check.setAttribute("d", "M9 14.5l3.4 3.4L19.5 10.5");
  check.setAttribute("class", "sl-tick-check");
  svg.append(ring, check);
  return svg;
}

function tickOff(ghost) {
  const task = ghost.matches(".sl-task") ? ghost : ghost.querySelector(".sl-task");
  (task || ghost).append(tickMark());
  ghost.classList.add("sl-ticked");
  fold(ghost, TICK_HOLD_MS);
}

function slideOut(ghost) {
  ghost.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(28px)", opacity: 0 }], { duration: 360, easing: "ease-in", fill: "forwards" });
  fold(ghost, 300);
}

function fold(node, delay) {
  const h = node.getBoundingClientRect().height;
  const cs = getComputedStyle(node);
  const a = node.animate(
    [
      { height: `${h}px`, marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, overflow: "hidden" },
      { height: "0px", marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0, overflow: "hidden" },
    ],
    { duration: FOLD_MS, delay, easing: GLIDE, fill: "forwards" }
  );
  a.onfinish = () => node.remove();
  a.oncancel = () => node.remove();
}

function arrive(n) {
  n.classList.add("sl-arrived");
  n.animate([{ transform: "translateX(-22px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: GLIDE });
  setTimeout(() => n.classList.remove("sl-arrived"), 1800);
}

function countStats(body, was) {
  const now = [...body.querySelectorAll(".pl-stat b")];
  now.forEach((b, i) => {
    const target = b.textContent;
    if (was[i] == null || was[i] === target) return;
    b.closest(".pl-stat")?.animate([{ transform: "scale(1.06)" }, { transform: "none" }], { duration: 500, easing: GLIDE });
    const from = statValue(was[i]);
    const to = statValue(target);
    if (!lively() || !from || !to || from.unit !== to.unit) return;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / COUNT_MS);
      const e = 1 - (1 - p) ** 3;
      b.textContent = p < 1 ? statText(from.n + (to.n - from.n) * e, to.unit) : target;
      if (p < 1 && b.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
