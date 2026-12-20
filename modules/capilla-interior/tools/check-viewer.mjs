// Prueba de humo del visor autocontenido: carga desde file://, pulsa todos los controles,
// selecciona una pieza y guarda capturas. node tools/check-viewer.mjs [salida/]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = process.argv[2] || path.join(mod, "dist/capturas/visor");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/GPU stall/.test(m.text())) errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
const t0 = Date.now();
await page.goto("file://" + path.join(mod, "dist/capilla-preview.html"));
await page.waitForFunction(() => window.__capilla, null, { timeout: 180000 });
const tLoad = Date.now() - t0;
const steps = [];
const shot = async (name) => { await page.waitForTimeout(600); await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 86 }); steps.push(name); };
await shot("01_iso_seccion");
for (const [sel, name] of [["[data-mode=sinBovedas]", "02_sin_bovedas"], ["#tRoof", "03_tejado"], ["#tRoof", null], ["[data-view=interior]", "04_interior"], ["#tLight", "05_noche"], ["#tLight", null], ["[data-view=retablo]", "06_retablo"], ["[data-view=eccehomo]", "06b_ecce_homo"], ["[data-view=clemencia]", "06c_clemencia"], ["[data-view=pano1]", "07_pano1"], ["[data-view=pano2]", "08_pano2"], ["#tWalls", null], ["[data-view=iso]", "09_iso_sin_muros"], ["#tWalls", null], ["#tReset", null]]) {
  await page.click(sel);
  if (name) await shot(name);
}
// selección: pulsar en el centro de la vista isométrica
await page.mouse.click(640, 420);
await page.waitForTimeout(400);
const info = await page.textContent("#info");
await shot("10_seleccion");
const state = await page.evaluate(() => ({ stats: window.__capilla.api.stats(), calls: window.__capilla.renderer.info.render.calls }));
const res = { tLoad, steps, info, state, errors };
fs.writeFileSync(path.join(out, "_resultado.json"), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
await browser.close();
if (errors.length) process.exit(1);
