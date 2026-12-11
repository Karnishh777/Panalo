// Plan: the week the planner made, and why (v0.2).
//
// Quiet on purpose. One thing first -- the next block, one tap from
// starting -- then the week as plain rows, then each subject as a map of
// its topics: grey until met, then coloured by how well they're known.
// Nothing here needs filling in; the plan is rebuilt from what the student
// does, so a missed day simply re-plans.
import { el, emptyState, openSheet, field, reportError, showToast, shortDate } from "../ui.js";
import { store, redrawOn } from "../store.js";
import * as L from "../model/learner.js";
import * as P from "../model/plan.js";
import { weekCapacity } from "../model/capacity.js";
import { formatMinutes, DAY, clockOf } from "../model/time.js";
import { reducedMotion, lively } from "../motion.js";
import { hasPlan, profile, loadBanks, banksReady, currentPlan, subjectView, colourOf, nameOf, stateOf, saveTopic, addResult, planRules, changePlan, missedYesterday, focusedToday } from "../planner.js";
import { openCustomize } from "../plan-custom.js";
import * as R from "../model/rules.js";
import { startBlock } from "../block-check.js";
import { openCheckIn, uncheckedSubjects, checkInSummary } from "../check-in.js";
import { openPapers, papersLine, openPaperMarks } from "../paper-sheets.js";
import { openExamQuestions, hasExamQuestions } from "../exam-questions.js";
import * as PP from "../model/papers.js";
import { openCustomSyllabus, foundLine } from "../other-subject.js";
import * as D from "../model/diagnose.js";
import { art, artImg, onArt, GUARDIANS, guardianOf } from "../art.js";
import { panArt } from "../pan-art.js";
import { sessionList, easedNote } from "../session-list.js";
import { createEmblem, createAura } from "../motion-art.js";
import { snapshot, play } from "../plan-motion.js";
import { lifeText } from "../model/world-model.js";
import { kindLine } from "../model/kind-lines.js";
import { ring } from "../rings.js";
import { setSky } from "../nebula.js";
import { cheerResult } from "../cheer.js";
import { subjectIcon } from "../subject-icons.js";
import { starBurstOn } from "../stars.js";
import { reasonFor, todayDiff, blockKey } from "../model/adapt.js";
import { openQuestionBank, bankCounts, notebookDue } from "../question-bank-ui.js";

let root;
let body;
let unsubs = [];

const hhmm = (m) => clockOf(m);
const pct = (x) => `${Math.round(x * 100)}%`;

function dayLabel(ms, i) {
  if (i === 0) return "Today";
  if (i === 1) return "Tomorrow";
  return new Date(ms).toLocaleDateString(undefined, { weekday: "long" });
}

/** After a missed day: one kind, small next step (model/kind-lines.js). */
function missedLine(now) {
  const next = P.nextBlock(currentPlan({ now, days: 1 }));
  const examSoon = profile().subjects.some((x) => {
    const at = subjectView(x, now).examAt;
    return at != null && at - now < 14 * DAY;
  });
  return kindLine({ topic: next ? P.blockTitle(next) : "the next topic", examSoon, day: Math.floor(now / DAY) });
}

/** A task's ⋯: start it, pull it into today, or skip it. */
function moreButton(b, date, today) {
  return el("button", { type: "button", class: "pl-more", "aria-label": `Change: ${P.blockTitle(b)}`, title: "Start, skip, or do it today", text: "⋯", onClick: () => blockSheet(b, date, today) });
}

// One block, changed by hand: start it, pull it into today, or skip it.
function blockSheet(b, date, today) {
  const key = R.dateKey(date);
  const done = async (changes, said) => {
    const { error } = await changePlan(changes);
    if (error) return reportError(error, "Couldn't change the plan. Try again.");
    showToast(said);
  };
  openSheet({
    title: P.blockTitle(b),
    lead: `${P.blockSub(b)} · ${b.minutes} min`,
    form: false,
    actions: [
      { label: "Start now", kind: "btn-primary", id: "blk-start", onClick: () => startBlock(b) },
      today ? null : { label: "Do it today", id: "blk-today", onClick: () => done([{ op: "pin", date: R.dateKey(Date.now()), subject: b.subject, topic: b.topic, kind: b.kind }], "Moved to today") },
      { label: today ? "Skip it today" : "Skip it that day", id: "blk-skip", onClick: () => done([{ op: "skip", date: key, subject: b.subject, topic: b.topic }], "Skipped. The plan has re-planned around it.") },
    ].filter(Boolean),
  });
}

// The one thing: the next block, big, with its subject's glow behind it.
// With today done, it is tomorrow's first -- startable now, if wanted.
// Today's plan finished: a finish line with something in it, not just a
// word (the owner, 10 Dec 2026: "the completion is very normal, just text,
// no result"). A full ring, what today held, and the evening handed back.
const DONE_KEY = "panalo.plan.doneSparks";
function doneBanner(today) {
  const now = Date.now();
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  const mins = focusedToday(now);
  if (today?.off || !mins) return null;
  const n = store.sessions.filter((x) => Date.parse(x.started_at) >= from.getTime() && x.completed).length;
  const tick = el("span", { class: "pl-done-tick", "aria-hidden": "true", text: "✓" });
  // Sparks the first time it shows each day, not on every redraw.
  const key = from.toLocaleDateString("en-CA");
  if (localStorage.getItem(DONE_KEY) !== key) {
    localStorage.setItem(DONE_KEY, key);
    setTimeout(() => starBurstOn(document.querySelector(".pl-done .rg"), { count: 16, reach: 80, big: true }), 700);
  }
  return el("div", { class: "pl-done", role: "status" }, [
    ring({ value: 1, colour: "var(--subj, var(--sky))", size: 58, stroke: 7, inner: tick }),
    el("div", { class: "pl-done-text" }, [el("b", { text: "Today's plan: done." }), el("small", { text: `${formatMinutes(mins)} studied${n ? ` across ${n} ${n === 1 ? "block" : "blocks"}` : ""}. The rest of today is yours.` })]),
  ]);
}

