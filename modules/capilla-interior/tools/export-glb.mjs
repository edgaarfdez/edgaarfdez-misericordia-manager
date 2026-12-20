// Exporta dist/capilla-interior.glb (maestro, texturas hasta 2048 px) y
// dist/capilla-interior-optimizado.glb (texturas a 512 px). Usa el GLTFExporter de three.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const res = await build({ entryPoints: [path.join(mod, "viewer/export-entry.js")], bundle: true, write: false, format: "iife", target: "es2021", minify: true, nodePaths: [path.resolve(mod, "../../node_modules")] });
const tmp = path.join(mod, "dist/_export.html");
fs.writeFileSync(tmp, `<!doctype html><html><body><script>${res.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
const warn = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") warn.push(m.text()); });
page.on("pageerror", (e) => warn.push("pageerror: " + e.message));
await page.goto("file://" + tmp);
await page.waitForFunction(() => window.ready === true);
const out = {};
for (const [name, opt] of [["capilla-interior.glb", { maxTextureSize: 2048 }], ["capilla-interior-optimizado.glb", { maxTextureSize: 512 }]]) {
  const b64 = await page.evaluate((o) => window.exportGLB(o), opt);
  const file = path.join(mod, "dist", name);
  fs.writeFileSync(file, Buffer.from(b64, "base64"));
  out[name] = (fs.statSync(file).size / 1048576).toFixed(2) + " MiB";
}
await browser.close();
fs.unlinkSync(tmp);
console.log(JSON.stringify({ out, warnings: [...new Set(warn)].slice(0, 10) }, null, 1));
