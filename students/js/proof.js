// Show what you did (v0.3): when a focus block ends, the student proves the
// session by answering a question on what they studied or by adding a
// photo they took during it. The rules are in model/proof.js.
//
// Privacy (users include minors): a photo never leaves this device. It is
// shrunk, kept in this browser's IndexedDB ("panalo-proofs") and shown only
// here. Clearing the site's data removes it.
import { el, openSheet, reportError } from "./ui.js";
import { profile, syllabi, nameOf, stateOf, colourOf } from "./planner.js";
import { fitSize, proofRecord, proofQuestions, MAX_TRIES } from "./model/proof.js";

const DB_NAME = "panalo-proofs";
const STORE = "proofs";
const JPEG_QUALITY = 0.72;

let known = new Map(); // session id -> { kind, at }, read once a visit

function db() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no-indexeddb"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "sessionId" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Read which sessions have proof (not the photos): call once at start. */
export async function loadProofs() {
  try {
    const d = await db();
    const all = await new Promise((resolve, reject) => {
      const r = d.transaction(STORE).objectStore(STORE).getAll();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => reject(r.error);
    });
    known = new Map(all.map((p) => [p.sessionId, { kind: p.kind, at: p.at }]));
  } catch (e) {
    console.warn("Proofs: this browser can't keep them", e);
  }
  return known;
}

export const proofs = () => known;
export const hasProof = (sessionId) => known.has(sessionId);

/**
 * Keep a proof on this device.
 * @param {{ sessionId: string, kind: "question"|"photo", correct?: boolean, photo?: Blob }} p
 * @returns {Promise<{ error: Error|null }>}
 */
export async function saveProof({ sessionId, kind, correct, photo = null }) {
  const rec = proofRecord({ sessionId: sessionId || `free-${Date.now()}`, kind, at: Date.now(), correct });
  if (!rec) return { error: new Error("bad-proof") };
  try {
    const d = await db();
    await new Promise((resolve, reject) => {
      const tx = d.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(photo ? { ...rec, photo } : rec);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    known = new Map(known).set(rec.sessionId, { kind: rec.kind, at: rec.at });
    return { error: null };
  } catch (error) {
    return { error };
  }
}

/** A photo, shrunk to read handwriting and no more, as a JPEG. */
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const { w, h } = fitSize(bmp.width, bmp.height);
  if (!w) throw new Error("not-an-image");
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d").drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("encode-failed"))), "image/jpeg", JPEG_QUALITY));
}

/** The profile subject a free session's label names, if any. */
function subjectIdOf(label) {
  const want = String(label || "").trim().toLowerCase();
  if (!want) return null;
  return profile().subjects.find((s) => nameOf(s.id).toLowerCase() === want || s.id === want)?.id || null;
}

/**
 * Ask for proof of a session.
 * @param {object} o
 * @param {string|null} o.sessionId the recorded focus session
 * @param {object|null} [o.block] a planned block: its own check is the question
 * @param {string|null} [o.subject] a free session's subject label
 * @param {() => void} [o.onQuestion] a planned block: open its check (the caller's)
 * @param {(kind: string) => void} [o.onDone]
 */
export function openProof({ sessionId, block = null, subject = null, onQuestion = null, onDone = null }) {
  const subjectId = block?.subject || subjectIdOf(subject);
  const topics = subjectId ? syllabi()[subjectId]?.topics || [] : [];
  const asked = block ? stateOf(block.subject, block.topic).asked || {} : {};
  const questions = onQuestion ? [] : proofQuestions(topics, block?.topic || null, asked);
  const canAsk = Boolean(onQuestion) || questions.length > 0;
  const stage = el("div", { class: "proof-stage", "aria-live": "polite" });
  const sheet = openSheet({
    title: "Show what you did",
    lead: canAsk ? "Answer a question on it, or add a photo you took of your work." : "Add a photo you took of your work.",
    form: false,
    body: [stage],
  });
  sheet.dialog.classList.add("proof-sheet");
  if (subjectId) sheet.dialog.style.setProperty("--subj", colourOf(subjectId));

  const done = (kind, line) => {
    stage.replaceChildren(el("p", { class: "proof-done" }, [el("b", { text: "Logged with proof." }), ` ${line}`]), el("div", { class: "bc-foot" }, [el("button", { type: "button", class: "btn btn-primary", id: "proof-close", text: "Done", onClick: () => sheet.close() })]));
    stage.querySelector("#proof-close")?.focus();
    onDone?.(kind);
  };

  const photoInput = el("input", { type: "file", accept: "image/*", capture: "environment", class: "sr-only", id: "proof-photo-input" });
  photoInput.addEventListener("change", async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    stage.replaceChildren(el("p", { class: "faint", text: "Keeping your photo…" }));
    try {
      const photo = await shrink(file);
      const { error } = await saveProof({ sessionId, kind: "photo", photo });
      if (error) throw error;
      const url = URL.createObjectURL(photo);
      const img = el("img", { class: "proof-thumb", src: url, alt: "Your photo of this session's work" });
      img.addEventListener("load", () => URL.revokeObjectURL(url), { once: true });
      done("photo", "It stays on this device.");
      stage.prepend(img);
    } catch (e) {
      reportError(e, "Couldn't keep that photo. Try another.");
      choose();
    }
  });

  let tries = 0;
  function ask() {
    const q = questions[tries];
    if (!q) return choose("Not this time. A photo of your work counts too.");
    const opts = el("div", { class: "bc-options", role: "group", "aria-label": "Answers" });
    const feedback = el("div", { class: "bc-feedback" });
    q.o.forEach((text, idx) =>
      opts.append(
        el("button", {
          type: "button",
          class: "bc-option",
          text,
          onClick: async (e) => {
            for (const b of opts.children) b.disabled = true;
            const right = idx === q.a;
            e.currentTarget.classList.add(right ? "is-right" : "is-wrong");
            feedback.replaceChildren(el("b", { text: right ? "Right." : `Not quite. It's “${q.o[q.a]}”.` }), " ", q.why || "");
            if (right) {
              const { error } = await saveProof({ sessionId, kind: "question", correct: true });
              if (error) return reportError(error, "Couldn't keep that. Try again.");
              setTimeout(() => done("question", "Nicely answered."), 700);
            } else {
              tries++;
              const more = tries < Math.min(MAX_TRIES, questions.length);
              const again = el("button", { type: "button", class: "btn btn-quiet", text: more ? "Another question" : "Add a photo instead", onClick: () => (more ? ask() : photoInput.click()) });
              feedback.append(el("div", { class: "bc-foot" }, [again]));
            }
          },
        })
      )
    );
    stage.replaceChildren(el("p", { class: "bc-q", text: q.q }), opts, feedback, photoInput);
    opts.firstChild?.focus();
  }

  function choose(note = "") {
    stage.replaceChildren(
      ...[
        note ? el("p", { class: "faint", text: note }) : null,
        el("div", { class: "proof-choices" }, [
          canAsk
            ? el("button", { type: "button", class: "proof-choice", id: "proof-question", onClick: () => (onQuestion ? (sheet.close(), onQuestion()) : ask()) }, [el("b", { text: "Answer a question" }), el("small", { class: "faint", text: block ? "The check for what you just studied" : "On what you studied" })])
            : null,
          el("button", { type: "button", class: "proof-choice", id: "proof-photo", onClick: () => photoInput.click() }, [el("b", { text: "Add a photo" }), el("small", { class: "faint", text: "Notes, working or a page you did. Stays on this device." })]),
        ]),
        photoInput,
      ].filter(Boolean)
    );
  }
  choose();
  return sheet;
}
