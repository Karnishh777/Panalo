// Your Comfy Zone: the paper room on the World page (Paper look). A CSS 3-D
// diorama you turn with a finger, the pad, or the keys; every piece in it is
// a place (model/room.js), and tapping one tells you what built it. It runs
// on your focus: today's focus fills the battery by the title, and a piece
// that grew since you last looked gets a level-up sticker.
// The art is static markup (room-art.js); every word from the student's data
// goes in through textContent.
import { el } from "../../src/util.js";
import { getPrefs, setPrefs } from "./ui.js";
import { ART } from "./room-art.js";
import { createCamera } from "./room-motion.js";
import { burst, ring, banner, typeIn } from "./room-fx.js";
import { levelUps, seenLevels } from "./model/room.js";

const F = 100; // half the floor, px
const HOME = { angle: -34, tilt: 58, zoom: 1 };
const ZOOM_STEP = 0.15;
const TURN_STEP = 45;
const TILT_STEP = 8;
const DRAG_TURN = 0.55;
const DRAG_TILT = 0.25;
const TAP_SLOP = 6; // px a pointer may move and still count as a tap
const HOLD_DELAY = 280; // ms on the pad before it turns continuously
const SWOOP_ZOOM = 1.1;
const SWOOP_MS = 780; // the camera's glide (css --rm-ease)
const CELLS = 5; // the battery's cells

// Where each cut-out stands on the floor: x, y (centre of its foot), w, h.
const SPRITES = [
  { id: "desk", x: -46, y: -74, w: 110, h: 96, label: "Desk: study" },
  { id: "shelf", x: 74, y: -54, w: 74, h: 136, label: "Bookshelf: reading" },
  { id: "kit", x: -70, y: 54, w: 88, h: 76, label: "Kit corner: sport and outdoors" },
  { id: "easel", x: 58, y: 62, w: 76, h: 112, label: "Easel: making things" },
  { id: "beanbag", x: 44, y: 0, w: 64, h: 40, label: "Beanbag: rest" },
];
// Where every place is on the floor, for the camera to swoop to.
const PLACE_AT = { ...Object.fromEntries(SPRITES.map((s) => [s.id, [s.x, s.y]])), window: [-36, -100], frames: [100, 0], lights: [-100, 0], journey: [10, 6] };
const WALLS = [0, 90, 180, 270];

const still = () => document.documentElement.dataset.motion === "reduce" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// A node from static, trusted markup (room-art.js and the icons here only).
function art(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  return t.content;
}
function icon(d, size = 18, stroke = 2) {
  return art(`<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`);
}
const HAND = "M8 13V5a1.5 1.5 0 0 1 3 0v6 M11 10.5a1.5 1.5 0 0 1 3 0V12 M14 11.5a1.5 1.5 0 0 1 3 0V13 M17 12.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L5 15a1.6 1.6 0 0 1 2.6-1.8L8 14";
const BOOK = "M3 5c3-2 6-2 9 0v14c-3-2-6-2-9 0z M12 5c3-2 6-2 9 0v14c-3-2-6-2-9 0z";
const BOLT = "M13 2 4 14h7l-1 8 9-12h-7z";

// ---------------------------------------------------------------- the room
const pin = () => el("span", { class: "rm-pin", "aria-hidden": "true" }, [art(ART.pin)]);

