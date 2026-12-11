// The check that closes a block (v0.2): a few questions from the topic's
// bank, each answered with its explanation straight away (retrieval with
// feedback, the best-supported study method there is). Then, for a learn
// block, how much of the topic is now covered; for a subject without a
// bank, how it went. What it learned is saved to the topic, and the plan
// re-plans by itself.
//
// Quick checks and reviews are only questions, so they open here directly;
// learn and practice blocks come here when their focus block ends.
import { el, openSheet, reportError, showToast } from "./ui.js";
import { reducedMotion } from "./motion.js";
import { store, api } from "./store.js";
import * as L from "./model/learner.js";
import * as QB from "./model/question-bank.js";
import * as P from "./model/plan.js";
import { questionsFor, topicName, nameOf, stateOf, saveTopic, savePace, colourOf, currentPlan } from "./planner.js";
import { openPastPaper, openPaperMarks } from "./paper-sheets.js";
import { panArt } from "./pan-art.js";
import { verdict } from "./model/verdict.js";
import { starBurstOn } from "./stars.js";
import { saveProof } from "./proof.js";
import { openTopical, openExamQuestions } from "./exam-questions.js";

const COUNT = { check: 5, review: 3, practice: 3, learn: 3 };
const COVERED = [[0.25, "A quarter"], [0.5, "Half"], [0.75, "Most of it"], [1, "All of it"]];
const RATINGS = [[1, "Hard going"], [2, "Okay"], [3, "Good"], [4, "Easy"]];

function shuffle(a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

const dayName = (ms) => {
  const d = new Date(ms);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - today.getTime()) / 86400000);
  if (diff <= 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff < 7) return d.toLocaleDateString(undefined, { weekday: "long" });
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

/**
 * Open the check for a block.
 * @param {object} block  { kind, subject, topic, minutes }
 * @param {object} [o]
 * @param {number} [o.minutes]   focus minutes already recorded for it (learn/practice)
 * @param {string} [o.sessionId] the focus session it closes, to note coverage on
 * @param {Function} [o.onDone]
 * @param {boolean} [o.noQuestions] proven by a photo already: only how it went
 * @param {string|null} [o.proofFor] the session its answers prove (proof.js)
 */
