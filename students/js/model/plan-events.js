// The plan on the calendar (11 Dec 2026: "the calendar is not affected by
// the plan"). The week the planner builds, and the dates of the papers a
// student chose, as calendar-shaped rows, so the calendar, its orbit and
// Now's "next" read them like any other entry. They are never saved: the
// plan is rebuilt from what the student does, so its rows are too.
//
// Pure (tests/plan-events.test.mjs).

export const PLAN_PREFIX = "plan:";
export const PAPER_PREFIX = "paper:";
const MINUTE = 60000;
const TWO_HOURS = 120;

/** A moment `minutes` after the start of the local day `dayMs`. */
function atMinute(dayMs, minutes) {
  const d = new Date(dayMs);
  d.setHours(0, 0, 0, 0);
  return new Date(d.getTime() + minutes * MINUTE);
}

/**
 * Each planned study session as a calendar row:
 * { id, title, kind: "study", starts_at, ends_at, repeat_weekly: false,
 *   _plan: { subject, blocks } }.
 * @param {Array} plan planner.currentPlan(): days with sessions
 */
export function planAsEvents(plan) {
  const rows = [];
  for (const day of Array.isArray(plan) ? plan : []) {
    const sessions = Array.isArray(day?.sessions) ? day.sessions : [];
    sessions.forEach((s, i) => {
      if (!Number.isFinite(day.date) || !Number.isFinite(s?.start) || !Number.isFinite(s?.end) || s.end <= s.start) return;
      rows.push({
        id: `${PLAN_PREFIX}${day.date}:${i}`,
        title: s.subjectName || s.subject || "Study",
        kind: "study",
        starts_at: atMinute(day.date, s.start).toISOString(),
        ends_at: atMinute(day.date, s.end).toISOString(),
        repeat_weekly: false,
        location: null,
        _plan: { subject: s.subject, blocks: Array.isArray(s.blocks) ? s.blocks : [] },
      });
    });
  }
  return rows;
}

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

/**
 * The chosen papers that have a date, as exams, unless the calendar already
 * has an exam that day for the subject (the student's own entry wins).
 * @param {Array} subjects [{ id, name, papers: [{ id, name, minutes, at }] }]
 * @param {Array} events   student_events
 */
export function papersAsEvents(subjects, events) {
  const own = (events || []).filter((e) => e?.kind === "exam");
  const rows = [];
  for (const s of subjects || []) {
    for (const p of s?.papers || []) {
      if (!Number.isFinite(p?.at)) continue;
      const name = String(s.name || "").toLowerCase();
      const clash = own.some((e) => sameDay(Date.parse(e.starts_at), p.at) && name && String(e.title || "").toLowerCase().includes(name));
      if (clash) continue;
      rows.push({
        id: `${PAPER_PREFIX}${s.id}:${p.id}`,
        title: `${s.name} · Paper ${p.id}`,
        kind: "exam",
        starts_at: new Date(p.at).toISOString(),
        ends_at: new Date(p.at + (Number(p.minutes) || TWO_HOURS) * MINUTE).toISOString(),
        repeat_weekly: false,
        location: null,
        _paper: { subject: s.id, paper: p.id, name: p.name || "" },
      });
    }
  }
  return rows;
}
