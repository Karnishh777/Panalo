// The Comfy Zone's camera (js/room.js): where you look from, and how it
// moves. Discrete moves (the pad, a swoop, reset) glide on the CSS
// transition; continuous ones (a drag, a fling's coast, holding the pad,
// the idle sway) run on one animation frame loop with the transition off.
// Under reduced motion nothing moves by itself: no coast, no sway.

const TILT_MIN = 38;
const TILT_MAX = 72;
const ZOOM_MIN = 0.7;
const ZOOM_MAX = 1.45;
const FRICTION = 0.93; // a fling keeps this much of its speed every 16 ms
const MIN_SPIN = 0.015; // deg per ms: slower than this, the coast stops
const FLING_MIN = 0.06; // deg per ms: a release slower than this doesn't fling
const FLING_MAX = 1.6;
const SAMPLE_MS = 90; // how far back a release looks for its speed
const IDLE_AFTER = 3500;
const SWAY_DEG = 6;
const SWAY_MS = 5600;
const SWAY_RAMP = 1800;
const HOLD_SPEED = 0.13; // deg per ms while the pad is held
const FRAME = 16;
const NEAR_CENTRE = 30; // px: a piece this close to the middle only zooms

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const clampTilt = (t) => clamp(t, TILT_MIN, TILT_MAX);
export const clampZoom = (z) => clamp(+z.toFixed(2), ZOOM_MIN, ZOOM_MAX);

/**
 * The turn that brings a floor point (x, y) to the back of the room, facing
 * you, picked as the nearest such turn to `angle`. Null near the middle.
 */
export function faceAngle(x, y, angle) {
  if (Math.hypot(x, y) < NEAR_CENTRE) return null;
  const target = -90 - (Math.atan2(y, x) * 180) / Math.PI;
  return target + 360 * Math.round((angle - target) / 360);
}

/**
 * @param {(view: {angle: number, tilt: number, zoom: number}, live: boolean) => void} apply
 * @param {{home: object, still: () => boolean}} opts
 */
export function createCamera(apply, { home, still }) {
  const view = { ...home };
  let sway = 0;
  let spin = 0;
  let hold = 0;
  let idleSince = 0;
  let idleTimer = 0;
  let raf = 0;
  let last = 0;
  let live = false;
  let paused = false;
  let samples = [];

  const paint = () => apply({ ...view, angle: view.angle + sway }, live);

  function frame(t) {
    const dt = last ? Math.min(48, t - last) : FRAME;
    last = t;
    if (hold) view.angle += hold * dt;
    if (spin) {
      view.angle += spin * dt;
      spin *= Math.pow(FRICTION, dt / FRAME);
      if (Math.abs(spin) < MIN_SPIN) {
        spin = 0;
        if (!hold) scheduleIdle();
      }
    }
    if (idleSince) sway = SWAY_DEG * Math.min(1, (t - idleSince) / SWAY_RAMP) * Math.sin(((t - idleSince) / SWAY_MS) * 2 * Math.PI);
    const going = hold || spin || idleSince;
    if (!going) live = false;
    paint();
    raf = going ? requestAnimationFrame(frame) : 0;
    if (!going) last = 0;
  }
  function run() {
    live = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  // Stop everything continuous, keeping the room exactly where it is.
  function settle() {
    cancelAnimationFrame(raf);
    clearTimeout(idleTimer);
    raf = 0;
    last = 0;
    spin = 0;
    hold = 0;
    idleSince = 0;
    view.angle += sway;
    sway = 0;
  }
  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (still() || paused) return;
    idleTimer = setTimeout(() => {
      idleSince = performance.now();
      run();
    }, IDLE_AFTER);
  }

  /** A discrete move: patch(view) returns what changes. It glides. */
  function move(patch) {
    settle();
    Object.assign(view, patch({ ...view }));
    view.tilt = clampTilt(view.tilt);
    view.zoom = clampZoom(view.zoom);
    live = false;
    paint();
    scheduleIdle();
  }

  return {
    view: () => ({ ...view, angle: view.angle + sway }),
    move,
    reset: () => move(() => ({ ...home })),
    swoopTo(x, y, zoom) {
      move((v) => ({ angle: faceAngle(x, y, v.angle) ?? v.angle, zoom: Math.max(v.zoom, zoom) }));
    },
    dragStart() {
      settle();
      live = true;
      samples = [];
      paint();
    },
    dragTo(angle, tilt) {
      view.angle = angle;
      view.tilt = clampTilt(tilt);
      const now = performance.now();
      samples = [...samples.filter((s) => now - s.t < SAMPLE_MS), { t: now, angle }];
      paint();
    },
    dragEnd() {
      const [first, end] = [samples[0], samples[samples.length - 1]];
      const speed = first && end && end.t > first.t ? (end.angle - first.angle) / (end.t - first.t) : 0;
      samples = [];
      if (!still() && Math.abs(speed) > FLING_MIN) {
        spin = clamp(speed, -FLING_MAX, FLING_MAX);
        run();
        return;
      }
      live = false;
      paint();
      scheduleIdle();
    },
    holdStart(dir) {
      settle();
      hold = dir * HOLD_SPEED;
      run();
    },
    holdEnd() {
      if (!hold) return;
      settle();
      live = false;
      paint();
      scheduleIdle();
    },
    pause(on) {
      paused = on;
      if (on) {
        settle();
        live = false;
        paint();
      } else scheduleIdle();
    },
    start() {
      paint();
      scheduleIdle();
    },
    destroy: settle,
  };
}