function heroText(plan, next, di) {
  const when = di === 0 ? hhmm(next.start) : `${dayLabel(plan[di].date, di)}, ${hhmm(next.start)}`;
  return [
    di === 0 ? null : doneBanner(plan[0]),
    el("p", { class: "pl-hero-kicker" }, [el("span", { text: di === 0 ? "Next" : "Next up" }), el("span", { class: "num faint", text: ` · ${when}` })]),
    el("h2", { class: "pl-hero-title", id: "pl-next", text: P.blockTitle(next) }),
    el("p", { class: "pl-hero-sub" }, [next.own ? "" : `${next.subjectName}${next.kind === "topical" ? ` P${next.paper}` : ""} · `, el("b", { text: P.blockTask(next) }), ` · ${next.minutes} min — ${P.KINDS[next.kind].verb.toLowerCase()}`]),
    el("div", { class: "pl-hero-go" }, [
      el("button", { type: "button", class: di === 0 ? "btn btn-primary" : "btn btn-ghost", id: "plan-start", text: di === 0 ? "Start" : "Start it now", onClick: () => startBlock(next) }),
      plan[di].blocks.length > 1 ? el("button", { type: "button", class: "btn btn-quiet", id: "plan-unsure", text: "Not sure? Pick from three", onClick: () => deck(plan[di].blocks.slice(0, 3)) }) : null,
    ]),
  ].filter(Boolean);
}

function hero(plan) {
  const di = plan.findIndex((d) => d.blocks.length);
  const next = di >= 0 ? plan[di].blocks[0] : null;
  if (!next) {
    setSky(null);
    return el("section", { class: "pl-hero quiet" }, [el("p", { class: "pl-hero-kicker faint", text: "This week" }), el("p", { class: "pl-hero-title", text: "Nothing to plan this week." })]);
  }
  setSky(guardianOf(next.subject));
  const fams = [...new Set(profile().subjects.map((s) => guardianOf(s.id)))];
  if (fams.length) return stage(plan, fams);
  return el("section", { class: "pl-hero", style: `--subj:${colourOf(next.subject)}`, "aria-labelledby": "pl-next" }, [...heroText(plan, next, di), panArt("idle", { cls: "pl-pan", size: 120 })]);
}

// The stage: the chosen subject's guardian stands in its scene, framed
// like a poster and fading into the dark, with its subject's next block
// beside it; the student's other subjects wait as round portraits below.
// Choosing one turns the sky behind the app to that subject's nebula
// (nebula.js). No painted-on glow or lightning over the figure: the owner
// found the cut-outs and the glow "too AI-ish" (10 Dec 2026). Without the
// paintings, the chosen subject's coded emblem (motion-art.js) plays large
// above a strip of small ones. Left and right (or a tap) move along.
function stage(plan, fams) {
  const flat = plan.flatMap((d, di) => d.blocks.map((b, bi) => ({ b, di, bi })));
  const firstFor = (f) => flat.find((x) => guardianOf(x.b.subject) === f);
  const lead = flat[0];
  const painted = fams.every((f) => art(`guardian-${f}`));
  let sel = fams.includes(guardianOf(lead.b.subject)) ? guardianOf(lead.b.subject) : fams[0];
  const sceneA = el("div", { class: "st-scene" });
  const sceneB = el("div", { class: "st-scene" });
  let front = sceneA;
  const info = el("div", { class: "st-info" });
  const row = el("div", { class: painted ? "st-faces" : "st-lineup strip", role: "toolbar", "aria-label": "Your subjects" });
  const feature = painted ? null : el("div", { class: "st-feature", "aria-hidden": "true" });
  const figure = painted ? el("div", { class: "st-figure", "aria-hidden": "true" }, fams.map((f) => artImg(`guardian-${f}`, { cls: "st-fig" }))) : null;
  const right = el("div", { class: "st-right" }, [feature, figure, row].filter(Boolean));
  const root = el("section", { class: "pl-stage", "aria-labelledby": "pl-next" }, [sceneA, sceneB, info, right]);
  const big = new Map();
  let playing = null;
  const aura = painted ? null : createAura({ always: lively });
  const pick = (f, focus = false) => {
    sel = f;
    root.style.setProperty("--subj", GUARDIANS[f]);
    setSky(f);
    for (const btn of row.children) {
      const on = btn.dataset.f === f;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
      if (on && focus) btn.focus();
    }
    figure?.querySelectorAll(".st-fig").forEach((img, i) => img.classList.toggle("on", fams[i] === f));
    if (feature) {
      if (!big.has(f)) big.set(f, createEmblem(f, GUARDIANS[f], { width: 300, height: 260 }));
      playing?.setActive(false);
      playing = big.get(f);
      playing.setActive(true);
      feature.replaceChildren(playing.canvas, aura.canvas);
    }
    aura?.show(f, GUARDIANS[f]);
    const src = art(`scene-${f}`);
    const back = front === sceneA ? sceneB : sceneA;
    back.style.backgroundImage = src ? `url("${src}")` : "";
    back.classList.add("show");
    front.classList.remove("show");
    front = back;
    const x = firstFor(f) || lead;
    info.replaceChildren(...heroText(plan, x.b, x.di));
  };
  // A picture can stand for several subjects (English and Tamil are both
  // "words"): its name is the subject it shows when picked (its next block),
  // and how many more share it, so the name always matches the block.
  const labelOf = (f, names) => {
    const shown = firstFor(f) ? nameOf(firstFor(f).b.subject) : names[0];
    return names.length > 1 ? `${shown} +${names.length - 1}` : shown;
  };
  fams.forEach((f, i) => {
    const names = profile().subjects.filter((s) => guardianOf(s.id) === f).map((s) => nameOf(s.id));
    const subj = names.join(", ");
    row.append(
      el(
        "button",
        {
          type: "button",
          class: painted ? "st-face" : "st-guard",
          "data-f": f,
          style: `--g:${GUARDIANS[f]};--i:${i};--n:${fams.length}`,
          "aria-label": subj,
          title: subj,
          onClick: () => pick(f),
          onKeydown: (e) => {
            const k = fams.indexOf(f) + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
            if (k !== fams.indexOf(f) && fams[k]) (e.preventDefault(), pick(fams[k], true));
          },
        },
        [painted ? el("span", { class: "st-face-pic" }, subjectIcon(f, { size: 30, colour: GUARDIANS[f] })) : el("span", { class: "st-emblem" }, [createEmblem(f, GUARDIANS[f], { width: 64, height: 64 }).canvas]), el("small", { class: "st-name", text: labelOf(f, names) })]
      )
    );
  });
  pick(sel);
  return root;
}

