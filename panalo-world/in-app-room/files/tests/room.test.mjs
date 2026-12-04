// Tests for students/js/model/room.js: the Comfy Zone's pieces, sky and
// frames, built from buildWorld's output.
import { buildRoom, stepOf, weatherOf, framesOf, chargeOf, levelUps, seenLevels } from "../students/js/model/room.js";
import { buildWorld } from "../students/js/model/world-model.js";

let passed = 0;
const failures = [];
const ok = (label, cond) => (cond ? passed++ : failures.push(label));

const NOW = Date.parse("2026-12-03T12:00:00Z");
const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString();
const placeOf = (room, id) => room.places.find((p) => p.id === id);

// ---- stepOf ----
const steps = [0, 10, 30];
ok("zero is the first level", stepOf(steps, 0).level === 1);
ok("halfway to the next step", stepOf(steps, 5).pct === 0.5);
ok("reaching a step moves up", stepOf(steps, 10).level === 2);
ok("toNext counts what is left", stepOf(steps, 12).toNext === 18);
ok("the top step is full", stepOf(steps, 99).level === 3 && stepOf(steps, 99).pct === 1 && stepOf(steps, 99).toNext === 0);
ok("junk counts as zero", stepOf(steps, "x").level === 1 && stepOf(steps, -5).pct === 0);

// ---- a brand-new room is furnished ----
const fresh = buildRoom(buildWorld({ now: NOW }));
ok("a new room has nine places", fresh.places.length === 9);
ok("the empty frame invites, never scolds", placeOf(fresh, "frames").name === "An empty frame" && placeOf(fresh, "frames").pct === 0);
ok("the scrapbook waits for a first discovery", /first discovery/.test(placeOf(fresh, "journey").line));
ok("every piece starts at level 1 (furnished, never empty)", fresh.places.every((p) => p.level >= 1 && p.name));
ok("a new room has clear skies", fresh.weather === "sun");
ok("a new room has a frame waiting", fresh.frames.length === 1 && /first frame/i.test(fresh.frames[0].title));
ok("the lights wait for people", fresh.lightsOn === false);
ok("nothing done says ready, not behind", /^Ready for your first/.test(placeOf(fresh, "shelf").line));
ok("buildRoom survives nothing at all", buildRoom(undefined).places.length === 9);

// ---- what grows each piece ----
const sessions = [{ started_at: iso(NOW - DAY), focused_minutes: 360 }];
const logs = [
  { kind: "read", minutes: 150, occurred_on: iso(NOW - 2 * DAY).slice(0, 10) },
  { kind: "move", minutes: 20, occurred_on: iso(NOW - 2 * DAY).slice(0, 10) },
  { kind: "outdoors", minutes: 20, occurred_on: iso(NOW - 3 * DAY).slice(0, 10) },
  { kind: "connect", minutes: 40, occurred_on: iso(NOW - 3 * DAY).slice(0, 10) },
  { kind: "create", minutes: 500, occurred_on: iso(NOW - 40 * DAY).slice(0, 10) },
];
const room = buildRoom(buildWorld({ sessions, logs, now: NOW }));
ok("six hours of study is the desk's third level", placeOf(room, "desk").level === 3);
ok("150 min of reading is the shelf's third level", placeOf(room, "shelf").level === 3);
ok("sport and outdoors both grow the kit", placeOf(room, "kit").level === 2);
ok("time with people turns the lights on", room.lightsOn && placeOf(room, "lights").level === 2);
ok("making things older than 30 days doesn't count", placeOf(room, "easel").level === 1);
ok("a piece says what it needs next", placeOf(room, "shelf").next === "2 h 30 min to level 4");
ok("the top level says so", buildRoom({ stats: { studyMinutesTotal: 99999 } }).places[0].next === "Top level");
ok("the desk says how much in all", /in all/.test(placeOf(room, "desk").line));

// ---- the sky never scolds ----
ok("today is sunny", weatherOf({ daysSinceActive: 0 }).weather === "sun");
ok("yesterday is soft", weatherOf({ daysSinceActive: 1 }).weather === "soft");
ok("a few days is grey", weatherOf({ daysSinceActive: 4 }).weather === "grey");
ok("a long time is rain", weatherOf({ daysSinceActive: 30 }).weather === "rain");
ok("reviews due today show as mist", /2 chapters due/.test(weatherOf({ daysSinceActive: 0, due: 2 }).line));
const lines = [0, 1, 4, 30].map((d) => weatherOf({ daysSinceActive: d }).line).join(" ");
ok("no guilt words in the sky", !/miss|lost|streak|lazy|fail|behind/i.test(lines));
ok("rain still says everything was kept", /kept everything/.test(weatherOf({ daysSinceActive: 30 }).line));

// ---- frames ----
const framed = framesOf({ stats: { known: 3 }, moons: [{ title: "Finish optics", done: true }, { title: "Not yet", done: false }] });
ok("chapters known hang first", framed[0].title === "3 chapters");
ok("only met goals hang", framed.length === 2 && framed[1].title === "Finish optics");
const many = framesOf({ stats: { known: 1 }, moons: Array.from({ length: 9 }, (_, i) => ({ title: `G${i}`, done: true })) });
ok("at most four frames", many.length === 4);
ok("one chapter is singular", many[0].title === "1 chapter");

// ---- today's charge ----
ok("no focus today is an empty charge with a nudge, not a scold", chargeOf({ focusMinutesToday: 0 }).value === 0 && /Charge it/.test(chargeOf({}).line));
ok("an hour is half charged", chargeOf({ focusMinutesToday: 60 }).value === 0.5 && /halfway/.test(chargeOf({ focusMinutesToday: 60 }).line));
ok("the charge tops out", chargeOf({ focusMinutesToday: 500 }).value === 1 && /Fully/.test(chargeOf({ focusMinutesToday: 500 }).line));
ok("the charge reads as time", chargeOf({ focusMinutesToday: 75 }).label === "1 h 15 min today");
ok("today's focus charges the room", room.charge.value === 0 && buildRoom({ stats: { focusMinutesToday: 30 } }).charge.minutes === 30);

// ---- level-ups ----
const seenNow = seenLevels(room.places);
ok("seen levels skip places without levels", !("window" in seenNow) && seenNow.shelf === 3);
ok("a first visit celebrates nothing", levelUps(undefined, room.places).length === 0 && levelUps(null, room.places).length === 0);
ok("nothing new, nothing to celebrate", levelUps(seenNow, room.places).length === 0);
const ups = levelUps({ ...seenNow, shelf: 1, desk: 3 }, room.places);
ok("a grown piece is celebrated, from and to", ups.length === 1 && ups[0].id === "shelf" && ups[0].from === 1 && ups[0].to === 3);
ok("a piece never seen before isn't a level-up", levelUps({ desk: 1 }, room.places).every((u) => u.id === "desk"));

console.log(`room: ${passed} passed, ${failures.length} failed`);
if (failures.length) {
  for (const f of failures) console.error("  FAIL", f);
  process.exit(1);
}
