// Lectura mínima de un GLB (cabecera y fragmento JSON) para pruebas y manifiesto, sin navegador.
import fs from "node:fs";
export function readGLB(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error("no es GLB: " + file);
  const len = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
  return { json, bytes: b.length };
}
export function glbSummary(file) {
  const { json, bytes } = readGLB(file);
  let tris = 0, conColor = 0;
  const mins = [Infinity, Infinity, Infinity], maxs = [-Infinity, -Infinity, -Infinity];
  for (const m of json.meshes || []) for (const p of m.primitives) {
    const acc = json.accessors[p.indices ?? p.attributes.POSITION];
    tris += (p.indices !== undefined ? acc.count : json.accessors[p.attributes.POSITION].count) / 3;
    if (p.attributes.COLOR_0 !== undefined) conColor++;
    const pa = json.accessors[p.attributes.POSITION];
    if (pa.min) for (let i = 0; i < 3; i++) { mins[i] = Math.min(mins[i], pa.min[i]); maxs[i] = Math.max(maxs[i], pa.max[i]); }
  }
  const root = (json.nodes || []).find((n) => n.extras && n.extras.patrimonio);
  return {
    bytes, triangulos: Math.round(tris), mallas: (json.meshes || []).length, materiales: (json.materials || []).map((m) => m.name),
    texturas: (json.images || []).length, primitivasConColorVertice: conColor, bboxLocal: { min: mins, max: maxs },
    raiz: root ? { nombre: root.name, extras: root.extras } : null,
  };
}
