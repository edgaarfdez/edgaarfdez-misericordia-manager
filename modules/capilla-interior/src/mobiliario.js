// Mobiliario, decoración y puntos interactivos de la nave (fotoesfera 1, vistas con rejilla
// métrica; cámara a 1,22 m). Posiciones en metros del módulo; ver informe para el método.
//  - Bancos de caoba en dos filas de ocho (las tres primeras de respaldo de listones, el resto
//    con arquería de arcos lobulados). Se instancian (InstancedMesh) por tipo y longitud.
//  - Dos escaños barrocos de respaldo alto contra el muro izquierdo y un sillón tallado
//    junto al muro derecho, cerca de la reja.
//  - Puerta de la sacristía con marco de granito; dos lápidas a sus lados y una en el muro
//    izquierdo (textos no reproducidos); 14 cruces de forja (probable Vía Crucis).
//  - Cuadro devocional de la Divina Misericordia ("Jesús en ti confío"), lienzo moderno.
//  - Gran entablado/puerta interior de cuarterones ante la portada derecha; hoja de la
//    portada izquierda en el hueco de sillería; tirante de forja; altavoces de columna.
import * as T from "three";
import { P } from "./params.js";
import { Part, PI } from "./kit.js";

const a = P.nave.halfWidth, zR = P.nave.zRear;
const CROSS_Y = 2.82; // E: eje de las cruces

// Posiciones medidas (E). +x = muro de la sacristía.
export const LAYOUT = {
  pews: {
    rows: [1.0, 1.9, 2.8, 3.7, 4.6, 5.5, 6.4, 7.3], // ejes de los asientos
    simpleRows: 3, // las tres primeras filas (tramo delantero): respaldo de listones
    right: [0.25, 3.0], left: [-2.7, -0.75],
  },
  sacristyDoor: { z: 1.87, w: 1.02, h: 2.23, frameW: 1.68, frameTop: 2.53 },
  plaques: [
    { side: 1, z: 0.43, y: 1.8, w: 0.87, h: 0.57, mat: "plaqueA", note: "Lápida a la izquierda de la puerta de la sacristía: texto conmemorativo de una reedificación y adorno del templo en 1824 bajo el patronato de la familia Bermúdez de Castro (lectura parcial)." },
    { side: 1, z: 3.12, y: 1.78, w: 0.89, h: 0.58, mat: "plaqueB", note: "Lápida a la derecha de la puerta: relación de títulos y jurisdicciones del patrono (lectura parcial)." },
    { side: -1, z: 1.62, y: 1.88, w: 1.1, h: 0.9, mat: "plaqueC", note: "Lápida del muro izquierdo: restauraciones del templo en el siglo XX bajo el patronato de los Bermúdez de Castro (lectura parcial)." },
  ],
  crosses: [
    [1, 0.62], [1, 1.35], [1, 2.12], [1, 2.92], [1, 5.09], [1, 5.71], [1, 6.36], [1, 7.0],
    [-1, 0.42], [-1, 1.28], [-1, 2.08], [-1, 2.86], [-1, 5.35], [-1, 7.5],
  ],
  mercy: { z: 6.35, y0: 1.28, w: 1.05, h: 2.05 },
  escanos: [[0.45, 3.5], [4.55, 7.05]],
  armchair: { x: a - 0.42, z: 0.15 },
  screen: { x0: 0.05, x1: a, h: 4.0 },
  leftDoor: { x0: -2.21, x1: -0.77, y0: 0.42, y1: 3.1, z: zR + 0.6 },
  speakers: [[1, -0.2], [-1, -0.25]],
};

