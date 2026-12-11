// Now's dashboard cards (model/dash-stats.js has the numbers): four tiles
// across (this week against last, results, the best time of day, subjects
// touched this week), "When you study" (a heat map of the last four weeks)
// and "Where the time goes" (a ring split by subject). Each says one plain
// thing in words as well. Called by surfaces/now.js.
import { el } from "./ui.js";
import { formatMinutes } from "./model/time.js";
import { weekCompare, studyHeat, timeShare, resultsTrend, studyCandles, BANDS, WEEKDAYS } from "./model/dash-stats.js";

const NS = "http://www.w3.org/2000/svg";
const HEAT_WEEKS = 4;
const SHARE_DAYS = 30;
const SPARK_W = 120;
const SPARK_H = 34;
const DONUT = 132;
const DONUT_STROKE = 16;
const FALLBACK = "var(--sky)";
const BAND_HOURS = { early: "5 to 9 am", morning: "9 to noon", afternoon: "noon to 4 pm", evening: "4 to 8 pm", night: "8 pm to midnight", late: "after midnight" };

function svg(tag, attrs = {}, kids = []) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  n.append(...kids);
  return n;
}
const pct = (x) => `${Math.round(x * 100)}%`;

/** A change chip: up in mint, down in a quiet grey (a slower week is fine). */
function change(fraction, against) {
  if (fraction === null || fraction === undefined) return el("span", { class: "dk-chip", text: against ? `New since ${against}` : "First week" });
  const up = fraction >= 0;
  return el("span", { class: `dk-chip ${up ? "up" : "down"}`, text: `${up ? "▲" : "▼"} ${pct(Math.abs(fraction))}${against ? ` on ${against}` : ""}` });
}

