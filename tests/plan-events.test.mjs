// The plan on the calendar (model/plan-events.js).
import assert from "node:assert/strict";
import { planAsEvents, papersAsEvents, PLAN_PREFIX } from "../students/js/model/plan-events.js";

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};

const day = new Date(2026, 11, 11).getTime();
const block = (subject, minutes, extra = {}) => ({ kind: "learn", subject, subjectName: subject === "phy" ? "Physics" : "Chemistry", topic: "3", topicName: "Forces", chapter: "Ch 3", minutes, ...extra });

test("each session of a planned day becomes a study entry at its time", () => {
  const b = [block("phy", 20), block("phy", 10, { kind: "check" }), block("chem", 30)];
  const plan = [{ date: day, blocks: b, sessions: [{ subject: "phy", subjectName: "Physics", start: 1095, end: 1125, minutes: 30, blocks: [b[0], b[1]] }, { subject: "chem", subjectName: "Chemistry", start: 1140, end: 1170, minutes: 30, blocks: [b[2]] }] }];
  const rows = planAsEvents(plan);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].kind, "study");
  assert.equal(rows[0].title, "Physics");
  assert.equal(new Date(rows[0].starts_at).getHours(), 18);
  assert.equal(new Date(rows[0].starts_at).getMinutes(), 15);
  assert.equal(new Date(rows[0].ends_at).getMinutes(), 45);
  assert.ok(rows[0].id.startsWith(PLAN_PREFIX));
  assert.equal(rows[0]._plan.subject, "phy");
  assert.equal(rows[0].repeat_weekly, false);
});

test("a session's blocks are listed with it", () => {
  const b = [block("phy", 20), block("phy", 10, { kind: "check" })];
  const plan = [{ date: day, blocks: b, sessions: [{ subject: "phy", subjectName: "Physics", start: 1095, end: 1125, minutes: 30, blocks: b }] }];
  const [row] = planAsEvents(plan);
  assert.equal(row._plan.blocks.length, 2);
});

test("a day with no sessions, or a broken one, adds nothing", () => {
  assert.deepEqual(planAsEvents([{ date: day, blocks: [], sessions: [] }]), []);
  assert.deepEqual(planAsEvents([{ date: day, sessions: [{ subject: "x", start: NaN, end: 10 }] }]), []);
  assert.deepEqual(planAsEvents(null), []);
});

test("papers with a date become exams, unless the calendar already has that exam", () => {
  const at = new Date(2027, 4, 4, 9, 0).getTime();
  const subjects = [{ id: "phy", name: "Physics", papers: [{ id: "4", name: "Theory", minutes: 75, at }, { id: "6", name: "Alternative to Practical", at: null }] }];
  const rows = papersAsEvents(subjects, []);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, "exam");
  assert.equal(rows[0].title, "Physics · Paper 4");
  assert.equal(Date.parse(rows[0].ends_at) - Date.parse(rows[0].starts_at), 75 * 60000);
  const own = [{ kind: "exam", title: "Physics paper 4", starts_at: new Date(2027, 4, 4, 9, 0).toISOString() }];
  assert.equal(papersAsEvents(subjects, own).length, 0);
});

console.log(`plan-events: ${passed} passed`);
