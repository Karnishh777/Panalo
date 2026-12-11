// How you've worked, as a calendar (the owner, 10 Dec 2026: "the calendar
// type of thing with days and how I worked with coloured box"). The last
// few weeks, Monday first, one box a day; a day you studied fills from the
// bottom in the colours of its subjects, as tall as the time it had.
//
// A picture, not a score: no streak, no count of days in a row, nothing
// that turns a day off into a gap to feel bad about.
import { el } from "./ui.js";
import { formatMinutes, DAY } from "./model/time.js";
import { minutesByDay, dayKey, OTHER_NAME } from "./model/work-days.js";

const WEEKS = 5;
const OTHER = { name: OTHER_NAME, colour: "rgba(255,255,255,.45)" };

function mondayOf(ms) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/**
 * @param {{ sessions: object[], subjects: Array<{ name: string, colour: string }>, now?: number, weeks?: number }} o
 * @returns {HTMLElement}
 */
export function workGrid({ sessions, subjects, now = Date.now(), weeks = WEEKS }) {
  const colours = new Map(subjects.map((s) => [s.name, s.colour]));
  const colourOf = (name) => colours.get(name) || OTHER.colour;
  const first = mondayOf(now);
  first.setDate(first.getDate() - (weeks - 1) * 7);
  const days = minutesByDay(sessions, first.getTime());
  const most = Math.max(60, ...[...days.values()].map((d) => [...d.values()].reduce((a, b) => a + b, 0)));
  const todayKey = dayKey(new Date(now));
  const used = new Set();
  const cells = [];
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(first.getTime() + i * DAY + DAY / 2);
    const k = dayKey(d);
    const future = k > todayKey;
    const per = days.get(k);
    const total = per ? [...per.values()].reduce((a, b) => a + b, 0) : 0;
    const date = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const parts = per ? [...per.entries()].sort((a, b) => b[1] - a[1]) : [];
    parts.forEach(([name]) => used.add(name));
    const label = total ? `${date}: ${formatMinutes(total)} (${parts.map(([n, m]) => `${n} ${formatMinutes(m)}`).join(", ")})` : `${date}${future ? "" : ": no study"}`;
    cells.push(
      el("li", { class: `wg-day${k === todayKey ? " today" : ""}${future ? " future" : ""}${total ? " lit" : ""}`, title: label, "aria-label": label, style: `--i:${i}` }, [
        el("span", { class: "wg-fill", style: `--h:${Math.min(1, total / most).toFixed(3)}` }, parts.map(([name, m]) => el("i", { style: `--c:${colourOf(name)};--p:${(m / total).toFixed(3)}` }))),
        el("small", { class: "wg-n num", "aria-hidden": "true", text: String(d.getDate()) }),
      ])
    );
  }
  const heads = ["M", "T", "W", "T", "F", "S", "S"].map((h) => el("span", { text: h }));
  const legend = [...used].slice(0, 6).map((name) => el("span", { class: "wg-key" }, [el("i", { style: `--c:${colourOf(name)}`, "aria-hidden": "true" }), name]));
  return el("div", { class: "wg" }, [
    el("div", { class: "wg-heads", "aria-hidden": "true" }, heads),
    el("ol", { class: "wg-grid", "aria-label": `How you've studied, the last ${weeks} weeks` }, cells),
    legend.length ? el("p", { class: "wg-legend" }, legend) : el("p", { class: "wg-legend faint", text: "Each day you study fills in, in its subjects' colours." }),
  ]);
}
