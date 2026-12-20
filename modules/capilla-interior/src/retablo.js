// Retablo mayor (fotoesferas 1 y 2, vistas a través de la reja).
// Estructura documentada: sotabanco y banco con cartelas doradas y sagrario central; cuerpo de
// tres calles con cuatro columnas de fuste jaspeado rojo, tercio inferior y capiteles dorados;
// hornacina central de medio punto con fondo oscuro; calles laterales con dos imágenes
// superpuestas sobre peanas; orejeras de talla dorada; entablamento con friso rojo; ático
// semicircular de nubes azuladas con querubines y grupo central; resplandor dorado.
// La arquitectura se modela en 3D (no es una textura plana). Las imágenes se representan
// como volúmenes provisionales en imagineria.js. Cotas estimadas (±0,2 m).
import * as T from "three";
import { P } from "./params.js";
import { Part, PI } from "./kit.js";

// Dimensiones del retablo (E: estimadas por proporción frente a la reja y el arco formero)
export const RET = {
  half: 1.8, // E: anchura total ≈3,6 m (fotoesfera 1, vista frontal con rejilla)
  y0: P.presb.floor, // arranca del pavimento del presbiterio
  // E: proporciones relativas a la anchura medidas en la vista a través de la reja (fotoesfera 2)
  sotabanco: 1.0, banco: 1.0, colH: 1.76, capH: 0.2, entH: 0.5, atticR: 1.75,
  zBack: P.presb.zBack, depth: 0.42,
  colX: [0.85, 1.53], // ejes de columnas (interiores y exteriores)
  colR: 0.095,
};

const SHAFT = (h, r) => [[0.001, 0], [r * 1.0, 0], [r * 1.04, h * 0.33], [r * 0.98, h * 0.66], [r * 0.86, h], [0.001, h]];
const BASE = (r) => [[0.001, 0], [r * 1.6, 0], [r * 1.6, 0.04], [r * 1.45, 0.06], [r * 1.5, 0.09], [r * 1.25, 0.13], [r * 1.2, 0.16], [0.001, 0.16]];
const CAP = (r) => [[0.001, 0], [r * 0.95, 0], [r * 1.05, 0.03], [r * 1.0, 0.06], [r * 1.35, 0.14], [r * 1.55, 0.17], [r * 1.6, 0.2], [0.001, 0.2]];
const CORNICE = [[0, 0], [0.04, 0], [0.04, 0.05], [0.09, 0.08], [0.09, 0.12], [0.16, 0.16], [0.2, 0.2], [0.2, 0.24]];

