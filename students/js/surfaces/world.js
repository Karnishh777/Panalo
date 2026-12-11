// World: the record you can see.
//
// The globe is the headline, but the legend is the point: each feature is
// printed next to the number that drives it, so the world is always
// readable, never a mystery score. Goals are moons; milestones are
// discoveries; things you did away from the desk are logged here.
import { el, openSheet, confirmSheet, showToast, chipGroup, reportError, emptyState } from "../ui.js";
import { store, api, redrawOn } from "../store.js";
import { createGlobe } from "../world-render.js";
import { globeDock } from "../globe-dock.js";
import { buildWorld, weatherLine, LIFE, previewLayers, blendLayers, NIGHT_FEATURES } from "../model/world-model.js";
import { reducedMotion } from "../motion.js";
import { formatMinutes, dayKey, parseDayKey } from "../model/time.js";
import { state } from "../../../src/state.js";
import { activeDays } from "../model/world-model.js";
import { monthSky, journal, MOODS, ENERGY, DONE } from "../model/daily.js";
import { openCheckin } from "../checkin.js";
import { openLifeLog } from "../life-log.js";
import { worldInput } from "../planner.js";

let root;
let legendEl;
let moonsEl;
let discEl;
let titleEl;
let subEl;
let skyEl;
let journalEl;
let journalShown = 14;
let numbersEl;
let dock = null;
let globe = null;
let unsubs = [];


function world() {
  return buildWorld(worldInput());
}

// ---- The legend shows on the globe (11 Dec 2026) ---------------------------------------
// Hover or focus a row: that feature eases up to full on the planet, with a
// line under it saying so; leave and it eases back to what you've earned.
const PEEK_MS = 520;
let baseLayers = null;
let baseMoons = [];
let shownLayers = null;
let shownNight = 0;
let peekFeature = null;
let peekFrame = 0;
let peekEl = null;

function easeTo(target, night) {
  cancelAnimationFrame(peekFrame);
  const from = shownLayers || target;
  const fromNight = shownNight;
  const put = (layers, n) => {
    shownLayers = layers;
    shownNight = n;
    globe?.setLayers(layers, baseMoons);
    globe?.setNightPeek?.(n);
  };
  if (!globe || reducedMotion()) return put(target, night);
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / PEEK_MS);
    const eased = 1 - (1 - k) ** 3;
    if (k < 1) put(blendLayers(from, target, eased), fromNight + (night - fromNight) * eased);
    else put(target, night);
    if (k < 1) peekFrame = requestAnimationFrame(step);
  };
  peekFrame = requestAnimationFrame(step);
}

function peek(feature) {
  if (!baseLayers || feature === peekFeature) return;
  peekFeature = feature;
  const target = feature ? previewLayers(baseLayers, feature) : baseLayers;
  if (peekEl) {
    peekEl.textContent = feature && target !== baseLayers ? `${feature}, at full` : "";
    peekEl.classList.toggle("on", !!peekEl.textContent);
  }
  easeTo(target, feature && NIGHT_FEATURES.has(feature) ? 1 : 0);
}

function showLayers(layers, moons) {
  baseLayers = layers;
  baseMoons = moons;
  const target = peekFeature ? previewLayers(layers, peekFeature) : layers;
  shownLayers = target;
  globe?.setLayers(target, moons);
}

// The rest of life, last 30 days: what each area did to the world.
const LIFE_EXPLAIN = {
  connect: "Time with family and friends: Earth's real cities light up at night, and arcs of light join them.",
  move: "Sport, walking, dance, yoga: the valleys come greener and the sea livelier.",
  read: "Reading for yourself: the stars around your world brighten.",
  rest: "Sleep and calm breaks: moonlight on the night side.",
  create: "Art, music, writing, code: the air glows with colour at the edge.",
  outdoors: "Time outside: the clouds part.",
  help: "Chores, helping at home, volunteering: small towns come on between the cities.",
};
function lifeRows(s) {
  return LIFE.map((a) => row(a.tone, a.feature, s.life30?.[a.id] ? formatMinutes(s.life30[a.id]) : "—", `${a.label}, last 30 days. ${LIFE_EXPLAIN[a.id]}`));
}