export function buildMobiliario(lib, meta) {
  const mob = new T.Group(), dec = new T.Group(), inter = new T.Group();
  const mk = (name, id, cat, note, st = "E") => new Part(lib, name, meta({ id, cat, st, note }));
  const L = LAYOUT;

  // ---------------- Bancos (instanciados) ----------------
  {
    const bancos = new T.Group();
    bancos.name = "Bancos_nave";
    bancos.userData = meta({ id: "bancos", cat: "Mobiliario", st: "E", note: "16 bancos de caoba barnizada en dos filas de ocho; pasillo central de ≈1 m. Las tres primeras filas tienen respaldo de listones; las demás, arquería de arcos lobulados. Geometría instanciada." });
    bancos.userData.id = "bancos";
    const specs = [];
    for (const [side, [x0, x1]] of [["der", L.pews.right], ["izq", L.pews.left]])
      for (const style of ["listones", "arqueria"]) {
        const rows = L.pews.rows.filter((_, i) => (style === "listones") === (i < L.pews.simpleRows));
        specs.push({ side, style, len: x1 - x0, xc: (x0 + x1) / 2, rows });
      }
    const seats = [];
    for (const s of specs) {
      const tpl = pewTemplate(lib, s.len, s.style).build();
      for (const m of tpl.children) {
        const im = new T.InstancedMesh(m.geometry, m.material, s.rows.length);
        im.name = `Bancos_${s.side}_${s.style}·${m.material.name}`;
        s.rows.forEach((z, i) => im.setMatrixAt(i, new T.Matrix4().makeTranslation(s.xc, 0, z)));
        im.castShadow = im.receiveShadow = true;
        im.computeBoundingSphere();
        bancos.add(im);
      }
      for (const z of s.rows) seats.push({ x: s.xc, z, len: s.len });
    }
    bancos.userData.seats = seats; // para ocupación por cofrades/fieles en el futuro
    mob.add(bancos);
  }

  // ---------------- Escaños barrocos ----------------
  {
    const p = mk("Escanos_barrocos", "escanos", "Mobiliario", "Dos escaños de respaldo alto con copete de perfil sinuoso y venera central, madera oscura, contra el muro izquierdo. Talla simplificada.");
    for (const [z0, z1] of L.escanos) escano(p, -a + 0.07, z0, z1);
    mob.add(p.build());
  }
  // ---------------- Sillón tallado ----------------
  {
    const p = mk("Sillon_tallado", "sillon", "Mobiliario", "Sillón de brazos con respaldo de copete calado, madera oscura, junto al muro derecho cerca de la reja.");
    armchair(p, L.armchair.x, L.armchair.z, -PI / 2);
    mob.add(p.build());
  }
  // ---------------- Puerta de la sacristía ----------------
  {
    const d = L.sacristyDoor, x = a;
    const p = mk("Puerta_sacristia", "puerta-sacristia", "Mobiliario", "Puerta de la sacristía: marco adintelado de granito y hoja de cuarterones (2×4) pintada en verde muy oscuro. La sacristía no está documentada y no se modela.");
    const fw = (d.frameW - d.w) / 2;
    for (const e of [-1, 1]) p.box(0.08, d.frameTop, fw, "granite", x - 0.03, d.frameTop / 2, d.z + e * (d.w / 2 + fw / 2));
    p.box(0.08, d.frameTop - d.h, d.frameW, "granite", x - 0.03, (d.frameTop + d.h) / 2, d.z);
    p.box(0.1, 0.05, d.frameW + 0.1, "graniteWorn", x - 0.05, 0.025, d.z, { uv: "top" });
    p.box(0.04, d.h - 0.05, d.w, "doorPaint", x - 0.005, (d.h + 0.05) / 2, d.z);
    for (let r = 0; r < 4; r++) for (const e of [-1, 1])
      p.box(0.02, (d.h - 0.35) / 4 - 0.08, d.w / 2 - 0.16, "doorPaint", x - 0.03, 0.2 + (r + 0.5) * ((d.h - 0.35) / 4) + 0.05, d.z + e * d.w / 4);
    p.box(0.03, 0.12, 0.03, "iron", x - 0.04, 1.05, d.z - d.w / 2 + 0.1);
    mob.add(p.build());
    addInteractive(inter, "sacristia", [x - 0.4, 0, d.z], "Acceso a la sacristía (inventario, ornamentos) — pendiente de documentación.");
  }
  // ---------------- Entablado de la portada derecha ----------------
  {
    const s = L.screen, w = s.x1 - s.x0, z = zR - 0.05;
    const p = mk("Entablado_portada_derecha", "entablado", "Mobiliario", "Gran cierre de madera de cuarterones (dos hojas de 2×6 tableros) que cubre por dentro la portada derecha (eje x = 1,49 según model.js), bajo el coro.");
    p.box(w, s.h, 0.06, "woodDark", (s.x0 + s.x1) / 2, s.h / 2, z);
    const cols = 4, rows = 6, cw = w / cols, rh = (s.h - 0.2) / rows;
    for (let i = 0; i <= cols; i++) p.box(i === cols / 2 ? 0.14 : 0.09, s.h, 0.05, "woodCarved", s.x0 + i * cw, s.h / 2, z - 0.05);
    for (let j = 0; j <= rows; j++) p.box(w, 0.08, 0.05, "woodCarved", (s.x0 + s.x1) / 2, 0.1 + j * rh, z - 0.05);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
      p.box(cw - 0.26, rh - 0.24, 0.03, "woodDark", s.x0 + (i + 0.5) * cw, 0.1 + (j + 0.5) * rh, z - 0.045);
    p.box(0.05, 0.05, 0.08, "iron", (s.x0 + s.x1) / 2 + 0.12, 1.5, z - 0.1);
    mob.add(p.build());
    // tirante de forja que retiene la hoja (vista trasera)
    const t = mk("Tirante_forja", "tirante", "Mobiliario", "Varilla de hierro entre el muro derecho y el entablado (función de retenida; estimada).");
    const A = new T.Vector3(a - 0.01, 1.85, zR - 1.1), B = new T.Vector3(2.4, 1.85, zR - 0.1);
    const mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
    t.add(new T.CylinderGeometry(0.008, 0.008, len, 6), "iron", { pos: mid.toArray(), rot: [PI / 2, Math.atan2(B.x - A.x, B.z - A.z), 0] });
    mob.add(t.build());
  }
  // ---------------- Hoja de la portada izquierda ----------------
  {
    const d = L.leftDoor, w = d.x1 - d.x0, h = d.y1 - d.y0, z = d.z + 0.06;
    const p = mk("Puerta_portada_izquierda", "puerta-portada", "Mobiliario", "Puerta de la portada izquierda (eje x = −1,49 según model.js), dos hojas oscuras con herrajes, en hueco adintelado con peldaños.");
    for (const e of [-1, 1]) {
      const xc = (d.x0 + d.x1) / 2 + e * w / 4;
      p.box(w / 2 - 0.01, h, 0.07, "doorPaint", xc, d.y0 + h / 2, z);
      for (const yy of [0.5, 1.45, 2.3]) p.box(w / 2 - 0.12, 0.05, 0.015, "iron", xc, d.y0 + yy, z - 0.04);
    }
    p.box(0.05, 0.03, 0.05, "iron", (d.x0 + d.x1) / 2 - 0.08, d.y0 + 1.1, z - 0.06);
    mob.add(p.build());
    addInteractive(inter, "portada", [(d.x0 + d.x1) / 2, 0, zR - 0.6], "Entrada de fieles y salida procesional.");
  }
  // ---------------- Altavoces ----------------
  {
    const p = mk("Altavoces", "altavoces", "Mobiliario", "Altavoces de columna blancos (megafonía) junto al arco triunfal y en la pilastra intermedia izquierda.");
    for (const [sg, z] of L.speakers) p.box(0.06, 0.8, 0.12, "speaker", sg * (a - 0.03), 1.58, z);
    p.box(0.12, 0.85, 0.06, "speaker", -(a - P.nave.pilasterProj) - 0.07, 1.55, P.nave.zArch + P.nave.pilasterWidth / 2 + 0.03);
    mob.add(p.build());
  }

  // ---------------- Decoración ----------------
  {
    const p = mk("Lapidas", "lapidas", "Decoración", L.plaques.map((q) => q.note).join(" ") + " Los textos se señalan con trazos neutros ilegibles.");
    for (const q of L.plaques) {
      const x = q.side * (a - 0.015);
      p.add(new T.BoxGeometry(q.w, q.h, 0.03), q.mat, { pos: [x, q.y, q.z], rot: [0, -q.side * PI / 2, 0], uv: "keep" });
      p.box(0.03, q.h + 0.04, q.w + 0.04, "graniteWorn", x + q.side * 0.005, q.y, q.z);
    }
    dec.add(p.build());
  }
  {
    const p = mk("Cruces_forja", "cruces", "Decoración", "Catorce cruces potenzadas de forja dispuestas en hilera a ≈2,8 m (8 en el muro derecho, 6 en el izquierdo): probable Vía Crucis. Dibujo de los brazos simplificado.");
    for (const [sg, z] of L.crosses) crossPotent(p, sg * (a - 0.012), CROSS_Y, z, sg);
    dec.add(p.build());
  }
  {
    const m = L.mercy, x = -a + 0.02;
    const p = mk("Cuadro_Divina_Misericordia", "cuadro-misericordia", "Decoración", "Lienzo devocional moderno de Jesús de la Divina Misericordia con la leyenda «Jesús en ti confío», con marco dorado fino. Marcador cromático, no reproducción.");
    p.add(new T.BoxGeometry(0.02, m.h, m.w), "paintMercy", { pos: [x + 0.02, m.y0 + m.h / 2, m.z], uv: "keep" });
    for (const e of [-1, 1]) {
      p.box(0.04, m.h + 0.06, 0.03, "gold", x + 0.03, m.y0 + m.h / 2, m.z + e * (m.w / 2 + 0.015));
      p.box(0.04, 0.03, m.w, "gold", x + 0.03, m.y0 + m.h / 2 + e * (m.h / 2 + 0.015), m.z);
    }
    dec.add(p.build());
  }

  // ---------------- Puntos interactivos (sin geometría) ----------------
  addInteractive(inter, "culto-altar", [0, P.presb.floor + P.presb.altarStep, -3.25 + 0.7], "Celebrante ante la mesa de altar (cultos).");
  addInteractive(inter, "flores-altar", [0, 1.3, -3.25], "Ofrendas florales sobre el altar.");
  addInteractive(inter, "flores-dolorosa", [2.12, P.presb.floor, -4.35], "Flores ante la Dolorosa (probable Nuestra Señora de la Clemencia).");
  addInteractive(inter, "velas-izq", [-(P.presb.halfWidth - 0.6), P.presb.floor, -3.3], "Lampadario de vasos rojos (velas votivas).");
  addInteractive(inter, "velas-der", [P.presb.halfWidth - 0.6, P.presb.floor, -3.3], "Lampadario de velas eléctricas.");
  addInteractive(inter, "iluminacion", [a - 0.3, 1.3, 0.9], "Cuadro de luces (posición supuesta, no documentada).");
  addInteractive(inter, "cancela-reja", [0, P.presb.floor, P.reja.zFront], "Apertura de la cancela de la reja.");
  addInteractive(inter, "coro", [2.4, P.coro.floor, zR - 0.9], "Coro alto (cantores, música). Acceso no documentado.");
  return { Mobiliario: mob, Decoracion: dec, Interactivos: inter };
}

