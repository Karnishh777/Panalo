// The calm day (v0.3): a day is one to three subject sessions, not a
// stream of ten-minute slots, and their shape comes from the student, not
// a template. Pure functions, used by plan.js (buildPlan) and planner.js.
//
// - A session is one subject, 20 to 60 minutes, with up to four of its
//   tasks back to back (a short pause once the usual stretch is up).
// - Sessions start on the quarter hour, ten minutes apart at least.
// - The session length follows how long the student really focuses.
// - A student who studies far less than planned gets a lighter plan,
//   close to what they really do, instead of a pile of missed blocks.
// - A subject that has waited longer weighs more, so the week rotates.

export const GAP = 10; // minutes between two sessions
export const MIN_SESSION = 20;
export const MAX_SESSION = 60;
export const MAX_BLOCKS = 4;
const MIN_STRETCH = 15;
const MAX_STRETCH = 90;
const WAIT_WEIGHT = 0.15; // each day a subject waits adds 15% to its pull
const MAX_WAIT_DAYS = 10;
const RECORD_WINDOW_DAYS = 14;
const MIN_RECORD_DAYS = 5; // fewer days of record than this: don't judge yet
const MIN_RECORD_SESSIONS = 3; // nor with fewer timed sessions than this
const EASE_BELOW = 0.6; // studying under 60% of the plan eases it
const EASE_STEP = 1.3; // the eased day: a little more than they really do...
const EASE_EXTRA = 15; // ...plus a quarter of an hour
const EASED_FLOOR = 30; // and never less than one real session
const DAY = 86400000;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Down to five minutes. */
export const fives = (m) => Math.floor(m / 5) * 5;
/** Up to the quarter hour (minutes of the day). */
export const quarter = (m) => Math.ceil(m / 15) * 15;

/**
 * How the student works, from their focus sessions of the last two weeks:
 * their usual stretch (the median), minutes a day, and over how many days.
 * null until there's enough to say anything.
 * @param {Array<{ started_at: string, focused_minutes: number }>} sessions
 * @param {number} now ms
 * @returns {{ stretch: number, dailyMinutes: number, days: number } | null}
 */
export function habitsOf(sessions, now) {
  const from = now - RECORD_WINDOW_DAYS * DAY;
  const recent = (sessions || [])
    .map((s) => ({ at: Date.parse(s.started_at), minutes: Number(s.focused_minutes) || 0 }))
    .filter((s) => Number.isFinite(s.at) && s.at >= from && s.at <= now && s.minutes > 0);
  if (recent.length < MIN_RECORD_SESSIONS) return null;
  const first = Math.min(...recent.map((s) => s.at));
  const days = clamp(Math.ceil((now - first) / DAY), 1, RECORD_WINDOW_DAYS);
  const sorted = recent.map((s) => s.minutes).sort((a, b) => a - b);
  const stretch = sorted[Math.floor(sorted.length / 2)];
  const dailyMinutes = sorted.reduce((n, m) => n + m, 0) / days;
  return { stretch, dailyMinutes, days };
}

const known = (habits) => !!habits && habits.days >= MIN_RECORD_DAYS && habits.stretch > 0;

/**
 * The rhythm of a session: the stretch before a pause, the pause, and the
 * longest session. From the record when there is one, else the setup's answer.
 * @param {number} focusPref minutes (the setup's "focus for")
 * @param {object|null} habits habitsOf()
 */
export function rhythmOf(focusPref, habits) {
  const stretch = clamp(known(habits) ? fives(habits.stretch) : focusPref || 25, MIN_STRETCH, MAX_STRETCH);
  return { stretch, pause: stretch >= 50 ? 10 : 5, sessionMax: clamp(fives(stretch * 2), 30, MAX_SESSION) };
}

/**
 * A day's room, eased towards what the student really studies when that's
 * far below the plan. Never more than the room the day has.
 * @returns {{ room: number, eased: boolean }}
 */
export function easeRoom(room, planned, habits) {
  if (!known(habits) || !(planned > 0) || room <= EASED_FLOOR) return { room, eased: false };
  if (habits.dailyMinutes >= planned * EASE_BELOW) return { room, eased: false };
  const target = Math.max(EASED_FLOOR, fives(habits.dailyMinutes * EASE_STEP + EASE_EXTRA));
  return target < room ? { room: target, eased: true } : { room, eased: false };
}

/** How many sessions a day's room holds, at most `maxSessions`. */
export const sessionCount = (room, maxSessions) => clamp(Math.floor((room + GAP) / (MIN_SESSION + GAP)), 0, maxSessions);

/** The next session's length: the room left shared by the sessions left. */
export const sessionLength = (roomLeft, sessionsLeft, sessionMax) => Math.min(sessionMax, fives((roomLeft - (sessionsLeft - 1) * GAP) / Math.max(1, sessionsLeft)));

/** A subject's extra pull for each day it has waited. */
export const waitBoost = (daysWaited) => 1 + WAIT_WEIGHT * clamp(daysWaited, 0, MAX_WAIT_DAYS);

/**
 * A day's blocks as its sessions, by the session number each block carries.
 * @returns {Array<{ subject: string, subjectName: string, start: number, end: number, minutes: number, blocks: object[] }>}
 */
export function sessionsOf(blocks) {
  const out = [];
  for (const b of blocks) {
    const last = out[out.length - 1];
    if (last && last.n === b.session) {
      last.blocks.push(b);
      last.end = b.start + b.minutes;
      last.minutes += b.minutes;
    } else out.push({ n: b.session, subject: b.subject, subjectName: b.subjectName, start: b.start, end: b.start + b.minutes, minutes: b.minutes, blocks: [b] });
  }
  return out.map(({ n, ...s }) => s);
}
