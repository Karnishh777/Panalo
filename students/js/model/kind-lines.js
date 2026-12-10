// Kind words after a missed day (v0.3): never guilt, always one small next
// step. Adapted from Panalo World's motivation lines (the LINES object in
// panalo-world/mockup-3d/adapt.js, on the claude/panalo-world-folder
// branch), reworded for Panalo Students: no rooms or kit corners, only the
// plan and the next small piece of it.

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const LINES = {
  study: [
    (c) => `Ten minutes still can, and ten minutes still counts. Pick the smallest piece of ${c.topic} and start there.`,
    () => "The plan bends. It doesn't break. You don't need the whole block back: one problem, one page, one idea.",
    (c) => `${cap(c.topic)} is one good example away from clicking. Ten minutes is enough to find it.`,
    () => "Nothing is lost. Your progress is still here, and it's still yours.",
  ],
  exam: [
    () => "Exam weeks are won in short blocks, not long ones. Ten minutes on the part you're least worried about.",
    () => "Tired is information, not a verdict. Ten minutes of review, then rest properly.",
    (c) => `One question from ${c.topic} now beats a perfect plan tonight.`,
    () => "The hard part is already done: the weeks before this one. Keep it small and steady.",
  ],
};

/**
 * One kind line for after a missed day: the same all day, a different one
 * the next (so it never feels like a slot machine).
 * @param {{ topic?: string, examSoon?: boolean, day?: number }} c
 * @returns {string}
 */
export function kindLine({ topic = "the next topic", examSoon = false, day = 0 } = {}) {
  const pool = examSoon ? LINES.exam : LINES.study;
  const i = ((Math.floor(day) % pool.length) + pool.length) % pool.length;
  return pool[i]({ topic: String(topic).toLowerCase() });
}