// One line each (what, how much); what makes it, on tap. The list was the
// longest thing in the app (the owner, 10 Dec 2026: less scrolling).
function row(tone, name, value, explain) {
  const show = () => peek(name);
  const hide = () => peek(null);
  const why = el("small", { class: "legend-why", hidden: "", text: explain });
  const btn = el("button", {
    type: "button",
    class: "legend-name",
    "aria-expanded": "false",
    onClick: () => {
      const open = why.hidden;
      why.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    },
  }, [el("b", { text: name })]);
  return el("li", { class: `legend-row ${tone}`, onPointerenter: show, onPointerleave: hide, onFocusin: show, onFocusout: hide }, [el("span", { class: "legend-swatch", "aria-hidden": "true" }), el("div", {}, [btn, why]), el("span", { class: "legend-val num", text: value })]);
}

function render() {
  const w = world();
  const s = w.stats;
  titleEl.textContent = store.student?.world_name || "Your world";
  subEl.textContent = `${s.ageDays === 0 ? "Born today" : `${s.ageDays} day${s.ageDays === 1 ? "" : "s"} old`}. Study raises its land; the rest of your life lights, greens and colours it. Every feature here is something you actually did — drag to turn it.`;
  showLayers(w.layers, w.moons);
  renderNumbers(w);

  legendEl.replaceChildren(
    row("tone-world", "Land", formatMinutes(s.studyMinutesTotal), `Study, all time: focus sessions and exam-style questions. ${landLine(w.layers.earth)} It never sinks again.`),
    row("tone-world", "Forests", s.chapters ? `${s.covered} of ${s.chapters}` : "—", "Chapters covered: green spreads over the land as your syllabus gets covered. It stays."),
    row("tone-focus", "Glowing seas", s.chapters ? `${s.known} of ${s.chapters}` : "—", "Chapters you know to your aim. The seas glow with what you know well."),
    row("tone-drift", "Aurora", `${s.marks30} marks`, "Marks earned in the last 30 days: exam-style questions you marked, and past papers."),
    row("tone-signal", "Atmosphere", `${s.papers60} paper${s.papers60 === 1 ? "" : "s"}`, "Past papers marked in the last 60 days: each one thickens the air."),
    ...lifeRows(s),
    row("tone-time", "Ring", `${s.active7} of 7 days`, w.layers.ring ? "You showed up on five or more of the last seven days." : "Appears when you show up five days out of seven: study or anything you log."),
    row("tone-signal", "Weather", s.daysSinceActive == null ? "—" : s.daysSinceActive === 0 ? "clear" : `${s.daysSinceActive} d away`, weatherLine(s))
  );

  // Moons.
  moonsEl.replaceChildren(
    ...(store.goals.length
      ? store.goals.map((g) => {
          const m = w.moons.find((x) => x.id === g.id);
          const pct = Math.round((m?.value || 0) * 100);
          return el("li", { class: `moon${m?.done ? " full" : ""}` }, [
            el("span", { class: "moon-dot", "aria-hidden": "true", style: `--p:${pct}%` }),
            el("div", { class: "moon-body" }, [
              el("b", { text: g.title }),
              el("small", { text: g.weekly_minutes ? `${formatMinutes(m.minutes)} of ${formatMinutes(g.weekly_minutes)} this week${g.subject ? ` · ${g.subject}` : ""} · resets Monday` : g.done_at ? "Done" : "A milestone — mark it done when it's done." }),
              el("span", { class: "meter", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct), "aria-label": `${g.title} progress` }, [el("i", { style: `width:${pct}%` })]),
            ]),
            !g.weekly_minutes
              ? el("button", { type: "button", class: "btn btn-ghost btn-sm", text: g.done_at ? "Undo" : "Mark done", onClick: async () => { const { error } = await api.toggleGoal(g); if (error) reportError(error); else if (!g.done_at) showToast("A moon, completed.", "success"); } })
              : null,
            el("button", {
              type: "button",
              class: "icon-btn sm",
              "aria-label": `Remove goal: ${g.title}`,
              text: "✕",
              onClick: async () => {
                if (!(await confirmSheet({ title: `Remove “${g.title}”?`, lead: "The moon goes. Your focus time and everything else stays.", confirm: "Remove", danger: true }))) return;
                const { error } = await api.deleteGoal(g.id);
                if (error) reportError(error);
              },
            }),
          ]);
        })
      : [el("li", { class: "faint" }, ["No moons yet. A goal becomes a moon that fills as you work toward it."])])
  );

  // Discoveries.
  discEl.replaceChildren(
    ...(w.discoveries.length
      ? [el("ol", { class: "log disc-log" }, w.discoveries.map((d) => el("li", {}, [el("span", { class: "t", text: new Date(d.at).toLocaleDateString(undefined, { day: "numeric", month: "short" }) }), el("div", {}, [el("b", { text: d.title }), el("p", { class: "muted", text: d.detail })])])))]
      : [el("p", { class: "faint", text: "Nothing discovered yet. Your first hour of focus is the first one." })])
  );

  if (!store.entriesMissing) {
    renderSky();
    renderJournal();
  }
}

