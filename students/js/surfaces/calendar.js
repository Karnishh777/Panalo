// Calendar: your timetable, deadlines and plans.
//
// Two views. The day view is the orbit again, with an agenda beside it.
// The week view is deliberately conventional -- a timetable grid -- because
// planning a week is a job people already know how to do on a grid, and
// "creative" would only get in the way. Classes repeat weekly; tasks with a
// due date appear as deadlines automatically.
import { el, openSheet, confirmSheet, showToast, chipGroup, reportError, toLocalInput, longDate } from "../ui.js";
import { store, api, redrawOn } from "../store.js";
import { dayOrbit } from "../dayorbit.js";
import { occurrencesOnDay, occurrencesBetween, tasksAsDeadlines, EVENT_KINDS, countdowns } from "../model/timeline.js";
import { parseQuickAdd } from "../model/quick-add.js";
import { toIcs } from "../model/ics.js";
import { planEvents, loadBanks, hasPlan } from "../planner.js";
import { blockTitle, blockTask } from "../model/plan.js";
import { startOfDay, startOfWeek, addDays, clockTime, sameDay, formatMinutes, DAY, HOUR, isClock12, hourLabel } from "../model/time.js";

let root;
let day = startOfDay(new Date());
let view = "day";
let bodyEl;
let titleEl;
let countEl;
let unsubs = [];
let navigate;

// The calendar's entries: your own, tasks with a due date, and the plan's
// study sessions and paper dates (model/plan-events.js), worked out once a
// draw.
let cached = null;
function events() {
  cached ??= [...store.events, ...tasksAsDeadlines(store.tasks), ...planEvents()];
  return cached;
}

// Where an entry leads: a task to Study, the plan's own to Plan, yours to
// its editor.
function pick(ev) {
  if (ev._task) return navigate("study");
  if (ev._plan || ev._paper) return navigate("plan");
  return openEvent(ev);
}

function tone(kind) {
  return `tone-${EVENT_KINDS[kind]?.tone || "time"}`;
}

function occLine(o, { showDay = false } = {}) {
  const ev = o.event;
  const time = ev.kind === "deadline" ? `due ${clockTime(o.start)}` : `${clockTime(o.start)}${o.end > o.start ? `–${clockTime(o.end)}` : ""}`;
  return el(
    "li",
    { class: `agenda-item ${tone(ev.kind)}` },
    [
      el("span", { class: "agenda-time num", text: showDay ? `${o.start.toLocaleDateString(undefined, { weekday: "short" })} ${time}` : time }),
      el("button", { type: "button", class: `agenda-body${ev._plan ? " from-plan" : ""}`, onClick: () => pick(ev) }, [
        el("b", { text: ev.title }),
        el("span", { class: "muted" }, [el("span", { class: "tag", text: ev._plan ? "Plan" : EVENT_KINDS[ev.kind]?.label }), ev.repeat_weekly ? " · every week" : "", ev.location ? ` · ${ev.location}` : "", ev._task ? " · from your tasks" : "", ev._paper ? " · from your papers" : ""]),
        ev._plan ? el("ul", { class: "agenda-blocks" }, ev._plan.blocks.map((b) => el("li", { text: [blockTitle(b), blockTask(b), `${b.minutes} min`].filter(Boolean).join(" · ") }))) : null,
      ]),
    ]
  );
}

