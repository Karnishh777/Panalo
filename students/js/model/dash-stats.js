// The numbers behind Now's dashboard (the owner, 11 Dec 2026: "the
// dashboard ... is lacking something"): this week against last, the last
// few days, when in the day you study, where the time goes, and how results
// are moving. Pure functions over store rows, so they're tested in Node
// (tests/dash-stats.test.mjs). No streaks, no ranks: a picture of the work.
//
// Rows: focus_sessions { started_at, focused_minutes, subject } and
// student_results { score, out_of, taken_on }.

const DAY_MS = 86_400_000;

// Parts of the day, by the hour a block started.
export const BANDS = [
  { id: "early", label: "Early", from: 5, to: 9 },
  { id: "morning", label: "Morning", from: 9, to: 12 },
  { id: "afternoon", label: "Afternoon", from: 12, to: 16 },
  { id: "evening", label: "Evening", from: 16, to: 20 },
  { id: "night", label: "Night", from: 20, to: 24 },
  { id: "late", label: "Late", from: 0, to: 5 },
];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The usable rows: a real start and some minutes. */
function rows(sessions) {
  const out = [];
  for (const r of sessions || []) {
    const at = new Date(r?.started_at);
    const minutes = Number(r?.focused_minutes) || 0;
    if (Number.isNaN(at.getTime()) || minutes <= 0) continue;
    out.push({ at, minutes, subject: r.subject || "" });
  }
  return out;
}

/** Monday 00:00 of the week holding `d`. */
export function weekStart(d) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

const sumBetween = (list, from, to) => list.reduce((t, r) => (r.at >= from && r.at < to ? t + r.minutes : t), 0);

/**
 * This week so far against last week up to the same moment, so a Friday
 * isn't compared with a whole week. `change` is a fraction (0.25 = a
 * quarter more), or null with nothing last week to compare with.
 */
export function weekCompare(sessions, now = new Date()) {
  const list = rows(sessions);
  const start = weekStart(now);
  const lastStart = new Date(start.getTime() - 7 * DAY_MS);
  const lastSame = new Date(now.getTime() - 7 * DAY_MS);
  const thisWeek = sumBetween(list, start, new Date(now.getTime() + 1));
  const lastWeek = sumBetween(list, lastStart, lastSame);
  return { thisWeek, lastWeek, change: lastWeek > 0 ? (thisWeek - lastWeek) / lastWeek : null };
}

/** Minutes on each of the last `n` days, oldest first, ending today. */
export function lastDays(sessions, now = new Date(), n = 7) {
  const list = rows(sessions);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Array.from({ length: n }, (_, i) => {
    const from = new Date(today);
    from.setDate(from.getDate() - (n - 1 - i));
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { date: from, minutes: sumBetween(list, from, to) };
  });
}

const bandOf = (hour) => BANDS.findIndex((b) => hour >= b.from && hour < b.to);

/**
 * When you study, over the last `weeks` weeks: grid[weekday][band] in
 * minutes (Monday first), the busiest cell, and the band with the most time.
 */
export function studyHeat(sessions, now = new Date(), weeks = 4) {
  const from = new Date(weekStart(now).getTime() - (weeks - 1) * 7 * DAY_MS);
  const grid = WEEKDAYS.map(() => BANDS.map(() => 0));
  for (const r of rows(sessions)) {
    if (r.at < from || r.at > now) continue;
    grid[(r.at.getDay() + 6) % 7][bandOf(r.at.getHours())] += r.minutes;
  }
  const byBand = BANDS.map((_, b) => grid.reduce((t, row) => t + row[b], 0));
  const total = byBand.reduce((a, b) => a + b, 0);
  const top = byBand.indexOf(Math.max(...byBand));
  return {
    grid,
    max: Math.max(0, ...grid.flat()),
    total,
    byBand,
    best: total > 0 ? BANDS[top] : null,
  };
}

/** Minutes by subject since `from`, largest first, each with its share. */
export function timeShare(sessions, from) {
  const sums = new Map();
  for (const r of rows(sessions)) {
    if (from && r.at < from) continue;
    const name = r.subject || "Other focus";
    sums.set(name, (sums.get(name) || 0) + r.minutes);
  }
  const total = [...sums.values()].reduce((a, b) => a + b, 0);
  return [...sums]
    .map(([name, minutes]) => ({ name, minutes, part: total ? minutes / total : 0 }))
    .sort((a, b) => b.minutes - a.minutes);
}

/**
 * Results as fractions, oldest first; the average of the last `recent`
 * and of the ones before them (null when there are none).
 */
export function resultsTrend(results, recent = 3) {
  const points = (results || [])
    .filter((r) => Number(r?.out_of) > 0 && Number(r?.score) >= 0 && r?.taken_on)
    .sort((a, b) => (a.taken_on < b.taken_on ? -1 : a.taken_on > b.taken_on ? 1 : 0))
    .map((r) => Math.min(1, Number(r.score) / Number(r.out_of)));
  const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const last = points.slice(-recent);
  const before = points.slice(-recent * 2, -recent);
  return { points, count: points.length, average: mean(last), before: mean(before) };
}

const dayAt = (d, offset) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + offset);
  return x;
};

/**
 * The study index as candles (the owner, 11 Dec 2026: "stock market
 * themed, green rise and red fall, hammer candlesticks"). The index is
 * your minutes over the last `window` days. Each day it opens where
 * yesterday closed; at midnight the day leaving the window drops out (the
 * low); then the day's own study lifts it (the close). A day that studies
 * more than the day it replaces is green; a quieter one is red; a big day
 * leaving and a good day after it draws a hammer.
 * @returns {{date: Date, open: number, high: number, low: number, close: number, minutes: number, up: boolean}[]}
 */
export function studyCandles(sessions, now = new Date(), days = 14, window = 7) {
  const list = rows(sessions);
  const today = dayAt(now, 0);
  return Array.from({ length: days }, (_, i) => {
    const date = dayAt(today, i - (days - 1));
    const next = dayAt(date, 1);
    const open = sumBetween(list, dayAt(date, -window), date);
    const dropped = sumBetween(list, dayAt(date, -window), dayAt(date, -window + 1));
    const minutes = sumBetween(list, date, next);
    const low = open - dropped;
    const close = low + minutes;
    return { date, open, high: Math.max(open, close), low: Math.min(low, close), close, minutes, up: close >= open };
  });
}

/**
 * A stat as the week card shows it ("9h 45m", "40m", "2") as a number:
 * minutes, or a plain count. Anything else ("Off") isn't one.
 * @param {string} text
 * @returns {{ n: number, unit: "min" | "" } | null}
 */
export function statValue(text) {
  const t = String(text ?? "").trim();
  if (/^\d+$/.test(t)) return { n: Number(t), unit: "" };
  const h = /(\d+)\s*h/.exec(t);
  const m = /(\d+)\s*m/.exec(t);
  return h || m ? { n: (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0), unit: "min" } : null;
}

/**
 * A number back as the card writes it, for a count-up's frames.
 * @param {number} n minutes, or a count
 * @param {"min" | ""} unit
 * @returns {string}
 */
export function statText(n, unit) {
  const all = Math.round(n);
  if (!unit) return String(all);
  const h = Math.floor(all / 60);
  const m = all % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}
