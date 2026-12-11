// A small drawn mark for each subject family (the owner, 10 Dec 2026: "for
// the subjects the small logo might be some vector representing the
// subject, high clarity and detailed"). In place of cropped guardian
// faces: an atom for Physics, a flask for Chemistry, a double helix for
// Biology, a circle-and-triangle for Maths, a chip for Computing, a rising
// chart for Commerce, an open book for languages, a palette for Art.
//
// Each is a 48-unit drawing in two tones: the subject's colour (currentColor)
// for lines and a soft wash, and white for the highlights. Static markup,
// written here, never from data.

const SVG = "http://www.w3.org/2000/svg";

const LINE = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const WASH = 'fill="currentColor" fill-opacity=".22"';
const LIGHT = 'fill="#fff" fill-opacity=".92"';

const DRAWINGS = {
  physics: `
    <circle cx="24" cy="24" r="21" fill="currentColor" fill-opacity=".08"/>
    <ellipse cx="24" cy="24" rx="19" ry="7.5" ${LINE}/>
    <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" ${LINE}/>
    <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(-60 24 24)" ${LINE}/>
    <circle cx="24" cy="24" r="4.6" fill="currentColor"/>
    <circle cx="22.6" cy="22.6" r="1.5" ${LIGHT}/>
    <circle cx="5" cy="24" r="2.2" ${LIGHT}/>
    <circle cx="33.5" cy="40.45" r="2.2" ${LIGHT}/>
    <circle cx="33.5" cy="7.55" r="2.2" ${LIGHT}/>`,
  chemistry: `
    <path d="M13.7 31 Q18.8 28.4 24 31 T34.3 31 A10.5 10.5 0 0 1 13.7 31Z" fill="currentColor" fill-opacity=".55"/>
    <path d="M21 7.5 V17.6 A12 12 0 1 0 27 17.6 V7.5" ${LINE}/>
    <path d="M18 7 H30" ${LINE}/>
    <path d="M15.4 25.5 A9.6 9.6 0 0 0 17 35.4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="21.5" cy="25" r="1.5" ${LIGHT}/>
    <circle cx="26.5" cy="21.5" r="1.1" ${LIGHT}/>
    <circle cx="24.5" cy="34" r="1.3" ${LIGHT}/>
    <circle cx="28.5" cy="36" r=".9" ${LIGHT}/>
    <path d="M30.5 3.5 l.9 1.9 1.9.9 -1.9.9 -.9 1.9 -.9-1.9 -1.9-.9 1.9-.9Z" ${LIGHT}/>`,
  biology: `
    <path d="M32 4 C32 9 16 9 16 14 C16 19 32 19 32 24 C32 29 16 29 16 34 C16 39 32 39 32 44" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/>
    <g stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round">
      <path d="M17.5 12 H30.5"/><path d="M16.5 14 H31.5"/><path d="M17.5 16 H30.5"/>
      <path d="M17.5 22 H30.5"/><path d="M16.5 24 H31.5"/><path d="M17.5 26 H30.5"/>
      <path d="M17.5 32 H30.5"/><path d="M16.5 34 H31.5"/><path d="M17.5 36 H30.5"/>
    </g>
    <path d="M16 4 C16 9 32 9 32 14 C32 19 16 19 16 24 C16 29 32 29 32 34 C32 39 16 39 16 44" ${LINE} stroke-width="2.6"/>
    <circle cx="16" cy="24" r="1.8" ${LIGHT}/>
    <circle cx="32" cy="14" r="1.8" ${LIGHT}/>
    <circle cx="32" cy="34" r="1.8" ${LIGHT}/>`,
  maths: `
    <circle cx="24" cy="24" r="16" fill="currentColor" fill-opacity=".1"/>
    <circle cx="24" cy="24" r="16" ${LINE}/>
    <path d="M8 24 L40 24 L17.6 9.3 Z" ${WASH}/>
    <path d="M8 24 L40 24 L17.6 9.3 Z" ${LINE}/>
    <path d="M14.5 24 A6.5 6.5 0 0 0 13.4 20.4" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M19.3 13.6 l-2.9 1.8 -1.8-2.9" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M24 26 V40" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="1.5 2.5" stroke-linecap="round"/>
    <circle cx="8" cy="24" r="2.2" ${LIGHT}/>
    <circle cx="40" cy="24" r="2.2" ${LIGHT}/>
    <circle cx="17.6" cy="9.3" r="2.2" ${LIGHT}/>
    <circle cx="24" cy="24" r="1.4" fill="currentColor"/>`,
  computing: `
    <g ${LINE} stroke-width="2">
      <path d="M19 14 V8"/><path d="M24 14 V8"/><path d="M29 14 V8"/>
      <path d="M19 34 V40"/><path d="M24 34 V40"/><path d="M29 34 V40"/>
      <path d="M14 19 H8"/><path d="M14 24 H8"/><path d="M14 29 H8"/>
      <path d="M34 19 H40"/><path d="M34 24 H40"/><path d="M34 29 H40"/>
    </g>
    <g ${LIGHT}>
      <circle cx="19" cy="7" r="1.4"/><circle cx="29" cy="7" r="1.4"/><circle cx="19" cy="41" r="1.4"/><circle cx="29" cy="41" r="1.4"/>
      <circle cx="7" cy="24" r="1.4"/><circle cx="41" cy="24" r="1.4"/>
    </g>
    <rect x="14" y="14" width="20" height="20" rx="3.5" ${WASH}/>
    <rect x="14" y="14" width="20" height="20" rx="3.5" ${LINE}/>
    <rect x="19" y="19" width="10" height="10" rx="1.8" fill="currentColor"/>
    <path d="M21 21.5 H25" stroke="#fff" stroke-opacity=".9" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="16.8" cy="16.8" r="1" ${LIGHT}/>`,
  commerce: `
    <rect x="9" y="28" width="6.5" height="12" rx="1.6" ${WASH}/>
    <rect x="18.5" y="22" width="6.5" height="18" rx="1.6" fill="currentColor" fill-opacity=".38"/>
    <rect x="28" y="15" width="6.5" height="25" rx="1.6" fill="currentColor" fill-opacity=".6"/>
    <g ${LINE} stroke-width="1.6"><rect x="9" y="28" width="6.5" height="12" rx="1.6"/><rect x="18.5" y="22" width="6.5" height="18" rx="1.6"/><rect x="28" y="15" width="6.5" height="25" rx="1.6"/></g>
    <path d="M6 41.5 H42" ${LINE}/>
    <path d="M7 26 L16.5 18 L23 21 L38 8" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 8 H38 V14" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="16.5" cy="18" r="1.8" fill="currentColor"/><circle cx="23" cy="21" r="1.8" fill="currentColor"/>`,
  words: `
    <path d="M24 14 C20 10.8 13.5 10 7 11 V37 C13.5 36 20 36.8 24 40 Z" ${WASH}/>
    <path d="M24 14 C28 10.8 34.5 10 41 11 V37 C34.5 36 28 36.8 24 40 Z" fill="currentColor" fill-opacity=".1"/>
    <path d="M24 14 C20 10.8 13.5 10 7 11 V37 C13.5 36 20 36.8 24 40 C28 36.8 34.5 36 41 37 V11 C34.5 10 28 10.8 24 14 Z" ${LINE}/>
    <path d="M24 14 V40" ${LINE} stroke-width="1.6"/>
    <g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linecap="round">
      <path d="M11 17 C14.5 16.6 17.5 17 20.5 18.3"/><path d="M11 22 C14.5 21.6 17.5 22 20.5 23.3"/><path d="M11 27 C14.5 26.6 17.5 27 20.5 28.3"/>
      <path d="M27.5 18.3 C30.5 17 33.5 16.6 37 17"/><path d="M27.5 23.3 C30.5 22 33.5 21.6 37 22"/>
    </g>
    <path d="M31 10.6 V21 l2.6-2 2.6 2 V10.4" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
  art: `
    <path d="M24 7 C13 7 6 14.5 6 23.5 C6 33 13.5 41 22.5 41 C26 41 27 38.5 25.5 36 C24 33.5 25.5 31 28.5 31 H33 C38.5 31 42 27.5 42 22 C42 13.5 34 7 24 7 Z" ${WASH}/>
    <path d="M24 7 C13 7 6 14.5 6 23.5 C6 33 13.5 41 22.5 41 C26 41 27 38.5 25.5 36 C24 33.5 25.5 31 28.5 31 H33 C38.5 31 42 27.5 42 22 C42 13.5 34 7 24 7 Z" ${LINE}/>
    <circle cx="15" cy="19" r="3.2" fill="#ff8170"/>
    <circle cx="23.5" cy="13.5" r="3.2" fill="#ffc47a"/>
    <circle cx="32.5" cy="16" r="3.2" fill="#8fe3e0"/>
    <circle cx="14" cy="28.5" r="3.2" fill="#7ee2a8"/>
    <circle cx="14.2" cy="18" r="1" ${LIGHT}/><circle cx="22.7" cy="12.5" r="1" ${LIGHT}/><circle cx="31.7" cy="15" r="1" ${LIGHT}/><circle cx="13.2" cy="27.5" r="1" ${LIGHT}/>
    <circle cx="33" cy="23.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
};

/**
 * The drawn mark for a subject family (art.js guardianOf). Unknown families
 * get the book.
 * @param {string} family
 * @param {{ size?: number, colour?: string, cls?: string, label?: string }} [o]
 * @returns {SVGSVGElement}
 */
export function subjectIcon(family, { size = 28, colour = "", cls = "", label = "" } = {}) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("class", `sicon ${cls}`.trim());
  if (label) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
  } else svg.setAttribute("aria-hidden", "true");
  if (colour) svg.style.color = colour;
  svg.innerHTML = DRAWINGS[family] || DRAWINGS.words;
  return svg;
}
