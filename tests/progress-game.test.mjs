// Levels from learning and the day's quests (students/js/model/progress-game.js),
// and the study index candles (students/js/model/dash-stats.js).
import assert from "node:assert/strict";
import { points, levelOf, LEVELS, dayQuests } from "../students/js/model/progress-game.js";
import { studyCandles } from "../students/js/model/dash-stats.js";

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    failed++;
    console.error(`FAIL ${name}\n  ${e.message}`);
  }
}
const at = (m, d, h = 17) => new Date(2026, m - 1, d, h);
const s = (d, minutes) => ({ started_at: d.toISOString(), focused_minutes: minutes });

test("points come from focus, chapters covered, reviews and results", () => {
  const p = points({
    sessions: [s(at(12, 1), 50), s(at(12, 2), 25)],
    topics: [{ covered: 1, reps: 2 }, { covered: 0.5, reps: 0 }],
    results: [{ score: 3, out_of: 5 }],
  });
  // 75 min / 5 = 15; covered 1.5 * 20 = 30; reps 2 * 5 = 10; a result 10.
  assert.equal(p, 65);
});

test("bad rows earn nothing and never take points away", () => {
  assert.equal(points({ sessions: [{ started_at: "x", focused_minutes: -40 }], topics: [{ covered: -2, reps: -3 }], results: [{}] }), 0);
  assert.equal(points({}), 0);
});

test("levels climb with points and say how far to the next", () => {
  const first = levelOf(0);
  assert.equal(first.level, 1);
  assert.equal(first.title, LEVELS[0]);
  const l = levelOf(160);
  assert.equal(l.level, 3);
  assert.ok(l.fraction > 0 && l.fraction < 1);
  assert.equal(l.need, l.to - 160);
});

test("past the last title the level keeps counting", () => {
  const l = levelOf(1e6);
  assert.ok(l.level > LEVELS.length);
  assert.equal(l.title, LEVELS[LEVELS.length - 1]);
});

test("the day's quests are done when their numbers are reached", () => {
  const q = dayQuests({ minutes: 50, goalMinutes: 50, blocks: 1, goalBlocks: 3, closed: false });
  assert.equal(q.list.length, 3);
  assert.equal(q.list[0].done, true);
  assert.equal(q.list[1].done, false);
  assert.equal(q.done, 1);
  assert.equal(q.cleared, false);
  const all = dayQuests({ minutes: 60, goalMinutes: 50, blocks: 3, goalBlocks: 3, closed: true });
  assert.equal(all.cleared, true);
});

test("with no plan, quests fall back to a gentle default", () => {
  const q = dayQuests({ minutes: 0, goalMinutes: 0, blocks: 0, goalBlocks: 0, closed: false });
  assert.ok(q.list.every((x) => x.goal > 0));
});

test("candles: a day that studies more than the day leaving the window is green", () => {
  // Window of 3 days. 1 Dec 30, 2 Dec 10, 3 Dec 20, 4 Dec 60.
  const ss = [s(at(12, 1), 30), s(at(12, 2), 10), s(at(12, 3), 20), s(at(12, 4), 60)];
  const c = studyCandles(ss, at(12, 4, 22), 2, 3);
  assert.equal(c.length, 2);
  const d4 = c[1];
  // Index at the end of 3 Dec: 30+10+20 = 60. 4 Dec: 1 Dec leaves (low 30), then +60.
  assert.equal(d4.open, 60);
  assert.equal(d4.low, 30);
  assert.equal(d4.close, 90);
  assert.equal(d4.high, 90);
  assert.equal(d4.up, true);
});

test("candles: a quiet day is red, its wick down to the low", () => {
  const ss = [s(at(12, 1), 30), s(at(12, 2), 10), s(at(12, 3), 20)];
  const c = studyCandles(ss, at(12, 4, 22), 1, 3);
  assert.equal(c[0].open, 60);
  assert.equal(c[0].close, 30);
  assert.equal(c[0].low, 30);
  assert.equal(c[0].high, 60);
  assert.equal(c[0].up, false);
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