function sprite({ id, x, y, w, h, label }) {
  const body = id
    ? el("button", { type: "button", class: "rm-piece", "data-place": id, "aria-label": label }, [art(ART[id]), pin()])
    : el("div", {}, [art(ART.motes)]);
  const shadow = el("i", { class: "rm-shadow", "aria-hidden": "true", style: `left:${x - w * 0.42}px;top:${y - 7}px;width:${w * 0.84}px` });
  const stand = el("div", { class: "rm-sprite", style: `left:${x - w / 2}px;top:${y - h}px;width:${w}px;height:${h}px` }, [body]);
  return [shadow, stand];
}
const wallTransform = (theta, fold) => `rotateZ(${theta}deg) translateY(-${F}px) rotateX(${fold}deg)`;
function wall(theta, inner) {
  return el("div", { class: "rm-wall", "data-theta": String(theta), style: `transform:${wallTransform(theta, -90)}` }, [el("i", { class: "rm-skirt", "aria-hidden": "true" }), ...[].concat(inner || [])]);
}
function base(theta) {
  return el("div", { class: "rm-base", "aria-hidden": "true", style: `transform:rotateZ(${theta}deg) translateY(${F}px) rotateX(-90deg)` });
}
function windowWall() {
  const btn = art(ART.window).querySelector("button");
  btn.setAttribute("aria-label", "Window: the sky");
  btn.removeAttribute("style");
  btn.classList.add("rm-window");
  return btn;
}
function floor(framesList) {
  const frames = el("button", { type: "button", class: "rm-piece rm-frames", "data-place": "frames", "aria-label": "Frames: goals met and chapters known" }, [framesList, pin()]);
  const lights = el("button", { type: "button", class: "rm-piece rm-lights", "data-place": "lights", "aria-label": "Fairy lights: people and helping" }, [art(ART.lights), pin()]);
  const book = el("button", { type: "button", class: "rm-piece rm-book", "data-place": "journey", "aria-label": "Your Journey, the scrapbook" }, [art(ART.journey), pin()]);
  const inner = { 0: windowWall(), 90: frames, 270: lights };
  const centre = el("div", { class: "rm-centre" }, [
    ...WALLS.map(base),
    el("div", { class: "rm-beam", "aria-hidden": "true" }, [el("i")]),
    el("div", { class: "rm-rug", "aria-hidden": "true" }),
    book,
    el("div", { class: "rm-tag", "aria-hidden": "true" }, [el("span", { text: "YOUR JOURNEY" })]),
    ...WALLS.map((t) => wall(t, inner[t])),
    ...SPRITES.flatMap(sprite),
    el("div", { class: "rm-motes", "aria-hidden": "true" }, sprite({ id: null, x: -24, y: -18, w: 50, h: 80 })),
  ]);
  return el("div", { class: "rm-floor-box" }, [el("div", { class: "rm-floor", "aria-hidden": "true" }), centre]);
}

// ---------------------------------------------------------------- the pad
function controls(act) {
  const b = (cls, label, d, fn) => el("button", { type: "button", class: `rm-btn ${cls}`, "aria-label": label, onClick: fn }, d ? [icon(d)] : [el("i")]);
  const left = b("rm-l", "Turn left (hold to keep turning)", "M15 6l-6 6 6 6", () => act.turn(-1));
  const right = b("rm-r", "Turn right (hold to keep turning)", "M9 6l6 6-6 6", () => act.turn(1));
  wireHold(left, -1, act);
  wireHold(right, 1, act);
  const pad = el("div", { class: "rm-pad", role: "group", "aria-label": "Turn the room" }, [left, right, b("rm-u", "Look from higher", "M6 15l6-6 6 6", () => act.tilt(-TILT_STEP)), b("rm-d", "Look from lower", "M6 9l6 6 6-6", () => act.tilt(TILT_STEP)), b("rm-reset", "Reset the view", null, act.reset)]);
  const zoom = el("div", { class: "rm-zoom", role: "group", "aria-label": "Zoom" }, [b("", "Zoom in", "M12 5v14 M5 12h14", () => act.zoom(ZOOM_STEP)), el("i", { "aria-hidden": "true" }), b("", "Zoom out", "M5 12h14", () => act.zoom(-ZOOM_STEP))]);
  const hint = el("span", { class: "rm-hint", "aria-hidden": "true" }, [icon(HAND, 14, 1.6), "Drag to turn · tap anything"]);
  return [pad, zoom, hint];
}
// Holding an arrow keeps the room turning; a quick press steps 45°.
function wireHold(btn, dir, act) {
  let timer = 0;
  const release = () => {
    clearTimeout(timer);
    if (btn.dataset.held === "1") act.holdEnd();
  };
  btn.addEventListener("pointerdown", () => {
    btn.dataset.held = "";
    timer = setTimeout(() => {
      btn.dataset.held = "1";
      act.holdStart(dir);
    }, HOLD_DELAY);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, release));
}