// This month as a constellation: a star for every day, lit where you
// showed up, joined in the order you lit them. Missing days stay dark;
// nothing is lost.
function renderSky() {
  const NS = "http://www.w3.org/2000/svg";
  const days = activeDays({ sessions: store.sessions, tasks: store.tasks, logs: store.logs, results: store.results, entries: store.entries });
  const sky = monthSky(days, Date.now(), state.currentUser.id);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 60");
  svg.setAttribute("class", "month-sky");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${sky.name}: you showed up on ${sky.lit} day${sky.lit === 1 ? "" : "s"}. Each lit star is one of them.`);
  const byDay = new Map(sky.stars.map((st) => [st.day, st]));
  for (const [a, b] of sky.links) {
    const p = byDay.get(a), q = byDay.get(b);
    const line = document.createElementNS(NS, "line");
    line.setAttribute("x1", p.x); line.setAttribute("y1", p.y);
    line.setAttribute("x2", q.x); line.setAttribute("y2", q.y);
    line.setAttribute("class", "sky-link");
    svg.append(line);
  }
  for (const st of sky.stars) {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `sky-star${st.active ? " lit" : ""}${st.today ? " today" : ""}${st.future ? " future" : ""}`);
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", st.x); c.setAttribute("cy", st.y);
    c.setAttribute("r", st.active ? (0.9 * st.mag).toFixed(2) : "0.45");
    const t = document.createElementNS(NS, "title");
    t.textContent = `${st.day} ${sky.name.split(" ")[0]}${st.active ? ": you showed up" : st.future ? "" : ": a quiet day"}`;
    c.append(t);
    g.append(c);
    if (st.active || st.today) {
      const n = document.createElementNS(NS, "text");
      n.setAttribute("x", st.x);
      n.setAttribute("y", (st.y + 3.4).toFixed(1));
      n.setAttribute("class", "sky-num");
      n.textContent = String(st.day);
      g.append(n);
    }
    if (st.today) {
      const ring = document.createElementNS(NS, "circle");
      ring.setAttribute("cx", st.x); ring.setAttribute("cy", st.y);
      ring.setAttribute("r", "2.2");
      ring.setAttribute("class", "sky-today");
      g.append(ring);
    }
    svg.append(g);
  }
  skyEl.replaceChildren(
    svg,
    el("p", { class: "muted sky-caption" }, [el("b", { text: sky.name }), ` · ${sky.lit} of ${sky.stars.filter((x) => !x.future).length} days so far. A star lights for any day you focus, finish a task, log something or close the day.`])
  );
}

function renderJournal() {
  const pages = journal(store.entries);
  const label = (list, v) => list.find((x) => x.v === v)?.label;
  journalEl.replaceChildren(
    ...(pages.length
      ? [
          el(
            "ol",
            { class: "journal" },
            pages.slice(0, journalShown).map((e) =>
              el("li", { class: "page" }, [
                el("div", { class: "page-head" }, [
                  el("b", { class: "page-date", text: parseDayKey(e.day).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) }),
                  e.mood ? el("span", { class: "tag tone-drift", text: label(MOODS, e.mood) }) : null,
                  e.energy ? el("span", { class: "tag tone-focus", text: label(ENERGY, e.energy) }) : null,
                ]),
                e.intention ? el("p", { class: "page-line" }, [el("span", { class: "faint", text: "One thing: " }), e.intention, e.intention_done ? el("span", { class: "faint", text: ` — ${label(DONE, e.intention_done)?.toLowerCase()}` }) : null]) : null,
                e.learned ? el("p", { class: "page-line" }, [el("span", { class: "faint", text: "Learned: " }), e.learned]) : null,
                e.win ? el("p", { class: "page-line" }, [el("span", { class: "faint", text: "Good thing: " }), e.win]) : null,
              ])
            )
          ),
          pages.length > journalShown ? el("button", { type: "button", class: "link-btn", text: `Show older pages (${pages.length - journalShown})`, onClick: () => { journalShown += 30; renderJournal(); } }) : null,
        ].filter(Boolean)
      : [el("p", { class: "faint", text: "No pages yet. Close a day (it takes twenty seconds) and it's kept here, for you only." })])
  );
}

function openGoal() {
  let type = "weekly";
  const title = el("input", { type: "text", maxlength: "80", placeholder: "e.g. Physics revision" });
  const minutes = el("input", { type: "number", min: "15", max: "6000", value: "180" });
  const subject = el("input", { type: "text", maxlength: "40", placeholder: "Only count focus on this subject (optional)" });
  const weeklyBits = el("div", {}, [el("label", { class: "field" }, [el("span", { text: "Minutes of focus each week" }), minutes]), el("label", { class: "field" }, [el("span", { text: "Subject" }), subject])]);
  const types = chipGroup({
    label: "Kind of goal",
    value: type,
    options: [
      { id: "weekly", label: "A weekly focus target" },
      { id: "milestone", label: "A milestone" },
    ],
    onChange: (v) => {
      type = v;
      weeklyBits.hidden = v !== "weekly";
    },
    toneOf: () => "tone-world",
  });
  openSheet({
    title: "A new moon",
    lead: "Weekly targets reset every Monday — no streak to lose. Milestones are things like “finish the robotics demo”.",
    body: [types.node, el("label", { class: "field", style: "margin-top:14px" }, [el("span", { text: "Name" }), title]), weeklyBits],
    actions: [
      { label: "Cancel", kind: "btn-quiet" },
      {
        label: "Add moon",
        kind: "btn-primary",
        submit: true,
        onClick: async () => {
          if (!title.value.trim()) return showToast("Give it a name."), false;
          const row = { title: title.value.trim() };
          if (type === "weekly") {
            const m = Math.round(Number(minutes.value));
            if (!(m >= 15 && m <= 6000)) return showToast("Between 15 and 6000 minutes."), false;
            row.weekly_minutes = m;
            if (subject.value.trim()) row.subject = subject.value.trim();
          }
          const { error } = await api.addGoal(row);
          if (error) return reportError(error, "Couldn't add that goal."), false;
        },
      },
    ],
  });
}

// How much of the real Earth has risen, in words.
function landLine(rise = 0) {
  const pct = Math.round(rise * 100);
  if (pct <= 0) return "All ocean so far — your first hour of focus raises the first land, in India.";
  if (pct >= 100) return "The whole Earth has risen.";
  return `${pct}% of Earth's land has risen from the sea.`;
}

