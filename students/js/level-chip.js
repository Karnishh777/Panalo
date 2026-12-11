// The level in the bar (the owner, 11 Dec 2026: the header "is missing the
// secret sauce"): your level's number inside a ring that fills towards the
// next one, and its title beside it on wide screens. It leads to Now, where
// the level and the day's quests live. Points come from learning only
// (model/progress-game.js), so the ring never runs backwards.
import { el } from "./ui.js";
import { store, redrawOn } from "./store.js";
import { ring } from "./rings.js";
import { points, levelOf } from "./model/progress-game.js";

const SIZE = 30;
const STROKE = 3;

/** Puts the chip at the start of the bar's right side. Safe to call again. */
export function installLevelChip() {
  const right = document.querySelector(".bar .bar-right");
  if (!right || right.querySelector(".bar-level")) return;
  const chip = el("a", { class: "bar-level", href: "#/now" });
  const level = el("span", { class: "bar-level-main" });
  chip.append(level);
  // The clock sits in the same pill (11 Dec 2026: the level and the time
  // were two loose pieces). shell.js still ticks it by its id.
  const clock = document.getElementById("bar-clock");
  if (clock) chip.append(el("i", { class: "bar-level-sep", "aria-hidden": "true" }), clock);
  right.prepend(chip);
  const draw = () => {
    const lv = levelOf(points({ sessions: store.sessions, topics: store.topics, results: store.results }));
    chip.setAttribute("aria-label", `Level ${lv.level}, ${lv.title}: ${lv.need} points to the next level`);
    chip.title = `Level ${lv.level} · ${lv.title} · ${lv.points} pts`;
    level.replaceChildren(
      ring({ value: lv.fraction, colour: "#ffc47a", size: SIZE, stroke: STROKE, inner: el("b", { class: "num", text: String(lv.level) }) }),
      el("span", { class: "bar-level-name", text: lv.title })
    );
  };
  draw();
  redrawOn(chip, draw);
}
