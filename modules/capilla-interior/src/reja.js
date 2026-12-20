// Reja del presbiterio (fotoesferas 1 y 2): planta poligonal delante del arco triunfal,
// cancela central de dos hojas, antepechos de granito con lápidas inscritas y ménsulas de
// voluta, balaustres forjados con nudos, pasamanos, remates de lanza y bola, y crestería de
// roleos con medallón sobre la cancela. Geometría 3D real (no textura plana).
// Las inscripciones de las lápidas NO se reproducen: se dejan con trazos neutros ilegibles.
import * as T from "three";
import { P } from "./params.js";
import { Part, PI } from "./kit.js";

// Balaustre forjado y torneado (radio, altura), normalizado a 1 m.
const BAR = [[0.001, 0], [0.016, 0], [0.016, 0.06], [0.026, 0.09], [0.012, 0.13], [0.012, 0.36], [0.022, 0.4],
  [0.03, 0.47], [0.022, 0.54], [0.012, 0.58], [0.012, 0.86], [0.024, 0.9], [0.012, 0.94], [0.012, 1], [0.001, 1]];
const URN = [[0.001, 0], [0.03, 0], [0.03, 0.03], [0.018, 0.05], [0.045, 0.1], [0.05, 0.13], [0.04, 0.17], [0.015, 0.2],
  [0.026, 0.23], [0.035, 0.27], [0.026, 0.31], [0.006, 0.34], [0.001, 0.36]];
const COPING = [[0.0, 0], [0.04, 0], [0.04, 0.04], [0.06, 0.06], [0.06, 0.1]];

