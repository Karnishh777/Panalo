// Now's dashboard numbers (students/js/model/dash-stats.js).
import assert from "node:assert/strict";
import { weekCompare, lastDays, studyHeat, BANDS, timeShare, resultsTrend } from "../students/js/model/dash-stats.js";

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
const at = (y, m, d, h = 17, min = 0) => new Date(y, m - 1, d, h, min);
const s = (d, minutes, subject = "Physics") => ({ started_at: d.toISOString(), focused_minutes: minutes, subject });

// Friday 11 Dec 2026, 18:00. The week starts Monday 7 Dec.
const NOW = at(2026, 12, 11, 18);

test("this week so far is compared with last week to the same moment", () => {
  const sessions = [s(at(2026, 12, 8), 40), s(at(2026, 12, 10), 20), s(at(2026, 12, 1), 30), s(at(2026, 12, 5, 12), 50)];
  const w = weekCompare(sessions, NOW);
  assert.equal(w.thisWeek, 60);
  // Last week to Friday 18:00 holds only the 1 Dec session; Saturday 5 Dec is later.
  assert.equal(w.lastWeek, 30);
  assert.equal(w.change, 1);
});

test("no last week gives no change, not infinity", () => {
  const w = weekCompare([s(at(2026, 12, 8), 40)], NOW);
  assert.equal(w.change, null);
});

test("the last seven days, oldest first, end today", () => {
  const days = lastDays([s(at(2026, 12, 11, 9), 25), s(at(2026, 12, 5), 10), s(at(2026, 12, 4), 99)], NOW, 7);
  assert.equal(days.length, 7);
  assert.equal(days[6].minutes, 25);
  assert.equal(days[0].minutes, 10);
  assert.equal(days.reduce((t, d) => t + d.minutes, 0), 35);
});

test("the heat map puts minutes in weekday rows and time-of-day bands", () => {
  const h = studyHeat([s(at(2026, 12, 7, 17), 30), s(at(2026, 12, 7, 18), 20), s(at(2026, 12, 9, 10), 15)], NOW, 4);
  assert.equal(h.grid.length, 7);
  assert.equal(h.grid[0].length, BANDS.length);
  const evening = BANDS.findIndex((b) => b.id === "evening");
  assert.equal(h.grid[0][evening], 50); // Monday evening
  assert.equal(h.best.id, "evening");
  assert.equal(h.max, 50);
});

test("an empty heat map has no best time", () => {
  assert.equal(studyHeat([], NOW, 4).best, null);
});

test("time share sums by subject, largest first, with fractions", () => {
  const share = timeShare([s(at(2026, 12, 8), 30, "Maths"), s(at(2026, 12, 9), 90, "Physics"), s(at(2026, 11, 1), 500, "Maths")], at(2026, 12, 1, 0));
  assert.deepEqual(share.map((x) => x.name), ["Physics", "Maths"]);
  assert.equal(share[0].minutes, 90);
  assert.equal(share[1].part, 0.25);
});

test("results trend: oldest first as fractions, the recent average and its change", () => {
  const results = [
    { score: 30, out_of: 40, taken_on: "2026-12-09" },
    { score: 20, out_of: 40, taken_on: "2026-12-01" },
    { score: 9, out_of: 10, taken_on: "2026-12-10" },
    { score: 6, out_of: 10, taken_on: "2026-11-20" },
  ];
  const r = resultsTrend(results, 3);
  assert.deepEqual(r.points.map((p) => Math.round(p * 100)), [60, 50, 75, 90]);
  assert.equal(Math.round(r.average * 100), 72); // the last three
  assert.equal(r.count, 4);
});

test("bad rows are skipped everywhere", () => {
  const bad = [{ started_at: "nope", focused_minutes: 20 }, { started_at: at(2026, 12, 8).toISOString(), focused_minutes: -5 }];
  assert.equal(weekCompare(bad, NOW).thisWeek, 0);
  assert.equal(resultsTrend([{ score: 3, out_of: 0, taken_on: "2026-12-01" }]).count, 0);
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
