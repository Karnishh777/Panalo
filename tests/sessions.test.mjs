// The calm timetable: a day is a few subject sessions, not a stream of
// ten-minute slots, and it adapts to the student instead of a template.
//   node tests/sessions.test.mjs
import { readFileSync } from "node:fs";
import { DEFAULTS } from "../students/js/model/profile.js";
import * as P from "../students/js/model/plan.js";
import * as S from "../students/js/model/sessions.js";

let passed = 0;
const failures = [];
const ok = (label, cond, detail = "") => (cond ? passed++ : failures.push(detail ? `${label} (${detail})` : label));
const load = (p) => JSON.parse(readFileSync(new URL(`../students/${p}`, import.meta.url)));
const DAY = 86400000;
const NOW = new Date(2026, 11, 10, 16, 0).getTime(); // a Thursday after school

const profile = {
  ...DEFAULTS,
  board: "cambridge",
  stage: "igcse2",
  aim: "good",
  subjects: ["phy", "chem", "bio", "math"].map((id) => ({ id, level: 2 })),
  wakeAt: "06:30",
  sleepAt: "22:30",
  travelMinutes: 30,
};
const syllabi = {};
for (const s of profile.subjects) syllabi[s.id] = load(P.syllabusPath(profile.stage, s.id));

// A student a month in: every chapter checked, the first third learnt,
// each subject last touched nine days ago.
function monthIn({ lastDaysAgo = {} } = {}) {
  const topics = {};
  for (const s of profile.subjects) {
    topics[s.id] = {};
    const list = P.topicsInScope(syllabi[s.id], profile.stage);
    const last = NOW - (lastDaysAgo[s.id] ?? 9) * DAY;
    list.forEach((t, i) => {
      const learnt = i < list.length / 3;
      topics[s.id][t.id] = { n: 2, covered: learnt ? 1 : 0.3, minutes: 30, last, S: 4, D: 5, theta: learnt ? 0.2 : -0.5, asked: [] };
    });
  }
  return topics;
}

const switches = (d) => d.blocks.filter((b, i) => i && b.subject !== d.blocks[i - 1].subject).length;
const subjectsOf = (d) => new Set(d.blocks.map((b) => b.subject));

for (const [label, topics] of [["new student", {}], ["a month in", monthIn()]]) {
  const plan = P.buildPlan({ profile, syllabi, topics, now: NOW });

  ok(`${label}: a school day holds at most two subjects, a day off three`, plan.every((d) => subjectsOf(d).size <= (d.school ? 2 : 3)), JSON.stringify(plan.map((d) => [d.school, subjectsOf(d).size])));
  ok(`${label}: a subject's blocks sit together, one session each`, plan.every((d) => switches(d) === Math.max(0, subjectsOf(d).size - 1)), JSON.stringify(plan.map((d) => d.blocks.map((b) => b.subject).join(","))));
  ok(`${label}: every day lists its sessions`, plan.every((d) => Array.isArray(d.sessions) && d.sessions.length === subjectsOf(d).size && d.sessions.flatMap((s) => s.blocks).length === d.blocks.length));
  ok(`${label}: sessions start on the quarter hour`, plan.every((d) => (d.sessions || []).every((s) => s.start % 15 === 0)), JSON.stringify(plan.map((d) => (d.sessions || []).map((s) => s.start))));
  ok(`${label}: at least ten minutes between sessions`, plan.every((d) => (d.sessions || []).every((s, i) => i === 0 || s.start >= d.sessions[i - 1].end + 10)));
  // Back to back, but for a short pause once the student's usual stretch is up.
  ok(`${label}: inside a session, blocks follow one another`, plan.every((d) => (d.sessions || []).every((s) => s.blocks.every((b, i) => (i === 0 ? b.start === s.start : b.start - (s.blocks[i - 1].start + s.blocks[i - 1].minutes) <= 10 && b.start >= s.blocks[i - 1].start + s.blocks[i - 1].minutes)))));
  ok(`${label}: no session is a ten-minute scrap`, plan.every((d) => (d.sessions || []).every((s) => s.minutes >= 20)), JSON.stringify(plan.map((d) => (d.sessions || []).map((s) => s.minutes))));
  ok(`${label}: no session runs past an hour (a past paper aside)`, plan.every((d) => (d.sessions || []).every((s) => s.minutes <= 60 || s.blocks.some((b) => b.kind === "paper"))));
  ok(`${label}: no more than four blocks in a session`, plan.every((d) => (d.sessions || []).every((s) => s.blocks.length <= 4)));
  const seen = new Set(plan.flatMap((d) => d.blocks.map((b) => b.subject)));
  ok(`${label}: over the week every subject gets its turn`, profile.subjects.every((s) => seen.has(s.id)), [...seen].join());
  ok(`${label}: every day still fits its capacity`, plan.every((d) => d.minutes <= d.planned || d === plan[0]));
}

{
  // Rotation: what waited longest comes first.
  const plan = P.buildPlan({ profile, syllabi, topics: monthIn({ lastDaysAgo: { phy: 1, chem: 1, bio: 20, math: 1 } }), now: NOW, days: 1 });
  ok("the subject that waited longest is in today's plan", subjectsOf(plan[0]).has("bio"), [...subjectsOf(plan[0])].join());
  const week = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW });
  const turns = Object.fromEntries(profile.subjects.map((s) => [s.id, week.filter((d) => subjectsOf(d).has(s.id)).length]));
  ok("no subject is left out for more than three days in a row", profile.subjects.every((s) => {
    let gap = 0;
    let worst = 0;
    for (const d of week) {
      gap = subjectsOf(d).has(s.id) ? 0 : gap + 1;
      worst = Math.max(worst, gap);
    }
    return worst <= 3;
  }), JSON.stringify(turns));
}

