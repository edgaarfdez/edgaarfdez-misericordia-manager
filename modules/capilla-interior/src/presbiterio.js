// Altar y ajuar del presbiterio (fotoesferas 1 y 2, a través de la reja).
// Documentado: altar adosado al retablo con mantel; mesa de celebración exenta con frontal
// de encaje; candeleros dorados; sillas de respaldo tallado; altares en los dos arcosolios con
// mantel; consola dorada con querubines (arcosolio izquierdo); peana de madera del Ecce-Homo
// (arcosolio derecho); peana de la Dolorosa; lampadarios votivos (eléctricos blancos y vasos
// rojos); dos óvalos pintados con marco rococó dorado a ambos lados del retablo.
import * as T from "three";
import { P } from "./params.js";
import { Part, PI } from "./kit.js";
import { RET } from "./retablo.js";

const pr = P.presb, y0 = pr.floor, yd = pr.floor + pr.altarStep, zB = pr.zBack;
const zc = (P.nave.zTriumph - P.triumph.depth + zB) / 2; // eje de los arcosolios
const ax = pr.halfWidth; // plano de los muros laterales del presbiterio

// Anclajes que usa imagineria.js (coordenadas del módulo)
export const PRESB_ANCHORS = {
  eccehomo: [ax + 0.22, y0 + 0.95 + 0.42, zc + 0.05], // sobre la peana de madera
  santoIzq: [-(ax + 0.28), y0 + 1.75, zc], // sobre la consola dorada
  dolorosa: [2.12, y0 + 0.62, zB + 0.75], // sobre peana de columna
  crucifijo: [0, yd + 1.0, zB + 0.62],
};

const CANDLESTICK = [[0.001, 0], [0.07, 0], [0.07, 0.02], [0.04, 0.05], [0.05, 0.08], [0.018, 0.12], [0.022, 0.2], [0.014, 0.26],
  [0.026, 0.3], [0.014, 0.34], [0.014, 0.4], [0.04, 0.42], [0.04, 0.44], [0.001, 0.44]];

