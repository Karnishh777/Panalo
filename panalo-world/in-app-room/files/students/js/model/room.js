// The Comfy Zone (the room on the World page): what each piece of the room
// is, built from the same numbers as the world (world-model.js buildWorld).
// Pure: nothing is stored. A new room starts furnished (level 1), and a
// piece only ever grows with what was done; time away dims the window, it
// never takes anything back.
import { formatMinutes } from "./time.js";

const HOUR = 60;
// Minutes, all time, for the desk; minutes in the last 30 days for the rest.
const DESK_STEPS = [0, 1, 5, 10, 25, 50, 100, 250].map((h) => h * HOUR);
const LIFE_STEPS = [0, 30, 120, 300, 600, 1200];
const FRAME_LIMIT = 4;
// Today's charge: the room glows fullest after this much focus in a day.
const FULL_CHARGE = 120;

const PIECES = [
  { id: "desk", short: "Desk", area: "Study", names: ["A plain desk", "A tidy desk", "A desk with a lamp", "A desk with a plant", "A well-used desk", "A scholar's desk", "A desk with a view", "A master's desk"] },
  { id: "shelf", short: "Shelf", area: "Reading", kinds: ["read"], names: ["One book", "A short row", "A full shelf", "Two shelves", "A small library", "A reader's wall"] },
  { id: "kit", short: "Kit", area: "Sport and outdoors", kinds: ["move", "outdoors"], names: ["A pair of shoes", "Shoes and a ball", "A kit bag", "A kit corner", "A trophy hook", "A champion's corner"] },
  { id: "easel", short: "Easel", area: "Making things", kinds: ["create"], names: ["A blank canvas", "A first sketch", "A painting", "Paint everywhere", "A gallery corner", "A studio"] },
  { id: "beanbag", short: "Beanbag", area: "Rest", kinds: ["rest"], names: ["A cushion", "A beanbag", "A beanbag and blanket", "A reading nook", "A cosy nook", "The comfiest spot"] },
  { id: "lights", short: "Lights", area: "People and helping", kinds: ["connect", "help"], names: ["One bulb", "A short string", "A string of lights", "Lights on two walls", "Lights everywhere", "A glowing room"] },
];

/** Which step of a ladder `value` has reached: level (1-based), and how far to the next (0..1). */
export function stepOf(steps, value) {
  const v = Math.max(0, Number(value) || 0);
  let i = 0;
  while (i + 1 < steps.length && v >= steps[i + 1]) i++;
  const last = i === steps.length - 1;
  const pct = last ? 1 : (v - steps[i]) / (steps[i + 1] - steps[i]);
  return { level: i + 1, max: steps.length, pct: Math.min(1, Math.max(0, pct)), toNext: last ? 0 : steps[i + 1] - v };
}

function lifeMinutes(life30, kinds) {
  return kinds.reduce((n, k) => n + (Number(life30?.[k]) || 0), 0);
}

function piece(def, stats) {
  const isDesk = def.id === "desk";
  const minutes = isDesk ? stats.studyMinutesTotal || 0 : lifeMinutes(stats.life30, def.kinds);
  const s = stepOf(isDesk ? DESK_STEPS : LIFE_STEPS, minutes);
  const when = isDesk ? "in all" : "in the last 30 days";
  const line = minutes > 0 ? `${formatMinutes(minutes)} of ${def.area.toLowerCase()} ${when}.` : `Ready for your first ${def.area.toLowerCase()}.`;
  const next = s.toNext ? `${formatMinutes(s.toNext)} to level ${s.level + 1}` : "Top level";
  return { id: def.id, short: def.short, area: def.area, name: def.names[s.level - 1], level: s.level, max: s.max, pct: s.pct, line, next };
}

/** The sky in the window, from how recently anything happened. No guilt. */
export function weatherOf(stats) {
  const d = stats.daysSinceActive;
  if (d === null || d === undefined) return { weather: "sun", line: "Morning light. A new room, ready when you are." };
  if (stats.due && d < 1) return { weather: "soft", line: `A little mist on the glass: ${stats.due} chapter${stats.due > 1 ? "s" : ""} due for review.` };
  if (d === 0) return { weather: "sun", line: "Sun through the window. You were here today." };
  if (d === 1) return { weather: "soft", line: "Soft light. You were here yesterday." };
  if (d < 7) return { weather: "grey", line: "A quiet grey sky. Everything you built is here, and it brightens when you're back." };
  return { weather: "rain", line: "Rain on the glass. The room kept everything you built." };
}

