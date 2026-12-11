// The painted art on the landing (art.js): the wallpaper behind the hero,
// the cast of subject guardians, and Pan. Nothing shows until the
// paintings are known to exist, so the landing never has a hole.
import { art, artImg, onArt, GUARDIANS } from "./art.js";
import { createAura } from "./motion-art.js";

const CAST = [
  ["physics", "Physics"],
  ["chemistry", "Chemistry"],
  ["biology", "Biology"],
  ["maths", "Maths"],
  ["computing", "Computing"],
  ["commerce", "Economics, Business, Accounting"],
  ["words", "English and the humanities"],
  ["art", "Art and Design"],
];

const abs = (u) => new URL(u, location.href).href;

export function initLandingArt() {
  onArt(() => {
    // A phone's hero is tall: the tall wallpaper fits it.
    const narrow = window.matchMedia?.("(max-width: 860px)").matches;
    const wall = (narrow && art("wall-tall")) || art("wall-wide");
    const hero = document.querySelector("#landing .hero");
    if (wall && hero) {
      hero.style.setProperty("--hero-wall", `url("${abs(wall)}")`);
      hero.classList.add("painted");
    }
    cast();
  });
}

function cast() {
  const section = document.getElementById("cast");
  const row = section?.querySelector(".cast-row");
  const members = CAST.filter(([f]) => art(`guardian-${f}`));
  if (!section || !row || members.length < 3 || row.childElementCount) return;
  const [sceneA, sceneB] = section.querySelectorAll(".cast-scene i");
  const name = section.querySelector(".cast-name");
  let front = sceneA;
  // The scenes are big: none is fetched until the section is near.
  let near = !("IntersectionObserver" in window);
  let chosen = null;
  if (!near) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      near = true;
      if (chosen) pick(...chosen);
    }, { rootMargin: "600px 0px" });
    io.observe(section);
  }
  // The chosen one's effect: a few seconds after each choice, then still.
  const aura = createAura();
  const pick = (f, label) => {
    section.style.setProperty("--g", GUARDIANS[f]);
    for (const b of row.children) {
      b.classList.toggle("on", b.dataset.f === f);
      if (b.dataset.f === f && aura.canvas.parentElement !== b) {
        b.append(aura.canvas);
        aura.show(f, GUARDIANS[f]);
      }
    }
    chosen = [f, label];
    const src = near ? art(`scene-${f}`) : null;
    const back = front === sceneA ? sceneB : sceneA;
    back.style.backgroundImage = src ? `url("${abs(src)}")` : "";
    back.classList.add("show");
    front.classList.remove("show");
    front = back;
    name.textContent = label;
  };
  members.forEach(([f, label], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cast-guard";
    b.dataset.f = f;
    b.style.setProperty("--g", GUARDIANS[f]);
    b.style.setProperty("--i", String(i));
    b.setAttribute("aria-label", label);
    b.append(artImg(`guardian-${f}`, { cls: "cast-img", sizes: "(max-width: 860px) 14vw, 11vw" }));
    b.addEventListener("pointerenter", () => pick(f, label));
    b.addEventListener("focus", () => pick(f, label));
    b.addEventListener("click", () => pick(f, label));
    row.append(b);
  });
  const pan = artImg("pan-idle", { cls: "cast-pan-img", alt: "Pan, a small star of molten light with a flame crown and a blue scarf" });
  if (pan) section.querySelector(".cast-pan-art")?.append(pan);
  else section.querySelector(".cast-pan")?.setAttribute("hidden", "");
  section.hidden = false;
  pick(members[0][0], members[0][1]);
}
