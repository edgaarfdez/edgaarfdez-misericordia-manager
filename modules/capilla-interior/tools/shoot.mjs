// Renderiza vistas del modelo con Chromium headless. node tools/shoot.mjs <plan.json> <salida/>
// plan.json: [{name, type:"view"|"iso"|"equirect", ...args, lighting}]
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { patrimonioScript } from "./embed.mjs";

const here = path.dirname(new URL(import.meta.url).pathname);
const mod = path.resolve(here, "..");
const [planFile, outDir] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const res = await build({ entryPoints: [path.join(mod, "viewer/harness.js")], bundle: true, write: false, format: "iife", target: "es2021", minify: true, nodePaths: [path.resolve(mod, "../../node_modules")] });
const html = `<!doctype html><html><body style="margin:0;background:#000">${process.env.SIN_PATRIMONIO ? "" : patrimonioScript(process.env.CALIDAD || "optimizado")}<script>${res.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`;
const tmp = path.join(outDir, "_harness.html");
fs.writeFileSync(tmp, html);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
const errors = [];
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/GPU stall due to ReadPixels/.test(m.text())) errors.push(m.type() + ": " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
const t0 = Date.now();
await page.goto("file://" + tmp);
await page.waitForFunction(() => window.ready === true, null, { timeout: 240000 });
const tBuild = Date.now() - t0;
const log = [];
for (const item of plan) {
  if (item.lighting) await page.evaluate((m) => window.setLighting(m), item.lighting);
  const t = Date.now();
  const url = await page.evaluate(([fn, a]) => window[fn](a), [item.type === "iso" ? "isoView" : item.type, item]);
  fs.writeFileSync(path.join(outDir, item.name + ".jpg"), Buffer.from(url.split(",")[1], "base64"));
  log.push({ name: item.name, ms: Date.now() - t });
}
const stats = await page.evaluate(() => window.stats());
fs.writeFileSync(path.join(outDir, "_log.json"), JSON.stringify({ tBuild, log, stats, errors }, null, 1));
console.log(JSON.stringify({ tBuild, stats, errors: errors.slice(0, 20) }, null, 1));
await browser.close();
fs.unlinkSync(tmp);