const CANDLE_DAYS = 14;
const CANDLE_W = 280;
const CANDLE_H = 78;
const CANDLE_PAD = 6;
const dayName = (d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

/**
 * The study index as candles: green when a day lifted it, red when it
 * fell, the wick down to where the index dipped at midnight. Faint grid
 * lines and the latest close marked on the right, like a ticker.
 */
function candleChart(candles) {
  const hi = Math.max(1, ...candles.map((c) => c.high));
  const lo = Math.min(...candles.map((c) => c.low));
  const span = Math.max(1, hi - lo);
  const y = (v) => CANDLE_PAD + (1 - (v - lo) / span) * (CANDLE_H - CANDLE_PAD * 2);
  const step = CANDLE_W / candles.length;
  const body = Math.max(4, step * 0.58);
  const grid = [0.25, 0.5, 0.75].map((f) => svg("line", { x1: 0, x2: CANDLE_W, y1: CANDLE_PAD + f * (CANDLE_H - CANDLE_PAD * 2), y2: CANDLE_PAD + f * (CANDLE_H - CANDLE_PAD * 2), class: "cd-grid" }));
  const last = candles[candles.length - 1];
  const marks = candles.map((c, i) => {
    const cx = i * step + step / 2;
    const top = y(Math.max(c.open, c.close));
    const bottom = y(Math.min(c.open, c.close));
    const cls = `cd ${c.up ? "up" : "down"}${i === candles.length - 1 ? " now" : ""}`;
    return svg("g", { class: cls, style: `--n:${i}` }, [
      svg("title", {}, [`${dayName(c.date)}: ${formatMinutes(c.minutes)} studied; index ${formatMinutes(c.open)} → ${formatMinutes(c.close)}`]),
      svg("line", { x1: cx, x2: cx, y1: y(c.high), y2: y(c.low), class: "cd-wick" }),
      svg("rect", { x: cx - body / 2, y: top, width: body, height: Math.max(1.5, bottom - top), rx: 1.5, class: "cd-body" }),
    ]);
  });
  return svg("svg", { class: "dk-candles", viewBox: `0 0 ${CANDLE_W} ${CANDLE_H}`, preserveAspectRatio: "none", role: "img", "aria-label": `Study index over ${candles.length} days, now ${formatMinutes(last.close)}` }, [
    ...grid,
    svg("line", { x1: 0, x2: CANDLE_W, y1: y(last.close), y2: y(last.close), class: `cd-last ${last.up ? "up" : "down"}` }),
    ...marks,
  ]);
}

/** The study index tile: a ticker for your last seven days. */
function indexTile(sessions, now, w) {
  const candles = studyCandles(sessions, now, CANDLE_DAYS, 7);
  const last = candles[candles.length - 1];
  const greens = candles.filter((c) => c.up && c.close > c.open).length;
  const dayChange = last.close - last.open;
  return el("li", { class: "dk-tile dk-index" }, [
    el("div", { class: "dk-index-head" }, [
      el("div", {}, [
        el("p", { class: "dk-label", text: "Study index · 7 days" }),
        el("p", { class: "dk-value num" }, [formatMinutes(last.close)]),
      ]),
      el("div", { class: "dk-index-side" }, [
        el("span", { class: `dk-tick num ${dayChange >= 0 ? "up" : "down"}`, text: `${dayChange >= 0 ? "▲" : "▼"} ${formatMinutes(Math.abs(dayChange))} today` }),
        change(w.change, "last week"),
      ]),
    ]),
    candleChart(candles),
    el("p", { class: "dk-sub", text: `${greens} green days of the last ${CANDLE_DAYS}. A day beats the one leaving your week, and the index rises.` }),
  ]);
}

/** A line through the results, with a soft fill under it. */
function sparkLine(points) {
  const n = points.length;
  const xy = points.map((p, i) => [n === 1 ? SPARK_W / 2 : (i / (n - 1)) * (SPARK_W - 6) + 3, SPARK_H - 3 - p * (SPARK_H - 6)]);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const last = xy[xy.length - 1];
  return svg("svg", { class: "dk-spark dk-line", viewBox: `0 0 ${SPARK_W} ${SPARK_H}`, "aria-hidden": "true" }, [
    svg("defs", {}, [svg("linearGradient", { id: "dk-line-fill", x1: "0", y1: "0", x2: "0", y2: "1" }, [svg("stop", { offset: "0", class: "g0" }), svg("stop", { offset: "1", class: "g1" })])]),
    svg("path", { class: "fill", d: `${line} L${last[0].toFixed(1)} ${SPARK_H} L${xy[0][0].toFixed(1)} ${SPARK_H} Z` }),
    svg("path", { class: "stroke", d: line }),
    svg("circle", { cx: last[0], cy: last[1], r: 3.2 }),
  ]);
}

function tile(label, value, sub, art, extra = null, kind = "") {
  return el("li", { class: `dk-tile${kind ? ` dk-${kind}` : ""}` }, [
    el("p", { class: "dk-label", text: label }),
    el("p", { class: "dk-value num" }, [value]),
    el("div", { class: "dk-row" }, [el("p", { class: "dk-sub", text: sub }), extra]),
    art,
  ]);
}

/**
 * The four tiles.
 * @param {{ sessions: object[], results: object[], subjects: {name:string, colour:string}[], now: Date }} o
 */
export function kpiStrip({ sessions, results, subjects, now }) {
  const w = weekCompare(sessions, now);
  const r = resultsTrend(results, 3);
  const heat = studyHeat(sessions, now, HEAT_WEEKS);
  const touched = new Set(timeShare(sessions, weekStartOf(now)).map((x) => x.name));
  const dots = el("span", { class: "dk-dots", "aria-hidden": "true" }, subjects.map((s) => el("i", { class: touched.has(s.name) ? "on" : "", style: `--c:${s.colour}` })));
  const bandBars = svg("svg", { class: "dk-spark dk-bands", viewBox: `0 0 ${SPARK_W} ${SPARK_H}`, "aria-hidden": "true" }, heat.byBand.map((m, i) => {
    const max = Math.max(1, ...heat.byBand);
    const h = Math.max(2, (m / max) * (SPARK_H - 2));
    const bw = SPARK_W / BANDS.length;
    return svg("rect", { x: i * bw + 3, y: SPARK_H - h, width: bw - 6, height: h, rx: 2, class: `b-${BANDS[i].id}${heat.best && BANDS[i].id === heat.best.id ? " today" : ""}` });
  }));
  const resultChange = r.average !== null && r.before !== null ? r.average - r.before : null;
  return el("ul", { class: "dk-strip", "aria-label": "Your study at a glance" }, [
    indexTile(sessions, now, w),
    r.count
      ? tile("Results", pct(r.average), `Average of your last ${Math.min(3, r.count)}`, sparkLine(r.points.slice(-8)), resultChange === null ? null : el("span", { class: `dk-chip ${resultChange >= 0 ? "up" : "down"}`, text: `${resultChange >= 0 ? "▲" : "▼"} ${Math.round(Math.abs(resultChange) * 100)} pts` }), "results")
      : tile("Results", "—", "Add a mark on Plan to see the trend", null, null, "results"),
    heat.best ? tile("Best time", heat.best.label, `${BAND_HOURS[heat.best.id]} · ${pct(heat.byBand[BANDS.indexOf(heat.best)] / heat.total)} of your focus`, bandBars, null, "best") : tile("Best time", "—", "Shows after a few blocks", null, null, "best"),
    tile("Subjects this week", subjects.length ? `${subjects.filter((s) => touched.has(s.name)).length} of ${subjects.length}` : String(touched.size), "Studied at least once", null, dots, "subjects"),
  ]);
}

function weekStartOf(d) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

/** "When you study": weekday rows, parts of the day across. */
export function heatPanel({ sessions, now }) {
  const h = studyHeat(sessions, now, HEAT_WEEKS);
  const head = el("div", { class: "panel-head" }, [el("h2", { text: "When you study" }), el("span", { class: "faint small", text: `Last ${HEAT_WEEKS} weeks` })]);
  if (!h.total) return [head, el("p", { class: "muted", text: "After a few focus blocks, this shows the times of day you study." })];
  const cells = [];
  cells.push(el("span", { class: "hm-corner" }));
  for (const b of BANDS) cells.push(el("span", { class: "hm-col", text: b.label }));
  h.grid.forEach((row, d) => {
    cells.push(el("span", { class: "hm-row", text: WEEKDAYS[d] }));
    row.forEach((m, b) => {
      const level = m ? Math.max(0.12, m / h.max) : 0;
      cells.push(el("span", { class: `hm-cell${m ? " lit" : ""}`, style: `--v:${level.toFixed(3)}`, title: `${WEEKDAYS[d]} ${BANDS[b].label.toLowerCase()}: ${formatMinutes(m)}` }));
    });
  });
  // A slice too thin for its words keeps them in its title: labels on a
  // sliver of 1% sat on top of the next one's.
  const LABEL_SHARE = 0.14;
  const split = el("div", { class: "hm-split" }, BANDS.map((b, i) => {
    if (!h.byBand[i]) return null;
    const part = h.byBand[i] / h.total;
    const words = [el("b", { class: "num", text: pct(part) }), el("small", { text: b.label })];
    return el("span", { style: `flex:${h.byBand[i]}`, class: h.best.id === b.id ? "best" : "", title: `${b.label}: ${pct(part)}` }, part >= LABEL_SHARE ? words : []);
  }).filter(Boolean));
  return [
    head,
    el("div", { class: "hm-grid", role: "img", "aria-label": `Most of your focus lands in the ${h.best.label.toLowerCase()}, ${BAND_HOURS[h.best.id]}.` }, cells),
    split,
    el("p", { class: "dk-note" }, [el("span", { class: "dk-spark-ico", "aria-hidden": "true", text: "✦" }), `Most of your focus lands in the ${h.best.label.toLowerCase()}, ${BAND_HOURS[h.best.id]}. Hard topics fit best there.`]),
  ];
}

/** "Where the time goes": the last 30 days split by subject. */
export function sharePanel({ sessions, subjects, now }) {
  const from = new Date(now.getTime() - SHARE_DAYS * 86_400_000);
  const share = timeShare(sessions, from);
  const colour = new Map(subjects.map((s) => [s.name, s.colour]));
  const head = el("div", { class: "panel-head" }, [el("h2", { text: "Where the time goes" }), el("span", { class: "faint small", text: `Last ${SHARE_DAYS} days` })]);
  if (!share.length) return [head, el("p", { class: "muted", text: "Your focus time, split by subject, shows here." })];
  const total = share.reduce((t, x) => t + x.minutes, 0);
  const r = (DONUT - DONUT_STROKE) / 2;
  const len = 2 * Math.PI * r;
  const GAP = share.length > 1 ? 3 : 0;
  let at = 0;
  const arcs = share.map((x) => {
    const seg = Math.max(0, x.part * len - GAP);
    const arc = svg("circle", { cx: DONUT / 2, cy: DONUT / 2, r, fill: "none", "stroke-width": DONUT_STROKE, "stroke-dasharray": `${seg} ${len - seg}`, "stroke-dashoffset": -at, class: "sh-arc", style: `stroke:${colour.get(x.name) || FALLBACK}` });
    at += x.part * len;
    return arc;
  });
  const donut = el("div", { class: "sh-donut" }, [
    svg("svg", { viewBox: `0 0 ${DONUT} ${DONUT}`, width: DONUT, height: DONUT, "aria-hidden": "true" }, [svg("circle", { cx: DONUT / 2, cy: DONUT / 2, r, fill: "none", "stroke-width": DONUT_STROKE, class: "sh-track" }), svg("g", { transform: `rotate(-90 ${DONUT / 2} ${DONUT / 2})` }, arcs)]),
    el("div", { class: "sh-mid" }, [el("b", { class: "num", text: formatMinutes(total).replace(" min", "m").replace(" h ", "h ").replace(" h", "h") }), el("small", { text: "in all" })]),
  ]);
  const legend = el("ul", { class: "sh-legend" }, share.slice(0, 6).map((x) => el("li", { style: `--c:${colour.get(x.name) || FALLBACK}` }, [el("i", { "aria-hidden": "true" }), el("span", { text: x.name }), el("b", { class: "num", text: pct(x.part) })])));
  const least = subjects.filter((s) => !share.some((x) => x.name === s.name));
  const quiet = least.length ? `${least[0].name} hasn't had time this month yet.` : share.length > 1 ? `${share[share.length - 1].name} has had the least time.` : null;
  return [head, el("div", { class: "sh-body" }, [donut, legend]), quiet ? el("p", { class: "dk-note" }, [el("span", { class: "dk-spark-ico", "aria-hidden": "true", text: "✦" }), `${quiet} A short block would even it out.`]) : null];
}