// ---- Your world in numbers ------------------------------------------------------------

function numbers(w) {
  const s = w.stats;
  const byDay = new Map();
  let longest = 0;
  for (const x of store.sessions) {
    const k = dayKey(new Date(x.started_at));
    byDay.set(k, (byDay.get(k) || 0) + (x.focused_minutes || 0));
    longest = Math.max(longest, x.focused_minutes || 0);
  }
  let best = null;
  for (const [k, m] of byDay) if (!best || m > best.m) best = { k, m };
  return [
    { v: String(s.ageDays + 1), u: s.ageDays === 0 ? "day old" : "days old", hint: "Since your world began" },
    { v: formatMinutes(s.studyMinutesTotal), u: "of study", hint: "All time" },
    { v: best ? formatMinutes(best.m) : "—", u: "best day", hint: best ? parseDayKey(best.k).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "Not yet" },
    { v: longest ? formatMinutes(longest) : "—", u: "longest session", hint: "One sitting" },
    { v: String(s.tasksDone), u: s.tasksDone === 1 ? "task finished" : "tasks finished", hint: "Lights on the night side" },
    { v: String(s.questionsDone), u: s.questionsDone === 1 ? "question marked" : "questions marked", hint: "Exam-style, by the scheme" },
    { v: String(s.papersDone), u: s.papersDone === 1 ? "past paper" : "past papers", hint: "Marked" },
    { v: String(store.goals.filter((g) => g.done_at).length), u: "moons completed", hint: "Goals reached" },
  ];
}

function renderNumbers(w) {
  if (!numbersEl) return;
  numbersEl.replaceChildren(
    ...numbers(w).map((n) => el("li", { class: "wn-stat" }, [el("b", { class: "wn-v" }, [el("span", { class: n.v.includes(" ") ? "" : "num", text: n.v })]), el("span", { class: "wn-u", text: n.u }), el("small", { class: "wn-h faint", text: n.hint })]))
  );
}

