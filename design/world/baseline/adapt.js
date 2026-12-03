// Panalo World: how the page adapts (world-remix.html). One student, one life
// mode, one point in their growth, one time of day: every block reads from that
// state and the 3D room (room3d.js) follows it. Also the practice block, the
// motivation popup, and the page's motion (GSAP). Example data; the practice
// questions are Panalo's own.
(() => {
  const P = window.Panalo;
  if (!P) return;
  const { h, room } = P;
  const gsap = window.gsap;
  const G = !!gsap && !P.still; // motion on
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (gsap) [window.ScrollTrigger, window.Flip].forEach((p) => p && gsap.registerPlugin(p));

  const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const PRACTICE_MINS = 5;
  const RESCUE_MINS = 10;
  const SHELF_BOOKS = [7, 10, 14, 20, 28];
  const ROOM_FAIL_MS = 15000;

  const GROWTH = [
    { label: "Week 1", hours: "1h 30m", books: 2, levelled: 1, wood: "Plywood", rung: 1, toNext: "3h 30m to pine", pct: 30, bulbs: 0, frames: 0 },
    { label: "Month 1", hours: "8h", books: 5, levelled: 3, wood: "Pine", rung: 2, toNext: "2h to oak", pct: 60, bulbs: 6, frames: 1 },
    { label: "Month 2", hours: "14h 20m", books: 9, levelled: 6, wood: "Oak", rung: 3, toNext: "10h 40m to walnut", pct: 29, bulbs: 10, frames: 2 },
    { label: "Month 4", hours: "31h", books: 15, levelled: 11, wood: "Walnut", rung: 4, toNext: "19h to teak", pct: 24, bulbs: 14, frames: 3 },
    { label: "Month 6", hours: "62h", books: 23, levelled: 17, wood: "Teak", rung: 5, toNext: "38h to brass", pct: 24, bulbs: 18, frames: 4 },
  ];

  const PERSONAS = {
    aarav: {
      tag: "Class 12 · JEE",
      accent: "#ff6a3d",
      exam: "JEE Main in 41 days",
      chapter: ["Chapter one", "Aarav", "Class 12 · JEE · football and cricket"],
      lede: {
        normal: "Every piece in here grew from something you **actually did**. Physics grows the desk, reading fills the shelf, the turf fills the kit corner. You never lose a piece.",
        exam: "Exam week. The room keeps score quietly so you don't have to. **Short blocks, real sleep**, one paper at a time.",
        holidays: "Holidays. Football, cricket, books and long sleeps grow this room too. **Study is one corner of it**, not the whole house.",
      },
      block: {
        normal: { title: "Physics block just ended", sub: "Current electricity · 4:00–4:50 pm", subject: "Physics", topic: "current electricity", kind: "study", mins: 50, time: "4:00 pm" },
        exam: { title: "Mock paper review just ended", sub: "JEE Main mock 6 · 7:00–8:00 pm", subject: "Mock review", topic: "mock paper 6", kind: "exam", mins: 60, time: "7:00 pm" },
        holidays: { title: "Football just ended", sub: "Turf with the team · 5:00–6:30 pm", subject: "Football", topic: "football", kind: "move", mins: 90, time: "5:00 pm" },
      },
      ticker: {
        normal: ["47 min focused today", "Desk is oak now", "Shelf hit level 3", "Football on Saturday", "Current electricity: 2 of 5", "Built by you"],
        exam: ["JEE Main in 41 days", "Short blocks win exam week", "Mock 6 reviewed", "Sleep is revision too", "One paper at a time", "Built by you"],
        holidays: ["The room rests too", "Turf at 5", "3 books this break", "Cricket on Sunday", "Long sleeps logged", "Built by you"],
      },
      pieces: {
        kit: ["Kit corner", "A football, a bat, the boots", "Grown by 3h 10m on the turf this month."],
        easel: ["Whiteboard", "A whiteboard full of working", "Fills with the practice problems you solve."],
      },
      next: [
        { name: "Kit corner → level 3", left: "2 more turf sessions", pct: 72, tone: "var(--sky)" },
        { name: "Whiteboard → level 4", left: "6 more problems", pct: 58, tone: "var(--butter)" },
        { name: "Beanbag → level 4", left: "3 more rested nights", pct: 70, tone: "var(--rose)" },
      ],
      nextBlock: "Chemistry at 6:00 pm",
    },
    meera: {
      tag: "Grade 11 · SAT",
      accent: "#2f8fd8",
      exam: "SAT in 23 days",
      chapter: ["Chapter two", "Meera", "Grade 11 · SAT · painting and guitar"],
      lede: {
        normal: "Every piece in here grew from something you **actually did**. SAT practice grows the desk, painting fills the easel, guitar fills the corner. You never lose a piece.",
        exam: "Test week. The room keeps score quietly so you don't have to. **Short sets, real sleep**, one section at a time.",
        holidays: "Holidays. Painting, guitar, books and long sleeps grow this room too. **Study is one corner of it**, not the whole house.",
      },
      block: {
        normal: { title: "SAT Math block just ended", sub: "Linear equations · 5:00–5:40 pm", subject: "SAT Math", topic: "linear equations", kind: "study", mins: 40, time: "5:00 pm" },
        exam: { title: "Practice test review just ended", sub: "Reading and Writing, module 2 · 7:00–7:45 pm", subject: "Test review", topic: "module 2", kind: "exam", mins: 45, time: "7:00 pm" },
        holidays: { title: "Guitar practice just ended", sub: "Three new chords · 4:00–4:45 pm", subject: "Guitar", topic: "guitar", kind: "make", mins: 45, time: "4:00 pm" },
      },
      ticker: {
        normal: ["40 min of SAT Math today", "Desk is oak now", "Canvas nearly done", "Guitar: 3 new chords", "Linear equations: 3 of 4", "Built by you"],
        exam: ["SAT in 23 days", "Short sets win test week", "Module 2 reviewed", "Sleep is revision too", "One section at a time", "Built by you"],
        holidays: ["The room rests too", "Painting at 11", "2 books this break", "Guitar every evening", "Long sleeps logged", "Built by you"],
      },
      pieces: {
        kit: ["Guitar corner", "A guitar on its stand, three sketchbooks", "Grown by 4h of playing this month."],
        easel: ["Easel", "A canvas, nearly finished", "Grows with every hour of painting."],
      },
      next: [
        { name: "Easel → level 4", left: "1h 20m of painting", pct: 66, tone: "var(--butter)" },
        { name: "Guitar corner → level 3", left: "2 more practice sessions", pct: 61, tone: "var(--sky)" },
        { name: "Beanbag → level 4", left: "3 more rested nights", pct: 70, tone: "var(--rose)" },
      ],
      nextBlock: "Reading and Writing at 6:30 pm",
    },
  };

  const QUESTIONS = {
    aarav: [
      { topic: "Physics · Current electricity", q: "A 12 V battery drives a current through a 4 Ω and a 2 Ω resistor in series. What current flows?", opts: ["3 A", "2 A", "6 A", "0.5 A"], a: 1, hint: "In series, resistances add. Then use V = IR.", steps: ["Series: R = 4 + 2 = 6 Ω", "I = V ÷ R = 12 ÷ 6", "I = 2 A"] },
      { topic: "Maths · Quadratics", q: "α and β are the roots of x² − 5x + 6 = 0. What is α² + β²?", opts: ["25", "12", "13", "1"], a: 2, hint: "α² + β² = (α + β)² − 2αβ. Read α + β and αβ straight off the equation.", steps: ["α + β = 5 and αβ = 6", "(α + β)² − 2αβ = 25 − 12", "α² + β² = 13"] },
      { topic: "Chemistry · Mole concept", q: "How many moles are in 22 g of CO₂? (C = 12, O = 16)", opts: ["0.5 mol", "1 mol", "2 mol", "0.25 mol"], a: 0, hint: "Find the molar mass of CO₂ first: 12 + 2 × 16.", steps: ["M(CO₂) = 12 + 32 = 44 g/mol", "n = m ÷ M = 22 ÷ 44", "n = 0.5 mol"] },
    ],
    meera: [
      { topic: "SAT Math · Linear models", q: "A phone plan costs $15 a month plus $0.10 per text. One month's bill was $27. How many texts were sent?", opts: ["270", "12", "150", "120"], a: 3, hint: "Take off the fixed $15 first, then divide by the price of one text.", steps: ["27 − 15 = 12 dollars on texts", "12 ÷ 0.10", "120 texts"] },
      { topic: "SAT Math · Linear equations", q: "If 3x + 7 = 25, what is the value of 6x − 4?", opts: ["32", "6", "36", "14"], a: 0, hint: "Solve for x, or notice that 6x is double 3x.", steps: ["3x = 18, so x = 6", "6x − 4 = 36 − 4", "6x − 4 = 32"] },
      { topic: "SAT Math · Circles", q: "A circle has a circumference of 10π. What is its area?", opts: ["10π", "25π", "100π", "5π"], a: 1, hint: "Circumference is 2πr. Find r, then use A = πr².", steps: ["2πr = 10π, so r = 5", "A = πr² = π × 5²", "A = 25π"] },
    ],
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // Kind, never guilt: each line offers a smaller version, not a scolding.
  const LINES = {
    study: [
      (c) => `${c.mins} minutes didn't happen. Ten still can, and ten still grows the desk.`,
      (c) => `The plan bends. It doesn't break. Pick the smallest piece of ${c.topic} and start there.`,
      () => "You don't need the whole block back. One problem, one page, one idea.",
      () => "Rooms aren't built in a day. Yours is still standing, and it's still yours.",
      (c) => `${cap(c.topic)} is one good example away from clicking. Ten minutes is enough to find it.`,
    ],
    exam: [
      () => "Exam weeks are won in short blocks, not long ones. Ten minutes on the part you're least scared of.",
      () => "Tired is information, not failure. Ten minutes of review, then rest properly.",
      (c) => `One question from ${c.topic} now beats a perfect plan tonight.`,
      () => "The hard part is already done: the weeks before this one. Keep it small and steady.",
    ],
    move: [
      (c) => `Missed ${c.topic}? A ten-minute walk still grows the kit corner.`,
      () => "Your body counts too. Step outside for ten minutes and come back sharper.",
      () => "Moving isn't time off from the plan. It is part of the plan.",
    ],
    make: [
      (c) => `${cap(c.topic)} isn't going anywhere. Ten minutes and three chords is still practice.`,
      () => "Making things is part of the plan, not a break from it.",
      () => "Start rough. Ten messy minutes beats a perfect session that never happens.",
    ],
    practice: [
      () => "Two misses means you found the edge of what you know. That's where learning happens.",
      () => "Read the hint, breathe, and try once more. Or save it for tomorrow; it will keep.",
      () => "Wrong answers are the fastest teachers in the room.",
      (c) => `${cap(c.topic)} trips everyone up at first. Read the steps, then take the next one fresh.`,
    ],
  };
  const RESCUE = {
    study: ["Do a 10-minute version", "Your plan has a free 10 minutes at 6:30 pm."],
    exam: ["Do a 10-minute version", "Your plan has a free 10 minutes before dinner."],
    move: ["Take a 10-minute walk", "The light lasts until 6:10 pm today."],
    make: ["Play for 10 minutes", "Your evening has a gap at 8:00 pm."],
    practice: ["Show me the steps", "Seeing the method counts as practice too."],
  };

  const LAYOUT = {
    normal: [["c-auto", 5], ["c-practice", 7], ["c-batt", 4], ["c-ladder", 4], ["c-month", 4], ["c-next", 6], ["c-sky", 6], ["c-stick", 12], ["c-reel", 12]],
    exam: [["c-practice", 7], ["c-auto", 5], ["c-batt", 4], ["c-next", 4], ["c-ladder", 4], ["c-month", 6], ["c-sky", 6], ["c-stick", 12], ["c-reel", 12]],
    holidays: [["c-stick", 8], ["c-sky", 4], ["c-month", 4], ["c-auto", 4], ["c-batt", 4], ["c-ladder", 6], ["c-next", 6], ["c-practice", 12], ["c-reel", 12]],
  };

  const S = { persona: "aarav", life: "normal", growth: 2, time: "auto", shelfLv: 3, piece: "desk", q: 0, wrong: 0, solved: false, lastLine: "", motKind: "study", busy: false, timer: 0 };
  const persona = () => PERSONAS[S.persona];
  const block = () => persona().block[S.life];
  const growth = () => GROWTH[S.growth];

  function rich(node, text) {
    node.replaceChildren(...text.split("**").map((part, i) => (i % 2 ? h("strong", { text: part }) : part)));
  }

  function autoTime() {
    const now = new Date();
    const hr = now.getHours() + now.getMinutes() / 60;
    if (hr >= 5.5 && hr < 10) return "morning";
    if (hr >= 10 && hr < 16.5) return "day";
    if (hr >= 16.5 && hr < 19.5) return "evening";
    return "night";
  }

  // ------------------------------------------------------------ hero + text
  function renderKicker() {
    const t = S.time === "auto" ? autoTime() : S.time;
    const kids = [h("b", { text: "Your World" }), h("span", { text: `Thursday 3 December · ${t}` }), h("span", { class: "k-tag", text: persona().tag })];
    if (S.life === "exam") kids.push(h("span", { class: "k-exam", text: persona().exam }));
    if (S.life === "holidays") kids.push(h("span", { class: "k-hol", text: "Holidays" }));
    $("#kicker").replaceChildren(...kids);
  }

  function countTo(node, value) {
    if (!G) {
      node.textContent = value;
      return;
    }
    const o = { v: Number(node.textContent) || 0 };
    gsap.to(o, { v: value, duration: 1.1, ease: "expo.out", onUpdate: () => (node.textContent = Math.round(o.v)) });
  }

  function renderStats() {
    const g = growth();
    $("#stHours").textContent = g.hours;
    countTo($("#stBooks"), g.books);
    countTo($("#stLv"), g.levelled);
  }

  function renderBlock() {
    const b = block();
    P.block = b;
    $("#endTitle").textContent = b.title;
    $("#endSub").textContent = b.sub;
    $$("#opts button").forEach((x) => x.setAttribute("aria-pressed", "false"));
    $("#said").textContent = "";
  }

  function renderTicker() {
    const lines = persona().ticker[S.life];
    $("#ticker").replaceChildren(...[...lines, ...lines].map((l) => h("span", { text: l })));
  }

  function renderNextList() {
    const g = growth();
    const [left, wood] = g.toNext.split(" to ");
    P.renderNext([...persona().next, { name: `Desk → ${wood}`, left: `${left} of study`, pct: g.pct, tone: "var(--accent)" }]);
  }

  function renderText() {
    renderKicker();
    rich($("#lede"), persona().lede[S.life]);
    renderStats();
    renderBlock();
    renderTicker();
    renderNextList();
    renderPlaces();
    showInfo(S.piece, false);
  }

  // ------------------------------------------------------------ the room's HUD
  const PLACE_IDS = ["desk", "shelf", "plant", "beanbag", "kit", "easel", "window", "lights", "frames", "clock"];
  const PLACE_NAMES = { desk: "Desk", shelf: "Shelf", plant: "Plant", beanbag: "Beanbag", window: "Window", lights: "Lights", frames: "Frames", clock: "Clock" };
  const placeName = (id) => (id === "kit" || id === "easel" ? persona().pieces[id][0] : PLACE_NAMES[id]);

  function renderPlaces() {
    $("#places").replaceChildren(...PLACE_IDS.map((id) => h("button", { type: "button", class: "chip place", "data-id": id, "aria-pressed": String(id === S.piece), text: placeName(id) })));
  }

  function info(id) {
    const g = growth(), A = persona();
    const books = SHELF_BOOKS[S.growth] + (S.shelfLv - 3) * 3;
    const an = /^[AEIOU]/.test(g.wood) ? "An" : "A";
    const table = {
      desk: ["var(--accent)", `Desk · ${g.wood}`, `LV ${g.rung + 1} of 8`, `${an} ${g.wood.toLowerCase()} desk`, `Built by ${g.hours} of study. ${cap(g.toNext)}.`, g.pct],
      shelf: ["var(--olive)", `Shelf · Level ${S.shelfLv}`, `LV ${S.shelfLv} of 8`, `${books} books on the shelf`, "Every book you finish adds a spine.", 62],
      plant: ["var(--mint)", "Plant", "Always growing", "A plant that keeps growing", "Grows a little each day you log how you felt.", 48],
      beanbag: ["var(--rose)", "Beanbag · Level 3", "LV 3 of 6", "A squashy beanbag", "Grows with nights of proper rest.", 70],
      kit: ["var(--sky)", A.pieces.kit[0], "LV 2 of 6", A.pieces.kit[1], A.pieces.kit[2], 44],
      easel: ["var(--butter)", A.pieces.easel[0], "LV 3 of 6", A.pieces.easel[1], A.pieces.easel[2], 58],
      window: ["var(--skyp)", "Window", "Live", "The sky outside", "Last night's sleep sets it. Try Sleep sets the sky below.", 100],
      lights: ["var(--butter)", "String lights", `${g.bulbs} of 18`, g.bulbs ? `${g.bulbs} bulbs lit` : "No bulbs lit yet", "A bulb lights up for every few focus blocks.", Math.round((g.bulbs / 18) * 100)],
      frames: ["var(--peach)", "Frames", `${g.frames} of 4`, g.frames ? "Milestones on the wall" : "An empty wall, for now", "A frame goes up for each big moment.", g.frames * 25],
      clock: ["var(--card)", "Clock", "Real time", "It shows the real time", `Next block: ${A.nextBlock}.`, 0],
    };
    return table[id] || table.desk;
  }

  function showInfo(id, animate = true) {
    S.piece = id;
    const [tone, tag, lv, name, line, pct] = info(id);
    const card = $("#info");
    card.style.setProperty("--tone", tone);
    $("#iTag").textContent = tag;
    $("#iNext").textContent = lv;
    $("#iName").textContent = name;
    $("#iLine").textContent = line;
    $("#iBar").style.setProperty("--w", pct + "%");
    $$("#places button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    if (animate && G) gsap.fromTo(card.children, { y: 10, opacity: 0, filter: "blur(4px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.7, ease: "expo.out", stagger: 0.045, overwrite: true, clearProps: "filter" });
  }

  function peek({ id, x, y }) {
    const tag = $("#peek");
    if (!id) {
      tag.classList.remove("on");
      return;
    }
    const r = $("#stage").getBoundingClientRect();
    tag.textContent = placeName(id);
    tag.style.transform = `translate(${x - r.left + 14}px, ${y - r.top + 14}px)`;
    tag.classList.add("on");
  }

  function wireStage() {
    const stage = $("#stage");
    $("#places").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      room("focus", b.dataset.id);
      showInfo(b.dataset.id);
    });
    $$("[data-turn]").forEach((b) => b.addEventListener("click", () => room("turn", Number(b.dataset.turn))));
    $("#homeBtn").addEventListener("click", () => room("home"));
    stage.addEventListener("keydown", (e) => {
      if (e.target !== stage) return;
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (dir) room("turn", dir);
      else if (e.key === "Escape" || e.key === "Home") room("home");
      else return;
      e.preventDefault();
    });
    $("#lvlBtn").addEventListener("click", () => {
      S.shelfLv += 1;
      room("levelUp", { kicker: `Level ${NUM[S.shelfLv] || S.shelfLv}`, title: "The shelf", books: 3 });
      showInfo("shelf");
      P.addSticker({ text: `SHELF LV ${S.shelfLv}`, cls: "s-pill" }, true);
    });
    addEventListener("room:pick", (e) => showInfo(e.detail.id));
    addEventListener("room:hover", (e) => peek(e.detail));
    addEventListener("room:fail", () => stage.classList.add("no-gl"));
    setTimeout(() => !window.PanaloRoom && stage.classList.add("no-gl"), ROOM_FAIL_MS);
  }

  // ------------------------------------------------------------ practice block
  const pq = () => QUESTIONS[S.persona][S.q % QUESTIONS[S.persona].length];
  const TICK = '<svg class="opt-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

  function startTimer() {
    clearInterval(S.timer);
    const t0 = Date.now();
    const out = $("#pTime");
    const show = () => {
      const s = Math.floor((Date.now() - t0) / 1000);
      out.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    show();
    S.timer = setInterval(show, 1000);
  }

  function renderPractice() {
    const Q = pq(), n = QUESTIONS[S.persona].length;
    S.wrong = 0;
    S.solved = false;
    $("#pTopic").textContent = Q.topic;
    $("#pCount").textContent = `${(S.q % n) + 1} / ${n}`;
    $("#pQ").textContent = Q.q;
    $("#pOpts").replaceChildren(...Q.opts.map((o, i) => {
      const b = h("button", { type: "button", class: "opt", "data-i": i, "aria-label": `${"ABCD"[i]}: ${o}` }, [h("span", { class: "opt-k", text: "ABCD"[i], "aria-hidden": "true" }), h("span", { class: "opt-v", text: o, "aria-hidden": "true" })]);
      b.insertAdjacentHTML("beforeend", TICK);
      return b;
    }));
    $("#pHint").hidden = true;
    $("#pSteps").hidden = true;
    $("#pSteps").replaceChildren();
    $("#pNext").textContent = "Skip this one";
    startTimer();
    if (G) gsap.fromTo(["#pTopic", "#pQ", ...$$("#pOpts .opt")], { y: 18, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out", stagger: 0.05, clearProps: "filter,transform" });
  }

  function showSteps(Q) {
    const list = $("#pSteps");
    list.replaceChildren(...Q.steps.map((s) => h("li", {}, [h("span", { text: s })])));
    list.hidden = false;
    if (G) gsap.fromTo(list.querySelectorAll("span"), { yPercent: 115 }, { yPercent: 0, duration: 1.0, ease: "expo.out", stagger: 0.14, delay: 0.3 });
  }

  function solved(btn, Q) {
    S.solved = true;
    clearInterval(S.timer);
    btn.classList.add("is-right");
    $$("#pOpts .opt").forEach((o) => {
      if (o !== btn) o.classList.add("is-dim");
      o.disabled = true;
    });
    showSteps(Q);
    $("#pNext").textContent = "Next problem →";
    flyChip(btn, `+${PRACTICE_MINS} min · Desk`, () => P.setBattery(P.getMinutes() + PRACTICE_MINS, true));
  }

  function missed(btn, Q) {
    S.wrong += 1;
    btn.classList.add("is-wrong");
    btn.disabled = true;
    if (G) gsap.fromTo(btn, { x: 0 }, { keyframes: { x: [0, -10, 9, -6, 3, 0] }, duration: 0.5, ease: "power2.out" });
    const hint = $("#pHint");
    hint.textContent = S.wrong > 1 ? `Hint: ${Q.hint} Two tries is plenty for one go.` : `Hint: ${Q.hint}`;
    hint.hidden = false;
    if (G) gsap.fromTo(hint, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "expo.out" });
    if (S.wrong === 2) motivate("practice", { topic: Q.topic.split(" · ").pop().toLowerCase(), context: `Stuck · ${Q.topic}` });
  }

  function wirePractice() {
    $("#pOpts").addEventListener("click", (e) => {
      const b = e.target.closest(".opt");
      if (!b || S.solved || b.disabled) return;
      const Q = pq();
      if (Number(b.dataset.i) === Q.a) solved(b, Q);
      else missed(b, Q);
    });
    $("#pNext").addEventListener("click", () => {
      S.q += 1;
      renderPractice();
    });
  }

  function flyChip(from, text, done) {
    if (!G) {
      done();
      return;
    }
    const a = from.getBoundingClientRect(), t = $("#topBatt").getBoundingClientRect();
    const chip = h("span", { class: "fly-chip", text, "aria-hidden": "true" });
    document.body.append(chip);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    gsap.set(chip, { left: x0, top: y0, xPercent: -50, yPercent: -50, scale: 0.4, opacity: 0 });
    gsap.timeline({ onComplete: () => { chip.remove(); done(); pulseBattery(); } })
      .to(chip, { scale: 1, opacity: 1, y: -30, duration: 0.5, ease: "expo.out" })
      .to(chip, { x: t.left + t.width / 2 - x0, duration: 0.9, ease: "power2.inOut" }, 0.45)
      .to(chip, { y: t.top + t.height / 2 - y0, duration: 0.9, ease: "power3.in" }, 0.45)
      .to(chip, { scale: 0.3, opacity: 0, duration: 0.25, ease: "power2.in" }, 1.12);
  }

  function pulseBattery() {
    if (G) gsap.fromTo("#topBatt .cells", { scale: 1.35 }, { scale: 1, duration: 0.9, ease: "expo.out" });
  }

  // ------------------------------------------------------------ motivation
  function motivate(kind, extra = {}) {
    const b = block();
    const c = { mins: b.mins, topic: b.topic, context: `Missed · ${b.subject} · ${b.time}`, ...extra };
    const pool = LINES[kind] || LINES.study;
    let line = "";
    for (let tries = 0; tries < 8 && (!line || line === S.lastLine); tries++) line = pool[Math.floor(Math.random() * pool.length)](c);
    S.lastLine = line;
    S.motKind = kind;
    const [doText, fromText] = RESCUE[kind] || RESCUE.study;
    $("#motCtx").textContent = c.context;
    $("#motDo").textContent = doText;
    $("#motFrom").textContent = fromText;
    const lineEl = $("#motLine");
    lineEl.setAttribute("aria-label", line);
    lineEl.replaceChildren(...line.split(" ").flatMap((w, i) => [...(i ? [" "] : []), h("span", { class: "w", "aria-hidden": "true", text: w })]));
    const mot = $("#mot");
    mot.hidden = false;
    $("#motDo").focus({ preventScroll: true });
    if (!G) return;
    const words = lineEl.querySelectorAll(".w");
    gsap.timeline()
      .fromTo(".mot-card", { y: 70, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 1.0, ease: "expo.out" })
      .fromTo(".mot-ctx", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.2)
      .fromTo(words, { opacity: 0, y: "0.35em", filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out", stagger: 0.055 }, 0.3)
      .fromTo([".mot-from", ".mot-acts > *"], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.07 }, 0.45 + words.length * 0.055);
  }

  function closeMot() {
    const mot = $("#mot");
    if (mot.hidden) return;
    if (!G) {
      mot.hidden = true;
      return;
    }
    gsap.to(".mot-card", { y: 30, opacity: 0, duration: 0.45, ease: "power3.in", onComplete: () => (mot.hidden = true) });
  }

  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.hidden = false;
    if (!G) {
      setTimeout(() => (t.hidden = true), 3200);
      return;
    }
    gsap.timeline()
      .fromTo(t, { y: 30, opacity: 0, rotate: -4 }, { y: 0, opacity: 1, rotate: -1.5, duration: 0.8, ease: "expo.out" })
      .to(t, { y: 20, opacity: 0, duration: 0.5, ease: "power2.in", onComplete: () => (t.hidden = true) }, 3.2);
  }

  function wireMot() {
    $("#motDo").addEventListener("click", () => {
      closeMot();
      if (S.motKind === "practice") {
        showSteps(pq());
        $("#practice").scrollIntoView({ behavior: G ? "smooth" : "auto", block: "center" });
        return;
      }
      P.setBattery(P.getMinutes() + RESCUE_MINS, true);
      pulseBattery();
      toast("Ten minutes, logged. Small still counts.");
    });
    $("#motMove").addEventListener("click", () => {
      closeMot();
      toast(S.motKind === "practice" ? "Saved for tomorrow's practice. It will keep." : `Moved to tomorrow, ${block().time}. Nothing is lost.`);
    });
    $(".mot-x").addEventListener("click", closeMot);
    addEventListener("keydown", (e) => e.key === "Escape" && closeMot());
    P.onSkip = () => motivate(block().kind, { context: `Skipped · ${block().subject} · ${block().time}` });
    P.said = (how, add) => {
      const piece = { study: "desk", exam: "desk", move: "kit corner", make: "guitar corner" }[block().kind];
      if (how === "full") return `Logged ${add} min of ${block().subject}. The ${piece} felt that.`;
      if (how === "short") return `Logged ${add} min. Cut short still counts.`;
      return "";
    };
  }

  // ------------------------------------------------------------ the dock
  function chapter([k, title, sub], mid) {
    const w = $("#wipe");
    if (!G) {
      mid();
      return;
    }
    S.busy = true;
    $("#wipeK").textContent = k;
    $("#wipeT").textContent = title;
    $("#wipeS").textContent = sub;
    w.hidden = false;
    const lines = w.querySelectorAll(".wipe-line > span");
    gsap.timeline({ onComplete: () => { w.hidden = true; S.busy = false; } })
      .fromTo(w, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" })
      .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 1.0, ease: "expo.out", stagger: 0.09 }, 0.4)
      .call(mid, null, 0.85)
      .to(lines, { yPercent: -115, duration: 0.6, ease: "expo.in", stagger: 0.05 }, 1.7)
      .to(w, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut" }, 2.0);
  }

  function press(group, v) {
    $$(`${group} button`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
  }

  function setPersona(p) {
    if (p === S.persona || S.busy) return;
    press("#dPersona", p);
    chapter(PERSONAS[p].chapter, () => {
      S.persona = p;
      S.q = 0;
      document.documentElement.style.setProperty("--accent", PERSONAS[p].accent);
      document.documentElement.dataset.persona = p;
      renderText();
      renderPractice();
      room("setPersona", p);
    });
  }

  function layout(mode, animate) {
    const cards = $$(".bento > .card");
    const state = animate && G && window.Flip ? Flip.getState(cards) : null;
    LAYOUT[mode].forEach(([cls, span], i) => {
      const c = $("." + cls);
      c.style.order = i;
      c.style.setProperty("--span", span);
    });
    if (state) Flip.from(state, { duration: 1.1, ease: "expo.inOut", stagger: 0.025, nested: true });
  }

  function setLife(m) {
    if (m === S.life) return;
    S.life = m;
    press("#dLife", m);
    renderText();
    layout(m, true);
    if (G) gsap.fromTo(["#lede", "#kicker"], { y: 14, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out", stagger: 0.06, clearProps: "filter" });
  }

  function setGrowth(v) {
    const up = v > S.growth;
    S.growth = v;
    const g = growth();
    $("#dGrowL").textContent = g.label;
    renderStats();
    renderNextList();
    P.setLadder(g.rung, true);
    showInfo(S.piece);
    room("setGrowth", v, true);
    if (up) P.addSticker({ text: `DESK → ${g.wood.toUpperCase()}`, cls: "s-pill" }, true);
  }

  function setTime(t) {
    S.time = t;
    press("#dTime", t);
    room("setTime", t, true);
    renderKicker();
  }

  function wireDock() {
    const seg = (sel, fn) => $(sel).addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) fn(b.dataset.v);
    });
    seg("#dPersona", setPersona);
    seg("#dLife", setLife);
    seg("#dTime", setTime);
    $("#dGrow").addEventListener("input", (e) => setGrowth(Number(e.target.value)));
    $("#dMiss").addEventListener("click", () => motivate(block().kind));
  }

  // ------------------------------------------------------------ motion
  function magnetic() {
    if (!matchMedia("(pointer: fine)").matches) return;
    $$(".mag").forEach((m) => {
      const xTo = gsap.quickTo(m, "x", { duration: 0.7, ease: "power3.out" });
      const yTo = gsap.quickTo(m, "y", { duration: 0.7, ease: "power3.out" });
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      m.addEventListener("pointerleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  function tickerMotion() {
    const run = $("#ticker");
    const loop = gsap.to(run, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
    if (!window.ScrollTrigger) return;
    const skew = gsap.quickTo(run, "skewX", { duration: 0.6, ease: "power3.out" });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        gsap.to(loop, { timeScale: 1 + Math.min(7, Math.abs(v) / 220), duration: 0.25, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.4, ease: "power2.out" }) });
        skew(gsap.utils.clamp(-9, 9, v / -160));
      },
    });
    ScrollTrigger.addEventListener("scrollEnd", () => skew(0));
  }

  function reveals() {
    if (!window.ScrollTrigger) return;
    const below = $$(".bento > .card, .sec-head").filter((c) => c.getBoundingClientRect().top > innerHeight);
    gsap.set(below, { y: 80, rotate: (i) => (i % 2 ? 1.2 : -1.2) });
    ScrollTrigger.batch(below, { start: "top 94%", once: true, onEnter: (els) => gsap.to(els, { y: 0, rotate: 0, duration: 1.3, ease: "expo.out", stagger: 0.09, overwrite: true }) });
  }

  function smooth() {
    if (!window.Lenis || !matchMedia("(pointer: fine)").matches) return;
    const lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function motion() {
    if (!G) {
      $("#ticker").classList.add("css-run");
      return;
    }
    gsap.from("h1 .ch", { yPercent: 118, rotate: 5, duration: 1.4, ease: "expo.out", stagger: 0.024, delay: 0.1, clearProps: "transform" });
    gsap.from([".kicker", ".lede", ".stats .stat", ".acts .mag"], { y: 26, opacity: 0, filter: "blur(10px)", duration: 1.3, ease: "expo.out", stagger: 0.07, delay: 0.5, clearProps: "filter" });
    gsap.from(".stage-wrap", { y: 60, scale: 0.95, opacity: 0, duration: 1.8, ease: "expo.out", delay: 0.15, clearProps: "transform" });
    gsap.from(".dock-in", { y: 30, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.8 });
    magnetic();
    tickerMotion();
    reveals();
    smooth();
  }

  // ------------------------------------------------------------ start
  window.__roomInit = { ...(window.__roomInit || {}), persona: S.persona, growth: S.growth, time: S.time };
  document.documentElement.style.setProperty("--accent", persona().accent);
  renderText();
  layout(S.life, false);
  renderPractice();
  wireStage();
  wirePractice();
  wireMot();
  wireDock();
  motion();
})();