function renderDay() {
  const occ = occurrencesOnDay(events(), day);
  const dayStart = day.getTime();
  const focus = store.sessions.filter((s) => Date.parse(s.started_at) >= dayStart && Date.parse(s.started_at) < dayStart + DAY);
  const focused = focus.reduce((n, s) => n + s.focused_minutes, 0);
  bodyEl.replaceChildren(
    el("div", { class: "cal-day" }, [
      el("div", { class: "cal-orbit" }, [dayOrbit({ day, events: events(), sessions: store.sessions, tasks: store.tasks, onPick: (o) => pick(o.event) })]),
      el("div", { class: "cal-agenda" }, [
        el("section", { class: "panel tone-time" }, [
          el("div", { class: "panel-head" }, [el("h2", { text: sameDay(day, Date.now()) ? "Today" : day.toLocaleDateString(undefined, { weekday: "long" }) }), el("button", { type: "button", class: "link-btn", text: "Add", onClick: () => openEvent(null) })]),
          occ.length
            ? el("ul", { class: "agenda" }, occ.map((o) => occLine(o)))
            : el("div", { class: "cal-empty" }, [
                el("p", { class: "cal-empty-lead", text: hasPlan() ? "Nothing planned on this day: a rest from the plan. Add classes, tests and plans here." : "No classes or events on this day yet. Add classes, tests and plans here; once you have a plan, its study sessions appear here too." }),
                el("div", { class: "quick-add" }, Object.entries(EVENT_KINDS).map(([k, v]) =>
                  el("button", { type: "button", class: `quick-chip tone-${v.tone}`, onClick: () => openEvent(null, k) }, [el("i", { "aria-hidden": "true" }), el("span", { text: v.label })]))),
                el("p", { class: "faint", text: "Classes can repeat every week — add your timetable once and it fills every orbit." }),
              ]),
        ]),
        el("section", { class: "panel tone-focus" }, [
          el("div", { class: "panel-head" }, [el("h2", { text: "Focus done" })]),
          focus.length
            ? el("ul", { class: "log" }, focus.map((s) => el("li", {}, [el("span", { class: "t", text: clockTime(s.started_at) }), el("span", { text: `${formatMinutes(s.focused_minutes)}${s.subject ? ` · ${s.subject}` : ""}` })])))
            : el("p", { class: "faint", text: "No focus sessions on this day." }),
          focus.length ? el("p", { class: "muted", text: `${formatMinutes(focused)} in total.` }) : null,
        ]),
      ]),
    ])
  );
}

function renderWeek() {
  const start = startOfWeek(day);
  const end = addDays(start, 7);
  const occ = occurrencesBetween(events(), start, end);
  // Show 8:00–20:00, widened to fit anything outside it.
  let first = 8;
  let last = 20;
  for (const o of occ) {
    first = Math.min(first, o.start.getHours());
    last = Math.max(last, Math.min(24, o.end.getHours() + (o.end.getMinutes() ? 1 : 0)));
  }
  const hours = last - first;
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const grid = el("div", { class: "week-grid", style: `--hours:${hours}` }, [
    el("div", { class: "week-hours", "aria-hidden": "true" }, Array.from({ length: hours }, (_, i) => el("span", { text: isClock12() ? hourLabel(first + i) : `${String(first + i).padStart(2, "0")}:00` }))),
    ...days.map((d) => {
      const col = el("div", { class: `week-col${sameDay(d, Date.now()) ? " today" : ""}` }, [
        el("button", { type: "button", class: "week-day", onClick: () => { day = startOfDay(d); setView("day"); } }, [el("span", { text: d.toLocaleDateString(undefined, { weekday: "short" }) }), el("b", { class: "num", text: String(d.getDate()) })]),
      ]);
      const lane = el("div", { class: "week-lane" });
      for (const o of occ.filter((x) => sameDay(x.start, d))) {
        const top = ((o.start.getHours() + o.start.getMinutes() / 60 - first) / hours) * 100;
        const h = Math.max(((o.end - o.start) / HOUR / hours) * 100, 3.2);
        lane.append(
          el("button", { type: "button", class: `week-ev ${tone(o.event.kind)}${o.event.kind === "deadline" ? " point" : ""}${o.event._plan ? " plan" : ""}`, style: `top:${top}%;height:${h}%`, title: `${o.event.title} · ${clockTime(o.start)}`, onClick: () => pick(o.event) }, [el("b", { text: o.event.title }), el("span", { text: clockTime(o.start) })])
        );
      }
      if (sameDay(d, Date.now())) {
        const n = new Date();
        const top = ((n.getHours() + n.getMinutes() / 60 - first) / hours) * 100;
        if (top >= 0 && top <= 100) lane.append(el("i", { class: "week-now", style: `top:${top}%`, "aria-hidden": "true" }));
      }
      col.append(lane);
      return col;
    }),
  ]);
  // On phones the grid becomes a list, grouped by day.
  const list = el(
    "div",
    { class: "week-list" },
    days.map((d) => {
      const items = occ.filter((x) => sameDay(x.start, d));
      return el("section", { class: "week-list-day" }, [el("h3", { text: longDate(d) }), items.length ? el("ul", { class: "agenda" }, items.map((o) => occLine(o))) : el("p", { class: "faint", text: "Free." })]);
    })
  );
  bodyEl.replaceChildren(grid, list);
}