export function buildRetablo(lib, meta) {
  const R = RET, y0 = R.y0, zb = R.zBack, h = R.half;
  const yBanco = y0 + R.sotabanco, yCol = yBanco + R.banco, yCap = yCol + R.colH, yEnt = yCap + R.capH, yTop = yEnt + R.entH;
  const zf = zb + R.depth; // plano frontal del cuerpo
  const mk = (name, id, note, st = "E") => new Part(lib, name, meta({ id, cat: "Retablo", st, note }));
  const g = new T.Group();

  // ---- Estructura (caja, paneles, entablamento) ----
  const s = mk("Retablo_estructura", "retablo", "Retablo mayor policromado y dorado de tres calles y ático. Advocación de la imagen titular no identificada en las fuentes consultadas.");
  s.box(2 * h, yTop - y0, 0.12, "woodCarved", 0, (yTop + y0) / 2, zb + 0.06); // tablazón trasera
  // Sotabanco (en gran parte oculto por el altar)
  s.box(2 * h, R.sotabanco, R.depth + 0.08, "polyCream", 0, y0 + R.sotabanco / 2, zb + (R.depth + 0.08) / 2);
  for (const sg of [-1, 1]) s.box(1.1, 0.6, 0.02, "jaspe", sg * 1.25, y0 + 0.5, zb + R.depth + 0.09);
  // Banco: cuerpo con resaltes bajo cada columna
  s.box(2 * h, R.banco, R.depth, "polyCream", 0, yBanco + R.banco / 2, zb + R.depth / 2);
  s.box(2 * h + 0.06, 0.07, R.depth + 0.06, "gold", 0, yBanco + 0.035, zb + R.depth / 2 + 0.03);
  s.box(2 * h + 0.06, 0.08, R.depth + 0.08, "polyCream", 0, yCol - 0.04, zb + R.depth / 2 + 0.04);
  for (const sg of [-1, 1]) for (const cx of R.colX) {
    s.box(0.34, R.banco - 0.1, 0.1, "polyCream", sg * cx, yBanco + R.banco / 2, zf + 0.12);
    s.box(0.24, R.banco - 0.3, 0.02, "jaspe", sg * cx, yBanco + R.banco / 2, zf + 0.18);
  }
  // Paneles jaspeados del cuerpo
  for (const sg of [-1, 1]) {
    s.box(R.colX[1] - R.colX[0] - 0.22, R.colH + R.capH, 0.03, "jaspe", sg * (R.colX[0] + R.colX[1]) / 2, yCol + (R.colH + R.capH) / 2, zf - 0.08);
    s.box(h - R.colX[1] - 0.02, R.colH + R.capH, 0.03, "polyCream", sg * (h + R.colX[1]) / 2, yCol + (R.colH + R.capH) / 2, zf - 0.1);
  }
  // Calle central: frente con hornacina de medio punto
  {
    const nw = 0.5, nyB = yCol + 0.05, nyT = yCap - 0.15; // semiluz, arranque y clave
    const shp = new T.Shape();
    shp.moveTo(-R.colX[0] + 0.12, yCol); shp.lineTo(R.colX[0] - 0.12, yCol); shp.lineTo(R.colX[0] - 0.12, yEnt); shp.lineTo(-R.colX[0] + 0.12, yEnt);
    const hole = new T.Path();
    hole.moveTo(-nw, nyB); hole.lineTo(nw, nyB); hole.lineTo(nw, nyT - nw);
    hole.absarc(0, nyT - nw, nw, 0, PI, false); hole.lineTo(-nw, nyB);
    shp.holes.push(hole);
    const geo = new T.ExtrudeGeometry(shp, { depth: 0.06, bevelEnabled: false, curveSegments: 24 });
    s.add(geo, "polyCream", { pos: [0, 0, zf - 0.06] });
    // Pilastras blancas de la hornacina con talla dorada
    for (const sg of [-1, 1]) {
      s.box(0.1, nyT - nw - nyB, 0.05, "polyWhite", sg * (nw + 0.06), (nyT - nw + nyB) / 2, zf + 0.02);
      for (let k = 0; k < 6; k++) s.box(0.05, 0.12, 0.02, "gold", sg * (nw + 0.06), nyB + 0.2 + k * 0.28, zf + 0.055);
    }
    // Arco (archivolta) dorado y nicho
    s.add(archRing(nw + 0.02, 0.07, 0.05), "gold", { pos: [0, nyT - nw, zf + 0.02] });
    s.add(archRing(nw + 0.09, 0.06, 0.04), "polyWhite", { pos: [0, nyT - nw, zf + 0.01] });
    // Fondo y bóveda de la hornacina
    s.box(2 * nw, nyT - nw - nyB, 0.02, "polyGreen", 0, (nyT - nw + nyB) / 2, zb + 0.14);
    s.add(new T.CylinderGeometry(nw, nw, 0.02, 24, 1, false, -PI / 2, PI), "polyGreen", { pos: [0, nyT - nw, zb + 0.14], rot: [PI / 2, 0, 0] });
    for (const sg of [-1, 1]) s.box(0.02, nyT - nyB, zf - zb - 0.16, "polyGreen", sg * nw, (nyT + nyB) / 2, (zf + zb + 0.14) / 2);
    s.box(2 * nw, 0.03, zf - zb - 0.14, "polyCream", 0, nyB + 0.015, (zf + zb + 0.14) / 2);
    // Querubín en la clave (cabeza alada, volumen provisional)
    s.sphere(0.06, "proxySkin", 0, nyT + 0.06, zf + 0.04);
    for (const sg of [-1, 1]) s.box(0.12, 0.05, 0.02, "gold", sg * 0.09, nyT + 0.07, zf + 0.03, { rot: [0, 0, sg * 0.4] });
  }
  // Entablamento: arquitrabe crema, friso rojo con tallas doradas, cornisa volada
  s.box(2 * h, 0.12, 0.08, "polyCream", 0, yEnt + 0.06, zf + 0.12);
  s.box(2 * h, 0.17, 0.06, "jaspe", 0, yEnt + 0.205, zf + 0.12);
  for (let k = -4; k <= 4; k++) s.box(0.2, 0.08, 0.02, "gold", k * 0.42, yEnt + 0.205, zf + 0.16);
  s.molding(CORNICE, 2 * h + 0.1, "polyCream", 0, yEnt + 0.29, zf + 0.12 + 0.04, PI);
  s.box(2 * h + 0.5, 0.03, 0.02, "gold", 0, yEnt + 0.47, zf + 0.37);
  // resaltes del entablamento sobre las columnas
  for (const sg of [-1, 1]) for (const cx of R.colX) s.box(0.34, R.entH - 0.08, 0.12, "polyCream", sg * cx, yEnt + (R.entH - 0.08) / 2, zf + 0.2);
  g.add(s.build());

  // ---- Columnas ----
  const c = mk("Retablo_columnas", "retablo-columnas", "Cuatro columnas de fuste liso jaspeado rojo con tercio inferior tallado y capitel corintio dorados.");
  for (const sg of [-1, 1]) for (const cx of R.colX) {
    const x = sg * cx, z = zf + 0.16;
    c.lathe(BASE(R.colR), "gold", x, yCol, z, 16);
    c.lathe(SHAFT(R.colH - 0.16, R.colR), "jaspe", x, yCol + 0.16, z, 16);
    // tercio inferior: anillos y hojas de acanto doradas
    c.cyl(R.colR * 1.12, R.colR * 1.12, 0.05, "gold", x, yCol + 0.85, z, 16);
    for (let k = 0; k < 6; k++) {
      const q = (k / 6) * PI * 2;
      c.add(new T.ConeGeometry(0.05, 0.5, 4), "gold", { pos: [x + Math.cos(q) * R.colR * 0.95, yCol + 0.48, z + Math.sin(q) * R.colR * 0.95], rot: [0, -q, 0] });
    }
    c.lathe(CAP(R.colR), "gold", x, yCap, z, 16);
    for (let k = 0; k < 8; k++) {
      const q = (k / 8) * PI * 2;
      c.add(new T.TorusGeometry(0.035, 0.012, 5, 8, PI), "gold", { pos: [x + Math.cos(q) * R.colR * 1.3, yCap + 0.13, z + Math.sin(q) * R.colR * 1.3], rot: [0, -q + PI / 2, 0] });
    }
    c.box(R.colR * 3.4, 0.04, R.colR * 3.4, "gold", x, yCap + R.capH + 0.02, z);
  }
  g.add(c.build());

  // ---- Talla dorada: orejeras, cartelas del banco, peanas ----
  const t = mk("Retablo_talla", "retablo-talla", "Talla dorada: orejeras de roleos, cartelas del banco (con escudos sin identificar), peanas de las imágenes laterales.");
  for (const sg of [-1, 1]) {
    // Orejeras: cadena de roleos en C a cada lado
    const ox = sg * (h - 0.13);
    for (let k = 0; k < 7; k++) {
      const yy = yCol + 0.15 + k * 0.33;
      t.add(new T.TorusGeometry(0.1 - (k % 2) * 0.02, 0.022, 6, 14, PI * 1.5), "gold",
        { pos: [ox, yy, zf - 0.03], rot: [0, 0, (k % 2 ? PI * 0.75 : -PI * 0.25) * sg] });
    }
    t.add(new T.TorusGeometry(0.18, 0.03, 6, 16, PI), "gold", { pos: [sg * (h + 0.06), yCol + 0.25, zf - 0.08], rot: [0, 0, sg > 0 ? -PI / 2 : PI / 2] });
    // Cartelas del banco (marco ovalado con escudo)
    const kx = sg * (R.colX[0] + R.colX[1]) / 2, ky = yBanco + R.banco / 2;
    t.add(new T.TorusGeometry(0.2, 0.03, 6, 28), "gold", { pos: [kx, ky, zf + 0.02], scl: [1.25, 1, 1] });
    for (const e of [-1, 1]) t.add(new T.TorusGeometry(0.08, 0.02, 6, 12, PI * 1.5), "gold", { pos: [kx + e * 0.32, ky, zf + 0.02], rot: [0, 0, e > 0 ? PI : 0] });
    t.add(shield(0.15, 0.2), "polyBlue", { pos: [kx, ky - 0.02, zf + 0.01] });
    // Peanas de las imágenes laterales (dos niveles)
    const px = sg * (R.colX[0] + R.colX[1]) / 2;
    for (const py of [yCol + 0.05, yCol + 1.12]) {
      t.box(0.32, 0.1, 0.22, "gold", px, py + 0.05, zf - 0.0);
      t.box(0.26, 0.06, 0.18, "polyCream", px, py + 0.13, zf - 0.0);
    }
    // Sagrado Corazón/óvalos van en presbiterio.js (no forman parte del retablo)
  }
  g.add(t.build());

  // ---- Sagrario ----
  const sg0 = mk("Retablo_sagrario", "sagrario", "Sagrario central del banco con portezuela y pequeña hornacina de exposición. Detalle de la portezuela no legible en las panorámicas.");
  {
    const w = 0.56, hh = 0.78, z = zf + 0.14;
    sg0.box(w, hh, 0.3, "polyCream", 0, yBanco + hh / 2, z);
    sg0.box(w + 0.06, 0.05, 0.34, "gold", 0, yBanco + hh + 0.025, z);
    sg0.box(0.3, 0.42, 0.02, "goldDull", 0, yBanco + 0.3, z + 0.16);
    sg0.box(0.22, 0.32, 0.12, "polyRed", 0, yBanco + hh - 0.12, z + 0.1); // interior rojo de la hornacina superior
    for (const e of [-1, 1]) sg0.cyl(0.025, 0.025, hh - 0.1, "gold", e * (w / 2 - 0.02), yBanco + hh / 2, z + 0.15, 10);
    sg0.add(new T.TorusGeometry(0.13, 0.02, 6, 18, PI), "gold", { pos: [0, yBanco + hh + 0.05, z + 0.08] });
  }
  g.add(sg0.build());

  // ---- Ático semicircular ----
  const at = mk("Retablo_atico", "retablo-atico", "Ático semicircular con nubes azuladas, querubines y grupo central (posible Coronación), rematado por resplandor dorado con paloma. Figuras como volúmenes provisionales.", "P");
  {
    const r0 = R.atticR, yb = yTop;
    at.add(new T.CylinderGeometry(r0, r0, 0.08, 40, 1, false, -PI / 2, PI), "polyCream", { pos: [0, yb, zb + 0.1], rot: [PI / 2, 0, 0] });
    at.add(archRing(r0 - 0.05, 0.08, 0.08, 40), "gold", { pos: [0, yb, zb + 0.18] });
    at.add(archRing(r0 + 0.04, 0.05, 0.06, 40), "polyCream", { pos: [0, yb, zb + 0.15] });
    // Nubes: racimos de esferas aplastadas (volumen), con querubines
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 34; i++) {
      const q = 0.12 + rnd() * (PI - 0.24), rr = (0.35 + rnd() * 0.55) * r0;
      const x = Math.cos(q) * rr, y = yb + Math.sin(q) * rr * 0.92, s0 = 0.12 + rnd() * 0.12;
      at.add(new T.SphereGeometry(s0, 10, 7), i % 3 ? "cloud" : "polyBlue", { pos: [x, y, zb + 0.22 + rnd() * 0.12], scl: [1.4, 0.9, 0.6] });
      if (i % 4 === 0) at.sphere(0.055, "proxySkin", x + 0.05, y + 0.06, zb + 0.36);
    }
    // Grupo central (volúmenes provisionales: tres figuras sedentes)
    for (const [x, hh, m] of [[-0.42, 0.55, "polyBlue"], [0.42, 0.55, "polyRed"], [0, 0.5, "polyWhite"]]) {
      at.add(new T.ConeGeometry(0.2, hh, 10), m, { pos: [x, yb + 0.55 + hh / 2, zb + 0.34] });
      at.sphere(0.07, "proxySkin", x, yb + 0.6 + hh, zb + 0.34);
    }
    // Resplandor dorado y paloma
    const ry = yb + r0 - 0.25;
    for (let k = 0; k < 16; k++) {
      const q = (k / 16) * PI * 2, L = k % 2 ? 0.22 : 0.32;
      at.box(0.025, L, 0.015, "gold", Math.sin(q) * (0.1 + L / 2), ry + Math.cos(q) * (0.1 + L / 2), zb + 0.42, { rot: [0, 0, -q] });
    }
    at.add(new T.SphereGeometry(0.06, 10, 7), "polyWhite", { pos: [0, ry, zb + 0.44], scl: [1, 0.7, 0.6] });
    at.box(0.2, 0.025, 0.04, "polyWhite", 0, ry + 0.01, zb + 0.44);
  }
  g.add(at.build());

  // Puntos de anclaje para la imaginería (los usa imagineria.js)
  g.userData.anchors = {
    hornacina: [0, yCol + 0.05, zb + 0.32],
    lateralIzqBajo: [-(R.colX[0] + R.colX[1]) / 2, yCol + 0.21, zf],
    lateralIzqAlto: [-(R.colX[0] + R.colX[1]) / 2, yCol + 1.28, zf],
    lateralDerBajo: [(R.colX[0] + R.colX[1]) / 2, yCol + 0.21, zf],
    lateralDerAlto: [(R.colX[0] + R.colX[1]) / 2, yCol + 1.28, zf],
    sagrario: [0, yBanco + 0.78, zf + 0.14],
  };
  return { Retablo: g };
}

// Banda en medio punto (arquivolta) de sección rectangular.
function archRing(r, w, d, segs = 28) {
  const s = new T.Shape();
  s.absarc(0, 0, r + w, 0, PI, false);
  s.lineTo(-r, 0);
  s.absarc(0, 0, r, PI, 0, true);
  s.lineTo(r + w, 0);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: segs });
  g.translate(0, 0, -d / 2);
  return g;
}

// Escudo heráldico genérico (forma), sin blasón: los cuarteles no se distinguen en las fotos.
function shield(w, h) {
  const s = new T.Shape();
  s.moveTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.lineTo(w / 2, -h * 0.1);
  s.quadraticCurveTo(w / 2, -h / 2, 0, -h / 2); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h * 0.1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
}
