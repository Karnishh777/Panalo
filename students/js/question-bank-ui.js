// A subject's questions, the way a good question bank shows them (the
// owner, 11 Dec 2026, after topiqal.in, "just essentials"): every question
// numbered by topic, one square each, coloured by how it went: not yet,
// needs review (under 75%), strong, solved. A due retry has a dot. A tap
// asks that one question; long ones open with their mark scheme.
//
// Above it, the counts and the mistakes notebook (missed questions on
// their 3-day / 7-day ladder); below, "Make a set": topics, how many,
// timed or not. No points, no ranking, no streak.
import { el, openSheet } from "./ui.js";
import * as QB from "./model/question-bank.js";
import { nameOf, colourOf, scopeOf, stateOf, profile } from "./planner.js";
import { runQuestions } from "./question-run.js";
import { openExamQuestions } from "./exam-questions.js";

const STATUS_LABEL = { unseen: "not tried", seen: "tried", review: "needs review", strong: "strong", solved: "solved" };
const SET_SIZES = [5, 10, 15];

/** Every question of a topic, multiple choice then long, each with its key. */
function topicQuestions(tp) {
  return [...(tp.questions || []).map((q) => ({ q, kind: "mcq" })), ...(tp.long || []).map((q, i) => ({ q, kind: "long", key: `${tp.id}#${i}` }))];
}

function topicLists(subjectId, now) {
  return scopeOf(subjectId).map((tp) => {
    const qs = topicQuestions(tp);
    const asked = stateOf(subjectId, tp.id).asked;
    const list = QB.checklist(qs.map((x) => x.q), asked, now).map((x, k) => ({ ...x, ...qs[k] }));
    return { tp, list, asked };
  });
}

/** Counts across a subject: the checklist's and the notebook's. */
export function bankCounts(subjectId, now = Date.now()) {
  const topics = topicLists(subjectId, now);
  const sum = QB.summary(topics.flatMap((t) => t.list));
  const book = topics.reduce((o, t) => {
    const n = QB.notebook(t.asked, now);
    return { due: o.due + n.due, active: o.active + n.active, mastered: o.mastered + n.mastered };
  }, { due: 0, active: 0, mastered: 0 });
  return { ...sum, book };
}

/** The notebook across every subject: how many retries are due. */
export function notebookDue(now = Date.now()) {
  return profile().subjects.reduce((n, s) => n + bankCounts(s.id, now).book.due, 0);
}

function bar(sum) {
  const part = (k) => (sum.total ? (sum[k] / sum.total).toFixed(3) : 0);
  return el("div", { class: "qb-bar", role: "img", "aria-label": `${sum.solved} solved, ${sum.strong} strong, ${sum.review} to review, ${sum.unseen} not tried, of ${sum.total}` }, ["solved", "strong", "review", "seen"].map((k) => el("i", { class: `s-${k}`, style: `flex:${part(k)} 0 0` })));
}

/**
 * @param {string} subjectId
 * @param {{ onChange?: Function }} [o]
 */
