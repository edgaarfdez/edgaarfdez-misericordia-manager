// Validador oficial glTF + resumen de materiales. Uso: node validar.mjs <carpeta de modelos> <node_modules>
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const [,, dir, nm] = process.argv; const req = createRequire(path.resolve(nm, 'x.js')); const v = req('gltf-validator'); const out = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.glb'))) { const b = new Uint8Array(fs.readFileSync(path.join(dir, f))); const r = await v.validateBytes(b, {maxIssues: 0}); const n = new DataView(b.buffer, b.byteOffset).getUint32(12, true); const j = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + n)));
  out[f] = {errores: r.issues.numErrors, avisos: r.issues.numWarnings, triangulos: r.info.totalTriangleCount, llamadas: r.info.drawCallCount, extensiones: j.extensionsUsed, materiales: Object.fromEntries(j.materials.map(m => [m.name, m.alphaMode || 'OPAQUE'])), imagenes: j.images?.length, codigos: [...new Set(r.issues.messages.map(m => m.severity + ':' + m.code))]}; }
fs.writeFileSync(path.join(dir, 'validacion.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
