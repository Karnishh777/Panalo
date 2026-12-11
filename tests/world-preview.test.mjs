// The legend's preview: one feature at full on the globe (world-model.js).
import assert from "node:assert/strict";
import { previewLayers, PREVIEW_FEATURES, blendLayers } from "../students/js/model/world-model.js";

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};
const base = { land: 0.2, earth: 0.1, cities: 0, lights: 0, aurora: 0, forest: 0.2, glow: 0, atmosphere: 0.2, clouds: 0.3, ring: 0, arcs: 0, towns: 0, vital: 0, stars: 0, moonlight: 0, hue: 0, outdoors: 0 };

test("each feature shows at full, and nothing else changes", () => {
  const p = previewLayers(base, "Aurora");
  assert.equal(p.aurora, 1);
  assert.deepEqual({ ...p, aurora: 0 }, base);
  assert.notEqual(p, base, "a new object");
  assert.equal(previewLayers(base, "City lights").cities, 1);
  assert.equal(previewLayers(base, "Clear skies").clouds < base.clouds, true);
  assert.equal(previewLayers(base, "Land").earth, 1);
});

test("a preview never touches the layers that repaint textures", () => {
  for (const f of PREVIEW_FEATURES) {
    const p = previewLayers(base, f);
    assert.equal(p.land, base.land, f);
    assert.equal(p.lights, base.lights, f);
  }
});

test("an unknown feature, or one already full, gives the same layers back", () => {
  assert.equal(previewLayers(base, "Weather"), base);
  const full = { ...base, aurora: 1 };
  assert.equal(previewLayers(full, "Aurora"), full);
});

test("blending eases each number between two sets of layers", () => {
  const b = blendLayers(base, { ...base, aurora: 1, ring: 1 }, 0.25);
  assert.equal(b.aurora, 0.25);
  assert.equal(b.ring, 0.25);
  assert.equal(b.land, base.land);
});

console.log(`world-preview: ${passed} passed`);
