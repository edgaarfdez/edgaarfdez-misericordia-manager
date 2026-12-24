// Script <script>window.__PATRIMONIO_B64 = {...}</script> con los GLB de las piezas 2.0.
import fs from "node:fs";
import path from "node:path";
const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const PIEZAS = { retablo: "retablo", eccehomo: "ecce-homo", clemencia: "clemencia" };
export function patrimonioScript(calidad = "optimizado") {
  const obj = {};
  for (const [k, f] of Object.entries(PIEZAS)) {
    const p = path.join(mod, "dist/modelos", f, `${f}-${calidad}.glb`);
    if (fs.existsSync(p)) obj[k] = fs.readFileSync(p).toString("base64");
  }
  return `<script>window.__PATRIMONIO_B64=${JSON.stringify(obj)};</script>`;
}
