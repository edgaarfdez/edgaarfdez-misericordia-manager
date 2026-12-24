// Genera dist/capilla-interior.json (manifiesto de integración) a partir del propio módulo.
// Todos los datos proceden del código del módulo o de ficheros del proyecto citados.
import fs from "node:fs";
import path from "node:path";
import * as T from "three";
import { buildCapillaInterior, VERSION, COLLECTIONS, P, ANCHOR, ENVELOPE, CUT, PATRIMONIO } from "../src/index.js";
import { glbSummary } from "./glbinfo.mjs";

const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const root = buildCapillaInterior({ textures: false });
const api = root.userData.api;
root.updateMatrixWorld(true);
const r3 = (v) => Math.round(v * 1000) / 1000;
const bb = (o) => { const b = new T.Box3().setFromObject(o); return b.isEmpty() ? null : { min: b.min.toArray().map(r3), max: b.max.toArray().map(r3) }; };
const tris = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };

const replacedBy = {};
for (const v of Object.values(PATRIMONIO)) for (const n of v.replaces) replacedBy[n] = v.name;
const hierarchy = {};
for (const [cname, coll] of Object.entries(api.collections)) {
  hierarchy[cname] = {};
  for (const g of coll.children) {
    hierarchy[cname][g.name] = g.children.filter((p) => p.userData?.id).map((p) => ({
      id: p.userData.id, nombre: p.name, categoria: p.userData.cat, estado: replacedBy[p.name] ? `sustituido en 2.0 por ${replacedBy[p.name]} (1.0: ${p.userData.status})` : p.userData.status,
      seleccionable: !!p.userData.selectable, nota: p.userData.note ?? null, bbox: bb(p), triangulos: tris(p),
      materiales: [...new Set(p.children.filter((m) => m.isMesh).map((m) => m.material.name))],
    }));
  }
}
const lights = [];
root.traverse((o) => {
  if (!o.isLight) return;
  const p = o.getWorldPosition(new T.Vector3());
  lights.push({ nombre: o.name, tipo: o.type, posicion: p.toArray().map(r3), color: "#" + o.color.getHexString(), distancia: o.distance ?? null });
});
const modes = {};
for (const m of ["dia", "noche"]) { api.setLighting(m); modes[m] = Object.fromEntries(lights.map((l) => [l.nombre, r3(root.getObjectByName(l.nombre).intensity)])); }
api.setLighting("dia");
for (const l of lights) l.intensidad = { dia: modes.dia[l.nombre], noche: modes.noche[l.nombre] };
const interactivos = [];
root.traverse((o) => { if (o.userData?.interactive) interactivos.push({ id: o.userData.id, nombre: o.name, posicion: o.position.toArray().map(r3), nota: o.userData.note }); });
const seats = api.groups.Mobiliario.getObjectByName("Bancos_nave").userData.seats.map((s) => ({ x: r3(s.x), z: r3(s.z), longitud: r3(s.len) }));
const st = api.stats();
const box = bb(root);

