// The week card's numbers as text and back (students/js/model/dash-stats.js
// statValue/statText), which Plan's count-up runs between.
import assert from "node:assert/strict";
import { statValue, statText } from "../students/js/model/dash-stats.js";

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

test("reads hours and minutes as minutes", () => {
  assert.deepEqual(statValue("9h 45m"), { n: 585, unit: "min" });
  assert.deepEqual(statValue("40m"), { n: 40, unit: "min" });
  assert.deepEqual(statValue("2h"), { n: 120, unit: "min" });
});
test("reads a plain count as a count", () => {
  assert.deepEqual(statValue("2"), { n: 2, unit: "" });
});
test("anything else isn't a number", () => {
  assert.equal(statValue("Off"), null);
  assert.equal(statValue(""), null);
});
test("writes minutes the way the card shows them", () => {
  assert.equal(statText(585, "min"), "9h 45m");
  assert.equal(statText(120, "min"), "2h");
  assert.equal(statText(40.4, "min"), "40m");
  assert.equal(statText(1.6, ""), "2");
});
test("round trips", () => {
  for (const t of ["9h 45m", "45m", "3h", "7"]) {
    const v = statValue(t);
    assert.equal(statText(v.n, v.unit), t);
  }
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