// The week: today in full; any other day when asked for. The days chosen
// stay chosen on this device.
const DAYS_KEY = "panalo.plan.days";
function shownDays() {
  try {
    return new Set(JSON.parse(localStorage.getItem(DAYS_KEY) || "[]").filter((x) => Number.isInteger(x)));
  } catch {
    return new Set();
  }
}
function keepShown(set) {
  try {
    localStorage.setItem(DAYS_KEY, JSON.stringify([...set]));
  } catch {
    /* private window: they're chosen for this visit */
  }
}

function dayNote(d) {
  if (d.off) return "day off";
  if (d.crash) return `crash day · ${formatMinutes(d.minutes)}`;
  const parts = [d.blocks.length ? formatMinutes(d.minutes) : d.light ? "lighter day" : "free"];
  if (d.blocks.length && d.light) parts.push("lighter day");
  if (d.prep) parts.push(d.school ? "in your study times" : "weekend prep");
  if (d.travel) parts.push(d.school ? "travelling home" : "travelling back");
  else if (d.where === "home") parts.push("at home");
  if (d.busy >= 30) parts.push(`${formatMinutes(d.busy)} taken`);
  return parts.join(" · ");
}

// Why a block of today's is there (model/adapt.js), from its topic's state.
function whyOf(b) {
  if (b.own) return "";
  return reasonFor(b, stateOf(b.subject, b.topic), { target: P.TARGET[profile().aim] || P.TARGET.good });
}

// Today's plan as it stood this morning, kept on this device, to say what
// the day's work changed: blocks done, moved on, or added.
const MORNING_KEY = "panalo.plan.morning";
function sinceMorning(d) {
  const day = new Date(d.date).toDateString();
  const who = store.student?.user_id || "";
  const now = d.blocks.map((b) => ({ key: blockKey(b), label: `${P.blockTitle(b)} (${P.KINDS[b.kind]?.label || b.kind})`, subject: b.subject, topic: b.topic }));
  let snap = null;
  try {
    snap = JSON.parse(localStorage.getItem(MORNING_KEY) || "null");
  } catch {
    snap = null;
  }
  if (!snap || snap.day !== day || snap.who !== who) {
    try {
      localStorage.setItem(MORNING_KEY, JSON.stringify({ day, who, blocks: now }));
    } catch {
      /* private window: nothing to compare with */
    }
    return null;
  }
  const { gone, added } = todayDiff(snap.blocks, now);
  if (!gone.length && !added.length) return null;
  const startOfToday = new Date(d.date).setHours(0, 0, 0, 0);
  const done = gone.filter((x) => (stateOf(x.subject, x.topic)?.last || 0) >= startOfToday);
  const moved = gone.filter((x) => !done.includes(x));
  const line = (word, list) => (list.length ? el("li", {}, [el("b", { text: word }), ` ${list.map((x) => x.label).join(", ")}`]) : null);
  return el("div", { class: "pl-since" }, [
    el("p", { class: "pl-since-head", text: "Since this morning" }),
    el("ul", {}, [line("Done:", done), line("Moved on:", moved), line("Added:", added)].filter(Boolean)),
  ]);
}

function dayCard(d, i) {
  return el("li", { class: `pl-day${i === 0 ? " today" : ""}${d.light ? " light" : ""}${d.off ? " off" : ""}${d.crash ? " crash" : ""}`, "data-weekday": String(d.weekday) }, [
    el("div", { class: "pl-day-head" }, [el("b", { text: dayLabel(d.date, i) }), el("span", { class: "faint", text: dayNote(d) })]),
    easedNote(d),
    i === 0 ? sinceMorning(d) : null,
    i === 0 ? notebookLine(Date.now()) : null,
    d.blocks.length ? sessionList(d, { more: (b) => moreButton(b, d.date, i === 0), why: i === 0 ? whyOf : null }) : i === 0 ? el("p", { class: "faint small", text: d.off ? "Today's off." : "Nothing more today." }) : null,
    d.life?.length ? el("p", { class: "pl-life faint small", text: `Also ${i === 0 ? "today" : "this day"}: ${lifeText(d.life, formatMinutes)}` }) : null,
  ]);
}

// A day in the week strip: its name, a ring round its date filled as far
// as the day is full (beside the week's fullest day), and its minutes.
// "2h 10m": minutes in the room a ring or a stat has.
const compact = (m) => formatMinutes(m).replace(/ h\b/, "h").replace(/ min\b/, "m");

function dayTile(d, k, most) {
  const date = new Date(d.date);
  const load = d.off || !d.blocks.length ? 0 : Math.max(0.08, (d.minutes || 0) / most);
  return [
    el("small", { class: "pl-tile-name", title: k === 0 ? "Tomorrow" : null, text: date.toLocaleDateString(undefined, { weekday: "short" }) }),
    ring({ value: load, size: 46, stroke: 5, colour: d.off || !d.blocks.length ? "var(--text-3)" : colourOf(d.blocks[0].subject), inner: el("b", { class: "pl-tile-date num", text: String(date.getDate()) }) }),
    el("small", { class: "pl-tile-min faint", text: d.off ? "Off" : d.blocks.length ? compact(d.minutes) : "Free" }),
  ];
}

