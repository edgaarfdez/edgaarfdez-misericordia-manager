// Módulo independiente: interior de la Capilla de la Misericordia (Viveiro).
// buildCapillaInterior() devuelve un THREE.Group autocontenido en coordenadas de la capilla
// del juego (véase params.js e INTEGRACION.md). No modifica la escena ni los sistemas del juego.
import * as T from "three";
import { P, ANCHOR, ENVELOPE, STATUS } from "./params.js";
import { Library } from "./materials.js";
import { buildArquitectura, CUT } from "./arquitectura.js";
import { buildCoro } from "./coro.js";
import { buildReja } from "./reja.js";
import { buildRetablo } from "./retablo.js";
import { buildPresbiterio } from "./presbiterio.js";
import { buildImagineria } from "./imagineria.js";
import { buildMobiliario } from "./mobiliario.js";
import { buildIluminacion } from "./iluminacion.js";

export const VERSION = "2.0.0";

// Jerarquía: Capilla_Interior / <Colección> / <Grupo> / <Pieza> / mallas por material
export const COLLECTIONS = {
  Arquitectura: ["MurosBajos", "MurosAltos", "ArcoFajon", "ArcoTriunfal", "Vanos", "CortesSeccion", "ZonaNoDocumentada"],
  Pavimento: ["Pavimento"],
  Bovedas: ["Bovedas"],
  Coro: ["Coro"],
  Rejeria: ["Reja"],
  Retablo: ["Retablo"],
  Altar: ["Altar"],
  Imagineria: ["Imagineria"],
  Mobiliario: ["Mobiliario"],
  Decoracion: ["Decoracion"],
  Iluminacion: ["Iluminacion"],
  ElementosInteractivos: ["Interactivos"],
};

export function buildCapillaInterior(opts = {}) {
  const lib = opts.library ?? new Library({ textures: opts.textures });
  const root = new T.Group();
  root.name = "Capilla_Interior";
  root.userData = { module: "capilla-interior", version: VERSION, anchor: ANCHOR, envelope: ENVELOPE };
  const meta = (m) => ({ ...m, status: STATUS[m.st] ?? m.st, selectable: m.cat !== "Ayuda" });
  const all = Object.assign(
    {},
    buildArquitectura(lib, meta),
    buildCoro(lib, meta),
    buildReja(lib, meta),
    buildRetablo(lib, meta),
    buildPresbiterio(lib, meta),
    buildImagineria(lib, meta),
    buildMobiliario(lib, meta),
  );
  const light = buildIluminacion(lib, meta, opts);
  all.Iluminacion = light.group;
  const collections = {};
  for (const [cname, keys] of Object.entries(COLLECTIONS)) {
    const c = new T.Group();
    c.name = cname;
    for (const k of keys) if (all[k]) { all[k].name = k; c.add(all[k]); }
    collections[cname] = c;
    root.add(c);
  }
  if (all.CortesSeccion) all.CortesSeccion.visible = false;

  // --- API de visibilidad ---
  let cutaway = "completo";
  function setCutaway(mode) {
    // completo: todo · sinBovedas: oculta bóvedas (vista desde arriba sin tejado)
    // seccion: además corta muros y arcos a CUT m (vista isométrica de gestión)
    cutaway = mode;
    const sec = mode === "seccion", noV = mode !== "completo";
    collections.Bovedas.visible = !noV;
    collections.Coro.visible = !sec; // el coro alto (piso a 4,25 m) taparía la nave en la vista de gestión
    for (const k of ["MurosAltos", "ArcoFajon", "ArcoTriunfal"]) all[k].visible = !sec;
    all.CortesSeccion.visible = sec;
    all.Vanos.traverse((o) => { if (o.isMesh && o.geometry.boundingSphere?.center.y > CUT) o.visible = !sec; });
    light.setCutaway(sec);
  }
  function setLighting(mode) { light.set(mode); }
  function setWalls(v) { for (const k of ["MurosBajos", "MurosAltos", "ArcoFajon", "ArcoTriunfal", "Vanos", "CortesSeccion"]) all[k].visible = v && (k !== "CortesSeccion" || cutaway === "seccion"); }
  function selectables() {
    const out = [];
    root.traverse((o) => { if (o.userData?.selectable && (o.userData.patrimonio || o.children.some((c) => c.isMesh))) out.push(o); });
    return out;
  }
  function stats() {
    let tris = 0, meshes = 0, verts = 0;
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      meshes++;
      const g = o.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
      tris += n * (o.isInstancedMesh ? o.count : 1); verts += g.attributes.position.count;
    });
    return { triangles: Math.round(tris), meshes, vertices: verts, materials: lib.all().length, pieces: selectables().length };
  }
  root.userData.api = { setCutaway, setLighting, setWalls, selectables, stats, lights: light, library: lib, groups: all, collections };
  return root;
}
export { P, ANCHOR, ENVELOPE, CUT };
export { PATRIMONIO, attachPatrimonio, loadPatrimonio } from "./patrimonio.js";
