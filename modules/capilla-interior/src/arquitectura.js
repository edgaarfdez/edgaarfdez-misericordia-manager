// Arquitectura interior: pavimento, muros, pilastras, cornisas, bóvedas, arcos, presbiterio y vanos.
import * as T from "three";
import { P, ENVELOPE } from "./params.js";
import { Part, PI, archBand, surface } from "./kit.js";

export const CUT = 3.6; // altura de corte (por encima del dintel del hueco de la portada, 3,4 m) para la vista isométrica sin tejado (modo "seccion")
const TOP = 6.6; // coronación de muros ≈ alero exterior de model.js (6,92 − 0,30)

const CORNICE = [[0, 0], [0.04, 0], [0.04, 0.06], [0.08, 0.1], [0.08, 0.15], [0.14, 0.2], [0.18, 0.25], [0.18, 0.32]];
const IMPOST = [[0, 0], [0.05, 0], [0.05, 0.08], [0.1, 0.13], [0.14, 0.2], [0.14, 0.3]];
const BASE = [[0, 0], [0.1, 0], [0.1, 0.12], [0.06, 0.17], [0.06, 0.22], [0.03, 0.27], [0, 0.3]];

// Panel de muro vertical extruido (forma en el plano local x-y) con huecos.
function panel(outline, holes, depth) {
  const s = new T.Shape(outline.map(([a, b]) => new T.Vector2(a, b)));
  for (const h of holes) s.holes.push(new T.Path(h.map(([a, b]) => new T.Vector2(a, b))));
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  return g;
}
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const archHole = (cx, y0, w, h, segs = 14) => { // rectangular con remate de medio punto
  const r = w / 2, pts = [[cx - r, y0], [cx + r, y0], [cx + r, y0 + h - r]];
  for (let i = 1; i < segs; i++) { const q = (PI * i) / segs; pts.push([cx + Math.cos(q) * r, y0 + h - r + Math.sin(q) * r]); }
  pts.push([cx - r, y0 + h - r]);
  return pts;
};

