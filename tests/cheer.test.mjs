// Tests for the kind word after a result (students/js/model/verdict.js) and
// the day tally behind the work calendar (students/js/model/work-days.js).
import { verdict } from "../students/js/model/verdict.js";
import { minutesByDay, dayKey, OTHER_NAME } from "../students/js/model/work-days.js";

let passed = 0;
const failures = [];
const ok = (label, cond) => (cond ? passed++ : failures.push(label));

// verdict
ok("full marks say nice one, bud", verdict(1).band === "full" && /Nice one, bud/.test(verdict(1).title));
ok("over 100% still counts as full", verdict(1.2).band === "full");
ok("80% is great", verdict(0.8).band === "great" && verdict(0.99).band === "great");
ok("half is good going", verdict(0.5).band === "good" && verdict(0.79).band === "good");
ok("a low mark says no problem, let's crack the next one", verdict(0.2).band === "next" && /No problem, dude/.test(verdict(0.2).title) && /crack the next one/.test(verdict(0.2).line));
ok("zero and nonsense are 'next', never a crash", verdict(0).band === "next" && verdict(NaN).band === "next" && verdict(undefined).band === "next");
const words = [0, 0.3, 0.6, 0.9, 1].map((f) => { const v = verdict(f); return `${v.title} ${v.line} ${v.button}`; });
ok("no guilt words, ever", words.every((l) => !/\b(fail(ed)?|lazy|streak|should have|behind|disappoint|bad)\b/i.test(l)));
ok("every band has a Pan pose and a button", [0, 0.6, 0.9, 1].every((f) => verdict(f).pose && verdict(f).button));

// minutesByDay
const day = (d, h) => new Date(2026, 11, d, h, 0, 0).toISOString();
const from = new Date(2026, 11, 7).getTime();
const sessions = [
  { started_at: day(8, 9), focused_minutes: 30, subject: "Physics" },
  { started_at: day(8, 18), focused_minutes: 20, subject: "Physics" },
  { started_at: day(8, 19), focused_minutes: 15, subject: "Chemistry" },
  { started_at: day(9, 10), focused_minutes: 25, subject: "" },
  { started_at: day(9, 11), focused_minutes: 0, subject: "Biology" },
  { started_at: day(5, 10), focused_minutes: 40, subject: "Physics" },
  { started_at: "not a date", focused_minutes: 10, subject: "Maths" },
];
const m = minutesByDay(sessions, from);
const k8 = dayKey(new Date(2026, 11, 8, 12));
const k9 = dayKey(new Date(2026, 11, 9, 12));
ok("a day adds up each subject", m.get(k8)?.get("Physics") === 50 && m.get(k8)?.get("Chemistry") === 15);
ok("a session with no subject is other focus", m.get(k9)?.get(OTHER_NAME) === 25);
ok("zero minutes leave nothing", !m.get(k9)?.has("Biology"));
ok("days before the window are left out", ![...m.keys()].includes(dayKey(new Date(2026, 11, 5, 12))));
ok("a bad date is skipped", [...m.values()].every((d) => !d.has("Maths")));
ok("no sessions, no days", minutesByDay([], from).size === 0 && minutesByDay(null, from).size === 0);

console.log(`\n${passed} passed, ${failures.length} failed`);
for (const f of failures) console.log(`  ✗ ${f}`);
if (failures.length) process.exit(1);