export function buildPresbiterio(lib, meta) {
  const g = new T.Group();
  const mk = (name, id, note, st = "E", cat = "Altar") => new Part(lib, name, meta({ id, cat, st, note }));

  // ---- Altar mayor adosado al retablo ----
  const am = mk("Altar_mayor", "altar-mayor", "Altar adosado al retablo, cubierto con mantel blanco. Frontal no visible.");
  const zAm = RET.zBack + RET.depth + 0.4;
  am.box(2.3, 0.95, 0.72, "polyCream", 0, yd + 0.475, zAm);
  am.box(2.42, 0.03, 0.84, "cloth", 0, yd + 0.965, zAm);
  for (const e of [-1, 1]) am.box(0.02, 0.4, 0.84, "cloth", e * 1.21, yd + 0.78, zAm);
  am.box(2.42, 0.32, 0.02, "cloth", 0, yd + 0.82, zAm + 0.42);
  // Gradilla
  am.box(1.6, 0.12, 0.2, "polyCream", 0, yd + 1.04, zAm - 0.24);
  g.add(am.build());

  // ---- Mesa de celebración exenta ----
  const mc = mk("Altar_mesa_celebracion", "mesa-celebracion", "Mesa de altar exenta, cara a la nave, con mantel y frontal de encaje.");
  const zMc = -3.25;
  mc.box(1.9, 0.92, 0.78, "woodDark", 0, yd + 0.46, zMc);
  mc.box(2.0, 0.025, 0.9, "cloth", 0, yd + 0.935, zMc);
  mc.box(2.0, 0.5, 0.015, "lace", 0, yd + 0.68, zMc + 0.455);
  for (const e of [-1, 1]) mc.box(0.015, 0.5, 0.9, "lace", e * 1.0, yd + 0.68, zMc);
  g.add(mc.build());

  // ---- Candeleros, cruz de altar ----
  const cd = mk("Altar_candeleros", "candeleros", "Candeleros dorados con velas y cruz de altar.", "E", "Altar");
  for (const [x, z, yy] of [[-0.55, zAm, yd + 0.98], [0.55, zAm, yd + 0.98], [-0.75, zMc, yd + 0.95], [0.75, zMc, yd + 0.95]]) {
    cd.lathe(CANDLESTICK, "gold", x, yy, z, 12);
    cd.cyl(0.018, 0.018, 0.24, "candle", x, yy + 0.56, z, 10);
  }
  {
    const [x, y, z] = PRESB_ANCHORS.crucifijo;
    cd.lathe(CANDLESTICK.slice(0, 8), "gold", x, yd + 1.1, z, 12);
    cd.box(0.025, 0.5, 0.02, "gold", x, y + 0.45, z);
    cd.box(0.26, 0.025, 0.02, "gold", x, y + 0.56, z);
  }
  g.add(cd.build());

  // ---- Sillas de respaldo tallado ----
  const si = mk("Altar_sillas", "sillas-presbiterio", "Sillas de madera oscura con respaldo de silueta recortada (tallado). Posición y orientación estimadas.", "E", "Mobiliario");
  for (const [x, z, ry] of [[-1.35, -2.75, PI / 2], [1.35, -2.75, -PI / 2]]) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    let [px, pz] = at(0, 0);
    si.box(0.5, 0.05, 0.46, "woodCarved", px, yd + 0.47, pz, { rot: [0, ry, 0] });
    for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
      [px, pz] = at(lx, lz);
      si.box(0.04, 0.46, 0.04, "woodCarved", px, yd + 0.23, pz);
    }
    [px, pz] = at(0, -0.21);
    si.add(chairBack(), "woodCarved", { pos: [px, yd + 0.5, pz], rot: [0, ry, 0] });
  }
  g.add(si.build());

  // ---- Altares de los arcosolios ----
  const al = mk("Altares_arcosolios", "altares-laterales", "Mesas de altar con mantel blanco dentro de los dos arcosolios.");
  for (const sg of [-1, 1]) {
    const x = sg * (ax + 0.05);
    al.box(0.55, 0.92, 1.7, "polyCream", x, y0 + 0.46, zc);
    al.box(0.62, 0.025, 1.8, "cloth", x - sg * 0.02, y0 + 0.935, zc);
    al.box(0.015, 0.45, 1.8, "cloth", x - sg * 0.32, y0 + 0.72, zc);
  }
  g.add(al.build());

  // ---- Consola dorada (arcosolio izquierdo) ----
  const co = mk("Consola_santo", "consola-santo", "Ménsula de talla blanca y dorada con querubines y guirnaldas, soporte de la imagen del arcosolio izquierdo.");
  {
    const [sx, sy, sz] = PRESB_ANCHORS.santoIzq;
    co.box(0.32, 0.06, 0.55, "gold", sx, sy - 0.03, sz);
    co.add(new T.CylinderGeometry(0.26, 0.05, 0.55, 12, 1, false, -PI / 2, PI), "polyWhite", { pos: [sx - 0.08, sy - 0.33, sz], scl: [0.6, 1, 1] });
    co.add(new T.TorusGeometry(0.2, 0.025, 6, 20, PI), "gold", { pos: [sx + 0.08, sy - 0.25, sz], rot: [0, PI / 2, PI] });
    for (const e of [-1, 1]) co.sphere(0.055, "proxySkin", sx + 0.1, sy - 0.2, sz + e * 0.17);
  }
  g.add(co.build());

  // ---- Peana del Ecce-Homo (arcosolio derecho) ----
  const pe = mk("Peana_eccehomo", "peana-eccehomo", "Peana de madera oscura sobre el altar del arcosolio derecho.");
  {
    const [, , ez] = PRESB_ANCHORS.eccehomo;
    // 2.0: ampliada para recibir la imagen completa (figura sentada, peña y columna)
    pe.box(0.85, 0.42, 1.15, "woodDark", ax + 0.05, y0 + 0.95 + 0.21, ez);
    pe.box(0.9, 0.04, 1.21, "woodCarved", ax + 0.05, y0 + 0.95 + 0.4, ez);
  }
  g.add(pe.build());

  // ---- Peana de la Dolorosa ----
  const pd = mk("Peana_dolorosa", "peana-dolorosa", "Peana troncocónica clara (aspecto de mármol) bajo la Dolorosa, a la derecha del retablo.");
  {
    const [dx, , dz] = PRESB_ANCHORS.dolorosa;
    pd.lathe([[0.001, 0], [0.26, 0], [0.26, 0.06], [0.2, 0.1], [0.17, 0.5], [0.22, 0.56], [0.24, 0.62], [0.001, 0.62]], "polyCream", dx, y0, dz, 20);
    pd.add(new T.TorusGeometry(0.04, 0.012, 6, 12), "gold", { pos: [dx, y0 + 0.33, dz + 0.18] });
  }
  g.add(pd.build());

  // ---- Óvalos pintados con marco rococó ----
  const ov = mk("Ovalos_presbiterio", "ovalos", "Dos lienzos ovalados (Sagrado Corazón de Jesús a la izquierda; figura femenina con corazón, probable Inmaculado Corazón de María, a la derecha) en marcos rococó dorados y blancos. El lienzo se representa con un marcador cromático, no es una reproducción.", "P", "Decoración");
  for (const sg of [-1, 1]) {
    const x = sg * 2.32, y = y0 + 2.55, z = zB + 0.12;
    ov.add(new T.CylinderGeometry(0.2, 0.2, 0.02, 28), "paintOval", { pos: [x, y, z + 0.03], rot: [PI / 2, 0, 0], scl: [1, 1, 1.3], uv: "keep" });
    ov.add(new T.TorusGeometry(0.21, 0.03, 6, 28), "gold", { pos: [x, y, z + 0.04], scl: [1, 1.3, 1] });
    ov.add(new T.CylinderGeometry(0.33, 0.33, 0.04, 20), "polyWhite", { pos: [x, y, z], rot: [PI / 2, 0, 0], scl: [1, 1, 1.45] });
    // copete y pie de rocalla
    ov.add(new T.TorusGeometry(0.1, 0.025, 6, 12, PI * 1.6), "gold", { pos: [x, y + 0.5, z + 0.03], rot: [0, 0, -PI * 0.3] });
    ov.add(new T.ConeGeometry(0.07, 0.2, 6), "gold", { pos: [x, y + 0.66, z + 0.03] });
    ov.add(new T.TorusGeometry(0.14, 0.025, 6, 12, PI), "gold", { pos: [x, y - 0.5, z + 0.03], rot: [0, 0, PI] });
    ov.box(0.36, 0.06, 0.18, "polyWhite", x, y - 0.7, z + 0.05);
  }
  g.add(ov.build());

  // ---- Lampadarios votivos ----
  const lv = mk("Lampadarios", "lampadarios", "Lampadarios votivos: vasos rojos en urna transparente sobre base de madera (arcosolio izquierdo) y velas eléctricas blancas en gradas (ambos arcosolios). Elemento de uso devocional cambiante.", "E", "Decoración");
  {
    // Izquierdo: urna con vasos rojos + grada de velas blancas
    const x = -(ax - 0.6);
    lv.box(0.55, 0.22, 0.95, "woodCarved", x, y0 + 0.11, zc + 0.15);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++)
      lv.cyl(0.035, 0.035, 0.12, "candleRed", x - 0.18 + i * 0.12, y0 + 0.28, zc - 0.22 + j * 0.12, 8);
    lv.box(0.4, 0.3, 0.7, "woodCarved", x + 0.05, y0 + 0.15, zc - 0.75);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++)
      lv.cyl(0.012, 0.012, 0.14, "candle", x - 0.08 + i * 0.1, y0 + 0.37 + i * 0.05, zc - 1.05 + j * 0.085, 6);
    // Derecho: grada amplia de velas eléctricas
    const xr = ax - 0.55;
    for (let k = 0; k < 3; k++) {
      lv.box(0.22, 0.25 + k * 0.12, 1.6, "woodCarved", xr + 0.15 - k * 0.2, y0 + (0.25 + k * 0.12) / 2, zc);
      for (let j = 0; j < 14; j++) lv.cyl(0.012, 0.012, 0.16, "candle", xr + 0.15 - k * 0.2, y0 + 0.25 + k * 0.12 + 0.08, zc - 0.72 + j * 0.11, 6);
    }
    lv.cyl(0.04, 0.04, 0.14, "candleRed", xr - 0.45, y0 + 0.07, zc + 0.75, 10);
  }
  g.add(lv.build());

  // ---- Flores (variables: se dejan como marcador simple) ----
  const fl = mk("Flores_presbiterio", "flores", "Ramos de flores naturales (variables según el culto). Marcador simplificado.", "E", "Decoración");
  for (const [x, z] of [[1.85, zB + 1.15], [2.35, zc + 0.95]]) {
    fl.cyl(0.07, 0.05, 0.25, "polyCream", x, y0 + 0.125, z, 10);
    for (let k = 0; k < 7; k++) fl.sphere(0.05, k % 2 ? "polyRed" : "polyWhite", x + Math.cos(k) * 0.08, y0 + 0.32 + (k % 3) * 0.05, z + Math.sin(k) * 0.08);
  }
  g.add(fl.build());

  return { Altar: g };
}

// Respaldo de silla con remate de silueta ondulada y calado (como en la panorámica 2).
function chairBack() {
  const s = new T.Shape();
  s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.lineTo(0.24, 0.45);
  s.bezierCurveTo(0.3, 0.55, 0.22, 0.66, 0.12, 0.62);
  s.bezierCurveTo(0.08, 0.72, -0.08, 0.72, -0.12, 0.62);
  s.bezierCurveTo(-0.22, 0.66, -0.3, 0.55, -0.24, 0.45); s.closePath();
  const h = new T.Path(); h.absellipse(0, 0.48, 0.035, 0.06, 0, PI * 2, false); s.holes.push(h);
  const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -0.025);
  return g;
}