export function buildArquitectura(lib, meta) {
  const N = P.nave, a = N.halfWidth, zR = N.zRear, zA = N.zArch, zT = N.zTriumph, s = N.corniceTop;
  const pw = N.pilasterWidth, pp = N.pilasterProj, X = ENVELOPE.xMax;
  const g = (x) => N.vaultRise * Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
  const groups = {};
  const add = (key, part) => { (groups[key] ??= new T.Group()).name = key; groups[key].add(part.build()); };
  const mk = (name, m) => new Part(lib, name, meta(m));

  // ---------------- Pavimento ----------------
  const floor = mk("Pavimento_nave", { id: "pavimento-nave", cat: "Pavimento", st: "E", note: "Grandes losas irregulares de granito, con una losa alargada rosácea en el pasillo central. Despiece procedimental basado en las fotos: no reproduce losa a losa." });
  floor.box(2 * a, 0.3, zR - zT, "floor", 0, -0.15, (zR + zT) / 2, { uv: "top" });
  floor.box(2 * P.triumph.halfOpening, 0.3, 0.25, "floor", 0, -0.15, zT - 0.125, { uv: "top" });
  add("Pavimento", floor);

  // ---------------- Muros de la nave ----------------
  const lowW = mk("Muros_nave_bajos", { id: "muros-nave", cat: "Arquitectura", st: "E", note: "Muros enlucidos y encalados. Anchura interior estimada 6,8 m." });
  const upW = mk("Muros_nave_altos", { id: "muros-nave-altos", cat: "Arquitectura", st: "E" });
  const caps = mk("Corte_seccion", { id: "corte", cat: "Ayuda", st: "E", noShadow: true });
  for (const sg of [-1, 1]) {
    const xc = sg * (a + X) / 2, th = X - a;
    lowW.box(th, CUT, zR - zT, "plaster", xc, CUT / 2, (zR + zT) / 2);
    caps.box(th, 0.012, zR - zT, "section", xc, CUT + 0.006, (zR + zT) / 2);
    if (sg > 0) upW.box(th, TOP - CUT, zR - zT, "plaster", xc, (TOP + CUT) / 2, (zR + zT) / 2);
    else {
      const holes = P.windows.filter((w) => w.side === sg).map((w) => rect(w.z - w.w / 2, w.sill, w.z + w.w / 2, w.sill + w.h));
      const geo = panel(rect(zT, CUT, zR, TOP), holes, th);
      // forma en (z,y) -> mundo: x local = z, extrusión hacia -x
      geo.rotateY(-PI / 2);
      upW.add(geo, "plaster", { pos: [-a, 0, 0] });
    }
    // Zócalo de granito
    lowW.box(0.07, N.plinthH, zR - zT, "graniteWorn", sg * (a - 0.035), N.plinthH / 2, (zR + zT) / 2);
    lowW.box(0.1, 0.05, zR - zT, "graniteWorn", sg * (a - 0.05), N.plinthH + 0.025, (zR + zT) / 2);
  }
  add("MurosBajos", lowW); add("MurosAltos", upW); add("CortesSeccion", caps);

  // Pilastras del arco fajón y cornisa corrida
  const pil = mk("Pilastras_fajon", { id: "pilastras", cat: "Arquitectura", st: "E", note: "Pilastras de sillería que reciben el arco fajón entre los dos tramos." });
  const pilUp = mk("Pilastras_fajon_altas", { id: "pilastras-altas", cat: "Arquitectura", st: "E" });
  const cor = mk("Cornisa", { id: "cornisa", cat: "Arquitectura", st: "E", note: "Cornisa/imposta de granito corrida; cara superior a ≈4,5 m (medida con la rejilla de la fotoesfera 1, altura de cámara 1,22 m)." });
  for (const sg of [-1, 1]) {
    const x = sg * (a - pp / 2);
    pil.box(pp, CUT, pw, "ashlar", x, CUT / 2, zA);
    pilUp.box(pp, s - N.corniceH - CUT, pw, "ashlar", x, (s - N.corniceH + CUT) / 2, zA);
    pil.molding(BASE, pw + 0.12, "graniteWorn", sg * (a - pp), 0, zA, sg > 0 ? PI / 2 : -PI / 2);
    for (const e of [-1, 1]) pil.molding(BASE, pp, "graniteWorn", x, 0, zA + e * pw / 2, e > 0 ? PI : 0);
    // cornisa a lo largo del muro, interrumpida por la pilastra
    for (const [z0, z1] of [[zT, zA - pw / 2], [zA + pw / 2, zR]])
      cor.molding(CORNICE, z1 - z0, "granite", sg * a, s - N.corniceH, (z0 + z1) / 2, sg > 0 ? PI / 2 : -PI / 2);
    cor.molding(CORNICE, pw + 0.36, "granite", sg * (a - pp), s - N.corniceH, zA, sg > 0 ? PI / 2 : -PI / 2);
    for (const e of [-1, 1]) cor.molding(CORNICE, pp + 0.18, "granite", sg * (a - pp / 2 - 0.09), s - N.corniceH, zA + e * (pw / 2 + 0.18), e > 0 ? PI : 0);
  }
  cor.molding(CORNICE, 2 * a, "granite", 0, s - N.corniceH, zR, 0);
  for (const sg of [-1, 1]) cor.molding(CORNICE, a - P.triumph.halfOpening, "granite", sg * (a + P.triumph.halfOpening) / 2, s - N.corniceH + 0.05, zT, PI);
  add("MurosBajos", pil); add("MurosAltos", pilUp); add("MurosAltos", cor);

  // ---------------- Bóvedas de cañón con lunetos (pintura de despiece) ----------------
  const bays = [
    { key: "front", z0: zT, z1: zA, l0: zT, l1: zA - pw / 2, mat: "vaultFront" },
    { key: "rear", z0: zA, z1: zR, l0: zA + pw / 2, l1: zR, mat: "vaultRear" },
  ];
  for (const b of bays) {
    const part = mk("Boveda_tramo_" + (b.key === "front" ? "1_presbiterio" : "2_coro"), {
      id: "boveda-" + b.key, cat: "Bóvedas", st: "E",
      note: "Cañón con lunetos (forma deducida de las claves estimadas: ≈7,55 m en el eje y ≈6,4 m en los formeros). Decoración pintada de despiece en blanco y ocre-gris; el monograma del medallón no se reproduce (pendiente de lectura).",
    });
    const lc = (b.l0 + b.l1) / 2, lb = (b.l1 - b.l0) / 2;
    const f = (z) => (z < b.l0 || z > b.l1 ? 0 : N.lunetteRise * Math.sqrt(Math.max(0, 1 - ((z - lc) / lb) ** 2)));
    const Y = (x, z) => s + Math.max(g(x), f(z));
    const intr = surface((u, v) => { const x = -a + 2 * a * u, z = b.z1 - (b.z1 - b.z0) * v; return [x, Y(x, z), z]; }, 72, 48, true);
    part.add(intr, b.mat, { uv: "keep" });
    const extr = surface((u, v) => { const x = -a + 2 * a * u, z = b.z1 - (b.z1 - b.z0) * v; return [x, Y(x, z) + 0.28, z]; }, 36, 24, false);
    part.add(extr, "section", { uv: "box" });
    add("Bovedas", part);
    // Formeros de granito en ambos muros
    const fm = mk("Formeros_tramo_" + b.key, { id: "formeros-" + b.key, cat: "Bóvedas", st: "E" });
    for (const sg of [-1, 1]) fm.add(archBand(lb, N.lunetteRise, 0.2, 0.12, 20), "granite", { pos: [sg * (a - 0.06), s, lc], rot: [0, PI / 2, 0] });
    add("Bovedas", fm);
  }
  // Banda sobre el muro de fachada y arco fajón intermedio
  const rb = mk("Banda_muro_fachada", { id: "banda-fachada", cat: "Bóvedas", st: "E" });
  rb.add(archBand(a, N.vaultRise, 0.2, 0.1, 28), "granite", { pos: [0, s, zR - 0.05] });
  add("Bovedas", rb);
  const fa = mk("Arco_fajon", { id: "arco-fajon", cat: "Arquitectura", st: "E", note: "Arco fajón de sillería de granito, ligeramente rebajado." });
  fa.add(archBand(a - pp, N.archRise, 0.5, pw, 30), "ashlar", { pos: [0, s, zA] });
  add("ArcoFajon", fa);

  // ---------------- Arco triunfal ----------------
  const tr = P.triumph, zTb = zT - tr.depth, ho = tr.halfOpening;
  const trLow = mk("Arco_triunfal_machones", { id: "arco-triunfal-machones", cat: "Arquitectura", st: "E", note: "Machones del arco triunfal, sillería de granito con pilastras escalonadas." });
  for (const sg of [-1, 1]) {
    trLow.box(X - ho, CUT, tr.depth, "ashlar", sg * (X + ho) / 2, CUT / 2, (zT + zTb) / 2);
    trLow.box(0.55, CUT, 0.12, "ashlar", sg * (ho + 0.3), CUT / 2, zT + 0.06);
    trLow.molding(BASE, 0.75, "graniteWorn", sg * (ho + 0.37), 0, zT + 0.12, PI);
    trLow.box(0.12, CUT, tr.depth, "ashlar", sg * (ho - 0.06), CUT / 2, (zT + zTb) / 2 + 0.0);
  }
  add("MurosBajos", trLow);
  const trUp = mk("Arco_triunfal", { id: "arco-triunfal", cat: "Arquitectura", st: "E", note: "Arco de medio punto, luz ≈5,0 m, imposta ≈4,5 m, clave ≈7,0 m. Tímpano de sillería hasta la bóveda." });
  {
    const outline = [[-X, CUT], [-ho, CUT], [-ho, tr.impost]];
    for (let i = 1; i < 30; i++) { const q = PI - (PI * i) / 30; outline.push([Math.cos(q) * ho, tr.impost + Math.sin(q) * ho]); }
    outline.push([ho, tr.impost], [ho, CUT], [X, CUT], [X, TOP]);
    for (let i = 0; i <= 24; i++) { const x = a - (2 * a * i) / 24; outline.push([x, Math.max(TOP, s + g(x) + 0.32)]); }
    outline.push([-X, TOP]);
    const geo = panel(outline, [], tr.depth);
    trUp.add(geo, "ashlar", { pos: [0, 0, zTb] });
    trUp.add(archBand(ho, ho, 0.32, 0.1, 30), "granite", { pos: [0, tr.impost, zT + 0.05] });
    for (const sg of [-1, 1]) {
      trUp.molding(IMPOST, tr.depth + 0.1, "granite", sg * ho, tr.impost - 0.3, (zT + zTb) / 2, sg > 0 ? PI / 2 : -PI / 2);
      trUp.box(0.55, tr.impost - 0.3 - CUT, 0.12, "ashlar", sg * (ho + 0.3), (tr.impost - 0.3 + CUT) / 2, zT + 0.06);
    }
  }
  add("ArcoTriunfal", trUp);

  // ---------------- Muro de fachada (cara interior) ----------------
  const zF = ENVELOPE.zMax, fz = zR;
  // Portadas: ejes en x = ±1,49 y luz de puerta 1,44 m según model.js (fachada exterior).
  // Izquierda: hueco rehundido de sillería con tres peldaños (fotoesfera 1, vista trasera).
  // Derecha: oculta tras el gran entablado de madera (mobiliario.js), sin hueco visible.
  const rec = { x0: -3.25, x1: 0.05, top: 3.4, depth: 0.6 }, door = { x0: -2.21, x1: -0.77, y0: 0.42, y1: 3.1 };
  const fLow = mk("Muro_fachada_bajo", { id: "muro-fachada", cat: "Arquitectura", st: "E", note: "Cara interior del hastial. Portada izquierda en hueco adintelado de sillería con peldaños; la portada derecha queda tras el entablado de madera. Ejes de las portadas tomados de model.js." });
  {
    const outer = rect(-X, 0, X, CUT);
    const g1 = panel(outer, [rect(rec.x0, 0.001, rec.x1, rec.top)], rec.depth);
    fLow.add(g1, "plaster", { pos: [0, 0, fz] }); // extruye hacia +z desde fz
    const g2 = panel(outer, [rect(door.x0, door.y0, door.x1, door.y1)], zF - fz - rec.depth);
    fLow.add(g2, "plaster", { pos: [0, 0, fz + rec.depth] });
    // forro de sillería del hueco (jambas, dintel y paramento del fondo)
    for (const x of [rec.x0, rec.x1]) fLow.box(0.06, rec.top, rec.depth, "ashlar", x + (x === rec.x0 ? 0.03 : -0.03), rec.top / 2, fz + rec.depth / 2);
    fLow.box(rec.x1 - rec.x0, 0.06, rec.depth, "ashlar", (rec.x0 + rec.x1) / 2, rec.top - 0.03, fz + rec.depth / 2);
    fLow.box(rec.x1 - rec.x0 - 0.12, 0.02, 0.02, "ashlar", (rec.x0 + rec.x1) / 2, rec.top, fz - 0.01);
    for (const [x0, x1] of [[rec.x0 + 0.06, door.x0], [door.x1, rec.x1 - 0.06]]) fLow.box(x1 - x0, rec.top - 0.06, 0.04, "ashlar", (x0 + x1) / 2, (rec.top - 0.06) / 2, fz + rec.depth - 0.02);
    fLow.box(door.x1 - door.x0, rec.top - door.y1 - 0.06, 0.04, "ashlar", (door.x0 + door.x1) / 2, (rec.top + door.y1 - 0.06) / 2, fz + rec.depth - 0.02);
    // jambas de la puerta en el espesor del muro
    for (const x of [door.x0, door.x1]) fLow.box(0.05, door.y1 - door.y0, zF - fz - rec.depth, "ashlar", x + (x === door.x0 ? 0.025 : -0.025), (door.y0 + door.y1) / 2, (fz + rec.depth + zF) / 2);
    // peldaños de acceso (tres, ≈0,14 m)
    for (let k = 0; k < 3; k++) {
      const z0 = fz + k * 0.2, w = k < 2 ? rec.x1 - rec.x0 - 0.12 : door.x1 - door.x0 + 0.3;
      const xc = k < 2 ? (rec.x0 + rec.x1) / 2 : (door.x0 + door.x1) / 2;
      fLow.box(w, 0.14 * (k + 1), rec.depth - k * 0.2, "graniteWorn", xc, 0.07 * (k + 1), (z0 + fz + rec.depth) / 2, { uv: "top" });
    }
    caps.box(2 * X, 0.012, zF - fz, "section", 0, CUT + 0.006, (fz + zF) / 2);
  }
  add("MurosBajos", fLow);
  const fUp = mk("Muro_fachada_alto", { id: "muro-fachada-alto", cat: "Arquitectura", st: "E" });
  {
    const outline = [[-X, CUT], [X, CUT], [X, TOP]];
    for (let i = 0; i <= 24; i++) { const x = a - (2 * a * i) / 24; outline.push([x, Math.max(TOP, s + g(x) + 0.32)]); }
    outline.push([-X, TOP]);
    const geo = panel(outline, [], zF - fz);
    fUp.add(geo, "plaster", { pos: [0, 0, fz] });
  }
  add("MurosAltos", fUp);

  // ---------------- Presbiterio ----------------
  const pr = P.presb, ph = pr.halfWidth, zB = pr.zBack, zc = (zTb + zB) / 2, depthP = zTb - zB;
  const prFloor = mk("Pavimento_presbiterio", { id: "pavimento-presbiterio", cat: "Pavimento", st: "E", note: "Presbiterio elevado un peldaño (≈0,15 m) desde la línea de la reja; tarima del altar estimada." });
  {
    // Plataforma bajo el arco triunfal hasta la línea poligonal de la reja (planta en (x, -z)).
    const rj = P.reja, sh = new T.Shape();
    [[-ho, zTb], [ho, zTb], [ho, zT], [rj.halfFront, rj.zFront], [-rj.halfFront, rj.zFront], [-ho, zT]]
      .forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    const g0 = new T.ExtrudeGeometry(sh, { depth: pr.floor, bevelEnabled: false });
    g0.rotateX(-PI / 2);
    prFloor.add(g0, "floorPresb", { uv: "top" });
  }
  prFloor.box(2 * ph, pr.floor, depthP, "floorPresb", 0, pr.floor / 2, zc, { uv: "top" });
  for (const sg of [-1, 1]) prFloor.box(pr.arcosolio.depth, pr.floor, 2 * pr.arcosolio.halfSpan, "floorPresb", sg * (ph + pr.arcosolio.depth / 2), pr.floor / 2, zc, { uv: "top" });
  prFloor.box(3.4, pr.altarStep, 2.75, "floorPresb", 0, pr.floor + pr.altarStep / 2, zB + 1.375, { uv: "top" });
  prFloor.box(3.4, 0.025, 0.04, "graniteWorn", 0, pr.floor + pr.altarStep, zB + 2.75);
  add("Pavimento", prFloor);

  const as = pr.arcosolio, za0 = zc - as.halfSpan, za1 = zc + as.halfSpan;
  const pLow = mk("Muros_presbiterio_bajos", { id: "muros-presbiterio", cat: "Arquitectura", st: "E", note: "Muros de sillería con un arcosolio de medio punto en cada lado." });
  const pUp = mk("Muros_presbiterio_altos", { id: "muros-presbiterio-altos", cat: "Arquitectura", st: "E", note: "Ventana de medio punto abocinada (lado izquierdo) y vano alto rectangular (lado derecho, función no documentada)." });
  const WIN = { z: -2.55, y0: 4.6, w: 0.62, h: 1.42 }, OPN = { z0: -3.0, z1: -2.1, y0: 4.62, y1: 5.62 };
  const yTop = TOP + 0.6;
  // Paneles en el plano (z,y): rotateY(-90°) lleva x de la forma a +z y extruye hacia -x.
  for (const sg of [-1, 1]) {
    const th = X - ph, d = as.depth;
    const holeWin = sg < 0 ? [archHole(WIN.z, WIN.y0, WIN.w, WIN.h)] : [rect(OPN.z0, OPN.y0, OPN.z1, OPN.y1)];
    // capa exterior (maciza salvo el hueco alto)
    pLow.box(th - d, CUT, depthP, "ashlar", sg * (ph + d + (th - d) / 2), CUT / 2, zc);
    const up = panel(rect(zB, CUT, zTb, yTop), holeWin, th - d); up.rotateY(-PI / 2);
    pUp.add(up, "ashlar", { pos: [sg > 0 ? X : -(ph + d), 0, 0] });
    // capa interior con el arcosolio
    for (const [z0, z1] of [[zB, za0], [za1, zTb]]) {
      pLow.box(d, CUT, z1 - z0, "ashlar", sg * (ph + d / 2), CUT / 2, (z0 + z1) / 2);
      const gp = panel(rect(z0, CUT, z1, yTop), [], d); gp.rotateY(-PI / 2);
      pUp.add(gp, "ashlar", { pos: [sg > 0 ? ph + d : -ph, 0, 0] });
    }
    caps.box(th, 0.012, depthP, "section", sg * (ph + th / 2), CUT + 0.006, zc);
    const outline = [[za0, as.spring]];
    for (let i = 1; i < 24; i++) { const q = PI - (PI * i) / 24; outline.push([zc + Math.cos(q) * as.halfSpan, as.spring + Math.sin(q) * as.halfSpan]); }
    outline.push([za1, as.spring], [za1, CUT], [za0, CUT]); // tímpano del arcosolio (clave 3,5 m < CUT)
    const geoArch = panel(outline, [], d); geoArch.rotateY(-PI / 2);
    pLow.add(geoArch, "ashlar", { pos: [sg > 0 ? ph + d : -ph, 0, 0] });
    const geoTop = panel(rect(za0, CUT, za1, yTop), holeWin, d); geoTop.rotateY(-PI / 2);
    pUp.add(geoTop, "ashlar", { pos: [sg > 0 ? ph + d : -ph, 0, 0] });
    pUp.add(archBand(as.halfSpan, as.halfSpan, 0.18, 0.08, 20), "granite", { pos: [sg * (ph - 0.04), as.spring, zc], rot: [0, PI / 2, 0] });
    for (const z of [za0, za1]) pLow.molding(IMPOST, d, "granite", sg * (ph + d / 2), as.spring - 0.3, z, z === za0 ? 0 : PI);
    pUp.molding(IMPOST, depthP, "granite", sg * ph, pr.impost - 0.3, zc, sg > 0 ? PI / 2 : -PI / 2);
  }
  // Ventana izquierda (abocinada) y vano derecho
  const van = mk("Vanos_presbiterio", { id: "vanos-presbiterio", cat: "Vanos", st: "E" });
  van.add(panel(archHole(WIN.z, WIN.y0, WIN.w - 0.04, WIN.h - 0.02), [], 0.02).rotateY(-PI / 2), "glass", { pos: [-X + 0.3, 0, 0] });
  van.box(0.3, 0.08, OPN.z1 - OPN.z0 + 0.12, "granite", ph - 0.08, OPN.y0 - 0.04, (OPN.z0 + OPN.z1) / 2);
  van.box(0.04, OPN.y1 - OPN.y0, OPN.z1 - OPN.z0, "woodDark", X - 0.45, (OPN.y0 + OPN.y1) / 2, (OPN.z0 + OPN.z1) / 2);
  add("Vanos", van);
  add("MurosBajos", pLow); add("MurosAltos", pUp);

  // Bóveda vaída con plafón pintado en la clave
  const R = Math.hypot(ph, depthP / 2), sp = pr.impost;
  const vv = mk("Boveda_vaida_presbiterio", { id: "boveda-presbiterio", cat: "Bóvedas", st: "E", note: "Bóveda vaída de sillería con hiladas concéntricas (clave ≈7,6 m)." });
  const vy = (x, z) => sp + Math.sqrt(Math.max(0, R * R - x * x - (z - zc) ** 2));
  const vs = surface((u, v) => { const x = -ph + 2 * ph * u, z = zTb - depthP * v; return [x, vy(x, z), z]; }, 44, 36, true);
  { // UV polares: hiladas concéntricas alrededor de la clave
    const p = vs.attributes.position, uv = vs.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - zc, r = Math.hypot(x, z); uv.setXY(i, (Math.atan2(z, x) * Math.max(r, 0.3)) / 2.4, r / 2.4); }
  }
  vv.add(vs, "vaultStone", { uv: "keep" });
  vv.add(surface((u, v) => { const x = -ph + 2 * ph * u, z = zTb - depthP * v; return [x, vy(x, z) + 0.28, z]; }, 22, 18, false), "section");
  for (const sg of [-1, 1]) vv.add(archBand(depthP / 2, Math.sqrt(R * R - ph * ph), 0.2, 0.1, 20), "granite", { pos: [sg * (ph - 0.05), sp, zc], rot: [0, PI / 2, 0] });
  vv.add(archBand(ph, Math.sqrt(R * R - (depthP / 2) ** 2), 0.22, 0.1, 24), "granite", { pos: [0, sp, zB + 0.05] });
  add("Bovedas", vv);
  const pl = mk("Plafon_pintado", { id: "plafon", cat: "Patrimonio pictórico", st: "P", note: "Plafón circular (Ø≈2,5 m) con ocho escenas pintadas entre nervios verde agua, medallón central y anillo epigráfico latino. Se reproduce la estructura; las escenas y la inscripción quedan PENDIENTES de fotografía con derechos y transcripción." });
  {
    const rP = pr.plafondR, geo = surface((u, v) => {
      const r = rP * u, q = v * PI * 2, x = Math.cos(q) * r, z = zc + Math.sin(q) * r;
      return [x, vy(x, z) - 0.012, z];
    }, 18, 64, false);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * rP), 0.5 + (p.getZ(i) - zc) / (2 * rP));
    pl.add(geo, "plafond", { uv: "keep" });
    pl.add(new T.TorusGeometry(rP, 0.03, 6, 64), "polyGreen", { pos: [0, vy(rP, zc) - 0.02, zc], rot: [PI / 2, 0, 0] });
  }
  add("Bovedas", pl);

  // Muro testero (tras el retablo) y volumen no documentado
  const apse = mk("Muro_testero", { id: "muro-testero", cat: "Arquitectura", st: "E", note: "Muro del retablo. Profundidad del presbiterio estimada ≈3,95 m." });
  const zW = P.apseWallBack;
  apse.box(2 * X, CUT, zB - zW, "ashlar", 0, CUT / 2, (zB + zW) / 2);
  caps.box(2 * X, 0.012, zB - zW, "section", 0, CUT + 0.006, (zB + zW) / 2);
  add("MurosBajos", apse);
  const apseUp = mk("Muro_testero_alto", { id: "muro-testero-alto", cat: "Arquitectura", st: "E" });
  apseUp.box(2 * X, TOP + 1.4 - CUT, zB - zW, "ashlar", 0, (TOP + 1.4 + CUT) / 2, (zB + zW) / 2);
  add("MurosAltos", apseUp);
  const und = mk("Zona_no_documentada", { id: "zona-no-documentada", cat: "Pendiente", st: "P", note: "Entre el muro del retablo (grosor supuesto 1,0 m) y el testero de la envolvente exterior (19,1 m) quedan ≈3,3 m sin documentación visual. Probable dependencia tras el retablo (¿camarín?); la sacristía del juego está en el edificio anexo del lado +X. No se modela." });
  und.box(2 * X, CUT, zW - ENVELOPE.zMin, "undocumented", 0, CUT / 2, (zW + ENVELOPE.zMin) / 2);
  add("ZonaNoDocumentada", und);

  // ---------------- Vanos: puertas, entablado y ventanas ----------------
  const v = mk("Vanos_nave", { id: "vanos-nave", cat: "Vanos", st: "E" });
  // Ventanas de los lunetos (lado izquierdo): vidrio translúcido y carpintería
  for (const w of P.windows) {
    const x = w.side * (X - 0.3);
    v.box(0.03, w.h, w.w, "glass", x, w.sill + w.h / 2, w.z);
    v.box(0.06, w.h, 0.05, "woodDark", x + 0.03 * -w.side, w.sill + w.h / 2, w.z);
    v.box(0.06, 0.05, w.w, "woodDark", x + 0.03 * -w.side, w.sill + w.h / 2, w.z);
  }
  add("Vanos", v);
  return groups;
}