export function openBlockCheck(block, { minutes = 0, sessionId = null, onDone, noQuestions = false, proofFor = null } = {}) {
  // A timed past paper ends in its marks, not a few questions.
  if (block.kind === "paper") return openPaperMarks(block.subject, String(block.topic).replace(/^paper-/, ""));
  // A timed topical set ends in marking its answers with the scheme.
  if (block.kind === "topical") return openExamQuestions(block.subject, { block });
  const started = Date.now();
  const own = block.topic === "*";
  // Unseen questions first, then the ones asked longest ago (phase 41). A
  // small bank asks fewer at a time, so it lasts longer between repeats.
  const bank = own || noQuestions ? [] : questionsFor(block.subject, block.topic);
  const want = Math.min(COUNT[block.kind] || 3, bank.length <= 4 ? 2 : bank.length <= 8 ? 3 : 5);
  // Missed questions that are due again come first (model/question-bank.js).
  const questions = own ? [] : QB.pick(bank, stateOf(block.subject, block.topic).asked, want, Date.now());
  const answers = [];
  let covered = null;
  let rating = null;
  let i = 0;
  const tone = colourOf(block.subject);

  const stage = el("div", { class: "bc-stage", "aria-live": "polite" });
  const sheet = openSheet({
    title: `${P.KINDS[block.kind]?.label || "Check"} · ${nameOf(block.subject)}`,
    lead: topicName(block.subject, block.topic),
    form: false,
    wide: true,
    body: [stage],
  });
  sheet.dialog.classList.add("block-check");
  sheet.dialog.style.setProperty("--subj", tone);

  // A question laid out the way a good past-paper tool does it (the owner,
  // 11 Dec 2026, after topiqal.in): a row of pips for where you are, the
  // question on its own card, lettered answers, and, once you answer, a
  // card that says which is right and why.
  const LEVELS = { 1: "Core", 2: "Core", 3: "Extended" };
  function pips() {
    return el("ol", { class: "bc-pips", "aria-hidden": "true" }, questions.map((_, k) => {
      const a = answers[k];
      const state = a ? (a.correct ? "right" : "wrong") : k === i ? "now" : "";
      return el("li", { class: state });
    }));
  }

  function feedbackCard(right, q) {
    return el("div", { class: `bc-card bc-why ${right ? "is-right" : "is-wrong"}` }, [
      el("p", { class: "bc-why-head" }, [el("span", { class: "bc-why-mark", "aria-hidden": "true", text: right ? "✓" : "✗" }), el("b", { text: right ? "Right" : "Not quite" })]),
      right ? null : el("p", { class: "bc-why-answer" }, [el("span", { class: "bc-why-label", text: "The answer" }), q.o[q.a]]),
      q.why ? el("p", { class: "bc-why-text" }, [el("span", { class: "bc-why-label", text: "Why" }), q.why]) : null,
    ]);
  }

  function question() {
    const q = questions[i];
    const order = shuffle(q.o.map((text, idx) => ({ text, idx })));
    const opts = el("div", { class: "bc-options", role: "group", "aria-label": "Answers" });
    const feedback = el("div", { class: "bc-feedback" });
    const next = el("button", { type: "button", class: "btn btn-primary", id: "bc-next", text: i + 1 < questions.length ? "Next question" : "Continue", hidden: true, onClick: () => (++i < questions.length ? question() : after()) });
    const rightBtn = [];
    const head = el("div", { class: "bc-head" }, [
      el("p", { class: "bc-count faint", text: `Question ${i + 1} of ${questions.length}` }),
      pips(),
      LEVELS[q.d] ? el("span", { class: "bc-tag", text: LEVELS[q.d] }) : null,
      q.retry ? el("span", { class: "bc-tag bc-retry", title: "You missed this one a few days ago", text: "Back again" }) : null,
    ]);
    for (const o of order) {
      const isRight = o.idx === q.a;
      const btn = el("button", {
        type: "button",
        class: "bc-option",
        "data-correct": isRight ? "1" : null,
        onClick: (e) => {
          answers.push({ correct: isRight, options: q.o.length, id: q.id, repeat: q.repeat, d: q.d });
          for (const b of opts.children) b.disabled = true;
          rightBtn[0]?.classList.add("is-right");
          if (!isRight) e.currentTarget.classList.add("is-wrong");
          head.replaceChild(pips(), head.querySelector(".bc-pips"));
          feedback.replaceChildren(feedbackCard(isRight, q));
          next.hidden = false;
          next.focus({ preventScroll: true });
          // Bring the why and Next into view on a short screen.
          const scroller = stage.closest(".sheet-body");
          requestAnimationFrame(() => scroller?.scrollTo({ top: scroller.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" }));
        },
      }, [el("span", { class: "bc-letter", "aria-hidden": "true" }), el("span", { class: "bc-text", text: o.text })]);
      if (isRight) rightBtn.push(btn);
      opts.append(btn);
    }
    stage.replaceChildren(head, el("div", { class: "bc-card bc-qcard" }, [el("p", { class: "bc-q", text: q.q })]), opts, feedback, el("div", { class: "bc-foot" }, [next]));
    opts.firstChild?.focus();
  }

  function chips(label, list, onPick) {
    const group = el("div", { class: "chips", role: "radiogroup", "aria-label": label });
    for (const [v, text] of list) {
      group.append(el("button", { type: "button", role: "radio", class: "chip", "aria-checked": "false", "data-value": String(v), text, onClick: (e) => { for (const c of group.children) c.setAttribute("aria-checked", String(c === e.currentTarget)); onPick(v); } }));
    }
    return group;
  }

  function after() {
    const save = el("button", { type: "button", class: "btn btn-primary", id: "bc-save", text: "Save", onClick: () => finish(save) });
    const right = answers.filter((a) => a.correct).length;
    const parts = [];
    if (answers.length) parts.push(el("p", { class: "bc-score" }, [el("b", { class: "num", text: `${right} of ${answers.length}` }), " right."]));
    if (block.kind === "learn") {
      const cur = stateOf(block.subject, block.topic).covered;
      save.disabled = true;
      parts.push(
        el("p", { class: "bc-ask", text: "How much of this topic have you now covered?" }),
        chips("How much is covered", COVERED.filter(([v]) => v > cur), (v) => { covered = v; save.disabled = false; })
      );
    } else if (own || !questions.length) {
      // No questions for this topic (own work, or an other subject's topic): the student says.
      save.disabled = true;
      parts.push(el("p", { class: "bc-ask", text: block.kind === "check" ? "How well do you know it?" : "How did it go?" }), chips("How it went", RATINGS, (v) => { rating = v; save.disabled = false; }));
    }
    if (!parts.length || (answers.length && block.kind !== "learn" && !own)) return finish(save, parts);
    stage.replaceChildren(...parts, el("div", { class: "bc-foot" }, [save]));
  }

  async function finish(btn, lead = []) {
    if (btn) btn.disabled = true;
    const now = Date.now();
    const spent = minutes || Math.max(1, Math.round((now - started) / 60000));
    let before = stateOf(block.subject, block.topic);
    // A check with no questions: "okay" or better means it has been taught.
    if (block.kind === "check" && !answers.length && rating >= 2) before = { ...before, covered: 1 };
    const t = P.afterBlock(before, { kind: block.kind, answers, covered, rating, minutes: spent, now });
    if (!store.progressMissing) {
      const { error } = await saveTopic(block.subject, block.topic, t);
      if (error) {
        if (btn) btn.disabled = false;
        return reportError(error, "Couldn't save how it went. Try again.");
      }
      if (block.kind === "learn" && covered != null && covered > before.covered) {
        const r = await savePace(block.subject, { minutes: spent, covered: covered - before.covered });
        if (r.error) console.error(r.error);
      }
      // Questions-only blocks count as focus too.
      if (!minutes) {
        const row = { started_at: new Date(started).toISOString(), ended_at: new Date(Math.max(now, started + spent * 60000)).toISOString(), planned_minutes: block.minutes || spent, focused_minutes: spent, completed: true, subject: nameOf(block.subject).slice(0, 40), topic: block.topic };
        const r = await api.addSession(row);
        if (r.error) console.error(r.error);
      } else if (sessionId && covered != null) {
        const r = await api.updateSession(sessionId, { covered: Math.round(covered * 100) });
        if (r.error) console.error(r.error);
      }
    } else {
      showToast("Your progress can't be saved here yet.");
    }
    // Answering the check is this session's proof (proof.js).
    if (proofFor && answers.length) {
      const r = await saveProof({ sessionId: proofFor, kind: "question", correct: answers.some((a) => a.correct) });
      if (r.error) console.warn("Proof not kept", r.error);
    }
    summary(before, t, lead);
  }

  function summary(before, t, lead) {
    const lines = [];
    if (block.kind === "check") {
      lines.push(t.covered >= 1 ? "You know this one. It will come back for a short review before it fades." : "Worth learning properly. It's in your plan now.");
    } else if (block.kind === "learn") {
      lines.push(t.covered >= 1 ? "Topic covered. Its reviews start now." : `About ${Math.round(t.covered * 100)}% covered. The rest is planned.`);
    }
    const due = L.dueAt(t, { now: Date.now() });
    if (due) lines.push(`Next review: ${dayName(due)}.`);
    const next = P.nextBlock(currentPlan());
    const nextBtn =
      next && !(next.subject === block.subject && next.topic === block.topic)
        ? el("button", { type: "button", class: "btn btn-quiet", id: "bc-next-block", text: `Next: ${nameOf(next.subject)} · ${P.blockTask(next)}`, onClick: () => { sheet.close(); startBlock(next); } })
        : null;
    // Pan cheers a good check and thinks along with a hard one.
    const right = answers.filter((a) => a.correct).length;
    const good = answers.length ? right / answers.length >= 0.67 : (rating || 3) >= 3 || t.covered >= 1;
    // The kind word for the score, the same as for a result (cheer.js).
    const said = answers.length ? verdict(right / answers.length) : null;
    stage.replaceChildren(
      panArt(said ? said.pose : good ? "cheer" : "think", { cls: `bc-pan${good ? " cheer" : ""}`, size: 130, decorative: false }),
      said ? el("p", { class: `bc-verdict band-${said.band}`, text: said.title }) : null,
      ...lead,
      el("div", { class: "bc-summary" }, lines.map((l) => el("p", { text: l }))),
      el("div", { class: "bc-foot" }, [nextBtn, el("button", { type: "button", class: "btn btn-primary", id: "bc-done", text: "Done", onClick: () => sheet.close() })])
    );
    onDone?.(t);
    stage.querySelector("#bc-done")?.focus();
    if (said && (said.band === "full" || said.band === "great")) setTimeout(() => starBurstOn(stage.querySelector(".bc-verdict"), { count: said.band === "full" ? 18 : 10, reach: 110, big: true }), 200);
  }

  if (questions.length) question();
  else after();
  return sheet;
}

/**
 * Start a block from anywhere: questions-only blocks open their check;
 * the others go to the Study Room with a focus block set up for them.
 */
export function startBlock(block) {
  if (block.kind === "paper") return openPastPaper(block);
  if (block.kind === "topical") return openTopical(block);
  if (block.kind === "check" || block.kind === "review") {
    if (block.topic !== "*" && questionsFor(block.subject, block.topic).length) return openBlockCheck(block);
  }
  location.hash = `#/study/block=${encodeURIComponent([block.subject, block.topic, block.kind, block.minutes].join("~"))}`;
}
