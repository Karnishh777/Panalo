import { chromium } from "playwright";
const [,, html, out] = process.argv;
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 950, height: 420 }, deviceScaleFactor: 2 });
await p.goto("file://" + html);
await p.screenshot({ path: out, fullPage: true });
await b.close();