export function buildReja(lib, meta) {
  const R = P.reja, y0 = P.presb.floor, ho = P.triumph.halfOpening, zT = P.nave.zTriumph;
  const g = new T.Group();
  const mk = (name, id, note, st = "E") => new Part(lib, name, meta({ id, cat: "Rejería", st, note }));
  const zf = R.zFront, top = y0 + R.topRail, pH = R.parapetH, pD = 0.34;

  const iron = mk("Reja_hierro", "reja", "Reja de hierro forjado: balaustres torneados con nudos, pasamanos y remates de lanza y bola. Cotas estimadas sobre el peldaño del presbiterio (parapeto ≈0,58 m, pasamanos ≈2,1 m, remates ≈2,4 m; desde la nave ≈0,7 / 2,25 / 2,55 m).");
  const stone = mk("Reja_antepechos", "reja-antepechos", "Antepechos de granito con lápidas inscritas flanqueadas por ménsulas de voluta. Los textos se leen parcialmente en las panorámicas y no se reproducen.");
  const gate = mk("Reja_cancela", "reja-cancela", "Cancela de dos hojas con paneles inferiores de círculos concéntricos, cruz y roleos; crestería con medallón central.");

  // Tramo con antepecho: p0 → p1 (planta), balaustres sobre el granito.
  const runs = [];
  for (const sg of [-1, 1]) {
    runs.push({ p0: [sg * R.gateHalf, zf], p1: [sg * R.halfFront, zf], plaque: true });
    runs.push({ p0: [sg * R.halfFront, zf], p1: [sg * ho, zT], plaque: false });
  }
  const bar = (x, yb, yt, z) => iron.lathe(BAR, "iron", x, yb, z, 8, { scl: [1, yt - yb, 1] });
  const post = (x, z, yb, yt) => {
    iron.box(0.05, yt - yb, 0.05, "iron", x, (yb + yt) / 2, z);
    iron.lathe(URN, "iron", x, yt, z, 10);
  };
  for (const r of runs) {
    const [x0, z0] = r.p0, [x1, z1] = r.p1, dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
    const ang = Math.atan2(-dz, dx), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rot = { rot: [0, ang, 0] };
    // Antepecho de granito, albardilla moldurada
    stone.box(L, pH, pD, "granite", cx, y0 + pH / 2, cz, rot);
    stone.box(L + 0.04, 0.06, pD + 0.08, "granite", cx, y0 + pH + 0.03, cz, rot);
    stone.box(L + 0.02, 0.08, pD + 0.04, "granite", cx, y0 + 0.04, cz, rot);
    if (r.plaque) {
      // Lápida rehundida en la cara de la nave, entre dos ménsulas de voluta
      const off = pD / 2 + 0.005, pw = L - 0.42; // tramos frontales: cara de la nave en +z
      stone.add(new T.BoxGeometry(pw, pH - 0.2, 0.012), "plaqueReja",
        { pos: [cx, y0 + pH / 2 + 0.01, cz + off], uv: "keep" });
      for (const e of [-1, 1]) {
        const ex = cx + e * (L / 2 - 0.1);
        const vol = new T.TorusGeometry(0.075, 0.035, 8, 16, PI * 1.5);
        stone.add(vol, "granite", { pos: [ex, y0 + pH - 0.16, cz + pD / 2 + 0.03], rot: [0, 0, e > 0 ? PI : 0] });
        stone.box(0.11, pH - 0.25, 0.07, "granite", ex, y0 + (pH - 0.25) / 2 + 0.06, cz + pD / 2 + 0.03);
      }
    }
    // Balaustres, pasamanos inferior y superior
    const yb = y0 + pH + 0.06;
    iron.box(L, 0.035, 0.045, "iron", cx, yb + 0.02, cz, rot);
    iron.box(L + 0.04, 0.05, 0.06, "iron", cx, top, cz, rot);
    iron.box(L, 0.025, 0.035, "iron", cx, top - 0.22, cz, rot);
    const n = Math.max(2, Math.round(L / R.barPitch));
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x0 + dx * t, z = z0 + dz * t;
      bar(x, yb + 0.04, top - 0.025, z);
      if (i % 2 === 0) {
        // remate de lanza
        iron.add(new T.ConeGeometry(0.022, 0.16, 6), "iron", { pos: [x, top + 0.12, z] });
        iron.cyl(0.008, 0.008, 0.1, "iron", x, top + 0.05, z, 6);
      } else iron.sphere(0.022, "iron", x, top + 0.05, z);
    }
  }
  // Pilares de forja con remate de urna en los quiebros
  for (const sg of [-1, 1]) {
    post(sg * R.gateHalf, zf, y0, top + 0.3);
    post(sg * R.halfFront, zf, y0 + pH, top + 0.3);
    post(sg * (ho - 0.03), zT + 0.03, y0 + pH, top + 0.3);
  }

  // Cancela: dos hojas
  const gh = R.gateHalf, lowTop = y0 + 0.82;
  for (const sg of [-1, 1]) {
    const xc = sg * gh / 2, w = gh - 0.06;
    gate.box(w, 0.04, 0.04, "iron", xc, y0 + 0.06, zf);
    gate.box(w, 0.04, 0.04, "iron", xc, lowTop, zf);
    gate.box(w, 0.05, 0.05, "iron", xc, top, zf);
    gate.box(w, 0.03, 0.035, "iron", xc, top - 0.22, zf);
    for (const e of [-1, 1]) gate.box(0.04, top - y0 - 0.04, 0.04, "iron", xc + e * w / 2, (y0 + top) / 2 + 0.02, zf);
    // Panel inferior: círculos concéntricos, cruz y roleos, con clavos de cabeza redonda
    const cy = (y0 + 0.06 + lowTop) / 2;
    for (const rr of [0.25, 0.17, 0.09]) gate.add(new T.TorusGeometry(rr, 0.011, 6, 36), "iron", { pos: [xc, cy, zf] });
    gate.box(0.022, 0.5, 0.022, "iron", xc, cy, zf);
    gate.box(0.5, 0.022, 0.022, "iron", xc, cy, zf);
    for (const [ex, ey] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      gate.add(new T.TorusGeometry(0.055, 0.009, 6, 16, PI * 1.4), "iron",
        { pos: [xc + ex * (w / 2 - 0.07), cy + ey * 0.27, zf], rot: [0, 0, Math.atan2(ey, ex) + PI * 0.3] });
      gate.sphere(0.012, "iron", xc + ex * 0.18, cy + ey * 0.18, zf + 0.012);
    }
    // Barrotes superiores
    const nb = Math.round(w / R.barPitch);
    for (let i = 1; i < nb; i++) {
      const x = xc - w / 2 + (w * i) / nb;
      gate.lathe(BAR, "iron", x, lowTop + 0.02, zf, 8, { scl: [1, top - lowTop - 0.05, 1] });
    }
  }
  // Crestería: roleos en C y S y medallón central
  const cTop = top + 0.42;
  for (const sg of [-1, 1]) {
    for (const [dx, r, rz] of [[0.18, 0.11, 0], [0.42, 0.09, PI], [0.56, 0.06, 0]]) {
      gate.add(new T.TorusGeometry(r, 0.012, 6, 20, PI * 1.6), "iron",
        { pos: [sg * dx, top + 0.03 + r, zf], rot: [0, 0, sg > 0 ? rz : PI - rz] });
    }
    gate.add(new T.TorusGeometry(0.24, 0.012, 6, 20, PI / 2), "iron", { pos: [sg * 0.02, top + 0.03, zf], rot: [0, 0, sg > 0 ? 0 : PI / 2] });
  }
  gate.add(new T.TorusGeometry(0.13, 0.016, 6, 28), "iron", { pos: [0, cTop, zf] });
  gate.add(new T.CylinderGeometry(0.11, 0.11, 0.012, 24), "ironLight", { pos: [0, cTop, zf], rot: [PI / 2, 0, 0] });
  gate.lathe(URN, "iron", 0, cTop + 0.13, zf, 10);
  g.add(iron.build(), stone.build(), gate.build());

  // Marcador de interacción (abrir/cerrar cancela en el futuro): pivotes de las hojas
  g.userData.gatePivots = [[-R.gateHalf, y0, zf], [R.gateHalf, y0, zf]];
  return { Reja: g };
}
