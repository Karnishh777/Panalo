// Pan, the little molten star with the blue scarf: his painting when the
// art is there (art.js), else the coded one (motion-art.js), so a place
// that shows him never has a hole. Pan the character is only a face; the
// AI that is also called Pan stays off until its key is set.
import { artImg } from "./art.js";
import { createPan } from "./motion-art.js";

const LABELS = {
  idle: "Pan, a small star of molten light with a blue scarf",
  cheer: "Pan, cheering",
  think: "Pan, thinking",
  sleep: "Pan, asleep",
};

/**
 * Pan in a pose ("idle", "cheer", "think" or "sleep").
 * @param {string} pose
 * @param {{ cls?: string, size?: number, decorative?: boolean }} [o]
 * @returns {HTMLElement}
 */
export function panArt(pose, { cls = "", size = 96, decorative = true } = {}) {
  const label = decorative ? "" : LABELS[pose] || LABELS.idle;
  const img = artImg(`pan-${pose}`, { cls: `pan ${cls}`.trim(), alt: label });
  if (img) return img;
  const live = createPan({ size, pose, label });
  live.canvas.className = `pan pan-live ${cls}`.trim();
  return live.canvas;
}
