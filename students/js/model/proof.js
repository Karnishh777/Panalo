// Proof that a session happened (v0.3): when a focus block ends, the student
// shows what they did, by answering a question on what they studied or by
// adding a photo they took during the session. Pure rules here; the sheet
// and the device store are in ../proof.js.
//
// Kind, never guilt: minutes are recorded either way. A session without
// proof is only marked "add proof" and can be proven later the same day.

export const PROOF_KINDS = ["question", "photo"];
/** The longest side of a stored photo, in pixels: enough to read handwriting. */
export const PHOTO_MAX_SIDE = 1280;
/** How long after a session its proof can still be added. */
export const PROOF_WINDOW_MS = 18 * 60 * 60 * 1000;
/** Questions offered before a photo is suggested instead. */
export const MAX_TRIES = 3;

/**
 * The size to draw a photo at so its longest side is at most `max`.
 * @param {number} w
 * @param {number} h
 * @param {number} [max]
 * @returns {{ w: number, h: number }}
 */
export function fitSize(w, h, max = PHOTO_MAX_SIDE) {
  if (!(w > 0) || !(h > 0)) return { w: 0, h: 0 };
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

/**
 * A proof record, checked: what the device store keeps. Returns null if
 * anything is off, so a bad record is never kept.
 * @param {{ sessionId?: string|null, kind: string, at: number, correct?: boolean }} p
 */
export function proofRecord({ sessionId = null, kind, at, correct = undefined }) {
  if (!PROOF_KINDS.includes(kind) || !Number.isFinite(at)) return null;
  if (sessionId != null && (typeof sessionId !== "string" || !sessionId || sessionId.length > 64)) return null;
  return { sessionId, kind, at, ...(kind === "question" ? { correct: !!correct } : {}) };
}

/**
 * Questions to prove a session with: from the topic studied first, then the
 * rest of the subject, unseen or longest-ago first. A free session with a
 * subject gets its subject's questions; none means a photo is the way.
 * @param {Array<{id: string, questions?: Array<object>}>} topics the subject's topics
 * @param {string|null} topicId the topic studied, if known
 * @param {Record<string, number>} asked question id -> when last asked (ms)
 * @param {number} [count]
 * @returns {Array<object>}
 */
export function proofQuestions(topics, topicId, asked = {}, count = MAX_TRIES) {
  const own = topics.find((t) => t.id === topicId)?.questions || [];
  const rest = topics.filter((t) => t.id !== topicId).flatMap((t) => t.questions || []);
  const usable = (q) => q && typeof q.q === "string" && Array.isArray(q.o) && q.o.length >= 2 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length;
  const byAge = (list) => list.filter(usable).map((q, i) => ({ q, i, last: asked[q.id] ?? -Infinity })).sort((a, b) => a.last - b.last || a.i - b.i).map((x) => x.q);
  return [...byAge(own), ...byAge(rest)].slice(0, count);
}

/**
 * Whether a session still needs its proof, and can be given it now.
 * @param {{ id: string, started_at: string, ended_at?: string }} session
 * @param {Map<string, object>|Record<string, object>} proofs by session id
 * @param {number} now
 */
export function needsProof(session, proofs, now) {
  if (!session?.id) return false;
  const has = proofs instanceof Map ? proofs.has(session.id) : Boolean(proofs?.[session.id]);
  if (has) return false;
  const end = Date.parse(session.ended_at || session.started_at);
  return Number.isFinite(end) && now - end >= 0 && now - end <= PROOF_WINDOW_MS;
}
