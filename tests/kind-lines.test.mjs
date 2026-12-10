// Kind words after a missed day: never guilt, one small next step
// (students/js/model/kind-lines.js).
//   node tests/kind-lines.test.mjs
import { kindLine } from "../students/js/model/kind-lines.js";

let passed = 0;
const failures = [];
const ok = (label, cond, detail = "") => (cond ? passed++ : failures.push(detail ? `${label} (${detail})` : label));

const all = [];
for (let day = 0; day < 8; day++) for (const examSoon of [false, true]) all.push(kindLine({ topic: "Moles", examSoon, day }));
ok("the same line all day", kindLine({ topic: "x", day: 5 }) === kindLine({ topic: "x", day: 5 }));
ok("a different line the next day", kindLine({ topic: "x", day: 5 }) !== kindLine({ topic: "x", day: 6 }));
ok("exam season has its own lines", kindLine({ day: 1, examSoon: true }) !== kindLine({ day: 1 }));
ok("no guilt words, ever", all.every((l) => !/\b(fail(ed)?|lazy|streak|should have|behind|disappoint)/i.test(l)), all.find((l) => /fail(ed)?\b|lazy|streak/i.test(l)));
ok("a negative or odd day still gives a line", typeof kindLine({ day: -3 }) === "string" && kindLine({ day: 2.7 }).length > 10);
ok("the topic is named in a sentence", all.some((l) => l.includes("moles")));

console.log(`\n${passed} passed, ${failures.length} failed`);
for (const f of failures) console.log(`  ✗ ${f}`);
if (failures.length) process.exit(1);
