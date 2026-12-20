// Escribe la tabla de fichas de piezas (desde dist/capilla-interior.json) al final de INFORME-FIDELIDAD.md,
// entre los marcadores <!-- fichas --> … <!-- /fichas -->.  Uso: node tools/fichas.mjs
import fs from "node:fs";
import path from "node:path";
const mod = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const man = JSON.parse(fs.readFileSync(path.join(mod, "dist/capilla-interior.json"), "utf8"));
const rows = [];
for (const [col, groups] of Object.entries(man.jerarquia.piezas))
  for (const [grp, list] of Object.entries(groups)) for (const p of list) rows.push({ col, grp, ...p });
const esc = (t) => String(t ?? "").replace(/\|/g, "/").replace(/\n/g, " ");
const table = ["| Pieza | Colección / grupo | Estado | Triángulos | Nota |", "|---|---|---|---:|---|",
  ...rows.map((p) => `| ${p.nombre} | ${p.col} / ${p.grp} | ${p.estado} | ${p.triangulos ?? "—"} | ${esc(p.nota)} |`)].join("\n");
const f = path.join(mod, "INFORME-FIDELIDAD.md");
let s = fs.readFileSync(f, "utf8");
const block = `<!-- fichas -->\n${table}\n<!-- /fichas -->`;
s = /<!-- fichas -->[\s\S]*<!-- \/fichas -->/.test(s) ? s.replace(/<!-- fichas -->[\s\S]*<!-- \/fichas -->/, block) : s.trimEnd() + "\n\n" + block + "\n";
fs.writeFileSync(f, s);
console.log(rows.length, "piezas");
