// How the plan answers what the student does (11 Dec 2026: "by actions
// like logging and marks and completion of chapter the system should work
// intelligently"). Marks, checks and chapters already move each topic's
// state and the plan rebuilds from it; this makes that visible and closes
// the last gap, a focus session logged with only a subject:
//   - matchSubject: which of the student's subjects a typed one is;
//   - reasonFor: why a block is in today's plan, in a few words;
//   - todayDiff: what left and joined today's plan since the morning.
//
// Pure (tests/adapt.test.mjs).
import { recallNow, pCorrect } from "./learner.js";

const norm = (s) => String(s || "").trim().toLowerCase();
const MIN_PREFIX = 4; // "math" finds Mathematics, "eng" alone finds nothing

/** The id of the student's subject a typed name means, or null. */
export function matchSubject(text, subjects) {
  const t = norm(text);
  if (!t) return null;
  const list = subjects || [];
  const exact = list.find((s) => norm(s.id) === t || norm(s.name) === t);
  if (exact) return exact.id;
  const stem = t.replace(/s$/, "");
  if (stem.length < MIN_PREFIX) return null;
  const starts = list.filter((s) => norm(s.name).startsWith(stem));
  return starts.length === 1 ? starts[0].id : null;
}

const pct = (x) => `${Math.round(x * 100)}%`;

/**
 * Why a block is in the plan, in a few words.
 * @param {object} block { kind }
 * @param {object|null} state the topic's learner state
 * @param {{ now?: number, target?: number }} [o]
 */
export function reasonFor(block, state, { now = Date.now(), target = 0.75 } = {}) {
  switch (block?.kind) {
    case "check":
      return "Not checked yet: a quick read of where you are";
    case "learn":
      return state?.covered > 0 ? `Carry on: ${pct(Math.min(state.covered, 0.99))} of it done` : "The next chapter in your order";
    case "review": {
      const r = state ? recallNow(state, now) : 1;
      return r < 1 ? `Fading: about ${pct(r)} likely to recall now` : "A short self-test before it fades";
    }
    case "practice": {
      const p = state ? pCorrect(state) : 0;
      return `${pct(p)} ready, aim ${pct(target)}`;
    }
    case "paper":
      return "A timed paper, with the exam ahead";
    case "topical":
      return "Exam-style questions on this chapter";
    default:
      return "";
  }
}

/** A block's identity across rebuilds of the plan. */
export const blockKey = (b) => `${b.subject}~${b.topic}~${b.kind}`;

/**
 * What left and what joined today's plan.
 * @param {Array<{key: string, label: string}>|null} before this morning's blocks
 * @param {Array<{key: string, label: string}>} after now
 */
export function todayDiff(before, after) {
  if (!Array.isArray(before)) return { gone: [], added: [] };
  const had = new Set(before.map((x) => x.key));
  const has = new Set((after || []).map((x) => x.key));
  return { gone: before.filter((x) => !has.has(x.key)), added: (after || []).filter((x) => !had.has(x.key)) };
}
