// Carga de las piezas patrimoniales 2.0 incrustadas en el HTML (window.__PATRIMONIO_B64, que
// escriben tools/build.mjs, tools/shoot.mjs y tools/export-glb.mjs) o, si no están, por URL.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { loadPatrimonio } from "../src/patrimonio.js";

export function embeddedBuffers() {
  const b = (typeof window !== "undefined" && window.__PATRIMONIO_B64) || {};
  const out = {};
  for (const [k, v] of Object.entries(b)) {
    const bin = atob(v);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    out[k] = u.buffer;
  }
  return out;
}

export async function attachEmbedded(root) {
  const buffers = embeddedBuffers();
  const keys = Object.keys(buffers);
  if (!keys.length) return {};
  return loadPatrimonio(root, { loader: new GLTFLoader(), buffers, keys });
}
