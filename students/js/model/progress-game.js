// The game in Panalo (the owner, 11 Dec 2026: "make this more gamified").
// Two things, both earned by learning and neither ever taken away:
//
//   points and levels  from focus minutes, chapters covered, reviews done
//                      and results added. Points only rise; a level, once
//                      reached, stays. Nothing decays while you're away.
//   the day's quests   three small aims for today, drawn from the plan.
//                      They reset each morning without a penalty and
//                      without counting days: no streak to lose.
//
// What it leaves out on purpose (users include minors; CLAUDE.md): streaks,
// loss, timers that pressure, rankings against other people.

const PER_FOCUS_MIN = 1 / 5;
const PER_CHAPTER = 20;
const PER_REVIEW = 5;
const PER_RESULT = 10;
const LEVEL_STEP = 50; // level n starts at STEP * n(n-1)/2 points

export const LEVELS = ["Spark", "Ember", "Comet", "Moon", "Planet", "Ringed planet", "Star", "Binary star", "Nebula", "Galaxy"];

const pos = (x) => Math.max(0, Number(x) || 0);

/** Points from what's been learned. */
export function points({ sessions = [], topics = [], results = [] } = {}) {
  const minutes = sessions.reduce((t, r) => t + (Number.isNaN(Date.parse(r?.started_at)) ? 0 : pos(r?.focused_minutes)), 0);
  const covered = topics.reduce((t, r) => t + Math.min(1, pos(r?.covered)), 0);
  const reviews = topics.reduce((t, r) => t + pos(r?.reps), 0);
  const marks = results.filter((r) => Number(r?.out_of) > 0).length;
  return Math.floor(minutes * PER_FOCUS_MIN + covered * PER_CHAPTER + reviews * PER_REVIEW + marks * PER_RESULT);
}

const startOf = (n) => (LEVEL_STEP * n * (n - 1)) / 2;

/** The level a number of points reaches, and the way to the next. */
export function levelOf(p) {
  const pts = pos(p);
  let level = 1;
  while (startOf(level + 1) <= pts) level++;
  const from = startOf(level);
  const to = startOf(level + 1);
  return {
    level,
    title: LEVELS[Math.min(level, LEVELS.length) - 1],
    points: pts,
    from,
    to,
    need: to - pts,
    fraction: (pts - from) / (to - from),
  };
}

const DEFAULT_MINUTES = 25;
const DEFAULT_BLOCKS = 1;

/**
 * Today's three quests: the minutes the plan asks, its blocks, and
 * closing the day. Without a plan they ask for a little.
 */
export function dayQuests({ minutes = 0, goalMinutes = 0, blocks = 0, goalBlocks = 0, closed = false } = {}) {
  const gm = goalMinutes > 0 ? goalMinutes : DEFAULT_MINUTES;
  const gb = goalBlocks > 0 ? goalBlocks : DEFAULT_BLOCKS;
  const list = [
    { id: "minutes", title: `Study ${gm} min`, have: Math.min(pos(minutes), gm), goal: gm, unit: "min" },
    { id: "blocks", title: gb === 1 ? "Finish a block" : `Finish ${gb} blocks`, have: Math.min(pos(blocks), gb), goal: gb, unit: "" },
    { id: "close", title: "Close the day", have: closed ? 1 : 0, goal: 1, unit: "" },
  ].map((q) => ({ ...q, done: q.have >= q.goal }));
  const done = list.filter((q) => q.done).length;
  return { list, done, cleared: done === list.length };
}