// Today's card on the Today tab; the rest of the week on its own tab,
// beside Results (the owner, 11 Dec 2026): the days as rings, and the
// days chosen from them as cards below.
function week(plan) {
  const shown = shownDays();
  const list = el("ol", { class: "pl-days" });
  const others = el("ol", { class: "pl-days pl-days-others" });
  const chips = el("div", { class: "pl-day-chips", role: "group", "aria-label": "Show other days" });
  const most = Math.max(1, ...plan.slice(1).map((d) => d.minutes || 0));
  const draw = () => {
    list.replaceChildren(dayCard(plan[0], 0));
    others.replaceChildren(...plan.map((d, i) => (i > 0 && shown.has(d.weekday) ? dayCard(d, i) : null)).filter(Boolean));
    others.hidden = !others.children.length;
    const all = plan.slice(1).every((d) => shown.has(d.weekday));
    chips.replaceChildren(
      ...plan.slice(1).map((d, k) =>
        el("button", {
          type: "button",
          class: "pl-day-chip",
          style: `--i:${k}`,
          "data-weekday": String(d.weekday),
          "aria-pressed": String(shown.has(d.weekday)),
          "aria-label": `${k === 0 ? "Tomorrow" : new Date(d.date).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}: ${d.off ? "off" : d.blocks.length ? formatMinutes(d.minutes) : "free"}`,
          onClick: () => {
            if (shown.has(d.weekday)) shown.delete(d.weekday);
            else shown.add(d.weekday);
            keepShown(shown);
            draw();
          },
        }, dayTile(d, k, most))
      ),
      el("button", {
        type: "button",
        class: "link-btn pl-day-all",
        id: "plan-days-all",
        text: all ? "Only today" : "The whole week",
        onClick: () => {
          if (all) shown.clear();
          else plan.slice(1).forEach((d) => shown.add(d.weekday));
          keepShown(shown);
          draw();
        },
      })
    );
  };
  draw();
  return {
    list: el("section", { class: "pl-week", "aria-labelledby": "pl-week-h" }, [el("h2", { id: "pl-week-h", class: "sr-only", text: "Today" }), list]),
    days: el("section", { class: "pl-otherdays", "aria-labelledby": "pl-others-h" }, [
      el("div", { class: "pl-strip" }, [el("h2", { id: "pl-others-h", class: "pl-side-h", text: "The rest of the week" }), el("p", { class: "faint small pl-strip-lead", text: "Tap a day to see its sessions." }), chips]),
      others,
    ]),
  };
}

// Beside the Next card: the week in numbers, the rest of the week as
// rings, and the check-in while it's owed. Fills the space beside the
// card rather than leaving it empty.
function weekCard(plan, total) {
  const today = plan[0];
  const sessions = today?.sessions?.length || 0;
  const stat = (n, label) => el("div", { class: "pl-stat" }, [el("b", { class: "num", text: n }), el("small", { class: "faint", text: label })]);
  return el("aside", { class: "pl-side-card", "aria-label": "Your week" }, [
    el("div", { class: "pl-stats" }, [
      stat(compact(total), "this week"),
      stat(today?.off ? "Off" : compact(today?.minutes || 0), "today"),
      stat(String(sessions), sessions === 1 ? "session today" : "sessions today"),
    ]),
    checkInCard(),
  ]);
}

// Boarders: is the coming weekend in the hostel or at home? Asked when
// they said it changes; otherwise their usual, one tap to change.
function weekendRow(now) {
  const p = profile();
  if (!p.boarding) return null;
  const first = R.nextWeekend(p.schoolDays, now);
  if (first == null || first - now > 6 * DAY) return null;
  const rules = planRules(now);
  const said = R.awayOn(rules, first, p.schoolDays);
  const where = said || (p.weekend === "home" ? "home" : "stay");
  const asking = p.weekend === "ask" && !said;
  const when = new Date(first).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
  const pick = async (v) => {
    const { error } = await changePlan([{ op: v === "home" ? "weekend_home" : "weekend_stay", date: R.dateKey(first) }]);
    if (error) return reportError(error, "Couldn't change the plan. Try again.");
    showToast(v === "home" ? "Going home: the plan allows for the journey." : "In the hostel: the weekend has study time.");
  };
  return el("div", { class: `pl-weekend${asking ? " ask" : ""}`, id: "plan-weekend" }, [
    el("span", { class: "small", text: asking ? `This weekend (from ${when}): staying in the hostel or going home?` : `This weekend (from ${when}):` }),
    el("div", { class: "seg", role: "radiogroup", "aria-label": "This weekend" }, [
      ["stay", "In the hostel"],
      ["home", "Going home"],
    ].map(([v, label]) => el("button", { type: "button", role: "radio", class: "seg-btn", "data-where": v, "aria-checked": String(!asking && where === v), text: label, onClick: () => pick(v) }))),
  ]);
}

function examLine(v, now) {
  if (!v.examAt) return null;
  const days = Math.ceil((v.examAt - now) / DAY);
  return el("span", { class: "pl-exam", text: days <= 0 ? "Exam today" : days === 1 ? "Exam tomorrow" : `Exam in ${days} days` });
}