function addInteractive(group, id, pos, note) {
  const o = new T.Object3D();
  o.name = "Punto_" + id;
  o.position.set(...pos);
  o.userData = { interactive: true, id: "punto-" + id, note, status: "preparado" };
  group.add(o);
}

// Banco: asiento, respaldo con arquería o listones, costados recortados, travesaños.
function pewTemplate(lib, len, style) {
  const p = new Part(lib, "tpl", {});
  const L = len;
  p.box(L, 0.045, 0.4, "pew", 0, 0.44, 0);
  p.box(L, 0.05, 0.04, "pew", 0, 0.1, 0.05); // travesaño bajo
  p.box(L + 0.04, 0.07, 0.06, "pew", 0, 0.9, 0.23); // pasamanos
  p.box(L, 0.05, 0.035, "pew", 0, 0.56, 0.22);
  p.box(L, 0.025, 0.16, "pew", 0, 0.76, 0.33); // repisa para libros (fila posterior)
  if (style === "arqueria") {
    const n = Math.max(3, Math.round(L / 0.24)), cw = L / n;
    const s = new T.Shape();
    s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, 0.29); s.lineTo(-L / 2, 0.29); s.closePath();
    for (let i = 0; i < n; i++) {
      const cx = -L / 2 + (i + 0.5) * cw, hw = cw / 2 - 0.025, yb = 0.02, yt = 0.2;
      const h = new T.Path();
      // arco lobulado: dos lóbulos laterales y clave apuntada
      h.moveTo(cx - hw, yb); h.lineTo(cx + hw, yb); h.lineTo(cx + hw, yt - 0.03);
      h.quadraticCurveTo(cx + hw, yt + 0.02, cx + hw * 0.45, yt + 0.02);
      h.quadraticCurveTo(cx + hw * 0.1, yt + 0.035, cx, yt + 0.065);
      h.quadraticCurveTo(cx - hw * 0.1, yt + 0.035, cx - hw * 0.45, yt + 0.02);
      h.quadraticCurveTo(cx - hw, yt + 0.02, cx - hw, yt - 0.03);
      h.lineTo(cx - hw, yb);
      s.holes.push(h);
    }
    const g = new T.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false, curveSegments: 4 });
    p.add(g, "pew", { pos: [0, 0.58, 0.21] });
  } else {
    for (let x = -L / 2 + 0.15; x < L / 2 - 0.1; x += 0.2) p.box(0.05, 0.3, 0.025, "pew", x, 0.72, 0.22);
  }
  // costados: perfil con pata delantera y respaldo
  for (const e of [-1, 1]) {
    const s = new T.Shape();
    s.moveTo(-0.22, 0); s.lineTo(-0.12, 0); s.lineTo(-0.12, 0.4); s.lineTo(0.16, 0.4); s.lineTo(0.16, 0); s.lineTo(0.27, 0);
    s.lineTo(0.27, 0.95); s.lineTo(0.2, 0.95); s.lineTo(0.2, 0.62);
    s.quadraticCurveTo(0.0, 0.7, -0.22, 0.64); s.lineTo(-0.22, 0.42); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false, curveSegments: 6 });
    g.rotateY(-PI / 2); // perfil (z, y), espesor en x
    p.add(g, "pew", { pos: [e * L / 2 + (e > 0 ? 0.045 : 0), 0, 0] });
  }
  return p;
}

