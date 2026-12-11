// Minutes studied per day per subject, for the work calendar (work-grid.js).
// Pure: no DOM, so the tests can run it.

export const OTHER_NAME = "Other focus";

export function dayKey(d) {
  return d.toLocaleDateString("en-CA");
}

/**
 * Minutes per day per subject, from focus sessions.
 * @param {Array<{ started_at: string, focused_minutes?: number, subject?: string }>} sessions
 * @param {number} from  ms, start of the first day
 * @returns {Map<string, Map<string, number>>} day key → subject name → minutes
 */
export function minutesByDay(sessions, from) {
  const days = new Map();
  for (const s of sessions || []) {
    const t = Date.parse(s.started_at);
    const m = Number(s.focused_minutes) || 0;
    if (!(t >= from) || m <= 0) continue;
    const k = dayKey(new Date(t));
    const day = days.get(k) || new Map();
    const name = (s.subject || "").trim() || OTHER_NAME;
    day.set(name, (day.get(name) || 0) + m);
    days.set(k, day);
  }
  return days;
}
