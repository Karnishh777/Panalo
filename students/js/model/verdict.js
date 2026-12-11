// The kind word for a share of the marks (cheer.js, block-check.js). The
// owner's words, 10 Dec 2026: full marks get "nice one, bud"; a low mark
// gets "no problem, dude, let's crack the next one". Never a telling-off.
const FULL = 1;
const GREAT = 0.8;
const GOOD = 0.5;

/**
 * The words for a share of the marks (0..1).
 * @param {number} frac
 * @returns {{ band: "full"|"great"|"good"|"next", title: string, line: string, pose: string, button: string }}
 */
export function verdict(frac) {
  const f = Number.isFinite(frac) ? frac : 0;
  if (f >= FULL) return { band: "full", title: "Full marks. Nice one, bud.", line: "Every single mark. The plan moves you on to new ground.", pose: "cheer", button: "Let's go" };
  if (f >= GREAT) return { band: "great", title: "Great work.", line: "That's a strong score. A short review now and then keeps it there.", pose: "cheer", button: "Onward" };
  if (f >= GOOD) return { band: "good", title: "Good going.", line: "A few marks slipped. The plan gives those topics a little more time.", pose: "idle", button: "Onward" };
  return { band: "next", title: "No problem, dude.", line: "Let's crack the next one. The plan now gives these topics more time.", pose: "think", button: "Let's crack it" };
}
