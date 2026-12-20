// Coro alto de madera sobre el tramo de los pies (fotoesferas 1 y 2).
// Planta en L: frente recto a lo ancho de la nave y cuerpo volado hacia el altar en el lado
// de la sacristía (+x), con canecillos, cielo raso de viguería oscura y balaustrada torneada.
// Cotas estimadas por fotogrametría de las panorámicas (ver params.js, P.coro).
import * as T from "three";
import { P } from "./params.js";
import { Part } from "./kit.js";

// Perfil del balaustre torneado (radio, altura) normalizado a 0,70 m.
const BAL = [[0.001, 0], [0.034, 0], [0.034, 0.05], [0.024, 0.075], [0.03, 0.11], [0.021, 0.17], [0.027, 0.27],
  [0.038, 0.39], [0.03, 0.47], [0.02, 0.55], [0.029, 0.6], [0.029, 0.64], [0.035, 0.66], [0.035, 0.7], [0.001, 0.7]];
// Moldura de la viga de borde (vuelo, altura).
const FASCIA = [[0.03, 0], [0.03, 0.08], [0.06, 0.12], [0.06, 0.26], [0.09, 0.3], [0.09, 0.36], [0.13, 0.4], [0.13, 0.46]];

export function buildCoro(lib, meta) {
  const C = P.coro, a = P.nave.halfWidth, zR = P.nave.zRear, f = C.floor;
  const zF = zR - C.depth, zBox = zF - C.boxExtra, xb = C.boxX0;
  const mk = (name, id, note, st = "E") => new Part(lib, name, meta({ id, cat: "Coro", st, note }));
  const group = new T.Group();

  // Estructura: tablero, cielo raso, viguería y cuerpo volado
  const s = mk("Coro_estructura", "coro-estructura",
    "Coro alto de madera oscura, piso a ≈4,25 m (cielo raso a ≈3,8 m). Planta en L con cuerpo volado junto al muro de la sacristía.");
  const zc = (zF + zR) / 2, zcb = (zBox + zF) / 2, xcb = (a + xb) / 2;
  s.box(2 * a, 0.08, C.depth, "woodDark", 0, f - 0.04, zc);
  s.box(a - xb, 0.08, C.boxExtra, "woodDark", xcb, f - 0.04, zcb);
  s.box(2 * a, 0.025, C.depth - 0.02, "woodDark", 0, f - 0.32, zc + 0.01);
  for (let x = -a + 0.28; x < a - 0.1; x += 0.56) s.box(0.12, 0.22, C.depth - 0.05, "woodDark", x, f - 0.19, zc + 0.02);
  s.box(2 * a, 0.3, 0.16, "woodDark", 0, f - 0.15, zF + 0.08); // jácena de borde
  const bh = 0.45; // canto del cuerpo volado
  s.box(a - xb, 0.04, C.boxExtra, "woodDark", xcb, f - bh + 0.02, zcb);
  s.box(a - xb, bh, 0.05, "woodDark", xcb, f - bh / 2, zBox + 0.025);
  s.box(0.05, bh, C.boxExtra, "woodDark", xb + 0.025, f - bh / 2, zcb);
  for (const z of [zBox + 0.3, zBox + 0.8]) s.box(a - xb - 0.3, 0.025, 0.34, "woodCarved", xcb, f - bh - 0.005, z);
  // Molduras de borde
  s.molding(FASCIA, a + xb, "woodCarved", (xb - a) / 2, f - 0.46, zF, 0);
  s.molding(FASCIA, a - xb, "woodCarved", xcb, f - bh - 0.02, zBox, 0);
  s.molding(FASCIA, C.boxExtra, "woodCarved", xb, f - bh - 0.02, zcb, Math.PI / 2);
  group.add(s.build());

  // Canecillos escalonados (pieza propia, sustituible)
  const cb = mk("Coro_canecillos", "coro-canecillos", "Canecillos escalonados de madera bajo la jácena y el cuerpo volado.");
  // Apoyados en los muros laterales, vuelan hacia el centro de la nave (dir = ±1 en x).
  const corbel = (xWall, dir, yTop, z) => {
    for (const [w, h, d, dy] of [[0.46, 0.12, 0.2, 0], [0.34, 0.12, 0.18, 0.12], [0.22, 0.14, 0.16, 0.24]])
      cb.box(w, h, d, "woodCarved", xWall + dir * w / 2, yTop - h / 2 - dy, z);
  };
  corbel(-a, 1, f - 0.3, zF + 0.1);
  corbel(-a, 1, f - 0.3, zR - 0.6);
  corbel(a, -1, f - bh - 0.02, zBox + 0.12);
  corbel(a, -1, f - bh - 0.02, zF - 0.12);
  group.add(cb.build());

  // Balaustrada torneada en tres tramos
  const r = mk("Coro_balaustrada", "coro-balaustrada",
    "Antepecho de balaustres torneados con pasamanos moldurado, separación ≈0,13 m.");
  const inset = 0.07, H = C.rail;
  const runs = [
    [[-a, zF + inset], [xb + inset, zF + inset]],
    [[xb + inset, zF + inset], [xb + inset, zBox + inset]],
    [[xb + inset, zBox + inset], [a, zBox + inset]],
  ];
  for (const [p0, p1] of runs) {
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz);
    const ang = Math.atan2(-dz, dx), cx = (p0[0] + p1[0]) / 2, cz = (p0[1] + p1[1]) / 2;
    r.box(L, 0.08, 0.1, "woodDark", cx, f + 0.04, cz, { rot: [0, ang, 0] });
    r.box(L + 0.06, 0.07, 0.13, "woodCarved", cx, f + H - 0.035, cz, { rot: [0, ang, 0] });
    r.box(L, 0.03, 0.09, "woodDark", cx, f + H - 0.085, cz, { rot: [0, ang, 0] });
    const n = Math.max(2, Math.round(L / 0.13));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = p0[0] + dx * t, z = p0[1] + dz * t;
      if (i === 0 || i === n) r.box(0.09, H - 0.08, 0.09, "woodDark", x, f + 0.04 + (H - 0.08) / 2, z);
      else r.lathe(BAL, "woodDark", x, f + 0.08, z, 8, { scl: [1, (H - 0.18) / 0.7, 1] });
    }
  }
  group.add(r.build());
  // Escalera de acceso: no visible en las panorámicas → no se modela (pendiente de documentar).
  return { Coro: group };
}
