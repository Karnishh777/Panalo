// A set of multiple-choice questions from any of a subject's topics: one
// question from the bank's checklist, the retries the notebook has due, or
// a set the student made (question-bank-ui.js). Laid out like the block
// check (block-check.js); at the end each topic's state moves with its
// answers and every question keeps its result (model/question-bank.js).
//
// "Time it" shows the time taken, counting up: no countdown, nothing that
// runs out (calm by default).
import { el, reportError, showToast, openSheet } from "./ui.js";
import * as P from "./model/plan.js";
import { idOf } from "./model/question-bank.js";
import { nameOf, topicName, colourOf, stateOf, saveTopics } from "./planner.js";
import { readout as clockMs } from "./model/focus-timer.js";

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(([, x]) => x);

/**
 * @param {string} subjectId
 * @param {Array<{ q: object, topic: string }>} items multiple-choice questions only
 * @param {{ title?: string, timed?: boolean, onDone?: Function }} [o]
 */
export function runQuestions(subjectId, items, { title = "Questions", timed = false, onDone } = {}) {
  const list = items.filter((x) => Array.isArray(x.q?.o));
  if (!list.length) return showToast("No questions to ask here yet.");
  const answers = [];
  const started = Date.now();
  let i = 0;
  let tick = null;
  const clock = timed ? el("span", { class: "qr-clock num faint", "aria-live": "off" }) : null;
  const stage = el("div", { class: "bc-stage", "aria-live": "polite" });
  const sheet = openSheet({ title: `${title} · ${nameOf(subjectId)}`, lead: timed ? "Timed: the clock counts up, take what you need." : null, form: false, wide: true, body: [stage], onClose: () => clearInterval(tick) });
  sheet.dialog.classList.add("block-check", "question-run");
  sheet.dialog.style.setProperty("--subj", colourOf(subjectId));
  if (clock) {
    const draw = () => (clock.textContent = clockMs(Date.now() - started));
    draw();
    tick = setInterval(draw, 1000);
  }

  const pips = () => el("ol", { class: "bc-pips", "aria-hidden": "true" }, list.map((_, k) => el("li", { class: answers[k] ? (answers[k].correct ? "right" : "wrong") : k === i ? "now" : "" })));

  function feedback(right, q) {
    return el("div", { class: `bc-card bc-why ${right ? "is-right" : "is-wrong"}` }, [
      el("p", { class: "bc-why-head" }, [el("span", { class: "bc-why-mark", "aria-hidden": "true", text: right ? "✓" : "✗" }), el("b", { text: right ? "Right" : "Not quite" })]),
      right ? null : el("p", { class: "bc-why-answer" }, [el("span", { class: "bc-why-label", text: "The answer" }), q.o[q.a]]),
      q.why ? el("p", { class: "bc-why-text" }, [el("span", { class: "bc-why-label", text: "Why" }), q.why]) : null,
    ]);
  }

  function question() {
    const { q, topic } = list[i];
    const opts = el("div", { class: "bc-options", role: "group", "aria-label": "Answers" });
    const after = el("div", { class: "bc-feedback" });
    const next = el("button", { type: "button", class: "btn btn-primary", text: i + 1 < list.length ? "Next question" : "See how it went", hidden: true, onClick: () => (++i < list.length ? question() : summary()) });
    const head = el("div", { class: "bc-head" }, [el("p", { class: "bc-count faint", text: `Question ${i + 1} of ${list.length}` }), pips(), el("span", { class: "bc-tag", text: topicName(subjectId, topic).replace(/^[^:]+: /, "") }), clock]);
    let right = null;
    for (const o of shuffle(q.o.map((text, idx) => ({ text, idx })))) {
      const isRight = o.idx === q.a;
      const btn = el("button", {
        type: "button",
        class: "bc-option",
        onClick: (e) => {
          answers.push({ correct: isRight, options: q.o.length, id: idOf(q), topic, d: q.d });
          for (const b of opts.children) b.disabled = true;
          right?.classList.add("is-right");
          if (!isRight) e.currentTarget.classList.add("is-wrong");
          head.replaceChild(pips(), head.querySelector(".bc-pips"));
          after.replaceChildren(feedback(isRight, q));
          next.hidden = false;
          next.focus({ preventScroll: true });
        },
      }, [el("span", { class: "bc-letter", "aria-hidden": "true" }), el("span", { class: "bc-text", text: o.text })]);
      if (isRight) right = btn;
      opts.append(btn);
    }
    stage.replaceChildren(head, el("div", { class: "bc-card bc-qcard" }, [el("p", { class: "bc-q", text: q.q })]), opts, after, el("div", { class: "bc-foot" }, [next]));
    opts.firstChild?.focus();
  }

  async function save() {
    const now = Date.now();
    const byTopic = new Map();
    for (const a of answers) byTopic.set(a.topic, [...(byTopic.get(a.topic) || []), a]);
    const states = Object.fromEntries([...byTopic].map(([topic, got]) => [topic, P.afterBlock(stateOf(subjectId, topic), { kind: "practice", answers: got, now })]));
    return saveTopics(subjectId, states);
  }

  async function summary() {
    clearInterval(tick);
    const got = answers.filter((a) => a.correct).length;
    const missed = list.filter((_, k) => !answers[k]?.correct);
    stage.replaceChildren(
      el("div", { class: "bc-card qr-sum" }, [
        el("p", { class: "qr-score" }, [el("b", { class: "num", text: `${got} of ${list.length}` }), timed ? el("span", { class: "faint", text: ` in ${clockMs(Date.now() - started)}` }) : null]),
        el("p", { class: "faint small", text: missed.length ? "The ones you missed come back in 3 days, then a week later, until they stick." : "All right. They'll come round again in a while." }),
        missed.length ? el("ul", { class: "qr-missed" }, missed.map(({ q }) => el("li", {}, [el("span", { text: q.q }), el("small", { class: "faint", text: ` ${q.o[q.a]}` })]))) : null,
      ]),
      el("p", { class: "faint small", text: "Saving…" })
    );
    const { error } = await save();
    stage.lastChild.textContent = error ? "" : "Saved to your topics.";
    if (error) return reportError(error, "Couldn't save your answers.");
    onDone?.();
    stage.append(el("div", { class: "bc-foot" }, [el("button", { type: "button", class: "btn btn-primary", text: "Done", onClick: () => sheet.close() })]));
  }

  question();
  return sheet;
}