/** The frames on the wall: goals met, and the chapters you know. */
export function framesOf(world) {
  const done = (world.moons || []).filter((m) => m.done).map((m) => ({ title: String(m.title || "A goal"), sub: "Goal met" }));
  const known = world.stats?.known || 0;
  const chapters = known ? [{ title: `${known} chapter${known > 1 ? "s" : ""}`, sub: "Known well" }] : [];
  const frames = [...chapters, ...done].slice(0, FRAME_LIMIT);
  return frames.length ? frames : [{ title: "Your first frame", sub: "A goal met or a chapter known hangs here" }];
}

/** Today's charge: how full the battery is from today's focus (0..1), in words too. */
export function chargeOf(stats) {
  const minutes = Math.max(0, Math.round(Number(stats?.focusMinutesToday) || 0));
  const value = Math.min(1, minutes / FULL_CHARGE);
  let line = "Charge it with a focus block.";
  if (minutes >= FULL_CHARGE) line = "Fully charged today.";
  else if (minutes >= FULL_CHARGE / 2) line = "Over halfway charged.";
  else if (minutes > 0) line = "Warming up.";
  return { minutes, value, label: minutes ? `${formatMinutes(minutes)} today` : "0 min today", line };
}

/**
 * Which pieces grew since the student last looked: levels now against the
 * levels seen ({ id: level }). Nothing to celebrate on a first visit.
 */
export function levelUps(seen, places) {
  if (!seen || typeof seen !== "object") return [];
  return places.filter((p) => p.max > 1 && Number.isFinite(seen[p.id]) && p.level > seen[p.id]).map((p) => ({ id: p.id, short: p.short, from: seen[p.id], to: p.level, name: p.name }));
}

/** The levels to remember as seen. */
export function seenLevels(places) {
  return Object.fromEntries(places.filter((p) => p.max > 1).map((p) => [p.id, p.level]));
}

const SKY_NAMES = { sun: "Clear sky", soft: "Soft light", grey: "Grey sky", rain: "Rain" };

function framesPlace(frames, isEmpty) {
  const n = frames.length;
  const name = isEmpty ? "An empty frame" : `${n} frame${n > 1 ? "s" : ""} on the wall`;
  const line = isEmpty ? "Meet a goal or know a chapter well, and it hangs here." : frames.map((f) => f.title).join(" · ");
  return { id: "frames", short: "Frames", area: "Goals and chapters", name, level: 1, max: 1, pct: isEmpty ? 0 : 1, line, next: isEmpty ? "" : `${n} hung` };
}

function journeyPlace(count) {
  const line = count ? `${count} discover${count > 1 ? "ies" : "y"} so far, kept like pages in a scrapbook.` : "Your first discovery lands here the day it happens.";
  return { id: "journey", short: "Journey", area: "Your Journey", name: "The scrapbook on the rug", level: 1, max: 1, pct: count ? 1 : 0, line, next: "" };
}

/**
 * The whole room from buildWorld's output.
 * @returns {{places: object[], weather: string, weatherLine: string, lightsOn: boolean, frames: object[], journey: number}}
 */
export function buildRoom(world) {
  const stats = world?.stats || {};
  const places = PIECES.map((def) => piece(def, stats));
  const { weather, line } = weatherOf(stats);
  const sky = { id: "window", short: "Window", area: "The sky", name: SKY_NAMES[weather], level: 1, max: 1, pct: 1, line, next: "" };
  const frames = framesOf({ ...world, stats });
  const isEmpty = frames.length === 1 && frames[0].title === "Your first frame";
  const journey = (world?.discoveries || []).length;
  return {
    places: [...places, sky, framesPlace(frames, isEmpty), journeyPlace(journey)],
    weather,
    weatherLine: line,
    lightsOn: places.find((p) => p.id === "lights").level > 1,
    frames,
    journey,
    charge: chargeOf(stats),
  };
}
