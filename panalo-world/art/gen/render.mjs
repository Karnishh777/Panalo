// Expands a board's template with its own renderVals(), for a static preview.
import fs from "node:fs";
const [, , file, out] = process.argv;
const src = fs.readFileSync(file, "utf8");
const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
globalThis.DCLogic = class { constructor() { this.state = {}; } setState(o) { Object.assign(this.state, o); } };
const K = new Function(code + ";return Component")();
const v = new K({}).renderVals();
const get = (scope, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), scope);
const val = (x) => (typeof x === "function" ? "" : x == null ? "" : String(x));
const subst = (s, scope) => s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, p) => val(get(scope, p)));
const ifs = (s, scope) => s.replace(/<sc-if value="\{\{\s*([\w.]+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (_, p, inner) => (get(scope, p) ? inner : ""));
let body = src.match(/<x-dc>([\s\S]*?)<\/x-dc>/)[1];
const helmet = (body.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ""])[1];
body = body.replace(/<helmet>[\s\S]*?<\/helmet>/, "");
body = body.replace(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (_, p, as, inner) =>
  (get(v, p) || []).map((item) => subst(ifs(inner, { ...v, [as]: item }), { ...v, [as]: item })).join(""));
body = subst(ifs(body, v), v);
const left = body.match(/\{\{[^}]*\}\}/g);
fs.writeFileSync(out, `<!doctype html><html><head><meta charset="utf-8">${helmet}</head><body>${body}</body></html>`);
console.log(file.split("/").pop(), left ? "UNRESOLVED " + left.slice(0, 3).join(" ") : "ok");