// A subject: how ready, and its topics as dots, grey until met.
function subjectCard(s, now, v = subjectView(s, now)) {
  const colour = colourOf(s.id);
  const dots = v.own
    ? el("p", { class: "faint small", text: "No question bank for this subject yet: your plan gives it blocks of your own work." })
    : el(
        "ol",
        { class: "pl-topics", "aria-label": `${v.name} topics` },
        v.list.map((tp, i) => {
          const t = v.states[tp.id];
          const met = t && !(t.n === 0 && t.covered === 0 && t.minutes === 0);
          const m = met ? L.mastery(t) : 0;
          const due = t && L.dueAt(t, { examAt: v.examAt, now });
          const state = !met ? "not started" : t.covered < 1 ? `${pct(t.covered)} covered` : `${pct(m)} known`;
          return el(
            "li",
            {},
            el("button", {
              type: "button",
              class: `pl-topic${met ? " met" : ""}${due && due <= now ? " due" : ""}`,
              style: `--i:${i}${met ? `;--m:${m.toFixed(2)}` : ""}`,
              "aria-label": `${tp.name}: ${state}`,
              title: `${tp.name} — ${state}`,
              onClick: () => topicSheet(s.id, tp),
            })
          );
        })
      );
  const ready = v.checked ? v.readiness : 0;
  // One row each (name, exam, how ready); the topics, check-in and papers
  // open on tap, so the list stays short (the owner, 10 Dec 2026).
  const isOpen = openSubjects.has(s.id);
  const details = el("div", { class: "pl-subject-body", id: `pl-subj-body-${s.id}`, hidden: isOpen ? null : "" }, [
    dots,
    v.own ? null : checkInLine(s.id, v),
    v.own ? null : bankRow(s.id, now),
    paperRow(s.id, v, now),
    s.custom ? customRow(s) : null,
    v.pace?.n >= 3 ? el("p", { class: "faint small", text: v.pace.pace > 1.15 ? `You take a little longer here (×${v.pace.pace.toFixed(1)}): your plan allows for it.` : v.pace.pace < 0.85 ? `You move quickly here (×${v.pace.pace.toFixed(1)}).` : "Your pace here is about typical." }) : null,
  ]);
  const toggle = el("button", {
    type: "button",
    class: "pl-subject-toggle",
    "aria-expanded": String(isOpen),
    "aria-controls": details.id,
    "aria-label": `${v.name}: ${isOpen ? "hide" : "show"} topics and papers`,
    onClick: () => {
      const open = details.hidden;
      details.hidden = !open;
      details.classList.toggle("pl-open-now", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", `${v.name}: ${open ? "hide" : "show"} topics and papers`);
      if (open) openSubjects.add(s.id);
      else openSubjects.delete(s.id);
    },
  }, [
    el("span", { class: "pl-subject-head" }, [
      el("h3", {}, [v.name, v.code ? el("span", { class: "faint num", text: ` ${v.code}` }) : null]),
      examLine(v, now),
    ]),
    v.own
      ? el("span", { class: "faint small", text: "Your own work" })
      : el("span", { class: "pl-ready" }, [
          ring({ value: v.checked ? ready : 0, size: 40, stroke: 5, colour: colour, label: v.checked ? `${v.name}: ${pct(ready)} ready, aim ${pct(v.target)}` : `${v.name}: not checked in yet` }),
          el("span", { class: "pl-ready-n" }, [el("b", { class: "num", title: v.checked ? "How ready you are" : "Not checked yet", text: v.checked ? pct(ready) : "—" }), el("small", { class: "faint", text: `aim ${pct(v.target)}` })]),
        ]),
    el("i", { class: "pl-chev", "aria-hidden": "true" }),
  ]);
  return el("article", { class: "pl-subject", id: `pl-subj-${s.id}`, style: `--subj:${colour}` }, [toggle, details]);
}

// The subject's question bank: how many tried, and the way in.
function bankRow(id, now) {
  const c = bankCounts(id, now);
  if (!c.total) return null;
  const due = c.book.due ? ` · ${c.book.due} to retry` : "";
  // Its own line class: .pl-papers-line is the papers' (and QA reads it).
  return el("div", { class: "pl-papers pl-bank" }, [
    el("p", { class: "small pl-bank-line", text: `${c.done} of ${c.total} questions tried · ${c.solved + c.strong} strong or solved${due}` }),
    el("div", { class: "pl-papers-acts" }, [el("button", { type: "button", class: "link-btn", "data-bank": id, text: "Question bank", onClick: () => openQuestionBank(id) })]),
  ]);
}

// Today: the notebook's retries, when there are any.
function notebookLine(now) {
  const due = notebookDue(now);
  if (!due) return null;
  const first = profile().subjects.find((s) => bankCounts(s.id, now).book.due);
  return el("p", { class: "pl-notebook small" }, [
    el("span", { text: `${due} ${due === 1 ? "question you missed is" : "questions you missed are"} due again.` }),
    " ",
    el("button", { type: "button", class: "link-btn", text: "Retry them", onClick: () => openQuestionBank(first.id) }),
  ]);
}

// Which subjects are open (for this visit), so a re-plan doesn't fold them.
const openSubjects = new Set();

// An other subject: its syllabus as Pan found it, to check or change.
function customRow(s) {
  const p = profile();
  const syl = p.customSyllabi?.[s.id];
  return el("div", { class: "pl-papers" }, [
    el("p", { class: "small pl-papers-line", text: syl ? foundLine(syl) : "No topics yet: planned as blocks of your own work. Pan can find its syllabus." }),
    el("div", { class: "pl-papers-acts" }, [el("button", { type: "button", class: syl ? "link-btn" : "btn btn-ghost btn-sm", "data-syllabus": s.id, text: syl ? "Check the topics" : "Ask Pan for its topics", onClick: () => openCustomSyllabus(s, syl, { board: p.board, stage: p.stage }) })]),
  ]);
}

// Papers: which ones, when, and their questions and past papers.
function paperRow(id, v, now) {
  if (!PP.papersOf(v.code).length) return null;
  const line = papersLine(v, now);
  const first = v.papers?.find((p) => PP.timedPaper(p))?.id;
  return el("div", { class: "pl-papers" }, [
    el("p", { class: "small pl-papers-line", text: line || "Which papers are you sitting, and when? Add them and the plan counts down to each one." }),
    el("div", { class: "pl-papers-acts" }, [
      el("button", { type: "button", class: line ? "link-btn" : "btn btn-ghost btn-sm", "data-papers": id, text: line ? "Papers & dates" : "Add your papers", onClick: () => openPapers(id) }),
      hasExamQuestions(id) ? el("button", { type: "button", class: "link-btn", "data-questions": id, text: "Exam-style questions", onClick: () => openExamQuestions(id) }) : null,
      first ? el("button", { type: "button", class: "link-btn", "data-pastpaper": id, text: "Past-paper marks", onClick: () => openPaperMarks(id, first) }) : null,
    ]),
  ]);
}

// Each subject's check-in: offered until it's done, then a summary and a
// way to redo it.
function checkInLine(id, v) {
  const done = D.checkedIn(v.list, v.states);
  return el("div", { class: `pl-checkin${done ? "" : " todo"}` }, [
    el("span", { class: "small", text: done ? checkInSummary(v) : "Not checked in yet: the plan is guessing." }),
    el("button", { type: "button", class: done ? "link-btn" : "btn btn-ghost btn-sm", "data-checkin": id, text: done ? "Redo check-in" : "Check in", onClick: () => openCheckIn(id) }),
  ]);
}

// Until every subject is checked in, a card at the top offers to do them
// all in one go. "Not now" hides it for this visit.
let checkInLater = false;
function checkInCard() {
  if (checkInLater || store.progressMissing) return null;
  const todo = uncheckedSubjects();
  if (!todo.length) return null;
  const first = profile().subjects.length === todo.length;
  return el("section", { class: "pl-checkin-card", id: "plan-checkin", "aria-labelledby": "pl-ci-h" }, [
    el("div", {}, [
      el("h2", { id: "pl-ci-h", class: "pl-checkin-h", text: first ? "Tell your plan where you are" : `${todo.length} subject${todo.length > 1 ? "s" : ""} still to check in` }),
      el("p", { class: "faint small", text: "About two minutes a subject: any marks so far, then how it's going (all at once, or chapter by chapter if you like). The plan gives weak and untaught chapters the time." }),
    ]),
    el("div", { class: "pl-checkin-acts" }, [
      el("button", { type: "button", class: "btn btn-primary", id: "plan-checkin-start", text: todo.length > 1 ? `Check in on ${todo.length} subjects` : `Check in on ${nameOf(todo[0].id)}`, onClick: () => openCheckIn(todo[0].id, { then: todo.slice(1).map((x) => x.id) }) }),
      el("button", { type: "button", class: "btn btn-quiet", id: "plan-checkin-later", text: "Not now", onClick: () => { checkInLater = true; render(); } }),
    ]),
  ]);
}

function subjects(now) {
  const p = profile();
  const views = p.subjects.map((s) => [s, subjectView(s, now)]);
  return el("section", { class: "pl-subjects-wrap", "aria-labelledby": "pl-subj-h" }, [
    el("div", { class: "pl-row-head" }, [
      el("h2", { id: "pl-subj-h", class: "pl-h", text: "Your subjects" }),
      el("span", { class: "pl-legend faint small" }, [el("i", { class: "pl-topic" }), " not started ", el("i", { class: "pl-topic met", style: "--m:.85" }), " known ", el("i", { class: "pl-topic met due", style: "--m:.6" }), " review due"]),
    ]),
    el("div", { class: "pl-subjects" }, views.map(([s, v]) => subjectCard(s, now, v))),
  ]);
}

function results() {
  const list = store.results.slice(0, 8);
  return el("section", { class: "pl-results", "aria-labelledby": "pl-res-h" }, [
    el("div", { class: "pl-row-head" }, [
      el("h2", { id: "pl-res-h", class: "pl-h", text: "Results" }),
      el("button", { type: "button", class: "btn btn-quiet btn-sm", id: "plan-add-result", text: "Add a result", onClick: resultSheet, disabled: store.progressMissing || null }),
    ]),
    list.length
      ? el(
          "ul",
          { class: "pl-res-list" },
          list.map((r) =>
            el("li", { style: `--subj:${colourOf(r.subject)}` }, [
              el("i", { class: "pl-dot", "aria-hidden": "true" }),
              el("span", {}, [el("b", { text: r.title }), el("small", { class: "faint", text: ` ${nameOf(r.subject)} · ${shortDate(r.taken_on)}` })]),
              el("span", { class: "num", text: `${Number(r.score)}/${Number(r.out_of)} · ${pct(r.score / r.out_of)}` }),
            ])
          )
        )
      : el("p", { class: "faint small", text: "Tests, mocks, past papers: add the mark and the plan leans towards what it shows." }),
  ]);
}

// A block's progress, to tell a block that was done from one moved away.
function progressSig(key) {
  const [subject, topic] = key.split("~");
  const t = stateOf(subject, topic);
  return t ? [t.minutes || 0, t.n || 0, t.covered || 0, t.S ?? ""].join("|") : "";
}

// The first drawing after Plan opens arrives (parts rise, rings fill); a
// redraw because something changed doesn't arrive again: only what changed
// moves (plan-motion.js). Redraws in the first moments, as data comes in,
// still count as the arrival.
const ARRIVAL_MS = 1500;
let arrivedAt = 0;
// A change made in a sheet (a quick check saved, a block skipped) redraws
// Plan behind it; the motion waits for the sheet to close, so it is seen.
let pending = null;
// Each of today's blocks' progress as it was when drawn: by the time Plan
// redraws, the store already holds the new progress, so "before" must be
// remembered, not read.
let drawnSigs = new Map();
const sigWhenDrawn = (key) => drawnSigs.get(key) ?? progressSig(key);
function render() {
  if (!root) return;
  const before = pending || (body.childElementCount ? snapshot(body, sigWhenDrawn) : null);
  draw();
  drawnSigs = new Map([...body.querySelectorAll(".pl-day.today .sl-task[data-key]")].map((n) => [n.dataset.key, progressSig(n.dataset.key)]));
  const now = Date.now();
  if (!arrivedAt) arrivedAt = now;
  body.classList.toggle("pl-calm", now - arrivedAt > ARRIVAL_MS);
  const sheet = document.querySelector("dialog[open]");
  if (sheet && before) {
    if (!pending) sheet.addEventListener("close", () => {
      const was = pending;
      pending = null;
      if (was && root?.isConnected) play(body, was, progressSig);
    }, { once: true });
    pending = before;
    return;
  }
  pending = null;
  play(body, before, progressSig);
}

function draw() {
  if (!hasPlan()) {
    body.replaceChildren(emptyState("No plan yet.", "Answer a few questions about your subjects and your week, and Panalo plans it for you."), el("p", {}, [el("a", { class: "btn btn-primary", href: "#/settings", text: "Set up my plan" })]));
    return;
  }
  if (!banksReady()) {
    body.replaceChildren(el("p", { class: "faint", text: "Planning your week…" }));
    loadBanks();
    return;
  }
  const now = Date.now();
  const plan = currentPlan({ now });
  const cap = weekCapacity(profile());
  const total = cap.reduce((n, d) => n + d.planned, 0);
  const light = cap.find((d) => d.light);
  const shortSleep = cap.some((d) => d.shortSleep);
  const fitted = profile().boarding && cap.some((d) => d.fixed) ? "all of your prep and study times" : `school${profile().tuitionHours ? ", tuition" : ""} and sleep`;
  const summary = el("p", { class: "s-sub pl-summary", title: `A fifth of your free time is kept free${light ? `, and ${new Date(2026, 0, 4 + light.day).toLocaleDateString(undefined, { weekday: "long" })} is lighter` : ""}.` }, [
    `About ${formatMinutes(total)} a week, around ${fitted}. `,
    el("a", { href: "#/settings", class: "faint", text: "Change my answers" }),
  ]);
  // Customize: tell Pan, or set it yourself; and what's already changed.
  const own = R.describe(planRules(now), { nameOf, now });
  // Busy today (a function, a trip, a bad day)? One tap takes it off;
  // the rest of the week re-plans around it.
  // Undo only what this button did: a day already off by a weekly rule
  // ("Sundays off") is off anyway, so there's nothing to tap.
  const todayKey = R.dateKey(now);
  const rules = planRules(now);
  const takenOff = !!rules.dates?.[todayKey]?.off;
  const offAnyway = !takenOff && R.dayRule(rules, now).off;
  const busyBtn = offAnyway
    ? null
    : el("button", {
        type: "button",
        class: "btn btn-quiet btn-sm",
        id: "plan-busy-today",
        text: takenOff ? "Today's off · undo" : "Busy today? Take it off",
        onClick: async () => {
          const { error } = await changePlan([takenOff ? { op: "date_clear", date: todayKey } : { op: "date_off", date: todayKey }]);
          if (error) return reportError(error, "Couldn't change the plan. Try again.");
          showToast(takenOff ? "Today's back in the plan" : "Today's off. The week has re-planned around it.");
        },
      });
  const wk = week(plan);
  const custom = el("div", { class: "pl-custom" }, [
    el("button", { type: "button", class: "btn btn-ghost", id: "plan-customize", text: "Change the plan", title: "Customize it, or tell Pan in a sentence", onClick: () => openCustomize() }),
    busyBtn,
    own.length ? el("p", { class: "pl-own faint", id: "plan-own" }, [el("b", { text: "Your changes: " }), own.map((l) => l.text).join(" · ")]) : null,
    weekendRow(now),
    missedYesterday(now) ? el("p", { class: "pl-replanned", id: "plan-replanned", text: `Yesterday didn't go to plan, and that's okay: the week has re-planned around it. ${missedLine(now)}` }) : null,
  ]);
  body.replaceChildren(
    ...[
      el("div", { class: "pl-top" }, [summary, custom]),
      shortSleep ? el("p", { class: "pl-note", text: "Your bedtime leaves under 8 hours of sleep, so your plan stops 8 hours before you wake. Teenagers need 8 to 10." }) : null,
      store.progressMissing ? el("p", { class: "pl-note", text: "This Panalo can't save progress yet (supabase-phase30.sql). The plan shows, but checks won't be kept." }) : null,
      el("div", { class: "pl-lead" }, [hero(plan), weekCard(plan, total)]),
      ...tabbed({
        today: [wk.list],
        subjects: [subjects(now)],
        results: [results()],
        days: [wk.days],
      }),
    ].filter(Boolean)
  );
}

// The plan in four parts, one at a time, so a phone isn't four screens
// long: Today (what's next and today's sessions), Subjects, Results and
// Other days (the rest of the week). The part chosen stays chosen on this device.
const TAB_KEY = "panalo.plan.tab";
const TABS = [
  ["today", "Today"],
  ["subjects", "Subjects"],
  ["results", "Results"],
  ["days", "Other days"],
];
function tabNow() {
  try {
    const t = localStorage.getItem(TAB_KEY);
    return TABS.some(([id]) => id === t) ? t : "today";
  } catch {
    return "today";
  }
}
function tabbed(parts) {
  const current = tabNow();
  const panels = TABS.map(([id]) => el("div", { class: "pl-panel", id: `pl-panel-${id}`, role: "tabpanel", "aria-labelledby": `pl-tab-${id}`, hidden: id === current ? null : "" }, parts[id].filter(Boolean)));
  const pick = (id, focus = false) => {
    try {
      localStorage.setItem(TAB_KEY, id);
    } catch {
      /* private window: chosen for this visit */
    }
    for (const b of bar.querySelectorAll(".pl-tab")) {
      const on = b.dataset.tab === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
    for (const p of panels) {
      p.hidden = p.id !== `pl-panel-${id}`;
      p.classList.toggle("pl-fresh", !p.hidden);
    }
    moveInk();
  };
  // A pill that slides to the chosen tab (the owner, 11 Dec 2026: "work
  // on some animations").
  const ink = el("span", { class: "pl-tab-ink", "aria-hidden": "true" });
  const moveInk = () => {
    const on = bar.querySelector('[aria-selected="true"]');
    if (!on || !on.offsetWidth) return;
    ink.style.setProperty("--x", `${on.offsetLeft}px`);
    ink.style.setProperty("--w", `${on.offsetWidth}px`);
    bar.classList.add("has-ink");
  };
  const bar = el(
    "div",
    { class: "pl-tabs", role: "tablist", "aria-label": "Your plan" },
    TABS.map(([id, label]) => el("button", { type: "button", role: "tab", class: "pl-tab", id: `pl-tab-${id}`, "data-tab": id, "aria-controls": `pl-panel-${id}`, "aria-selected": String(id === current), tabIndex: id === current ? 0 : -1, text: label, onClick: () => pick(id) }))
  );
  bar.prepend(ink);
  // Fonts and looks change a tab's width: follow every tab, not only the bar.
  if (typeof ResizeObserver === "function") {
    const watch = new ResizeObserver(moveInk);
    for (const n of [bar, ...bar.querySelectorAll(".pl-tab")]) watch.observe(n);
  }
  // Arrow keys move along the tabs, as a tab list should.
  bar.addEventListener("keydown", (e) => {
    const k = TABS.findIndex(([id]) => id === tabNow());
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    pick(TABS[(k + step + TABS.length) % TABS.length][0], true);
  });
  return [bar, ...panels];
}

// ---- Sheets ------------------------------------------------------------------------------

function topicSheet(subject, tp) {
  const t = stateOf(subject, tp.id);
  const now = Date.now();
  const v = subjectView(profile().subjects.find((s) => s.id === subject), now);
  const met = !(t.n === 0 && t.covered === 0 && t.minutes === 0);
  const due = L.dueAt(t, { examAt: v.examAt, now });
  const rows = [
    ["Known", met ? pct(L.mastery(t)) : "not checked yet"],
    ["Covered", pct(t.covered)],
    ["Time on it", t.minutes ? formatMinutes(t.minutes) : "none yet"],
    ["Next review", due ? (due <= now ? "due now" : shortDate(new Date(due).toISOString())) : "after it's covered"],
  ];
  const kind = !met ? "check" : t.covered < 1 ? "learn" : due && due <= now ? "review" : "practice";
  const block = { kind, subject, topic: tp.id, minutes: P.KINDS[kind].minutes };
  const sheet = openSheet({
    title: tp.name,
    lead: `${nameOf(subject)}${tp.stage ? ` · ${tp.stage === "as" ? "AS" : "A2"}` : ""}`,
    form: false,
    body: [el("dl", { class: "pl-facts" }, rows.flatMap(([k, val]) => [el("dt", { text: k }), el("dd", { text: val })]))],
    actions: [
      t.covered < 1 && !store.progressMissing
        ? {
            label: "Covered at school",
            kind: "btn-quiet",
            onClick: async () => {
              const next = L.review({ ...t, covered: 1 }, 2, Date.now());
              const { error } = await saveTopic(subject, tp.id, next);
              if (error) return reportError(error), false;
              showToast("Marked as covered. A short review is planned.", "success");
            },
          }
        : null,
      { label: `${P.KINDS[kind].label} · ${block.minutes} min`, kind: "btn-primary", onClick: () => { sheet.close(); startBlock(block); return false; } },
    ].filter(Boolean),
  });
}

function resultSheet() {
  const p = profile();
  const subject = el("select", { class: "input", id: "res-subject" }, p.subjects.map((s) => el("option", { value: s.id, text: nameOf(s.id) })));
  const title = el("input", { type: "text", class: "input", id: "res-title", maxlength: "80", placeholder: "Mock, Paper 4" });
  const date = el("input", { type: "date", class: "input", id: "res-date", value: new Date().toLocaleDateString("en-CA"), max: new Date().toLocaleDateString("en-CA") });
  const score = el("input", { type: "number", class: "input", id: "res-score", min: "0", step: "0.5", inputmode: "decimal" });
  const outOf = el("input", { type: "number", class: "input", id: "res-out", min: "1", step: "0.5", inputmode: "decimal", value: "100" });
  const topicsBox = el("fieldset", { class: "res-topics" });
  const drawTopics = () => {
    const v = subjectView(p.subjects.find((s) => s.id === subject.value), Date.now());
    topicsBox.replaceChildren(
      el("legend", { text: "Which topics did it cover? Leave empty for the whole course." }),
      ...(v.own ? [] : v.list.map((tp) => el("label", { class: "res-topic" }, [el("input", { type: "checkbox", value: tp.id }), el("span", { text: tp.name })])))
    );
  };
  subject.addEventListener("change", drawTopics);
  drawTopics();
  openSheet({
    title: "Add a result",
    lead: "The mark pulls those topics towards it, so the plan spends time where marks were lost.",
    body: [field("Subject", subject), field("What was it", title), el("div", { class: "res-row" }, [field("Date", date), field("Score", score), field("Out of", outOf)]), topicsBox],
    actions: [
      { label: "Cancel", kind: "btn-quiet" },
      {
        label: "Add",
        kind: "btn-primary",
        submit: true,
        onClick: async (btn) => {
          const s = Number(score.value);
          const o = Number(outOf.value);
          if (!title.value.trim()) return showToast("Give it a name, like “Mock, Paper 4”."), title.focus(), false;
          if (!(o > 0 && o <= 1000) || !(s >= 0 && s <= o)) return showToast("The score should be between 0 and the total."), score.focus(), false;
          btn.disabled = true;
          const topics = [...topicsBox.querySelectorAll("input:checked")].map((x) => x.value).slice(0, 60);
          const { error } = await addResult({ subject: subject.value, title: title.value.trim().slice(0, 80), takenOn: date.value, score: s, outOf: o, topics });
          btn.disabled = false;
          if (error) return reportError(error, "Couldn't save that result."), false;
          // A word for the mark, once the sheet has gone (cheer.js).
          const said = { score: s, outOf: o, title: title.value.trim().slice(0, 80), colour: colourOf(subject.value) };
          setTimeout(() => cheerResult(said), 260);
        },
      },
    ],
  });
}

// "Not sure what to do?": three cards from today's plan. Left is "not
// now", start begins after a three-second count you can stop. The
// planner picks; the student chooses. No spinning, no chance.
function deck(cards) {
  let i = 0;
  let timer = null;
  const stage = el("div", { class: "deck-stage" });
  const sheet = openSheet({ title: "Pick one", lead: "Today's three best options.", form: false, body: [stage], onClose: () => clearInterval(timer) });
  sheet.dialog.classList.add("deck-sheet");
  const draw = () => {
    clearInterval(timer);
    const b = cards[i];
    const peek = cards.slice(i + 1, i + 3);
    stage.replaceChildren(
      el("div", { class: "deck" }, [
        ...peek.reverse().map((c, k) => el("div", { class: "deck-card peek", style: `--subj:${colourOf(c.subject)};--k:${peek.length - k}`, "aria-hidden": "true" })),
        el("div", { class: "deck-card", style: `--subj:${colourOf(b.subject)}` }, [
          el("span", { class: "deck-kind", text: `${P.blockTask(b)} · ${b.minutes} min` }),
          el("b", { class: "deck-title", text: P.blockTitle(b) }),
          el("span", { class: "faint", text: b.own ? P.KINDS[b.kind].verb : b.subjectName }),
        ]),
      ]),
      el("div", { class: "deck-go" }, [
        el("button", { type: "button", class: "btn btn-quiet", id: "deck-skip", text: i + 1 < cards.length ? "Not now" : "Back to the first", onClick: () => { i = (i + 1) % cards.length; draw(); } }),
        el("button", { type: "button", class: "btn btn-primary", id: "deck-pick", text: "This one", onClick: () => count(b) }),
      ])
    );
  };
  const count = (b) => {
    let left = 3;
    const bar = el("span", { class: "deck-bar", style: `--subj:${colourOf(b.subject)}` }, [el("i")]);
    const label = el("b", { class: "num", text: `Starting in ${left}…` });
    stage.replaceChildren(
      el("div", { class: "deck-count", role: "status" }, [label, bar]),
      el("div", { class: "deck-go" }, [
        el("button", { type: "button", class: "btn btn-quiet", id: "deck-cancel", text: "Cancel", onClick: draw }),
        el("button", { type: "button", class: "btn btn-primary", id: "deck-now", text: "Start now", onClick: go }),
      ])
    );
    if (!reducedMotion()) requestAnimationFrame(() => bar.classList.add("run"));
    timer = setInterval(() => {
      left -= 1;
      if (left <= 0) return go();
      label.textContent = `Starting in ${left}…`;
    }, 1000);
    function go() {
      clearInterval(timer);
      sheet.close();
      startBlock(b);
    }
  };
  draw();
}

// ---- Surface -----------------------------------------------------------------------------

export function mount(section) {
  root = el("div", { class: "plan" });
  body = el("div", { class: "plan-body" });
  root.append(el("div", { class: "s-head" }, [el("div", {}, [el("p", { class: "kicker toned tone-focus", text: "Your plan" }), el("h1", { text: "This week" })])]), body);
  section.append(root);
  unsubs.push(redrawOn(root, render));
}

export function show() {
  arrivedAt = 0;
  loadBanks();
  onArt(render);
  render();
}

export function hide() {}

export function destroy() {
  unsubs.forEach((u) => u());
  unsubs = [];
  root = null;
}