export function openQuestionBank(subjectId, { onChange } = {}) {
  const body = el("div", { class: "qb" });
  const sheet = openSheet({ title: `Question bank · ${nameOf(subjectId)}`, lead: "Every question, by topic. Tap one to try it.", form: false, wide: true, body: [body] });
  sheet.dialog.classList.add("question-bank");
  sheet.dialog.style.setProperty("--subj", colourOf(subjectId));
  const chosen = new Set();
  let size = SET_SIZES[1];
  let timed = false;

  const changed = () => {
    onChange?.();
    draw();
  };
  const ask = (items, title, opts = {}) => runQuestions(subjectId, items, { title, onDone: changed, ...opts });

  function square(x, tp) {
    const label = `${tp.name}, question ${x.n}: ${STATUS_LABEL[x.status]}${x.pct != null ? ` (${x.pct}%)` : ""}${x.due ? ", due to retry" : ""}${x.kind === "long" ? `, ${x.q.marks} marks` : ""}`;
    return el("button", {
      type: "button",
      class: `qb-sq s-${x.status}${x.due ? " due" : ""}${x.kind === "long" ? " long" : ""}`,
      title: label,
      "aria-label": label,
      text: String(x.n),
      onClick: () => (x.kind === "long" ? openExamQuestions(subjectId, { start: x.key }) : ask([{ q: x.q, topic: tp.id }], "One question")),
    });
  }

  function maker(topics) {
    const pickable = topics.filter((t) => t.list.some((x) => x.kind === "mcq"));
    if (!chosen.size) for (const t of pickable) if (t.list.some((x) => x.status === "review")) chosen.add(t.tp.id);
    const chip = (text, on, onClick, extra = {}) => el("button", { type: "button", class: "chip", "aria-pressed": String(on), text, onClick, ...extra });
    const start = () => {
      const from = pickable.filter((t) => !chosen.size || chosen.has(t.tp.id));
      const pool = from.flatMap((t) => QB.pick(t.list.filter((x) => x.kind === "mcq").map((x) => x.q), t.asked, size, Date.now()).map((q) => ({ q, topic: t.tp.id })));
      const set = pool.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x).slice(0, size);
      ask(set, "Your set", { timed });
    };
    return el("section", { class: "qb-make" }, [
      el("h3", { text: "Make a set" }),
      el("p", { class: "faint small", text: chosen.size ? "From the topics picked (the ones with questions to review are picked to start)." : "From every topic." }),
      el("div", { class: "chips qb-topics", role: "group", "aria-label": "Topics" }, pickable.map((t) => chip(t.tp.name.replace(/^[^:]+: /, ""), chosen.has(t.tp.id), () => (chosen.has(t.tp.id) ? chosen.delete(t.tp.id) : chosen.add(t.tp.id), draw())))),
      el("div", { class: "qb-make-row" }, [
        el("div", { class: "chips", role: "group", "aria-label": "How many" }, SET_SIZES.map((n) => chip(`${n} questions`, n === size, () => ((size = n), draw())))),
        chip("Time it", timed, () => ((timed = !timed), draw())),
        el("button", { type: "button", class: "btn btn-primary btn-sm", text: "Start", onClick: start }),
      ]),
    ]);
  }

  function draw() {
    const now = Date.now();
    const topics = topicLists(subjectId, now);
    const all = topics.flatMap((t) => t.list);
    const sum = QB.summary(all);
    const counts = bankCounts(subjectId, now);
    const dueItems = topics.flatMap((t) => t.list.filter((x) => x.due && x.kind === "mcq").map((x) => ({ q: x.q, topic: t.tp.id })));
    body.replaceChildren(
      el("section", { class: "qb-top" }, [
        el("p", { class: "qb-done" }, [el("b", { class: "num", text: `${sum.done} of ${sum.total}` }), el("span", { class: "faint", text: " tried" })]),
        bar(sum),
        el("p", { class: "qb-key small" }, ["solved", "strong", "review", "unseen"].map((k) => el("span", { class: `qb-k s-${k}` }, [el("i", { "aria-hidden": "true" }), `${sum[k]} ${STATUS_LABEL[k]}`]))),
      ]),
      el("section", { class: "qb-book" }, [
        el("div", {}, [
          el("h3", { text: "Mistakes notebook" }),
          el("p", { class: "faint small", text: counts.book.active || counts.book.mastered ? `${counts.book.due} due today · ${counts.book.active} on the way back · ${counts.book.mastered} mastered` : "Questions you miss come back after 3 days, then a week, until they stick." }),
        ]),
        dueItems.length ? el("button", { type: "button", class: "btn btn-ghost btn-sm", text: `Retry ${dueItems.length}`, onClick: () => ask(dueItems, "Retries") }) : null,
      ]),
      el("ol", { class: "qb-list" }, topics.map(({ tp, list }) => {
        const s = QB.summary(list);
        return el("li", { class: "qb-topic" }, [
          el("p", { class: "qb-topic-head" }, [el("b", { text: tp.name }), el("span", { class: "faint small num", text: `${s.done}/${s.total}` })]),
          el("div", { class: "qb-squares" }, list.map((x) => square(x, tp))),
        ]);
      })),
      maker(topics)
    );
  }

  draw();
  return sheet;
}
