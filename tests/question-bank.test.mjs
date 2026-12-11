// Each question's own record: status, the retry ladder, and the size the
// database allows (model/question-bank.js, learner.js cleanAsked).
import assert from "node:assert/strict";
import * as QB from "../students/js/model/question-bank.js";
import { cleanAsked, noteAsked, ASKED_MAX } from "../students/js/model/learner.js";

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};
const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 11, 12);
const today = Math.floor(NOW / DAY);

test("the asked list stays under the database's 2,048 bytes", () => {
  // Measured with PGlite: 30 four-field entries with 7-character ids are
  // 1,808 bytes; 60 two-field ones were 2,166, over the limit.
  assert.equal(ASKED_MAX, 30);
  const long = Array.from({ length: 50 }, (_, i) => [`id${i}`, today, 50, 1]);
  assert.equal(cleanAsked(long).length, 30);
  assert.equal(cleanAsked(long)[0][0], "id20", "the newest are kept");
});

test("old two-field entries still read; bad scores and stages are dropped", () => {
  const out = cleanAsked([["a", 5], ["b", 6, 75, 2], ["c", 7, 140, 1], ["d", 8, 50, 9], ["e", 9, 33.5]]);
  assert.deepEqual(out, [["a", 5], ["b", 6, 75, 2], ["c", 7], ["d", 8, 50], ["e", 9]]);
});

test("asking again keeps a question's score and stage", () => {
  const out = noteAsked([["a", 5, 40, 1]], ["a"], NOW);
  assert.deepEqual(out, [["a", today, 40, 1]]);
});

test("status: unseen, seen, needs review, strong, solved", () => {
  assert.equal(QB.statusOf(undefined), "unseen");
  assert.equal(QB.statusOf(["a", 1]), "seen");
  assert.equal(QB.statusOf(["a", 1, 74]), "review");
  assert.equal(QB.statusOf(["a", 1, 75]), "strong");
  assert.equal(QB.statusOf(["a", 1, 100]), "solved");
});

test("the retry ladder: missed → 3 days → 7 days → mastered", () => {
  let asked = QB.noteScores([], [{ id: "q", score: 0.5 }], NOW);
  assert.deepEqual(asked, [["q", today, 50, QB.STAGE.retry]]);
  assert.equal(QB.dueOf(asked[0]), today + 3);
  asked = QB.noteScores(asked, [{ id: "q", score: 1 }], NOW + 3 * DAY);
  assert.equal(asked[0][3], QB.STAGE.checkup);
  assert.equal(QB.dueOf(asked[0]), today + 3 + 7);
  asked = QB.noteScores(asked, [{ id: "q", score: 0.8 }], NOW + 10 * DAY);
  assert.equal(asked[0][3], QB.STAGE.mastered);
  assert.equal(QB.dueOf(asked[0]), null);
  // A miss at the checkup starts the ladder again.
  const back = QB.noteScores([["q", today, 100, QB.STAGE.checkup]], [{ id: "q", score: 0.25 }], NOW);
  assert.equal(back[0][3], QB.STAGE.retry);
  // Right first time: no ladder at all.
  assert.deepEqual(QB.noteScores([], [{ id: "r", score: 1 }], NOW), [["r", today, 100, 0]]);
});

test("due retries come first when questions are picked", () => {
  const bank = [{ q: "one" }, { q: "two" }, { q: "three" }];
  const [one, two] = bank.map(QB.idOf);
  const asked = [[one, today - 1, 100, 0], [two, today - 4, 30, QB.STAGE.retry]];
  const picked = QB.pick(bank, asked, 2, NOW, () => 0.5);
  assert.equal(picked[0].q, "two", "the missed one, due again");
  assert.equal(picked[0].retry, true);
  assert.equal(picked[1].q, "three", "then the unseen one");
});

test("difficulty: by marks for long questions, quick for multiple choice", () => {
  assert.equal(QB.difficultyOf({ q: "x", o: ["a", "b"], a: 0 }), "quick");
  assert.equal(QB.difficultyOf({ q: "x", marks: 2 }), "easy");
  assert.equal(QB.difficultyOf({ q: "x", marks: 4 }), "medium");
  assert.equal(QB.difficultyOf({ q: "x", marks: 7 }), "hard");
});

test("a topic's checklist and the notebook's counts", () => {
  const bank = [{ q: "a" }, { q: "b" }, { q: "c" }, { q: "d" }];
  const [a, b, c] = bank.map(QB.idOf);
  const asked = [[a, today - 5, 100, 0], [b, today - 4, 50, QB.STAGE.retry], [c, today - 20, 90, QB.STAGE.mastered]];
  const list = QB.checklist(bank, asked, NOW);
  assert.deepEqual(list.map((x) => x.status), ["solved", "review", "strong", "unseen"]);
  assert.deepEqual(list.map((x) => x.n), [1, 2, 3, 4]);
  assert.equal(list[1].due, true);
  assert.deepEqual(QB.summary(list), { total: 4, unseen: 1, review: 1, strong: 1, solved: 1, seen: 0, done: 3 });
  assert.deepEqual(QB.notebook(asked, NOW), { due: 1, active: 1, mastered: 1 });
});

console.log(`question-bank: ${passed} passed`);
