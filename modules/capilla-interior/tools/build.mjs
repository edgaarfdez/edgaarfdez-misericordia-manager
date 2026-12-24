// Genera dist/capilla-preview.html (visor autocontenido, sin servidor ni dependencias externas).
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { patrimonioScript } from "./embed.mjs";
const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const res = await build({
  entryPoints: [path.join(mod, "viewer/viewer.js")], bundle: true, write: false, format: "iife",
  target: "es2021", minify: true, legalComments: "none", nodePaths: [path.resolve(mod, "../../node_modules")],
});
const js = res.outputFiles[0].text.replaceAll("</script", "<\\/script");
const tpl = fs.readFileSync(path.join(mod, "viewer/template.html"), "utf8");
const out = path.join(mod, "dist/capilla-preview.html");
fs.mkdirSync(path.dirname(out), { recursive: true });
const pat = patrimonioScript(process.env.CALIDAD || "optimizado");
fs.writeFileSync(out, tpl.replace("<script>/*BUNDLE*/", () => pat + "<script>/*BUNDLE*/").replace("/*BUNDLE*/", () => js));
console.log("dist/capilla-preview.html", (fs.statSync(out).size / 1024).toFixed(0), "KiB");