// Escaño barroco contra un muro en x = xw (mira hacia +x).
function escano(p, xw, z0, z1) {
  const len = z1 - z0, zc = (z0 + z1) / 2, d = 0.55;
  p.box(d, 0.06, len, "woodCarved", xw + d / 2, 0.46, zc);
  p.box(0.06, 0.4, len, "woodCarved", xw + d - 0.03, 0.23, zc); // faldón delantero
  p.box(d, 0.36, 0.06, "woodCarved", xw + d / 2, 0.25, z0 + 0.03);
  p.box(d, 0.36, 0.06, "woodCarved", xw + d / 2, 0.25, z1 - 0.03);
  // respaldo con copete sinuoso y venera
  const s = new T.Shape(), n = 24, h0 = 0.95;
  s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0);
  for (let i = 0; i <= n; i++) {
    const u = 1 - i / n, zz = -len / 2 + u * len, t = (zz / (len / 2));
    s.lineTo(zz, h0 + 0.16 * Math.cos(t * PI * 2.0) * (1 - Math.abs(t) * 0.3) + 0.1);
  }
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  g.rotateY(-PI / 2);
  p.add(g, "woodCarved", { pos: [xw + 0.1, 0.0, zc] });
  p.add(new T.CylinderGeometry(0.17, 0.17, 0.05, 16, 1, false, 0, PI), "woodCarved", { pos: [xw + 0.09, h0 + 0.33, zc], rot: [0, 0, PI / 2] });
  for (const e of [-1, 1]) {
    p.add(new T.TorusGeometry(0.1, 0.03, 6, 12, PI * 1.3), "woodCarved", { pos: [xw + 0.4, 0.68, zc + e * (len / 2 - 0.05)], rot: [0, PI / 2, PI * 0.4] });
    p.box(d - 0.1, 0.05, 0.06, "woodCarved", xw + d / 2, 0.72, zc + e * (len / 2 - 0.04));
  }
}