const manifest = {
  modulo: "capilla-interior",
  version: VERSION,
  descripcion: "Interior de la Capilla de la Misericordia (Viveiro) como módulo independiente para Misericordia Manager. No modifica el juego.",
  unidades: "metros",
  escala: ANCHOR.scale,
  sistema: {
    ejes: "Y arriba; +Z hacia las portadas (fachada); −Z hacia el altar; mirando al altar, +X a la derecha (lado de la sacristía).",
    origen: "Centro de la planta OSM 186001860 (planta.json), el mismo origen de la escena del juego. Cerca de E 612721,26 N 4835578,94 (EPSG:25829) según FUENTES.md.",
    deEPSG25829aEscena: "x = 0,362·ΔE + 0,93218·ΔN ; z = 0,93218·ΔE − 0,362·ΔN, con ΔE = E − 612721,259 y ΔN = N − 4835578,943 (siete.js, línea 122).",
    altimetria: "El módulo no altera la altimetría. El pavimento interior de model.js está en y = 0,30 (cara superior de la caja 'floor' del grupo base); el módulo usa y = 0 local para ese plano.",
  },
  anclaje: { ...ANCHOR, nota: "Añadir el grupo raíz a la escena en (x, y, z) = (0, 0,30, 0), sin rotación ni escala." },
  envolvente: { ...ENVELOPE, fuente: "planta.json 186001860 regularizada (8,70 × 19,14 m)" },
  dimensiones: {
    bboxLocal: box,
    nave: { anchura: 2 * P.nave.halfWidth, desdeArcoTriunfal: P.nave.zTriumph, hastaHastial: P.nave.zRear, cornisa: P.nave.corniceTop, claveBoveda: r3(P.nave.corniceTop + P.nave.vaultRise) },
    presbiterio: { anchura: 2 * P.presb.halfWidth, desde: r3(P.nave.zTriumph - P.triumph.depth), hasta: P.presb.zBack, peldaño: P.presb.floor },
    coro: { piso: P.coro.floor, frente: r3(P.nave.zRear - P.coro.depth) },
    nota: "Medidas estimadas por fotogrametría manual de dos fotoesferas (error típico ±0,3 m). Ver INFORME-FIDELIDAD.md.",
  },
  jerarquia: { raiz: "Capilla_Interior", colecciones: COLLECTIONS, piezas: hierarchy },
  seleccionables: api.selectables().map((o) => o.userData.id),
  luces: lights,
  puntosInteractivos: interactivos,
  asientos: seats,
  visibilidad: {
    modos: {
      completo: "todo visible (vista interior técnica)",
      sinBovedas: "oculta la colección Bovedas (vista desde arriba con el tejado oculto)",
      seccion: `oculta Bovedas, Coro, MurosAltos, ArcoFajon, ArcoTriunfal y vanos altos; muestra los cortes de sección a ${CUT} m (vista isométrica de gestión)`,
    },
    api: "root.userData.api.setCutaway('completo'|'sinBovedas'|'seccion'), setLighting('dia'|'noche'), setWalls(bool)",
    alturaCorte: CUT,
  },
  compatibilidadOcultarTejado: {
    juego: "world.js view(i): con i = true se ocultan groups.shell y se muestran groups.inside, groups.ribs y groups.grille (model.js).",
    propuesta: "Al entrar en la vista interior: añadir el módulo, ocultar groups.inside, groups.ribs, groups.grille, groups.ArcoEntrada, groups.ArcoAltar y groups.ceiling, y también groups.base (el módulo trae su propio pavimento a la misma cota y evitaría parpadeo por coplanaridad). Llamar a setCutaway('seccion') para la cámara isométrica y 'sinBovedas' para cámaras más bajas. Al salir, restaurar los grupos y retirar el módulo.",
  },
  patrimonio2: Object.fromEntries(Object.entries(PATRIMONIO).map(([k, v]) => {
    const f = (q) => `dist/modelos/${v.file}/${v.file}-${q}.glb`;
    const info = (q) => { try { const g = glbSummary(path.join(mod, f(q))); return { fichero: f(q), MiB: r3(g.bytes / 1048576), triangulos: g.triangulos, materiales: g.materiales.length, texturas: g.texturas }; } catch { return null; } };
    return [k, { nodo: v.name, id: v.id, estado: "reconstruido", posicion: v.pos, rotacionY: v.rotY, escala: v.scale ?? 1, sustituye: v.replaces, nota: v.note,
      maestro: info("maestro"), optimizado: info("optimizado"), blend: `dist/modelos/${v.file}/${v.file}.blend` }];
  })),
  cargaPatrimonio: "import { loadPatrimonio } from './src/index.js'; await loadPatrimonio(root, { loader: new GLTFLoader(), base: 'modules/capilla-interior/dist/modelos/', calidad: 'optimizado' })",
  estadisticas: st,
  dependencias: { three: "^0.180.0 (la misma del proyecto)", esbuild: "solo para compilar el visor", navegador: "WebGL 2" },
  ficheros: {
    codigo: "src/index.js (buildCapillaInterior)",
    glb: "dist/capilla-interior.glb (maestro: capilla completa con las piezas 2.0 en calidad maestra)",
    glbOptimizado: "dist/capilla-interior-optimizado.glb (piezas 2.0 decimadas, texturas 512 px)",
    modelos: "dist/modelos/<pieza>/<pieza>-maestro.glb | -optimizado.glb | .blend (retablo, ecce-homo, clemencia)",
    blender: "blender/*.py (scripts de reconstrucción; requieren bpy 5.x y los datos CC0 de MakeHuman/MPFB2 en MH_DATA)",
    blend: "dist/capilla-interior.blend",
    visor: "dist/capilla-preview.html",
  },
  estados: { verificado: "forma y posición visibles con claridad en ambas panorámicas", estimado: "presente con seguridad; dimensiones o detalles estimados", pendiente: "volumen provisional; requiere fotogrametría o documentación", reconstruido: "pieza 2.0 modelada en 3D a partir de fotografías; forma interpretada, no medida ni escaneada (ver INFORME-FIDELIDAD.md)" },
};
const out = path.join(mod, "dist/capilla-interior.json");
fs.writeFileSync(out, JSON.stringify(manifest, null, 1));
console.log("dist/capilla-interior.json", (fs.statSync(out).size / 1024).toFixed(1), "KiB", st);
