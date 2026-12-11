// Now's month (11 Dec 2026: the box calendar "is very childish"). A plain
// calendar, the way a planner looks: five weeks, Monday first, each day
// its date and, under it, one thin line. A day you studied has a solid
// line in its subjects' colours, as long as the time it had; a day the
// plan has work for has a dashed line as long as that; an exam has a
// small mark. Today is ringed.
//
// A picture, not a score: no streak, no count of days in a row, nothing
// that turns a day off into a gap to feel bad about.
import { el } from "./ui.js";
import { formatMinutes, DAY } from "./model/time.js";
import { minutesByDay, dayKey, OTHER_NAME } from "./model/work-days.js";

const WEEKS = 5;
const WEEKS_BACK = 3; // weeks shown before this one; the rest is ahead
const OTHER_COLOUR = "rgba(255,255,255,.45)";
const FULL_DAY = 120; // minutes that fill a day's line, unless a day had more

function mondayOf(ms) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

const sum = (m) => (m ? [...m.values()].reduce((a, b) => a + b, 0) : 0);

function dayLabel({ date, total, parts, planned, exam, future }) {
  const bits = [date];
  if (total) bits.push(`${formatMinutes(total)} studied (${parts.map(([n, m]) => `${n} ${formatMinutes(m)}`).join(", ")})`);
  if (planned) bits.push(`${formatMinutes(planned)} planned`);
  if (exam) bits.push(exam);
  if (!total && !planned && !exam && !future) bits.push("a day off");
  return bits.join(" · ");
}

/**
 * @param {object} o
 * @param {object[]} o.sessions focus sessions
 * @param {Array<{ name: string, colour: string }>} o.subjects
 * @param {Map<string, number>} [o.planned] dayKey -> planned minutes
 * @param {Map<string, string>} [o.exams]   dayKey -> what's sat that day
 * @param {number} [o.now]
 * @returns {HTMLElement}
 */
export function monthGlance({ sessions, subjects, planned = new Map(), exams = new Map(), now = Date.now() }) {
  const colours = new Map(subjects.map((s) => [s.name, s.colour]));
  const colourOf = (name) => (name === OTHER_NAME ? OTHER_COLOUR : colours.get(name) || OTHER_COLOUR);
  const first = mondayOf(now);
  first.setDate(first.getDate() - WEEKS_BACK * 7);
  const days = minutesByDay(sessions, first.getTime());
  const most = Math.max(FULL_DAY, ...[...days.values()].map(sum), ...planned.values());
  const todayKey = dayKey(new Date(now));
  const used = new Set();
  const cells = [];
  for (let i = 0; i < WEEKS * 7; i++) {
    const d = new Date(first.getTime() + i * DAY + DAY / 2);
    const k = dayKey(d);
    const future = k > todayKey;
    const per = days.get(k);
    const total = sum(per);
    const parts = per ? [...per.entries()].sort((a, b) => b[1] - a[1]) : [];
    parts.forEach(([name]) => used.add(name));
    const plan = k >= todayKey ? planned.get(k) || 0 : 0;
    const exam = exams.get(k) || "";
    const date = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    cells.push(
      el("li", { class: `mg-day${k === todayKey ? " today" : ""}${future ? " ahead" : ""}${total ? " studied" : ""}${exam ? " exam" : ""}`, "aria-label": dayLabel({ date, total, parts, planned: plan, exam, future }), title: dayLabel({ date, total, parts, planned: plan, exam, future }) }, [
        el("span", { class: "mg-date num", "aria-hidden": "true", text: String(d.getDate()) }),
        exam ? el("i", { class: "mg-exam", "aria-hidden": "true" }) : null,
        total ? el("span", { class: "mg-line", "aria-hidden": "true", style: `--w:${Math.min(1, total / most).toFixed(3)}` }, parts.map(([name, m]) => el("i", { style: `--c:${colourOf(name)};--p:${(m / total).toFixed(3)}` }))) : null,
        plan && !total ? el("span", { class: "mg-plan", "aria-hidden": "true", style: `--w:${Math.min(1, plan / most).toFixed(3)}` }) : null,
      ])
    );
  }
  const heads = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((h) => el("span", { text: h }));
  const legend = [
    ...[...used].slice(0, 5).map((name) => el("span", { class: "mg-key" }, [el("i", { style: `--c:${colourOf(name)}`, "aria-hidden": "true" }), name])),
    planned.size ? el("span", { class: "mg-key planned" }, [el("i", { "aria-hidden": "true" }), "Planned"]) : null,
    exams.size ? el("span", { class: "mg-key exam" }, [el("i", { "aria-hidden": "true" }), "Exam"]) : null,
  ].filter(Boolean);
  return el("div", { class: "mg" }, [
    el("div", { class: "mg-heads", "aria-hidden": "true" }, heads),
    el("ol", { class: "mg-grid", "aria-label": "Your study, three weeks back and two ahead" }, cells),
    legend.length ? el("p", { class: "mg-legend" }, legend) : el("p", { class: "mg-legend faint", text: "Each day you study gets a line in its subjects' colours." }),
  ]);
}