// The month: a grid of days, each with a dot per entry in its colour, and a
// thin line under days you focused. A day opens its day view.
function renderMonth() {
  const first = new Date(day.getFullYear(), day.getMonth(), 1);
  const start = startOfWeek(first);
  const end = addDays(start, 42);
  const occ = occurrencesBetween(events(), start, end);
  const focusBy = new Map();
  for (const s of store.sessions) {
    const k = startOfDay(new Date(s.started_at)).getTime();
    focusBy.set(k, (focusBy.get(k) || 0) + (s.focused_minutes || 0));
  }
  const names = Array.from({ length: 7 }, (_, i) => addDays(start, i).toLocaleDateString(undefined, { weekday: "short" }));
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = addDays(start, i);
    const items = occ.filter((o) => sameDay(o.start, d));
    const inMonth = d.getMonth() === day.getMonth();
    const focus = focusBy.get(startOfDay(d).getTime()) || 0;
    const label = `${longDate(d)}: ${items.length ? items.map((o) => o.event.title).join(", ") : "nothing planned"}${focus ? `, ${formatMinutes(focus)} of focus` : ""}`;
    return el("button", { type: "button", class: `month-day${inMonth ? "" : " out"}${sameDay(d, Date.now()) ? " today" : ""}${sameDay(d, day) ? " picked" : ""}`, "aria-label": label, onClick: () => { day = startOfDay(d); setView("day"); } }, [
      el("b", { class: "num", text: String(d.getDate()) }),
      el("span", { class: "month-dots", "aria-hidden": "true" }, [
        ...items.slice(0, 4).map((o) => el("i", { class: `${tone(o.event.kind)}${o.event._plan ? " plan" : ""}`, title: o.event.title })),
        items.length > 4 ? el("small", { text: `+${items.length - 4}` }) : null,
      ]),
      items[0] ? el("span", { class: "month-first", "aria-hidden": "true", text: items[0].event.title }) : null,
      focus ? el("i", { class: "month-focus", "aria-hidden": "true", style: `--f:${Math.min(1, focus / 120)}` }) : null,
    ]);
  });
  bodyEl.replaceChildren(el("div", { class: "month" }, [el("div", { class: "month-head", "aria-hidden": "true" }, names.map((n) => el("span", { text: n }))), el("div", { class: "month-grid" }, cells)]));
}

// Your calendar, to take elsewhere.
function downloadIcs() {
  const blob = new Blob([toIcs(store.events, store.tasks)], { type: "text/calendar;charset=utf-8" });
  const a = el("a", { href: URL.createObjectURL(blob), download: "panalo-calendar.ics" });
  document.body.append(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1000);
  showToast("Calendar saved. Open the file with Google Calendar, Apple Calendar or Outlook.", "success");
}

// Exams ahead, as a row of countdowns above everything.
function renderCountdowns() {
  const cd = countdowns(store.events, Date.now(), 90).slice(0, 4);
  countEl.hidden = !cd.length;
  countEl.replaceChildren(
    ...cd.map((c) =>
      el("button", { type: "button", class: "countdown tone-drift", onClick: () => openEvent(c.event) }, [
        el("b", { class: "num", text: c.days === 0 ? "Today" : String(c.days) }),
        el("span", { class: "countdown-unit faint", text: c.days === 0 ? "" : c.days === 1 ? "day" : "days" }),
        el("span", { class: "countdown-title", text: c.title }),
      ])
    )
  );
}

function render() {
  if (!bodyEl) return;
  cached = null;
  renderCountdowns();
  titleEl.textContent = view === "day" ? longDate(day) : view === "month" ? day.toLocaleDateString(undefined, { month: "long", year: "numeric" }) : `Week of ${startOfWeek(day).toLocaleDateString(undefined, { day: "numeric", month: "long" })}`;
  if (view === "day") renderDay();
  else if (view === "month") renderMonth();
  else renderWeek();
}

