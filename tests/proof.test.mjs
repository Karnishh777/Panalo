// Proof that a session happened: a question answered or a photo, never a
// guilt mark (students/js/model/proof.js).
//   node tests/proof.test.mjs
import * as F from "../students/js/model/proof.js";

let passed = 0;
const failures = [];
const ok = (label, cond, detail = "") => (cond ? passed++ : failures.push(detail ? `${label} (${detail})` : label));
const NOW = new Date(2026, 11, 10, 18, 0).getTime();
const HOUR = 3600000;

{
  ok("a big photo is shrunk to the longest side", JSON.stringify(F.fitSize(4000, 3000)) === JSON.stringify({ w: 1280, h: 960 }));
  ok("…a portrait one too", JSON.stringify(F.fitSize(3000, 4000)) === JSON.stringify({ w: 960, h: 1280 }));
  ok("a small photo is kept as it is", JSON.stringify(F.fitSize(800, 600)) === JSON.stringify({ w: 800, h: 600 }));
  ok("a broken image has no size", F.fitSize(0, 600).w === 0 && F.fitSize(NaN, 2).w === 0);
}

{
  ok("a question proof keeps whether it was right", F.proofRecord({ sessionId: "s1", kind: "question", at: NOW, correct: 1 })?.correct === true);
  ok("a photo proof has no 'correct'", !("correct" in F.proofRecord({ sessionId: "s1", kind: "photo", at: NOW })));
  ok("an unknown kind is refused", F.proofRecord({ sessionId: "s1", kind: "selfie", at: NOW }) === null);
  ok("a bad time is refused", F.proofRecord({ sessionId: "s1", kind: "photo", at: NaN }) === null);
  ok("an over-long session id is refused", F.proofRecord({ sessionId: "x".repeat(65), kind: "photo", at: NOW }) === null);
}

{
  const q = (id) => ({ id, q: `Q ${id}?`, o: ["a", "b", "c"], a: 1 });
  const topics = [
    { id: "1.1", questions: [q("a1"), q("a2")] },
    { id: "1.2", questions: [q("b1"), q("b2"), { id: "bad", q: "no options", o: [], a: 0 }] },
  ];
  const picked = F.proofQuestions(topics, "1.2", {});
  ok("questions come from the topic studied first", picked[0].id === "b1" && picked[1].id === "b2", picked.map((x) => x.id).join());
  ok("…then the rest of the subject, up to three", picked.length === 3 && picked[2].id === "a1");
  ok("a broken question is never asked", !picked.some((x) => x.id === "bad"));
  const aged = F.proofQuestions(topics, "1.2", { b1: NOW - HOUR, b2: NOW - 10 * HOUR });
  ok("the one asked longest ago comes first", aged[0].id === "b2", aged.map((x) => x.id).join());
  ok("a subject without questions offers none (a photo, then)", F.proofQuestions([{ id: "x" }], "x", {}).length === 0);
}

{
  const s = { id: "s1", started_at: new Date(NOW - 2 * HOUR).toISOString(), ended_at: new Date(NOW - HOUR).toISOString() };
  ok("a session just ended needs its proof", F.needsProof(s, new Map(), NOW));
  ok("…not once it has one", !F.needsProof(s, new Map([["s1", { kind: "photo" }]]), NOW) && !F.needsProof(s, { s1: {} }, NOW));
  ok("…nor a day later: it just stays as it is", !F.needsProof(s, new Map(), NOW + 24 * HOUR));
  ok("a session not yet saved can't be proven", !F.needsProof({ started_at: s.started_at }, new Map(), NOW));
}

console.log(`\n${passed} passed, ${failures.length} failed`);
for (const f of failures) console.log(`  ✗ ${f}`);
if (failures.length) process.exit(1);