// ---- A postcard of your world ----------------------------------------------------------
// The world as it looks right now, its name, its day and its numbers, as an
// image to keep. Nothing is posted anywhere: it's a file on your device
// (or, where the device offers it, handed to its own share sheet).

async function postcard() {
  const w = world();
  const s = w.stats;
  const W = 1080;
  const H = 1350;
  const c = el("canvas", { width: String(W), height: String(H) });
  const ctx = c.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--f-display").trim() || "Georgia, serif";
  const body = css.getPropertyValue("--f-body").trim() || "system-ui, sans-serif";
  const accent = css.getPropertyValue("--world").trim() || "#9be8c6";
  // Deep space.
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 50, W * 0.5, H * 0.42, H * 0.8);
  g.addColorStop(0, "#0c1430");
  g.addColorStop(1, "#010205");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  let seed = [...(state.currentUser?.id || "panalo")].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 420; i++) {
    const b = rnd() ** 3;
    ctx.fillStyle = `rgba(235,240,255,${0.2 + b * 0.8})`;
    const r = 0.6 + b * 1.8;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The world, drawn this instant (a WebGL canvas can only be read right
  // after it draws).
  const canvas = root.querySelector(".world-globe");
  try {
    globe?.setLayers(w.layers, w.moons);
    if (canvas) {
      const size = 860;
      const ar = canvas.width / canvas.height || 1;
      const dw = ar >= 1 ? size : size * ar;
      const dh = ar >= 1 ? size / ar : size;
      ctx.drawImage(canvas, (W - dw) / 2, 120 + (size - dh) / 2, dw, dh);
    }
  } catch (e) {
    console.error(e);
  }
  // Words.
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2f5ff";
  ctx.font = `400 92px ${display}`;
  ctx.fillText(store.student?.world_name || "Your world", W / 2, 1060);
  ctx.font = `600 26px ${body}`;
  ctx.fillStyle = accent;
  ctx.fillText(`DAY ${s.ageDays + 1}`, W / 2, 1112);
  ctx.font = `400 30px ${body}`;
  ctx.fillStyle = "#c3cbe2";
  ctx.fillText(`${formatMinutes(s.studyMinutesTotal)} of study · ${s.tasksDone} ${s.tasksDone === 1 ? "light" : "lights"} · ${store.goals.length} ${store.goals.length === 1 ? "moon" : "moons"}`, W / 2, 1166);
  ctx.font = `600 20px ${body}`;
  ctx.fillStyle = "#6f7c9c";
  ctx.fillText("A WORLD MADE OF WHAT I ACTUALLY DID  ·  PANALO STUDENTS", W / 2, H - 70);

  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  if (!blob) return showToast("That postcard couldn't be made in this browser.");
  const url = URL.createObjectURL(blob);
  const name = `${(store.student?.world_name || "world").replace(/[^\w-]+/g, "-").toLowerCase()}-day-${s.ageDays + 1}.png`;
  openSheet({
    title: "A postcard of your world",
    lead: "Saved to your device only — nothing is posted.",
    form: false,
    body: [el("img", { class: "postcard-img", src: url, alt: `A postcard of ${store.student?.world_name || "your world"}, day ${s.ageDays + 1}` })],
    actions: [
      { label: "Save image", kind: "btn-primary", onClick: () => { const a = el("a", { href: url, download: name }); document.body.append(a); a.click(); a.remove(); showToast("Postcard saved.", "success"); } },
    ],
    onClose: () => setTimeout(() => URL.revokeObjectURL(url), 2000),
  });
}

function rename() {
  const input = el("input", { type: "text", maxlength: "40", value: store.student?.world_name || "" });
  openSheet({
    title: "Rename your world",
    body: [el("label", { class: "field" }, [el("span", { text: "Name" }), input])],
    actions: [
      { label: "Cancel", kind: "btn-quiet" },
      {
        label: "Save",
        kind: "btn-primary",
        submit: true,
        onClick: async () => {
          const v = input.value.trim();
          if (!v) return showToast("It needs a name."), false;
          const { error } = await api.saveStudent({ world_name: v });
          if (error) return reportError(error), false;
        },
      },
    ],
  });
}

export function mount(section) {
  root = el("div", { class: "world" });
  titleEl = el("h1");
  subEl = el("p", { class: "s-sub" });
  legendEl = el("ul", { class: "legend" });
  moonsEl = el("ul", { class: "moons" });
  discEl = el("div");
  skyEl = el("div", { class: "sky-wrap" });
  journalEl = el("div");
  const canvas = el("canvas", { class: "world-globe", tabindex: "0", role: "img", "aria-label": "Your world. Drag it, or use the arrow keys to turn and tip it. The legend lists what each feature means." });
  peekEl = el("p", { class: "world-peek", "aria-live": "polite" });
  const stage = el("div", { class: "world-stage" }, [canvas, peekEl]);
  root.append(
    el("div", { class: "s-head" }, [
      el("div", {}, [el("p", { class: "kicker toned tone-world", text: "World" }), titleEl, subEl]),
      el("div", { class: "s-actions" }, [
        el("div", { class: "s-more" }, [
          el("button", { type: "button", class: "btn btn-quiet btn-sm", text: "Rename", onClick: rename }),
          el("button", { type: "button", class: "btn btn-ghost btn-sm", id: "world-postcard", text: "Postcard", onClick: () => postcard().catch((e) => reportError(e)) }),
        ]),
        el("button", { type: "button", class: "btn btn-ghost", id: "world-log", text: "Log your day", onClick: () => openLifeLog() }),
        el("a", { class: "btn btn-primary", href: "#/plan", text: "Study" }),
      ]),
    ]),
    el("div", { class: "world-grid" }, [
      stage,
      el("section", { class: "panel tone-world", "aria-labelledby": "w-legend" }, [el("div", { class: "panel-head" }, [el("h2", { id: "w-legend", text: "What shapes it" })]), legendEl]),
    ]),
    el("section", { class: "world-numbers", "aria-label": "Your world in numbers" }, [(numbersEl = el("ul", { class: "wn-stats" }))]),
    el("div", { class: "world-lower" }, [
      el("section", { class: "panel tone-world" }, [el("div", { class: "panel-head" }, [el("h2", { text: "Moons — your goals" }), el("button", { type: "button", class: "link-btn", text: "Add a moon", onClick: openGoal })]), moonsEl]),
      el("section", { class: "panel tone-time" }, [el("div", { class: "panel-head" }, [el("h2", { text: "Discoveries" })]), discEl]),
    ])
  );
  if (!store.entriesMissing)
    root.append(
      el("div", { class: "world-days" }, [
          el("section", { class: "panel tone-time", "aria-labelledby": "w-sky" }, [el("div", { class: "panel-head" }, [el("h2", { id: "w-sky", text: "This month, in stars" })]), skyEl]),
          el("section", { class: "panel tone-drift", id: "journal", "aria-labelledby": "w-journal" }, [el("div", { class: "panel-head" }, [el("h2", { id: "w-journal", text: "Journal" }), el("button", { type: "button", class: "link-btn", text: "Close today", onClick: () => openCheckin() })]), journalEl]),
      ])
    );
  section.append(root);
  unsubs.push(redrawOn(root, render));
  render();
  // The globe builds its GPU programs (half a second on a first visit), so
  // the page shows first and the globe a frame later, fading in, rather
  // than the whole page waiting on it.
  requestAnimationFrame(() => setTimeout(() => makeGlobe(canvas, stage), 0));
}

function makeGlobe(canvas, stage) {
  if (!root?.isConnected) return;
  try {
    globe = createGlobe(canvas, { seed: state.currentUser.id, interactive: true, maxDisk: 320, onMotion: (m) => dock?.sync(m) });
    dock = globeDock(globe, { label: "Control your world" });
    stage.append(dock.node);
    stage.classList.add("globe-ready");
    render();
  } catch (e) {
    console.error(e);
    canvas.replaceWith(emptyState("Your world can't be drawn in this browser.", "Everything it would show is listed beside it."));
  }
}

export function show(param) {
  render();
  if (param === "journal") requestAnimationFrame(() => root.querySelector("#journal")?.scrollIntoView({ block: "start", behavior: "smooth" }));
}

export function destroy() {
  cancelAnimationFrame(peekFrame);
  peekFeature = null;
  shownLayers = null;
  shownNight = 0;
  unsubs.forEach((u) => u());
  unsubs = [];
  globe?.destroy();
  dock?.destroy();
  dock = null;
}