// Sillón de brazos (rot: orientación de la mirada).
function armchair(p, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const put = (w, h, d, lx, y, lz) => { const [px, pz] = at(lx, lz); p.box(w, h, d, "woodCarved", px, y, pz, { rot: [0, ry, 0] }); };
  put(0.6, 0.06, 0.52, 0, 0.47, 0);
  for (const [lx, lz] of [[-0.27, -0.22], [0.27, -0.22], [-0.27, 0.22], [0.27, 0.22]]) put(0.05, 0.47, 0.05, lx, 0.235, lz);
  for (const e of [-1, 1]) { put(0.06, 0.05, 0.5, e * 0.29, 0.72, 0.02); put(0.05, 0.24, 0.05, e * 0.29, 0.6, -0.22); }
  put(0.56, 0.5, 0.05, 0, 0.78, 0.25);
  const [px, pz] = at(0, 0.26);
  p.add(new T.CylinderGeometry(0.2, 0.2, 0.05, 18), "woodCarved", { pos: [px, 1.12, pz], rot: [PI / 2, ry, 0], scl: [1, 1, 1.15] });
}

// Cruz potenzada de forja sobre un muro (sg: lado del muro).
function crossPotent(p, x, y, z, sg) {
  const t = 0.022, arm = 0.26, cap = 0.09, w = 0.045;
  p.box(t, arm, w, "iron", x, y, z);
  p.box(t, w, arm, "iron", x, y, z);
  for (const [dy, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const yy = y + dy * (arm / 2), zz = z + dz * (arm / 2);
    if (dy) p.box(t, w * 0.8, cap, "iron", x, yy, zz); else p.box(t, cap, w * 0.8, "iron", x, yy, zz);
  }
  p.box(t * 0.6, 0.02, 0.02, "iron", x + sg * 0.015, y, z);
}
