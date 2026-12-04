// Panalo World: the page's blocks (world-remix.html). The battery, the ladder,
// the block that logs itself, the sky, the month, the stickers, the reel.
// Exposes window.Panalo for adapt.js, and queues calls to the 3D room
// (room3d.js) until it is ready.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const room = (m, ...a) => (window.PanaloRoom ? window.PanaloRoom[m]?.(...a) : (window.__roomQ = window.__roomQ || []).push([m, a]));
  const isDark = () => {
    const root = document.documentElement;
    return root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  };
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") n.textContent = v;
      else if (k === "style") n.style.cssText = v;
      else n.setAttribute(k, v);
    }
    for (const c of [].concat(kids)) n.append(c);
    return n;
  };
  const INK = "#161412";
  const BITS = ["#ff6a3d", "#ffe066", "#43c48b", "#3d9be9", "#ff8aa6", "#cfe0ff"];

  /* ---- theme ---- */
  $("#mode").addEventListener("click", () => {
    const dark = !isDark();
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    room("setTheme", dark);
  });

  /* ---- headline letters ---- */
  let idx = 0;
  document.querySelectorAll("[data-split]").forEach((node) => {
    [...node.dataset.split].forEach((ch) => node.append(ch === " " ? " " : h("span", { class: "ch", "aria-hidden": "true", style: `--i:${idx++}`, text: ch })));
  });

  /* ---- confetti ---- */
  function burst(layer, x, y, count, power) {
    if (still) return;
    const shapes = ["", "dot", "bar2"];
    for (let i = 0; i < count; i++) {
      const turn = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const far = (34 + Math.random() * 46) * power;
      const bit = h("i", { class: "bit " + shapes[i % 3], style: `left:${x}px;top:${y}px;--c:${BITS[i % BITS.length]}` });
      layer.append(bit);
      const dx = Math.cos(turn) * far, dy = Math.sin(turn) * far - 20 * power, spinDeg = (Math.random() - 0.5) * 720;
      bit.animate([
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) rotate(${spinDeg * 0.7}deg) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 24}px)) rotate(${spinDeg}deg) scale(.9)`, opacity: 0 },
      ], { duration: 800 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.3,1)" }).finished.then(() => bit.remove(), () => bit.remove());
    }
  }
  function burstAt(el, power = 0.9) {
    const card = el.closest(".card");
    let layer = card.querySelector(":scope > .fx");
    if (!layer) { layer = h("div", { class: "fx" }); card.append(layer); }
    const r = card.getBoundingClientRect(), b = el.getBoundingClientRect();
    burst(layer, b.left - r.left + b.width / 2, b.top - r.top + b.height / 2, 12, power);
  }

  /* ---- the ladder ---- */
  const MATS = [
    ["Cardboard", "0–1 h", "repeating-linear-gradient(0deg,#d8b48a 0 3px,#cfa678 3px 6px)"],
    ["Plywood", "1–5 h", "repeating-linear-gradient(90deg,#e8c99b 0 4px,#dcb985 4px 7px)"],
    ["Pine", "5–10 h", "repeating-linear-gradient(80deg,#f1cf8c 0 5px,#e2b870 5px 7px)"],
    ["Oak", "10–25 h", "repeating-linear-gradient(80deg,#c8874a 0 5px,#b47640 5px 8px)"],
    ["Walnut", "25–50 h", "repeating-linear-gradient(80deg,#7a4a2a 0 5px,#68402a 5px 8px)"],
    ["Teak", "50–100 h", "repeating-linear-gradient(80deg,#a8662e 0 4px,#8e5626 4px 7px)"],
    ["Brass", "100–250 h", "linear-gradient(135deg,#f6d36b,#c99a2e 60%,#f6e19a)"],
    ["Marble", "250 h +", "linear-gradient(135deg,#fbfaf7 0 40%,#d9d4cc 42%,#fbfaf7 46% 70%,#cfc9bf 72%,#fbfaf7 75%)"],
  ];
  let current = 3;
  let climbTimer = 0;
  const ladder = $("#ladder");
  function setLadder(at, animate) {
    current = at;
    clearTimeout(climbTimer);
    ladder.replaceChildren(...[...MATS].reverse().map(([name, range, sw], r) => {
      const i = MATS.length - 1 - r;
      return h("li", { class: "rung" + (i < at ? " past" : "") + (i > at ? " locked" : "") + (i === at ? " lit" : ""), "data-i": i, style: `--n:${r}` }, [
        h("span", { class: "sw", style: `--sw:${sw}` }),
        h("span", {}, [h("small", { text: `LEVEL ${i + 1}` }), h("b", { text: i === at ? `${name} · you're here` : name })]),
        h("em", { text: range }),
      ]);
    }));
    if (animate && !still) climb();
  }
  function climb() {
    ladder.classList.remove("play");
    void ladder.offsetWidth;
    ladder.classList.add("play");
    let i = 0;
    const tick = () => {
      ladder.querySelectorAll(".rung").forEach((n) => n.classList.toggle("lit", Number(n.dataset.i) === i));
      if (i++ < current) climbTimer = setTimeout(tick, 240);
    };
    climbTimer = setTimeout(tick, 450);
  }
  setLadder(current, false);

  /* ---- battery ---- */
  let minutes = 47;
  const FULL = 120;
  function setBattery(target, animate) {
    const from = minutes;
    minutes = Math.max(0, Math.min(target, 240));
    const lit = minutes > 0 ? Math.min(5, Math.ceil((minutes / FULL) * 5)) : 0;
    [...$("#bigbatt").children].forEach((c, i) => c.classList.toggle("on", i < lit));
    $("#bigbatt").classList.toggle("full", minutes >= FULL);
    $("#battLine").textContent = minutes >= FULL ? "Fully charged today. The lamp stays on." : minutes >= FULL / 2 ? "Over halfway charged." : minutes ? "Warming up." : "Charge it with a focus block.";
    [...$("#topBatt .cells").children].forEach((c, i) => c.classList.toggle("on", i < lit));
    $("#topBatt .bp-text").textContent = `${minutes} min today`;
    $("#topBatt").setAttribute("aria-label", `Today's charge: ${minutes} minutes of focus`);
    const out = $("#mins").firstChild;
    if (!animate || still) { out.textContent = minutes; return; }
    const t0 = performance.now();
    const roll = (t) => {
      const k = Math.min(1, (t - t0) / 700);
      out.textContent = Math.round(from + (minutes - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(roll);
    };
    requestAnimationFrame(roll);
  }
  setBattery(47, false);
  $("#addBtn").addEventListener("click", (e) => { setBattery(minutes + 25, true); burstAt(e.currentTarget); });
  $("#focusBtn").addEventListener("click", () => { setBattery(minutes + 25, true); $("#bigbatt").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); });
  $("#journeyBtn").addEventListener("click", () => $("#journey").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }));

  /* ---- the block that just ended ---- */
  // adapt.js sets Panalo.said (the line for each answer) and Panalo.onSkip.
  $("#opts").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $("#opts").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const how = b.dataset.did;
    const add = how === "full" ? api.block.mins : how === "short" ? Math.round(api.block.mins * 0.4) : 0;
    $("#said").textContent = api.said(how, add);
    if (add) { setBattery(minutes + add, true); burstAt(b); }
    else api.onSkip();
  });
  const MOODS = [
    ["Great", "#43c48b", "M7 14 q5 5 10 0"], ["Good", "#cfe0ff", "M8 14 q4 3 8 0"], ["Okay", "#ffe066", "M8 15 h8"],
    ["Low", "#ffe1c2", "M8 16 q4 -3 8 0"], ["Rough", "#ff8aa6", "M7 17 q5 -5 10 0"],
  ];
  const mood = $("#mood");
  MOODS.forEach(([name, c, mouth]) => {
    const b = h("button", { type: "button", "aria-pressed": "false", style: `--c:${c}` });
    const face = h("span", { "aria-hidden": "true" });
    face.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="10" r="0.6" fill="${INK}"/><circle cx="15" cy="10" r="0.6" fill="${INK}"/><path d="${mouth}"/></svg>`;
    b.append(face, name);
    b.addEventListener("click", () => {
      mood.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $("#said").textContent = `Today felt ${name.toLowerCase()}. Saved, and only you can see it.`;
    });
    mood.append(b);
  });

  /* ---- sleep sets the sky ---- */
  const SKY_LINE = { sun: "Clear skies over your room today.", soft: "A softer sky today. Early night, and it clears.", grey: "Calm overcast while you're away. Nothing is lost, and it clears the moment you're back." };
  $("#seg").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $("#seg").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("#scene").dataset.sky = b.dataset.sky;
    room("setSky", b.dataset.sky);
    $("#skyLine").textContent = SKY_LINE[b.dataset.sky];
  });

  /* ---- month tiles ---- */
  const KINDS = [
    { id: "study", name: "Study", c: "#ff6a3d" },
    { id: "read", name: "Reading", c: "#8fae3c" },
    { id: "move", name: "Outdoors", c: "#3d9be9" },
    { id: "make", name: "Making", c: "#ffe066" },
    { id: "rest", name: "Rest", c: "#ff8aa6" },
  ];
  // one letter per day: s study, r reading, o outdoors, m making, z rest, x quiet
  const plan = "srozsxmsrosmxzsoxrsmszxosrmozs";
  const code = { s: 0, r: 1, o: 2, m: 3, z: 4 };
  const month = $("#month");
  ["M", "T", "W", "T", "F", "S", "S"].forEach((d) => month.append(h("span", { class: "dow", "aria-hidden": "true", text: d })));
  for (let i = 0; i < 6; i++) month.append(h("span", { "aria-hidden": "true" })); // 1 November 2026 is a Sunday
  for (let d = 1; d <= 30; d++) {
    const kind = KINDS[code[plan[d - 1]]];
    const label = kind ? `${d} Nov · mostly ${kind.name.toLowerCase()}` : `${d} Nov · a quiet day`;
    // the wave starts at the most recent day and rolls back through the month
    const row = Math.floor((d + 5) / 7), col = (d + 5) % 7;
    const dist = Math.hypot(5 - row, col); // 30 November sits at row 5, column 0
    month.append(h("span", { class: "tile" + (kind ? "" : " blank"), "data-kind": kind ? kind.id : "", "aria-label": label, tabindex: "0", style: `${kind ? `background:${kind.c};` : ""}--d:${Math.round(dist * 55)}ms`, text: String(d) }));
  }
  const tip = h("div", { class: "tip" });
  tip.hidden = true;
  document.body.append(tip);
  const showTip = (t) => {
    const r = t.getBoundingClientRect();
    tip.textContent = t.getAttribute("aria-label");
    tip.style.left = `${r.left + r.width / 2 + scrollX}px`;
    tip.style.top = `${r.top + scrollY}px`;
    tip.hidden = false;
  };
  month.addEventListener("pointerover", (e) => { const t = e.target.closest(".tile"); if (t) showTip(t); });
  month.addEventListener("focusin", (e) => { const t = e.target.closest(".tile"); if (t) showTip(t); });
  month.addEventListener("pointerleave", () => (tip.hidden = true));
  month.addEventListener("focusout", () => (tip.hidden = true));
  const legend = $("#legend");
  KINDS.forEach((k) => {
    const c = h("button", { class: "chip", type: "button", "aria-pressed": "false", style: `--c:${k.c}` }, [h("i", { "aria-hidden": "true" }), k.name]);
    c.addEventListener("click", () => {
      const on = c.getAttribute("aria-pressed") !== "true";
      legend.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
      c.setAttribute("aria-pressed", String(on));
      month.classList.toggle("filter", on);
      month.querySelectorAll(".tile").forEach((t) => t.classList.toggle("match", on && t.dataset.kind === k.id));
    });
    legend.append(c);
  });

  /* ---- up next ---- */
  const next = $("#next");
  function renderNext(list) {
    next.replaceChildren(...list.map((n) => h("div", { class: "next-row" }, [
      h("header", {}, [h("b", { text: n.name }), h("span", { text: n.left })]),
      h("div", { class: "bar", style: `--tone:${n.tone}`, role: "progressbar", "aria-valuenow": String(n.pct), "aria-valuemin": "0", "aria-valuemax": "100", "aria-label": n.name }, [h("i", { style: `--w:${n.pct}%` })]),
    ])));
  }

  /* ---- stickers ---- */
  const board = $("#board");
  const STICKERS = [
    { text: "DESK → OAK", cls: "s-pill", x: 0.04, y: 0.12, r: -8 },
    { text: "FIRST 10 HOURS", cls: "s-round", x: 0.24, y: 0.36, r: 6 },
    { text: "RAINY-DAY READER", cls: "s-tag", x: 0.44, y: 0.08, r: 4 },
    { text: "7 GOOD NIGHTS", cls: "s-burst", x: 0.66, y: 0.4, r: -10 },
    { text: "OUTSIDE MORE", cls: "s-sky", x: 0.06, y: 0.68, r: 5 },
    { text: "made a thing", cls: "s-peach", x: 0.82, y: 0.1, r: 8 },
  ];
  function burstSvg(fill) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, r = i % 2 ? 46 : 56;
      pts.push(`${(58 + Math.cos(a) * r).toFixed(1)},${(58 + Math.sin(a) * r).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 116 116" aria-hidden="true"><polygon points="${pts.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }
  function place(n, lift = 0) { n.style.transform = `translate(${n.dataset.x}px, ${n.dataset.y}px) rotate(${n.dataset.r}deg) scale(${1 + lift})`; }
  function addSticker(s, fresh) {
    const inner = h("div", { class: "s " + s.cls });
    if (s.cls === "s-burst") { inner.innerHTML = burstSvg("#ffe066"); inner.append(h("span", { text: s.text })); }
    else inner.textContent = s.text;
    const node = h("div", { class: "sticker", tabindex: "0", role: "img", "aria-label": `Sticker: ${s.text}` }, [inner]);
    board.append(node);
    const bw = board.clientWidth, bh = board.clientHeight;
    const x = (s.x ?? 0.3 + Math.random() * 0.35) * Math.max(0, bw - node.offsetWidth) / 0.9;
    const y = (s.y ?? 0.2 + Math.random() * 0.4) * Math.max(0, bh - node.offsetHeight) / 0.8;
    node.dataset.x = Math.min(x, bw - node.offsetWidth - 6);
    node.dataset.y = Math.min(y, bh - node.offsetHeight - 6);
    node.dataset.r = s.r ?? Math.round((Math.random() - 0.5) * 24);
    place(node);
    if (fresh && !still) node.animate([{ opacity: 0, scale: "2.2", rotate: "-30deg" }, { opacity: 1, scale: "1", rotate: "0deg" }], { duration: 480, easing: "cubic-bezier(.3,1.5,.5,1)" });
    wireDrag(node);
  }
  function wireDrag(n) {
    n.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      n.setPointerCapture(e.pointerId);
      n.classList.add("drag");
      board.append(n);
      const sx = e.clientX, sy = e.clientY, ox = +n.dataset.x, oy = +n.dataset.y;
      let lastX = e.clientX;
      const move = (ev) => {
        const maxX = board.clientWidth - n.offsetWidth, maxY = board.clientHeight - n.offsetHeight;
        n.dataset.x = Math.max(-10, Math.min(maxX + 10, ox + ev.clientX - sx));
        n.dataset.y = Math.max(-10, Math.min(maxY + 10, oy + ev.clientY - sy));
        n.dataset.r = Math.max(-25, Math.min(25, (ev.clientX - lastX) * 1.5));
        lastX = ev.clientX;
        place(n, 0.08);
      };
      const up = () => {
        n.classList.remove("drag");
        n.dataset.r = Math.round((Math.random() - 0.5) * 20);
        place(n);
        n.removeEventListener("pointermove", move);
        n.removeEventListener("pointerup", up);
        n.removeEventListener("pointercancel", up);
      };
      n.addEventListener("pointermove", move);
      n.addEventListener("pointerup", up);
      n.addEventListener("pointercancel", up);
    });
  }
  STICKERS.forEach((s) => addSticker(s, false));

  /* ---- journey reel ---- */
  const FRAMES = [
    ["First focus block", "September", "#ffe066", "25m"],
    ["Desk became pine", "October", "#ffe1c2", "5h"],
    ["Finished a book", "October", "#8fae3c", "1"],
    ["First walk logged", "October", "#cfe0ff", "2km"],
    ["Desk became oak", "November", "#c8874a", "10h"],
    ["Shelf level 3", "November", "#43c48b", "9"],
    ["A week of good sleep", "November", "#ff8aa6", "7"],
  ];
  const reel = $("#reel");
  for (let k = 0; k < 2; k++) FRAMES.forEach(([title, when, bg, big], i) => {
    const f = h("div", { class: "frame", style: `--r:${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg` }, [h("div", { class: "ph", style: `--bg:${bg}`, text: big }), h("b", { text: title }), h("small", { text: when })]);
    if (k) f.setAttribute("aria-hidden", "true");
    reel.append(f);
  });

  /* ---- play the demos when they come into view (they rest visible) ---- */
  if (!still && "IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      seen.unobserve(en.target);
      if (en.target === ladder) climb();
      if (en.target === month) month.classList.add("play");
      if (en.target.id === "bigbatt") { const m = minutes; minutes = 0; setBattery(m, true); }
    }), { threshold: 0.4 });
    [ladder, month, $("#bigbatt")].forEach((n) => seen.observe(n));
  }

  /* ---- what adapt.js builds on ---- */
  const api = {
    h,
    room,
    isDark,
    still,
    burstAt,
    addSticker,
    setLadder,
    renderNext,
    setBattery,
    getMinutes: () => minutes,
    block: { mins: 50 },
    said: (how, add) => (add ? `Logged ${add} min.` : "Moved to tomorrow."),
    onSkip: () => {},
  };
  window.Panalo = api;
  window.__roomInit = { ...(window.__roomInit || {}), dark: isDark() };
})();
