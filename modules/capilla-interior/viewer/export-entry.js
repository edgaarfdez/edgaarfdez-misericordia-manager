// Entrada de exportación GLB (se ejecuta en Chromium headless desde tools/export-glb.mjs).
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { buildCapillaInterior, VERSION } from "../src/index.js";
import { attachEmbedded } from "./embedded.js";

window.exportGLB = async ({ maxTextureSize = 4096, lights = true } = {}) => {
  const root = buildCapillaInterior({ textures: true });
  const api = root.userData.api;
  await attachEmbedded(root);
  api.setCutaway("completo");
  api.setLighting("dia");
  // userData serializable (las funciones de la API no viajan al GLB)
  delete root.userData.api;
  root.userData.generator = "capilla-interior " + VERSION;
  if (!lights) root.traverse((o) => { if (o.isLight) o.visible = false; });
  root.traverse((o) => { if (o.isHemisphereLight) o.visible = false; }); // no admitida por glTF
  // Orientación de focos y sol: el objetivo pasa a ser hijo del foco (convención glTF).
  root.updateMatrixWorld(true);
  const aimed = [];
  root.traverse((o) => { if ((o.isSpotLight || o.isDirectionalLight) && o.target) aimed.push(o); });
  aimed.forEach((o) => {
    {
      const t = o.target.getWorldPosition(new T.Vector3());
      o.lookAt(t);
      o.target.removeFromParent();
      o.add(o.target);
      o.target.position.set(0, 0, -1);
    }
  });
  // Texturas de color en JPEG (las de ruido procedural no comprimen en PNG)
  const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap"]) {
      const t = o.material[k];
      if (t && !seen.has(t) && !o.material.transparent) { t.userData.mimeType = "image/jpeg"; seen.add(t); }
    }
  });
  const scene = new T.Scene();
  scene.add(root);
  const buf = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true, maxTextureSize });
  let s = "";
  const u8 = new Uint8Array(buf);
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};
window.ready = true;