// ---------------------------------------------------------------- the card
function card() {
  const label = el("span", { class: "rm-label" });
  const next = el("span", { class: "rm-next" });
  const name = el("h3", { class: "rm-name" });
  const line = el("p", { class: "rm-line" });
  const fill = el("i");
  const bar = el("span", { class: "rm-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, [fill]);
  const node = el("section", { class: "rm-card", "aria-live": "polite" }, [el("div", { class: "rm-card-top" }, [label, next]), name, line, bar]);
  const show = (p, animate) => {
    node.dataset.place = p.id;
    label.textContent = p.max > 1 ? `${p.area} · Level ${p.level}` : p.area;
    typeIn(name, p.name, animate);
    line.textContent = p.line;
    next.textContent = p.next;
    fill.style.transform = `scaleX(${p.pct})`;
    bar.setAttribute("aria-valuenow", String(Math.round(p.pct * 100)));
    bar.setAttribute("aria-label", `${p.short}: ${Math.round(p.pct * 100)}% of the way to the next level`);
    if (!animate) return;
    node.classList.remove("is-fresh");
    void node.offsetWidth; // restart the sweep
    node.classList.add("is-fresh");
  };
  return { node, show };
}

// Today's charge: a battery whose cells light as you focus today; it goes to Study.
function chargePill() {
  const text = el("span", { class: "rm-charge-text" });
  const cells = Array.from({ length: CELLS }, () => el("i", { class: "rm-cell" }));
  const node = el("a", { class: "rm-charge", href: "#/plan" }, [icon(BOLT, 15, 2.2), el("span", { class: "rm-cells", "aria-hidden": "true" }, cells), text]);
  const show = (c) => {
    const lit = c.minutes > 0 ? Math.max(1, Math.ceil(c.value * CELLS)) : 0;
    cells.forEach((cell, i) => cell.classList.toggle("is-lit", i < lit));
    node.classList.toggle("is-full", c.value >= 1);
    text.textContent = c.label;
    node.setAttribute("aria-label", `Today's charge: ${c.label} of focus. ${c.line} Go to Study.`);
    node.title = c.line;
  };
  return { node, show };
}

/**
 * The room. Call update(buildRoom(world)) whenever the world changes.
 * @param {{onJourney?: () => void}} [opts]
 * @returns {{node: HTMLElement, update: (room: object) => void, destroy: () => void}}
 */
export function createRoom({ onJourney } = {}) {
  let room = null;
  let at = "desk";
  let built = false;
  let cancelBanner = null;
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  };

  const framesList = el("span", { class: "rm-frames-list" });
  const worldEl = el("div", { class: "rm-world" }, [floor(framesList)]);
  const fx = el("div", { class: "rm-fx" });
  const stage = el("div", { class: "rm-stage", tabindex: "0", role: "group", "aria-label": "Your Comfy Zone. Drag or use the arrow keys to turn it, plus and minus to zoom, and tap a piece to see what built it." }, [
    art(`<svg width="0" height="0" class="rm-defs" aria-hidden="true">${ART.defs}</svg>`),
    worldEl,
    fx,
  ]);
  const cam = createCamera(
    (v, live) => {
      worldEl.style.transform = `rotateX(${v.tilt}deg) rotateZ(${v.angle}deg) scale(${v.zoom})`;
      stage.style.setProperty("--rm-counter", `${-v.angle}deg`);
      stage.classList.toggle("is-live", live);
    },
    { home: HOME, still }
  );
  const touched = () => stage.classList.add("is-touched");
  const act = {
    turn: (dir) => (touched(), cam.move((v) => ({ angle: v.angle + dir * TURN_STEP }))),
    tilt: (d) => (touched(), cam.move((v) => ({ tilt: v.tilt + d }))),
    zoom: (d) => (touched(), cam.move((v) => ({ zoom: v.zoom + d }))),
    reset: () => (touched(), cam.reset()),
    holdStart: (dir) => (touched(), cam.holdStart(dir)),
    holdEnd: () => cam.holdEnd(),
  };
  stage.append(...controls(act));

  const chips = el("div", { class: "rm-chips", role: "radiogroup", "aria-label": "Places in the room" });
  const info = card();
  const charge = chargePill();
  const skyLine = el("p", { class: "rm-sky" });
  const head = el("div", { class: "rm-head" }, [
    el("div", {}, [el("h2", { class: "rm-title", id: "w-room", text: "Your Comfy Zone" }), skyLine]),
    el("div", { class: "rm-head-acts" }, [charge.node, el("button", { type: "button", class: "rm-journey", onClick: () => onJourney?.() }, [icon(BOOK, 15, 1.7), "Your Journey"])]),
  ]);
  const node = el("div", { class: "rm" }, [head, stage, info.node, chips]);

  const pieceOf = (id) => stage.querySelector(`.rm-piece[data-place="${id}"]`);
  function pointOf(id) {
    const r = pieceOf(id)?.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top } : { x: s.width / 2, y: s.height / 2 };
  }

  /** Show a place: its card, its pin; the camera swoops to it, and confetti pops, unless told not to. */
  function pick(id, { swoop = true, spark = null, quiet = false } = {}) {
    const place = room?.places.find((p) => p.id === id);
    if (!place) return;
    const animate = !still();
    at = id;
    stage.querySelectorAll(".rm-piece").forEach((b) => b.classList.toggle("is-on", b.dataset.place === id));
    chips.querySelectorAll(".rm-chip").forEach((c) => {
      const on = c.dataset.place === id;
      c.setAttribute("aria-checked", String(on));
      if (on && animate) c.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 360, easing: "cubic-bezier(.3,1.5,.5,1)" });
    });
    info.show(place, animate);
    if (swoop && PLACE_AT[id]) cam.swoopTo(...PLACE_AT[id], SWOOP_ZOOM);
    if (!animate || quiet) return;
    if (spark) burst(fx, spark.x, spark.y, { count: 12 });
    else if (swoop) later(() => burst(fx, pointOf(id).x, pointOf(id).y, { count: 10, power: 0.8 }), SWOOP_MS);
  }

  function celebrate(ups) {
    const up = ups[0];
    const animate = !still();
    later(() => {
      pick(up.id, { swoop: true, quiet: true });
      later(() => {
        const p = pointOf(up.id);
        if (animate) {
          ring(fx, p.x, p.y);
          burst(fx, p.x, p.y, { count: 28, power: 1.7 });
        }
        cancelBanner?.();
        cancelBanner = banner(fx, "LEVEL UP", `${up.short} · Level ${up.to}${ups.length > 1 ? ` · and ${ups.length - 1} more` : ""}`);
        pieceOf(up.id)?.classList.add("is-levelup");
        later(() => pieceOf(up.id)?.classList.remove("is-levelup"), 2600);
      }, animate ? SWOOP_MS : 0);
    }, 260);
  }

  // The room builds itself: the floor spins in, the walls fold up, the pieces pop.
  function buildIn() {
    const end = worldEl.style.transform;
    const angle = cam.view().angle;
    worldEl.animate([{ transform: `rotateX(84deg) rotateZ(${angle - 150}deg) scale(0.3)`, opacity: 0 }, { transform: end, opacity: 1 }], { duration: 1150, easing: "cubic-bezier(.2,.9,.25,1.1)" });
    stage.querySelectorAll(".rm-wall").forEach((w, i) => {
      const t = Number(w.dataset.theta);
      w.animate([{ transform: wallTransform(t, 0), opacity: 0 }, { transform: wallTransform(t, -90), opacity: 1 }], { duration: 700, delay: 380 + i * 90, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "backwards" });
    });
    stage.querySelectorAll(".rm-sprite .rm-piece, .rm-book").forEach((p, i) => {
      p.animate([{ transform: "scale(0)" }, { transform: "scale(1.18)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 560, delay: 720 + i * 80, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "backwards" });
    });
  }

  // Remember what was seen (it follows the student to other devices), and say what grew.
  function remember(next) {
    const prefs = getPrefs();
    const seen = seenLevels(next.places);
    const ups = levelUps(prefs.roomSeen, next.places);
    if (JSON.stringify(prefs.roomSeen) !== JSON.stringify(seen)) setPrefs({ roomSeen: seen });
    return ups;
  }

  wireStage(stage, cam, { touched, pick, act });

  // Builds and level-ups wait until the room is on screen: a celebration
  // nobody sees is wasted. Off screen, its loops stand still.
  let inView = typeof IntersectionObserver !== "function";
  function onSeen() {
    if (!room || !inView || stage.offsetParent === null) return;
    if (!built) {
      built = true;
      if (!still()) buildIn();
    }
    const ups = remember(room);
    if (ups.length) celebrate(ups);
  }
  const seen = inView
    ? null
    : new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        stage.classList.toggle("is-away", !inView);
        cam.pause(!inView);
        onSeen();
      }, { threshold: 0.35 });
  seen?.observe(stage);

  function update(next) {
    room = next;
    stage.dataset.weather = next.weather;
    stage.classList.toggle("lights-on", next.lightsOn);
    charge.show(next.charge);
    skyLine.textContent = next.weatherLine;
    framesList.replaceChildren(...next.frames.map((f) => el("span", { class: "rm-frame" }, [el("b", { text: f.title }), el("small", { text: f.sub })])));
    chips.replaceChildren(...next.places.map((p) => el("button", { type: "button", class: "chip rm-chip", role: "radio", "data-place": p.id, "aria-checked": "false", onClick: () => pick(p.id) }, [el("i", { class: "rm-dot", "aria-hidden": "true" }), p.short])));
    pick(next.places.some((p) => p.id === at) ? at : next.places[0].id, { swoop: false });
    onSeen();
  }

  cam.start();
  return {
    node,
    update,
    destroy() {
      cam.destroy();
      timers.forEach(clearTimeout);
      timers.clear();
      cancelBanner?.();
      seen?.disconnect();
    },
  };
}

