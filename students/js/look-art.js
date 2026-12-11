// The art in each look's own style (the owner, 11 Dec 2026: "the characters
// in signal should give the vibe, the backdrop and PAN too"; Signal and
// Verse had kept Glass's painting). The paintings stay the same files: each
// look redraws them on the fly.
//
//   signal  a dot-matrix LED panel: the guardians in white dots, Pan the
//           one red (css/look-art.css masks the images into dots).
//   verse   comic ink: flat colour in a few tones, a black ink line round
//           every shape. That needs an SVG filter, which this module adds
//           to the page once; css/look-art.css points the images at it.
// Called once from shell.js (initShell).

const SVG_NS = "http://www.w3.org/2000/svg";
const INK_ID = "verse-ink";
// Five tones a channel: flat comic colour, not a posterised photo.
const TONES = "0 0.22 0.48 0.76 1";

function make(tag, attrs = {}, kids = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}

/** The comic-ink filter: flat tones, more colour, an ink line on the edges. */
function inkFilter() {
  const channel = (name) => make(name, { type: "discrete", tableValues: TONES });
  return make("filter", { id: INK_ID, x: "0", y: "0", width: "1", height: "1", "color-interpolation-filters": "sRGB" }, [
    make("feColorMatrix", { in: "SourceGraphic", type: "saturate", values: "1.45", result: "rich" }),
    make("feComponentTransfer", { in: "rich", result: "flat" }, [channel("feFuncR"), channel("feFuncG"), channel("feFuncB")]),
    // Edges: a Laplacian on the grey image, made into black ink where strong.
    make("feColorMatrix", { in: "SourceGraphic", type: "saturate", values: "0", result: "grey" }),
    make("feConvolveMatrix", { in: "grey", order: "3", kernelMatrix: "-1 -1 -1 -1 8 -1 -1 -1 -1", preserveAlpha: "true", result: "edge" }),
    make("feColorMatrix", { in: "edge", type: "matrix", values: "0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 0 0.05  3.2 3.2 3.2 0 -0.45", result: "ink" }),
    make("feComposite", { in: "ink", in2: "flat", operator: "over", result: "inked" }),
    make("feComposite", { in: "inked", in2: "SourceGraphic", operator: "in" }),
  ]);
}

/** Adds the look filters to the page once. Safe to call again. */
export function installLookArt() {
  if (document.getElementById(INK_ID)) return;
  const svg = make("svg", { width: "0", height: "0", "aria-hidden": "true", focusable: "false", class: "look-art-defs" }, [make("defs", {}, [inkFilter()])]);
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  document.body.append(svg);
}
