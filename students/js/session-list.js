// A day's plan as its sessions (model/sessions.js): the time on the left,
// one card per session with the subject's colour down its edge and its
// height by its length, and the session's tasks as short lines inside.
// The timeline layout is adapted from Panalo World's Plan screen
// (panalo-world/art/parts/plan.body), in Panalo Students' own colours.
import { el } from "./ui.js";
import * as P from "./model/plan.js";
import { clockOf, formatMinutes } from "./model/time.js";
import { colourOf } from "./planner.js";
import { guardianOf } from "./art.js";
import { subjectIcon } from "./subject-icons.js";

const PX_PER_MINUTE = 1.1; // a session card's height grows with its length
const MIN_CARD_PX = 64;
const MAX_CARD_PX = 140;

/** One task in a session: what it is, in a few words. */
function taskLine(b, more, why) {
  const reason = why ? why(b) : "";
  return el("li", { class: `sl-task k-${b.kind}${b.pinned ? " pinned" : ""}`, title: P.blockLabel(b), "data-key": [b.subject, b.topic, b.kind].join("~") }, [
    el("span", { class: "sl-task-what" }, [el("b", { text: P.blockTask(b) }), " ", el("span", { class: "faint", text: P.blockTitle(b) }), reason ? el("small", { class: "sl-why", text: reason }) : null]),
    el("span", { class: "sl-task-min num faint", text: `${b.minutes}m` }),
    more ? more(b) : null,
  ]);
}

/**
 * The sessions of one plan day.
 * @param {object} day a buildPlan() day
 * @param {{ more?: (block: object) => HTMLElement, why?: (block: object) => string, icons?: boolean, nowMin?: number|null }} [o]
 *   more: a per-task control (Plan's ⋯); icons: the subject's mark on each
 *   card (Now's timeline); nowMin: minutes since midnight, to mark the
 *   sessions already past and the one running.
 * @returns {HTMLElement}
 */
export function sessionList(day, { more = null, why = null, icons = false, nowMin = null } = {}) {
  const sessions = day.sessions?.length ? day.sessions : [];
  return el(
    "ol",
    { class: "session-list" },
    sessions.map((s) => {
      const span = s.end - s.start;
      const height = Math.round(Math.min(MAX_CARD_PX, Math.max(MIN_CARD_PX, span * PX_PER_MINUTE)));
      const when = nowMin == null ? "" : nowMin >= s.end ? " past" : nowMin >= s.start ? " live" : "";
      return el("li", { class: `sl-row${when}`, style: `--subj:${colourOf(s.subject)}`, "data-subject": s.subject }, [
        el("span", { class: "sl-time num faint", text: clockOf(s.start) }),
        el("div", { class: "sl-card", style: `min-height:${height}px` }, [
          el("p", { class: "sl-head" }, [
            icons ? el("span", { class: "sl-icon", "aria-hidden": "true" }, [subjectIcon(guardianOf(s.subject), { size: 22, colour: colourOf(s.subject) })]) : null,
            el("b", { text: s.subjectName }),
            el("span", { class: "num faint", text: `${clockOf(s.start)}–${clockOf(s.end)} · ${formatMinutes(s.minutes)}` }),
          ]),
          el("ul", { class: "sl-tasks" }, s.blocks.map((b) => taskLine(b, more, why))),
        ]),
      ]);
    })
  );
}

/** Why a day is lighter than usual, said kindly, or null. */
export function easedNote(day) {
  return day?.eased ? el("p", { class: "sl-eased faint small", text: "Planned a little lighter, close to what you've been doing lately. It grows as you do." }) : null;
}
