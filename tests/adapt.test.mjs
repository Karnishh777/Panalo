// How the plan answers what the student does (model/adapt.js).
import assert from "node:assert/strict";
import { matchSubject, reasonFor, todayDiff, blockKey } from "../students/js/model/adapt.js";

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};
const DAY = 86400000;
const subjects = [{ id: "phy", name: "Physics" }, { id: "eng1", name: "English First Language" }, { id: "math", name: "Mathematics" }];

test("a typed subject finds the student's subject, by name, id or start", () => {
  assert.equal(matchSubject("physics", subjects), "phy");
  assert.equal(matchSubject(" Physics ", subjects), "phy");
  assert.equal(matchSubject("eng1", subjects), "eng1");
  assert.equal(matchSubject("english", subjects), "eng1");
  assert.equal(matchSubject("maths", subjects), "math");
  assert.equal(matchSubject("SAT", subjects), null);
  assert.equal(matchSubject("", subjects), null);
});

test("each kind of block says why it is there", () => {
  const now = Date.now();
  assert.match(reasonFor({ kind: "check" }, null, { now }), /not checked/i);
  assert.match(reasonFor({ kind: "learn" }, { covered: 0 }, { now }), /next chapter/i);
  assert.match(reasonFor({ kind: "learn" }, { covered: 0.4 }, { now }), /40%/);
  const fading = { S: 3, last: now - 6 * DAY, theta: 0, n: 4 };
  assert.match(reasonFor({ kind: "review" }, fading, { now }), /fading|recall/i);
  assert.match(reasonFor({ kind: "practice" }, { theta: -0.5, n: 6 }, { now, target: 0.8 }), /aim 80%/);
  assert.match(reasonFor({ kind: "paper" }, null, { now }), /paper/i);
});

test("what changed today: blocks done and blocks added", () => {
  const a = { subject: "phy", topic: "3", kind: "learn", label: "Physics Ch 3" };
  const b = { subject: "eng1", topic: "4", kind: "check", label: "English Ch 4" };
  const c = { subject: "eng1", topic: "5", kind: "check", label: "English Ch 5" };
  const diff = todayDiff([a, b].map((x) => ({ key: blockKey(x), label: x.label })), [b, c].map((x) => ({ key: blockKey(x), label: x.label })));
  assert.deepEqual(diff.gone.map((x) => x.label), ["Physics Ch 3"]);
  assert.deepEqual(diff.added.map((x) => x.label), ["English Ch 5"]);
  assert.deepEqual(todayDiff(null, []), { gone: [], added: [] });
});

console.log(`adapt: ${passed} passed`);