function setView(v) {
  view = v;
  root.querySelectorAll("[data-view-btn]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.viewBtn === v)));
  render();
}

function step(n) {
  if (view === "month") day = new Date(day.getFullYear(), day.getMonth() + n, 1);
  else day = startOfDay(addDays(day, view === "week" ? 7 * n : n));
  render();
}

// `draft` (from quick add) fills the form for a new entry.
function openEvent(ev, presetKind = null, draft = null) {
  const editing = !!ev;
  let kind = ev?.kind || draft?.kind || presetKind || "class";
  const start = ev ? new Date(ev.starts_at) : draft ? new Date(draft.start) : (() => {
    const d = new Date(day);
    const now = new Date();
    d.setHours(sameDay(day, now) ? Math.min(22, now.getHours() + 1) : 9, 0, 0, 0);
    return d;
  })();
  const end = ev?.ends_at ? new Date(ev.ends_at) : draft?.end ? new Date(draft.end) : new Date(start.getTime() + HOUR);
  const title = el("input", { type: "text", maxlength: "120", value: ev?.title || draft?.title || "", placeholder: "e.g. Physics — Lab 2" });
  const date = el("input", { type: "date", value: toLocalInput(start, "date") });
  const from = el("input", { type: "time", value: toLocalInput(start, "time") });
  const to = el("input", { type: "time", value: toLocalInput(end, "time") });
  const repeat = el("input", { type: "checkbox" });
  repeat.checked = ev ? !!ev.repeat_weekly : draft ? !!draft.repeat_weekly : true;
  const location = el("input", { type: "text", maxlength: "80", value: ev?.location || "", placeholder: "Room, building or link (optional)" });
  const toField = el("label", { class: "field" }, [el("span", { text: "Ends" }), to]);
  const repeatRow = el("label", { class: "check" }, [repeat, el("span", { text: "Every week — part of my timetable" })]);
  const sync = () => {
    toField.hidden = kind === "deadline";
    repeatRow.hidden = kind === "deadline";
  };
  const kinds = chipGroup({
    label: "Kind",
    value: kind,
    options: Object.entries(EVENT_KINDS).map(([id, k]) => ({ id, label: k.label })),
    toneOf: (id) => tone(id),
    onChange: (v) => {
      kind = v;
      if (!editing) repeat.checked = v === "class";
      sync();
    },
  });
  sync();
  const actions = [{ label: "Cancel", kind: "btn-quiet" }];
  if (editing) {
    actions.unshift({
      label: "Delete",
      kind: "btn-danger",
      onClick: async () => {
        if (!(await confirmSheet({ title: `Delete “${ev.title}”?`, lead: ev.repeat_weekly ? "This removes it from every week." : undefined, confirm: "Delete", danger: true }))) return false;
        const { error } = await api.deleteEvent(ev.id);
        if (error) return reportError(error), false;
      },
    });
  }
  actions.push({
    label: editing ? "Save" : "Add",
    kind: "btn-primary",
    submit: true,
    onClick: async () => {
      if (!title.value.trim()) return showToast("Give it a title."), false;
      const s = new Date(`${date.value}T${from.value || "09:00"}`);
      if (Number.isNaN(s.getTime())) return showToast("Check the date and time."), false;
      let e = null;
      if (kind !== "deadline" && to.value) {
        e = new Date(`${date.value}T${to.value}`);
        if (e <= s) e = new Date(e.getTime() + DAY); // ends after midnight
      }
      const row = { title: title.value.trim(), kind, starts_at: s.toISOString(), ends_at: e ? e.toISOString() : null, repeat_weekly: kind !== "deadline" && repeat.checked, location: location.value.trim() || null };
      const { error } = editing ? await api.updateEvent(ev.id, row) : await api.addEvent(row);
      if (error) return reportError(error, "Couldn't save that."), false;
      day = startOfDay(s);
      render();
    },
  });
  openSheet({
    title: editing ? "Edit" : "Add to the calendar",
    lead: editing && ev.repeat_weekly ? "Changes apply to every week." : null,
    body: [
      el("label", { class: "field" }, [el("span", { text: "What" }), title]),
      el("div", { class: "field" }, [el("span", { class: "field-label", text: "Kind" }), kinds.node]),
      el("div", { class: "field-row" }, [el("label", { class: "field" }, [el("span", { text: "Day" }), date]), el("label", { class: "field" }, [el("span", { text: kind === "deadline" ? "Due at" : "Starts" }), from])]),
      toField,
      repeatRow,
      el("label", { class: "field" }, [el("span", { text: "Where" }), location]),
    ],
    actions,
  });
}

export function mount(section, ctx) {
  navigate = ctx.navigate;
  root = el("div", { class: "calendar" });
  titleEl = el("h1");
  bodyEl = el("div", { class: "cal-body" });
  countEl = el("div", { class: "countdowns", "aria-label": "Exams coming up" });

  // Quick add: type a line, see what it'll be, press Enter.
  const qInput = el("input", { type: "text", class: "input", id: "quick-add", maxlength: "160", autocomplete: "off", placeholder: "Quick add: “Physics test fri 10am”, “Maths class every mon 9-10”, “Essay due 12/10”", "aria-label": "Quick add to the calendar", "aria-describedby": "quick-add-preview" });
  const qPreview = el("p", { class: "quick-preview faint", id: "quick-add-preview", "aria-live": "polite" });
  const qDetails = el("button", { type: "button", class: "link-btn", text: "Details…", hidden: "" });
  let draft = null;
  const describe = (d) => {
    const when = d.start.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const time = d.kind === "deadline" ? (d.timed ? `due ${clockTime(d.start)}` : "end of the day") : `${clockTime(d.start)}${d.end ? `–${clockTime(d.end)}` : ""}`;
    return `${EVENT_KINDS[d.kind]?.label} · ${d.repeat_weekly ? `every ${d.start.toLocaleDateString(undefined, { weekday: "long" })}, from ${when}` : when} · ${time} — “${d.title}”`;
  };
  qInput.addEventListener("input", () => {
    draft = parseQuickAdd(qInput.value);
    qPreview.textContent = draft ? describe(draft) : "";
    qDetails.hidden = !draft;
  });
  qDetails.addEventListener("click", () => {
    if (draft) openEvent(null, null, draft);
  });
  const qForm = el("form", { class: "quick-add", novalidate: "" }, [qInput, el("button", { type: "submit", class: "btn btn-ghost btn-sm", text: "Add" }), el("div", { class: "quick-foot" }, [qPreview, qDetails])]);
  qForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    draft = parseQuickAdd(qInput.value);
    if (!draft) return showToast("Type what and when, like “Physics test Friday 10am”."), qInput.focus();
    // No time given (and not a deadline): ask, instead of guessing 9 am.
    if (!draft.timed && draft.kind !== "deadline") return openEvent(null, null, draft);
    const row = { title: draft.title, kind: draft.kind, starts_at: draft.start.toISOString(), ends_at: draft.end ? draft.end.toISOString() : null, repeat_weekly: draft.repeat_weekly, location: null };
    const { error } = await api.addEvent(row);
    if (error) return reportError(error, "Couldn't add that.");
    showToast(`Added: ${describe(draft)}`, "success");
    day = startOfDay(draft.start);
    qInput.value = "";
    qPreview.textContent = "";
    qDetails.hidden = true;
    draft = null;
    render();
  });
  root.append(
    el("div", { class: "s-head" }, [
      el("div", {}, [el("p", { class: "kicker toned tone-time", text: "Calendar" }), titleEl]),
      el("div", { class: "s-actions" }, [
        el("div", { class: "chips", role: "tablist", "aria-label": "View" }, [
          el("button", { type: "button", role: "tab", class: "chip tone-time", "data-view-btn": "day", "aria-selected": "true", text: "Day", onClick: () => setView("day") }),
          el("button", { type: "button", role: "tab", class: "chip tone-time", "data-view-btn": "week", "aria-selected": "false", text: "Week", onClick: () => setView("week") }),
          el("button", { type: "button", role: "tab", class: "chip tone-time", "data-view-btn": "month", "aria-selected": "false", text: "Month", onClick: () => setView("month") }),
        ]),
        el("div", { class: "cal-step" }, [
          el("button", { type: "button", class: "icon-btn", "aria-label": "Previous", text: "←", onClick: () => step(-1) }),
          el("button", { type: "button", class: "btn btn-quiet btn-sm", text: "Today", onClick: () => { day = startOfDay(new Date()); render(); } }),
          el("button", { type: "button", class: "icon-btn", "aria-label": "Next", text: "→", onClick: () => step(1) }),
        ]),
        el("button", { type: "button", class: "btn btn-primary btn-sm cal-add", "aria-label": "Add an event", onClick: () => openEvent(null) }, [el("span", { class: "cal-add-plus", "aria-hidden": "true", text: "+" }), el("span", { class: "cal-add-label", text: "Add" })]),
      ]),
    ]),
    qForm,
    countEl,
    bodyEl,
    el("p", { class: "cal-foot faint" }, ["Take your timetable elsewhere: ", el("button", { type: "button", class: "link-btn", id: "cal-export", text: "download it as a calendar file (.ics)", onClick: downloadIcs }), "."])
  );
  section.append(root);
  unsubs.push(redrawOn(root, render));
  if (hasPlan()) loadBanks();
  render();
}

export function show(param) {
  render();
  if (param === "add") openEvent(null);
  if (param === "quick") root.querySelector("#quick-add")?.focus();
}

export function destroy() {
  unsubs.forEach((u) => u());
  unsubs = [];
}
