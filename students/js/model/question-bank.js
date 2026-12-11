// Each question's own record (11 Dec 2026: "the backend for the questions
// is bad"). The banks are plain JSON with no ids; a question's id is a hash
// of its wording (learner.js questionId). What a student did with it lives
// in its topic's `asked` list, one entry a question:
//   [id, day, score %, stage]
// day: when last asked (days since 1970); score: the last result, 0..100;
// stage: where it is on the retry ladder. A question missed (under 75%) is
// asked again 3 days later; right then, a checkup 7 days after; right
// again, mastered. A miss at any point starts the ladder again.
//
// From this: a status for every question (unseen, seen, needs review,
// strong, solved), a numbered checklist for a topic, due retries asked
// first, and counts for the mistakes notebook. Pure (tests/question-bank.test.mjs).
import { questionId, cleanAsked, pickQuestions } from "./learner.js";

const DAY = 86400000;
const dayNo = (ms) => Math.floor(ms / DAY);

export const STAGE = { none: 0, retry: 1, checkup: 2, mastered: 3 };
const WAIT_DAYS = { [STAGE.retry]: 3, [STAGE.checkup]: 7 };
export const STRONG = 75; // % at or above which a question is strong
export const SOLVED = 100;

export const idOf = (q) => questionId(q);

/** A question's status from its entry. */
export function statusOf(entry) {
  if (!entry) return "unseen";
  const pct = entry[2];
  if (pct == null) return "seen";
  if (pct >= SOLVED) return "solved";
  return pct >= STRONG ? "strong" : "review";
}

/** The day a question on the ladder is due again, or null. */
export function dueOf(entry) {
  const wait = WAIT_DAYS[entry?.[3]];
  return wait ? entry[1] + wait : null;
}

const isDue = (entry, now) => {
  const due = dueOf(entry);
  return due != null && due <= dayNo(now);
};

function nextStage(prev, pct) {
  if (pct < STRONG) return STAGE.retry;
  if (prev === STAGE.retry) return STAGE.checkup;
  if (prev === STAGE.checkup || prev === STAGE.mastered) return STAGE.mastered;
  return STAGE.none;
}

/**
 * The asked list after results: [{ id, score (0..1) }].
 * @returns {Array} a new list
 */
export function noteScores(asked, results, now) {
  const was = cleanAsked(asked);
  const prior = new Map(was.map((x) => [x[0], x]));
  const ids = new Set(results.map((r) => r.id));
  const fresh = results.map(({ id, score }) => {
    const pct = Math.round(Math.min(1, Math.max(0, Number(score) || 0)) * 100);
    return [id, dayNo(now), pct, nextStage(prior.get(id)?.[3], pct)];
  });
  return cleanAsked([...was.filter((x) => !ids.has(x[0])), ...fresh]);
}

/**
 * Pick `n` questions: retries that are due first, then as learner.js picks
 * (unseen, then the ones asked longest ago). Each has `id`, `repeat`, `retry`.
 */
export function pick(questions, asked, n, now, rand = Math.random) {
  const entries = new Map(cleanAsked(asked).map((x) => [x[0], x]));
  const due = (questions || []).filter((q) => isDue(entries.get(idOf(q)), now)).slice(0, n);
  const dueIds = new Set(due.map(idOf));
  const rest = pickQuestions((questions || []).filter((q) => !dueIds.has(idOf(q))), asked, n - due.length, now, rand);
  return [...due.map((q) => ({ ...q, id: idOf(q), repeat: true, retry: true })), ...rest.map((q) => ({ ...q, retry: false }))];
}

/** How hard a question is: by marks for a long one; multiple choice is quick. */
export function difficultyOf(q) {
  if (Array.isArray(q?.o)) return "quick";
  const marks = Number(q?.marks) || 0;
  if (marks <= 2) return "easy";
  return marks <= 5 ? "medium" : "hard";
}

/** A topic's questions, numbered, with each one's status and whether a retry is due. */
export function checklist(questions, asked, now) {
  const entries = new Map(cleanAsked(asked).map((x) => [x[0], x]));
  return (questions || []).map((q, i) => {
    const id = idOf(q);
    const e = entries.get(id);
    return { n: i + 1, id, q, status: statusOf(e), pct: e?.[2] ?? null, difficulty: difficultyOf(q), due: isDue(e, now), stage: e?.[3] ?? null };
  });
}

/** Counts for a checklist. `done` is every question met at least once. */
export function summary(list) {
  const out = { total: list.length, unseen: 0, review: 0, strong: 0, solved: 0, seen: 0, done: 0 };
  for (const x of list) {
    out[x.status]++;
    if (x.status !== "unseen") out.done++;
  }
  return out;
}

/** The mistakes notebook's counts for one asked list (add them up across topics). */
export function notebook(asked, now) {
  const out = { due: 0, active: 0, mastered: 0 };
  for (const e of cleanAsked(asked)) {
    if (e[3] === STAGE.mastered) out.mastered++;
    else if (e[3] === STAGE.retry || e[3] === STAGE.checkup) {
      out.active++;
      if (isDue(e, now)) out.due++;
    }
  }
  return out;
}