// Drag to turn (a fling keeps it spinning), tap a piece, keys from the keyboard.
function wireStage(stage, cam, { touched, pick, act }) {
  let drag = null;
  let moved = 0;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".rm-pad, .rm-zoom")) return;
    const v = cam.view();
    drag = { x: e.clientX, y: e.clientY, angle: v.angle, tilt: v.tilt, on: false };
    moved = 0;
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    if (moved <= TAP_SLOP) return;
    if (!drag.on) {
      drag.on = true;
      touched();
      cam.dragStart();
      stage.classList.add("is-dragging");
      stage.setPointerCapture?.(e.pointerId);
    }
    cam.dragTo(drag.angle + dx * DRAG_TURN, drag.tilt - dy * DRAG_TILT);
  });
  const end = () => {
    if (drag?.on) cam.dragEnd();
    drag = null;
    stage.classList.remove("is-dragging");
  };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => stage.addEventListener(t, end));
  stage.addEventListener("click", (e) => {
    const piece = e.target.closest(".rm-piece");
    if (!piece || moved > TAP_SLOP) return;
    touched();
    const s = stage.getBoundingClientRect();
    const spark = e.detail ? { x: e.clientX - s.left, y: e.clientY - s.top } : null;
    pick(piece.dataset.place, { swoop: true, spark });
  });
  stage.addEventListener("click", (e) => {
    const btn = e.target.closest(".rm-l, .rm-r");
    if (btn?.dataset.held === "1") {
      btn.dataset.held = "";
      e.stopImmediatePropagation();
    }
  }, true);
  const KEYS = { ArrowLeft: () => act.turn(-1), ArrowRight: () => act.turn(1), ArrowUp: () => act.tilt(-TILT_STEP), ArrowDown: () => act.tilt(TILT_STEP), "+": () => act.zoom(ZOOM_STEP), "=": () => act.zoom(ZOOM_STEP), "-": () => act.zoom(-ZOOM_STEP), 0: act.reset };
  stage.addEventListener("keydown", (e) => {
    if (e.target !== stage || !KEYS[e.key]) return;
    e.preventDefault();
    KEYS[e.key]();
  });
}