{
  // Hardest first: the weakest subject opens the day, while the student is fresh.
  const topics = monthIn();
  for (const id of Object.keys(topics.math)) topics.math[id] = { ...topics.math[id], theta: -1.5, covered: 0.3 };
  const plan = P.buildPlan({ profile, syllabi, topics, now: NOW, days: 3 });
  const withMath = plan.find((d) => subjectsOf(d).has("math"));
  ok("the weakest subject's session opens its day", withMath?.sessions?.[0].subject === "math", JSON.stringify(withMath?.sessions?.map((s) => s.subject)));
}

{
  // The student's own rhythm: a short usual stretch gives shorter sessions.
  const longest = (p) => Math.max(0, ...p.flatMap((d) => (d.sessions || []).map((s) => s.minutes)));
  const plan = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW, habits: { stretch: 20, dailyMinutes: 90, days: 14 } });
  ok("someone who usually stops at 20 minutes gets sessions of 40 at most", longest(plan) <= 40 && longest(plan) > 0, String(longest(plan)));
  const free = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW });
  ok("…while without a record a session may run to an hour", longest(free) > 40, String(longest(free)));
}

{
  // Meeting the student where they are: far less studied than planned,
  // the plan eases towards what they really do (no guilt, no pile-up).
  const total = (p) => p.reduce((n, d) => n + d.minutes, 0);
  const usual = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW });
  const eased = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW, habits: { stretch: 30, dailyMinutes: 25, days: 10 } });
  ok("a student studying 25 min a day gets a lighter week", total(eased) < total(usual) * 0.8, `${total(eased)} vs ${total(usual)}`);
  ok("…marked as eased, so the page can say why", eased.slice(1).some((d) => d.eased) && !usual.some((d) => d.eased));
  ok("…but never less than one real session on a planned day", eased.slice(1).every((d) => d.planned < 30 || d.minutes >= 25), JSON.stringify(eased.map((d) => d.minutes)));
  const fresh = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW, habits: { stretch: 30, dailyMinutes: 5, days: 2 } });
  ok("two days of record isn't enough to judge: the plan stays as it is", total(fresh) === total(usual), `${total(fresh)} vs ${total(usual)}`);
}

{
  // A one-subject student still gets a calm day: no marathon.
  const one = { ...profile, subjects: [{ id: "phy", level: 2 }] };
  const plan = P.buildPlan({ profile: one, syllabi, topics: { phy: monthIn().phy }, now: NOW });
  ok("one subject: at most two sessions a day", plan.every((d) => (d.sessions || []).length <= 2), JSON.stringify(plan.map((d) => (d.sessions || []).length)));
}

{
  // habitsOf: what the timer has seen, over the last two weeks.
  const at = (daysAgo, minutes) => ({ started_at: new Date(NOW - daysAgo * DAY).toISOString(), focused_minutes: minutes });
  ok("no record, no judgement", S.habitsOf([], NOW) === null && S.habitsOf([at(1, 25), at(2, 25)], NOW) === null);
  const h = S.habitsOf([at(1, 20), at(2, 25), at(3, 50), at(6, 25), at(30, 200)], NOW);
  ok("the usual stretch is the median session", h?.stretch === 25, JSON.stringify(h));
  ok("…over the days since the first one in the window", h?.days === 6 && Math.abs(h.dailyMinutes - 120 / 6) < 0.01, JSON.stringify(h));
  ok("sessions in the future or of zero minutes are ignored", S.habitsOf([at(-1, 30), at(1, 0), at(2, 0), at(3, 0)], NOW) === null);
}

{
  // Exam season: within three weeks of an exam, one more session a day.
  const exam = { kind: "exam", title: "Physics mock", starts_at: new Date(NOW + 12 * DAY).toISOString() };
  const calm = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW });
  const season = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW, events: [exam] });
  const most = (p) => Math.max(...p.map((d) => d.sessions.length));
  ok("in exam season a day may hold one more session", most(season) === most(calm) + 1, `${most(calm)} → ${most(season)}`);
  ok("…and still never more than four", season.every((d) => d.sessions.length <= 4));
}

{
  // "More of this subject" (Customize): its sessions run longer.
  const rules = { off: [], minutes: {}, start: null, weight: { chem: 2 }, dates: {}, skips: [], away: {}, pins: [] };
  const base = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW });
  const more = P.buildPlan({ profile, syllabi, topics: monthIn(), now: NOW, rules });
  const chem = (p) => p.flatMap((d) => d.sessions.filter((x) => x.subject === "chem").map((x) => x.minutes));
  const avg = (xs) => xs.reduce((n, x) => n + x, 0) / Math.max(1, xs.length);
  ok("a subject asked for more gets longer sessions", avg(chem(more)) > avg(chem(base)), `${avg(chem(base))} → ${avg(chem(more))}`);
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  failures.forEach((f) => console.log(`  ✗ ${f}`));
  process.exitCode = 1;
}
