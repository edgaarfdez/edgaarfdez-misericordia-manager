// Interior de Santa María do Campo (intervención interiores/02).
// Mismo sistema local que santamaria.js: u al norte, v hacia la cabecera, y sobre el pavimento.
// Referencias y grado de respaldo de cada elemento: SANTA-MARIA-INTERIOR.md.
// Las imágenes religiosas son VOLÚMENES PROVISIONALES (siluetas grises sin rasgos), no tallas.
import * as T3 from 'three'
import { frame, SM } from './santamaria'
const pi = Math.PI
const wall = 0xb8b0a1, wallDark = 0x9c9486, colC = 0xc6bfb1, floor = 0x857e72, floor2 = 0x988e7f,
  timber = 0x4e3a2b, timberL = 0x6a4e37, board = 0x5c4433, pew = 0x5a3925, glow = 0xeef2f3,
  dark = 0x1e1d1f, wood = 0x6b3d29, woodL = 0x8a5434, gold = 0xc9a24c, red = 0x6a1d22, cloth = 0xf2efe8,
  ceilBlue = 0x34566a, ceilGold = 0xa3824a, iron = 0x2d3134, figure = 0x7c7d80, figureDark = 0x5f6064, rock = 0x55574d

// Medidas interiores (estimadas; muros de unos 0,9–1,0 m bajo el perímetro exterior).
export const IN = {
  N: 7.1, S: -6.7, W: 1.0, E: 19.6, towerV: 3.75, ntU: 3.35, stU: -3.3,
  colU: [3.65, -3.25], colV: [7.7, 11.7, 15.6], colR: .42, colH: 8.1,
  arch: { u: .6, half: 2.5, spring: 5.6 }, pres: { u0: -2.5, u1: 3.7, v1: 24.1, y: .35 },
  apse: { u: .6, v: 24.1, r: 3.1 }, chapel: { u0: -12.3, u1: -7.7, v0: 6.8, v1: 14.5, ceil: 4.75 },
  pass: { v0: 9.0, v1: 12.0, spring: 2.6 }
}
const RIDGE = 13.4, EAVE = 9.2, RU = .2, NO = 8.1, SO = -7.7
const roofIn = u => RIDGE - .35 - (RIDGE - EAVE) * Math.abs(u - RU) / (u > RU ? NO - RU : RU - SO)

function helpers(F, b) {
  const { P, Q, T, B, face, xz } = F
  // Paño de muro interior con huecos pasantes (rectángulo + medio punto).
  function wallFace(f, s0, s1, y0, y1, k, holes = []) {
    // Divide en franjas verticales alrededor de cada hueco.
    let cur = s0
    for (const h of [...holes].sort((a, b) => a.s0 - b.s0)) {
      if (h.s0 > cur) f.quad(cur, y0, h.s0, y1, 0, k)
      const r = (h.s1 - h.s0) / 2, sc = h.s0 + r, yc = h.spring
      const n = 12
      for (let i = 0; i < n; i++) {                                     // enjuta sobre el arco hasta y1
        const t0 = pi - i * pi / n, t1 = pi - (i + 1) * pi / n
        Q(f.at(sc + r * Math.cos(t0), yc + r * Math.sin(t0), 0), f.at(sc + r * Math.cos(t1), yc + r * Math.sin(t1), 0), f.at(sc + r * Math.cos(t1), y1, 0), f.at(sc + r * Math.cos(t0), y1, 0), k)
      }
      if (h.floor > y0) f.quad(h.s0, y0, h.s1, h.floor, 0, k)
      cur = h.s1
    }
    if (cur < s1) f.quad(cur, y0, s1, y1, 0, k)
  }
  // Intradós de un paso de medio punto a través de un muro de grueso d (hacia o<0).
  function passage(f, s0, s1, y0, spring, d, k) {
    const r = (s1 - s0) / 2, sc = s0 + r, n = 12
    for (const s of [s0, s1]) Q(f.at(s, y0, 0), f.at(s, y0, -d), f.at(s, spring, -d), f.at(s, spring, 0), k)
    for (let i = 0; i < n; i++) {
      const p = (j, o) => { const t = j * pi / n; return f.at(sc + r * Math.cos(t), spring + r * Math.sin(t), o) }
      Q(p(i, 0), p(i + 1, 0), p(i + 1, -d), p(i, -d), k)
    }
  }
  // Ventana abocinada dibujada sobre el paramento: derrame claro y vano luminoso (malla «vanos»).
  function splay(f, s, y0, y1, wIn, wOut, d, k = wall, glowB) {
    const iy0 = y0 - .3, iy1 = y1 + .35, r0 = wIn / 2, r1 = wOut / 2, n = 8
    const yi = iy1 - r0, yo = y1 - r1
    const P0 = (j, o) => f.at(s + r0 * Math.cos(j * pi / n), yi + r0 * Math.sin(j * pi / n), o), P1 = (j, o) => f.at(s + r1 * Math.cos(j * pi / n), yo + r1 * Math.sin(j * pi / n), o)
    Q(f.at(s - r0, iy0, .006), f.at(s - r1, y0, .006), f.at(s - r1, yo, .006), f.at(s - r0, yi, .006), 0xd8d1c3)
    Q(f.at(s + r1, y0, .006), f.at(s + r0, iy0, .006), f.at(s + r0, yi, .006), f.at(s + r1, yo, .006), 0xd8d1c3)
    Q(f.at(s - r0, iy0, .006), f.at(s + r0, iy0, .006), f.at(s + r1, y0, .006), f.at(s - r1, y0, .006), 0xe3ddd0)
    for (let j = 0; j < n; j++) Q(P1(j, .006), P0(j, .006), P0(j + 1, .006), P1(j + 1, .006), 0xcbc3b4)
    if (glowB) {
      glowB.push(['tri', f.at(s - r1, y0, .012), f.at(s + r1, y0, .012), f.at(s + r1, yo, .012)], ['tri', f.at(s - r1, y0, .012), f.at(s + r1, yo, .012), f.at(s - r1, yo, .012)])
      for (let j = 0; j < n; j++) glowB.push(['tri', f.at(s, yo, .012), P1(j, .012), P1(j + 1, .012)])
    }
  }
  function rose(f, s, yc, rIn, rOut, glowB) {
    const n = 20
    for (let j = 0; j < n; j++) { const p = (k, r) => f.at(s + r * Math.cos(k * 2 * pi / n), yc + r * Math.sin(k * 2 * pi / n), .006); Q(p(j, rOut), p(j + 1, rOut), p(j + 1, rIn), p(j, rIn), 0xd3ccbe) }
    for (let j = 0; j < n; j++) { const p = k => f.at(s + rIn * Math.cos(k * 2 * pi / n), yc + rIn * Math.sin(k * 2 * pi / n), .012); glowB.push(['tri', f.at(s, yc, .012), p(j), p(j + 1)]) }
  }
  function cyl(u, v, y0, y1, r, k, n = 12, r1 = r) {
    for (let i = 0; i < n; i++) {
      const p = (j, y, rr) => { const t = j * 2 * pi / n; return [u + rr * Math.cos(t), y, v + rr * Math.sin(t)] }
      Q(p(i, y0, r), p(i + 1, y0, r), p(i + 1, y1, r1), p(i, y1, r1), k)
    }
  }
  return { wallFace, passage, splay, rose, cyl }
}

// --- Arquitectura: muros, soportes, cabecera, capilla meridional ---
function muros(b, F, glowB) {
  const { Q, T, B, face, xz } = F, H = helpers(F, b), { wallFace, passage, rose, cyl } = H
  const splay = (f, s, y0, y1, wIn, wOut, d, k) => H.splay(f, s, y0, y1, wIn, wOut, d, k, glowB)
  const L = (f, ...a) => wallFace(f, ...a)
  const top = u => roofIn(u)
  // Muro norte de la nave lateral (cara interior mirando al sur).
  const fN = face(IN.N, 0, 0, 1, -1, 0)
  L(fN, IN.towerV, IN.E, 0, EAVE - .2, wall, [{ s0: 5.65, s1: 6.95, spring: 2.1, floor: 0 }])
  // Muro sur con el paso a la capilla del Calvario.
  const fS = face(IN.S, 0, 0, 1, 1, 0)
  L(fS, IN.towerV, IN.E, 0, EAVE - .2, wall, [{ s0: IN.pass.v0, s1: IN.pass.v1, spring: IN.pass.spring, floor: 0 }])
  passage(fS, IN.pass.v0, IN.pass.v1, 0, IN.pass.spring, 1.0, wallDark)
  // Arquivolta del paso (vista desde la nave y desde la capilla).
  for (const [f, o] of [[fS, .02], [face(IN.chapel.u1, 0, 0, 1, -1, 0), .02]]) {
    f.ring((IN.pass.v0 + IN.pass.v1) / 2, IN.pass.spring, 1.5, 1.72, o, colC, 0, pi, 14)
    for (const s of [IN.pass.v0 - .11, IN.pass.v1 + .11]) f.column(s, o + .05, 0, IN.pass.spring - .2, .1, colC)
  }
  // Hastial interior de los pies y masas de las torres.
  const fW = face(0, IN.W, 1, 0, 0, 1)
  L(fW, IN.stU, IN.ntU, 0, EAVE, wall, [{ s0: -.98, s1: .98, spring: 3.05, floor: 0 }])
  for (const [u0, u1] of [[IN.stU, IN.ntU]]) {
    Q([u0, EAVE, IN.W], [u1, EAVE, IN.W], [u1, top(u1), IN.W], [u0, top(u0), IN.W], wall)
    T([u0, top(u0), IN.W], [u1, top(u1), IN.W], [RU, RIDGE - .35, IN.W], wall)
  }
  for (const [u0, u1, sgn] of [[IN.ntU, IN.N, 1], [IN.S, IN.stU, -1]]) {
    const uf = sgn > 0 ? u0 : u1
    Q([u0, 0, IN.towerV], [u1, 0, IN.towerV], [u1, top(u1) - .05, IN.towerV], [u0, top(u0) - .05, IN.towerV], wall)
    Q([uf, 0, IN.W], [uf, 0, IN.towerV], [uf, top(uf) - .05, IN.towerV], [uf, top(uf) - .05, IN.W], wall)
    const fd = face((u0 + u1) / 2, IN.towerV, 1, 0, 0, 1)                   // puerta de la torre (sin documentar)
    fd.quad(-.45, 0, .45, 2.1, .02, dark)
  }
  // Muro oriental con el arco triunfal y el rosetón del hastial.
  const fE = face(0, IN.E, 1, 0, 0, -1)
  const A = IN.arch
  L(fE, IN.S, IN.N, 0, EAVE, wall, [{ s0: A.u - A.half, s1: A.u + A.half, spring: A.spring, floor: 0 }])
  for (const [u0, u1] of [[IN.S, IN.N]]) {
    Q([u0, EAVE, IN.E], [u1, EAVE, IN.E], [u1, top(u1), IN.E], [u0, top(u0), IN.E], wall)
    T([u0, top(u0), IN.E], [u1, top(u1), IN.E], [RU, RIDGE - .35, IN.E], wall)
  }
  const fA = face(0, IN.E, -1, 0, 0, -1)
  passage(face(0, IN.E, 1, 0, 0, -1), A.u - A.half, A.u + A.half, 0, A.spring, 1.0, wallDark)
  fE.ring(A.u, A.spring, A.half, A.half + .3, .03, colC, 0, pi, 16)
  for (const s of [A.u - A.half - .15, A.u + A.half + .15]) { fE.column(s, .18, 0, A.spring - .35, .17, colC); fE.box(s, A.spring - .38, .02, .55, .38, .4, colC) }
  rose(fE, RU, 11.25, .55, .95, glowB)
  // Presbiterio: muros, bóveda de cañón y peldaños.
  const Pz = IN.pres, ap = IN.apse
  for (const [u, sgn] of [[Pz.u0, 1], [Pz.u1, -1]]) Q([u, Pz.y, 20.6], [u, Pz.y, Pz.v1], [u, A.spring, Pz.v1], [u, A.spring, 20.6], wall)
  { const r = (Pz.u1 - Pz.u0) / 2, cu = (Pz.u0 + Pz.u1) / 2, n = 16
    for (let i = 0; i < n; i++) { const p = (j, v) => { const t = j * pi / n; return [cu + r * Math.cos(t), A.spring + r * Math.sin(t), v] }; Q(p(i, 20.6), p(i + 1, 20.6), p(i + 1, Pz.v1), p(i, Pz.v1), 0xc2b8a6) }
    for (let i = 0; i < n; i++) { const p = (j, rr) => { const t = j * pi / n; return [A.u + rr * Math.cos(t), A.spring + rr * Math.sin(t), 20.6] }; Q(p(i, A.half), p(i + 1, A.half), p(i + 1, r), p(i, r), wall) }
    for (const [a, e] of [[Pz.u0, A.u - A.half], [A.u + A.half, Pz.u1]]) Q([a, Pz.y, 20.6], [e, Pz.y, 20.6], [e, A.spring, 20.6], [a, A.spring, 20.6], wall) }
  // Ábside: tambor y bóveda de horno (cuarto de esfera).
  { const n = 24, r = ap.r
    for (let i = 0; i < n; i++) {
      const t0 = -pi / 2 + pi * i / n, t1 = -pi / 2 + pi * (i + 1) / n
      const p = (t, y, rr = r) => [ap.u - rr * Math.sin(t), y, ap.v + rr * Math.cos(t)]
      Q(p(t0, Pz.y), p(t1, Pz.y), p(t1, A.spring), p(t0, A.spring), wall)
      for (let j = 0; j < 6; j++) {
        const f0 = j * pi / 12, f1 = (j + 1) * pi / 12
        const s = (t, f) => [ap.u - r * Math.cos(f) * Math.sin(t), A.spring + r * Math.sin(f), ap.v + r * Math.cos(f) * Math.cos(t)]
        Q(s(t0, f0), s(t1, f0), s(t1, f1), s(t0, f1), j < 2 ? 0xc8a56b : 0xd3b77f)       // pintura dorada aproximada
      }
    }
    for (const t of [-pi / 3, 0, pi / 3]) {
      const [a, e] = [ap.u - r * Math.sin(t), ap.v + r * Math.cos(t)]
      const f = face(a, e, Math.cos(t), Math.sin(t), Math.sin(t), -Math.cos(t))
      splay(f, 0, 3.35, 4.95, 1.0, .32, .9)
    }
    // imposta del ábside
    for (let i = 0; i < n; i++) { const t0 = -pi / 2 + pi * i / n, t1 = -pi / 2 + pi * (i + 1) / n, p = (t, rr, y) => [ap.u - rr * Math.sin(t), y, ap.v + rr * Math.cos(t)]; Q(p(t0, r - .02, A.spring - .2), p(t1, r - .02, A.spring - .2), p(t1, r - .02, A.spring), p(t0, r - .02, A.spring), colC) }
  }
  // Ventanas abocinadas de las naves laterales (coinciden con las saeteras exteriores).
  for (const v of [11.8, 17.1]) splay(fN, v, 5.2, 6.75, 1.15, .32, 1.0)
  for (const v of [11.8, 17.1]) splay(fS, v, 7.3, 8.5, 1.05, .3, 1.0)
  rose(face(0, IN.W, -1, 0, 0, 1), 0, 8.55, 1.3, 1.85, glowB)                 // rosetón occidental
  // Puertas vistas desde dentro.
  fW.quad(-.98, 0, .98, 3.05, .03, wood); fW.lunette(0, 3.05, .98, .03, 0x5a3324)
  fN.quad(5.65, 0, 6.95, 2.1, .03, wood); fN.lunette(6.3, 2.1, .65, .03, 0x5a3324)
  // Columnas de gran altura que soportan la armadura de madera.
  for (const u of IN.colU) {
    for (const v of IN.colV) {
      B(u, 0, v, 1.05, .42, 1.05, colC)
      cyl(u, v, .42, .62, .5, colC, 12, .44)
      cyl(u, v, .62, IN.colH, IN.colR, colC)
      cyl(u, v, IN.colH, IN.colH + .45, IN.colR, colC, 12, .62)
      B(u, IN.colH + .45, v, 1.35, .25, 1.35, colC)
    }
    for (const v of [IN.towerV + .2, IN.E - .2]) { cyl(u, v, .42, IN.colH, IN.colR * .9, colC, 12); B(u, IN.colH, v, 1.0, .7, .5, colC) }
  }
  // Pavimentos y desnivel del presbiterio.
  const poly = (pts, y, k) => b.flat(pts.map(([u, v]) => xz(u, v)), () => F.P(0, y, 0)[1], k)
  poly([[IN.S, IN.towerV], [IN.N, IN.towerV], [IN.N, IN.E], [IN.S, IN.E]], 0, floor)
  poly([[IN.stU, IN.W], [IN.ntU, IN.W], [IN.ntU, IN.towerV], [IN.stU, IN.towerV]], 0, floor)
  poly([[A.u - A.half, IN.E], [A.u + A.half, IN.E], [A.u + A.half, 20.6], [A.u - A.half, 20.6]], Pz.y, floor2)
  { const pts = [[Pz.u0, 20.6], [Pz.u1, 20.6], [Pz.u1, Pz.v1]]
    for (let i = 0; i <= 12; i++) { const t = -pi / 2 + pi * i / 12; pts.push([ap.u - ap.r * Math.sin(t), ap.v + ap.r * Math.cos(t)]) }
    pts.push([Pz.u0, Pz.v1]); poly(pts, Pz.y, floor2) }
  for (let i = 0; i < 2; i++) B(A.u, 0, IN.E - .25 - i * .35, 2 * A.half + .2, Pz.y - i * .17, .35, floor2)
  // Capilla meridional del Calvario: muros, ventana y techo plano pintado.
  const C = IN.chapel
  poly([[C.u0, C.v0], [C.u1, C.v0], [C.u1, C.v1], [C.u0, C.v1]], 0, floor)
  poly([[C.u1, IN.pass.v0], [IN.S, IN.pass.v0], [IN.S, IN.pass.v1], [C.u1, IN.pass.v1]], 0, floor)
  const fCs = face(C.u0, 0, 0, 1, 1, 0), fCn = face(C.u1, 0, 0, 1, -1, 0)
  L(fCs, C.v0, C.v1, 0, C.ceil, wall)
  L(fCn, C.v0, C.v1, 0, C.ceil, wall, [{ s0: IN.pass.v0, s1: IN.pass.v1, spring: IN.pass.spring, floor: 0 }])
  for (const [v, d] of [[C.v0, 1], [C.v1, -1]]) { const f = face(0, v, -1, 0, 0, d); f.quad(-C.u1, 0, -C.u0, C.ceil, 0, wall) }
  splay(fCs, 12.25, 2.75, 3.95, 1.15, .3, .9)
  face(0, C.v1, -1, 0, 0, -1).quad(7.95, 0, 8.95, 2.2, .02, dark)   // acceso a la capilla oriental (sin documentar)
}

// --- Cubiertas interiores: armadura de madera y techo pintado de la capilla ---
function techo(b, F) {
  const { Q, T, B } = F
  const v0 = IN.W, v1 = IN.E
  for (const [a, e] of [[IN.S, RU], [RU, IN.N]]) Q([a, roofIn(a), v0], [e, roofIn(e), v0], [e, roofIn(e), v1], [a, roofIn(a), v1], board)
  // pares cada 0,6 m
  for (let v = v0 + .3; v < v1; v += .62) for (const [a, e] of [[IN.S, RU], [RU, IN.N]]) {
    const p = (u, dv) => [u, roofIn(u) - .02, v + dv]
    Q(p(a, -.06), p(e, -.06), [e, roofIn(e) - .16, v - .06], [a, roofIn(a) - .16, v - .06], timber)
    Q(p(a, .06), p(e, .06), [e, roofIn(e) - .16, v + .06], [a, roofIn(a) - .16, v + .06], timber)
    Q([a, roofIn(a) - .16, v - .06], [e, roofIn(e) - .16, v - .06], [e, roofIn(e) - .16, v + .06], [a, roofIn(a) - .16, v + .06], timberL)
  }
  // tirantes, pendolones y durmientes sobre las columnas
  for (const v of [IN.towerV + .2, ...IN.colV, IN.E - .2]) {
    B((IN.S + IN.N) / 2, IN.colH + .7, v, IN.N - IN.S, .3, .28, timberL)
    if (v < IN.E - 1) B(RU, IN.colH + 1.0, v, .26, RIDGE - .35 - IN.colH - 1.0, .26, timber)   // sin pendolón ante el rosetón
    for (const s of [-1, 1]) { const u = RU + s * 3.0; B(u, IN.colH + 1.0, v, .2, roofIn(u) - IN.colH - 1.1, .2, timber) }
  }
  for (const u of IN.colU) B(u, IN.colH + .7, (IN.W + IN.E) / 2 + 1.2, .3, .3, IN.E - IN.towerV, timber)
  B(RU, RIDGE - .55, (v0 + v1) / 2, .3, .25, v1 - v0, timber)
  // Techo plano pintado de la capilla: casetones azules con marcos ocres y bocel perimetral.
  const C = IN.chapel, y = C.ceil
  F.Q([C.u0, y, C.v0], [C.u1, y, C.v0], [C.u1, y, C.v1], [C.u0, y, C.v1], ceilBlue)
  for (let i = 0; i <= 3; i++) { const u = C.u0 + (C.u1 - C.u0) * i / 3; B(u, y - .12, (C.v0 + C.v1) / 2, .16, .12, C.v1 - C.v0, ceilGold) }
  for (let i = 0; i <= 4; i++) { const v = C.v0 + (C.v1 - C.v0) * i / 4; B((C.u0 + C.u1) / 2, y - .12, v, C.u1 - C.u0, .12, .16, ceilGold) }
  for (const [u, sgn] of [[C.u0, 1], [C.u1, -1]]) Q([u, y - .45, C.v0], [u, y - .45, C.v1], [u + sgn * .45, y, C.v1], [u + sgn * .45, y, C.v0], 0x7b5a3a)
  for (const [v, sgn] of [[C.v0, 1], [C.v1, -1]]) Q([C.u0, y - .45, v], [C.u1, y - .45, v], [C.u1, y, v + sgn * .45], [C.u0, y, v + sgn * .45], 0x7b5a3a)
  // bóveda del paso y cubierta del anexo vistas desde arriba se omiten (no visibles desde dentro).
}

// --- Mobiliario y altares documentados ---
function mobiliario(b, F) {
  const { Q, T, B, face } = F, { cyl } = helpers(F, b)
  // Bancos en dos bloques en la nave central y en las laterales (foto de la nave).
  const rows = []
  for (let v = 5.2; v < 18.6; v += .98) rows.push(v)
  for (const [u0, u1] of [[-2.75, -.45], [.85, 3.15], [4.25, 6.55], [-6.2, -3.95]]) for (const v of rows) {
    if (u0 < -3.5 && v > IN.pass.v0 - 1 && v < IN.pass.v1 + .5) continue
    const w = u1 - u0, cu = (u0 + u1) / 2
    B(cu, .42, v, w, .06, .4, pew); B(cu, .48, v + .22, w, .5, .06, pew)
    for (const s of [-1, 1]) B(cu + s * (w / 2 - .05), 0, v + .05, .08, .9, .55, 0x4a2e1e)
    B(cu, .3, v - .3, w, .05, .14, 0x4a2e1e)
  }
  // Altar mayor sobre el presbiterio y retablo del ábside (provisional, detalle sin documentar).
  const y0 = IN.pres.y, ap = IN.apse
  B(ap.u, y0, 21.9, 2.3, .98, 1.0, 0xd2c8b5); B(ap.u, y0 + .98, 21.9, 2.5, .07, 1.15, cloth)
  B(ap.u, y0, 21.9, 2.9, .2, 1.6, floor2)
  B(ap.u, y0, 26.75, 2.6, 3.4, .4, 0xb08a42); B(ap.u, y0 + 3.4, 26.7, 2.8, .25, .5, gold)
  B(ap.u, y0 + 1.2, 26.5, .9, 1.7, .1, 0x5d4a35)
  // Lámparas de forja sujetas a las columnas, hacia la nave central.
  for (const u of IN.colU) for (const v of IN.colV) {
    const du = u > 0 ? -1 : 1, x = u + du * .75
    B(u + du * .45, 3.9, v, .6, .05, .05, iron)
    cyl(x, v, 3.3, 3.34, .3, iron, 10); cyl(x, v, 3.34, 3.9, .02, iron, 4)
    for (let i = 0; i < 5; i++) { const t = i * 2 * pi / 5; B(x + .3 * Math.cos(t), 3.34, v + .3 * Math.sin(t), .05, .16, .05, 0xf3e7c8) }
  }
  // --- Capilla del Calvario (fotos IMG_3743, IMG_6680, IMG_6681, IMG_6682) ---
  const C = IN.chapel, cv = 10.1, fw = face(C.u0, cv, 0, -1, 1, 0)   // s hacia el oeste visto de frente; o hacia el norte (dentro)
  // Mesa de altar con urna acristalada y frontal tallado.
  fw.box(0, 0, .25, 2.45, .16, 1.05, 0x5b3423)
  fw.box(0, .16, .3, 2.35, .84, .95, wood)
  fw.quad(-1.0, .26, 1.0, .82, 1.27, 0x151a1c)                      // vidrio de la urna
  fw.quad(-.95, .3, .95, .45, 1.28, cloth)                          // encaje interior
  for (const s of [-1.12, 1.12]) fw.column(s, 1.2, .16, 1.0, .07, woodL)
  fw.box(0, 1.0, .22, 2.6, .06, 1.15, cloth)
  fw.quad(-1.3, .78, 1.3, 1.0, 1.38, 0xe9e5dc)                      // caída de encaje
  for (const s of [-.6, .6]) { fw.column(s, .5, 1.06, 1.5, .03, gold); fw.column(s, .5, 1.5, 1.85, .012, cloth) }
  // Basamento tallado con los instrumentos de la Pasión (relieve no reproducido).
  fw.box(0, .9, 0, 2.9, .78, .6, woodL); fw.box(0, 1.68, -.02, 3.05, .08, .66, wood)
  fw.quad(-.85, 1.0, .85, 1.58, .61, 0x7a4a30)
  for (const s of [-1.6, 1.6]) { fw.box(s, .9, 0, .75, .9, .55, woodL); fw.box(s, 1.8, -.02, .85, .06, .6, wood) }
  fw.box(0, 1.74, .1, 1.5, .18, .4, rock)                           // peñasco al pie de la cruz
  // Marco en forma de cruz con fondo de damasco rojo y moldura tallada.
  const fr = (s0, y0, s1, y1) => { fw.quad(s0, y0, s1, y1, .04, red); for (const [a, c, e, g] of [[s0, y0, s1, y0 + .14], [s0, y1 - .14, s1, y1], [s0, y0, s0 + .14, y1], [s1 - .14, y0, s1, y1]]) fw.quad(a, c, e, g, .06, 0x6e3f27) }
  fr(-1.0, 1.75, 1.0, 4.55); fr(-1.85, 3.0, -1.0, 4.05); fr(1.0, 3.0, 1.85, 4.05)
  fw.box(0, 1.75, .07, .16, 2.55, .1, 0x3e2418); fw.box(0, 3.55, .07, 2.3, .14, .1, 0x3e2418)   // cruz de madera
  fw.box(0, 4.18, .1, .42, .16, .03, 0xd9c79c)                      // cartela INRI (texto no reproducido)
  // Peana de la imagen de la derecha (monograma no reproducido).
  fw.box(2.55, 0, .6, .75, 1.38, .62, woodL); fw.box(2.55, 1.38, .6, .85, .1, .7, gold)
  // Retablo dorado visto parcialmente al este de la capilla (sin documentar).
  B(C.u0 + 1.4, 0, C.v1 - .25, 2.2, 4.3, .3, 0x9c7c3d)
  // Cruz de madera y peñasco de la imagen arrodillada junto al paso (IMG_6679).
  B(C.u1 - .35, 0, 7.6, .9, .7, .8, rock); B(C.u1 - .25, .5, 7.6, .1, 2.9, .12, 0x3e2418); B(C.u1 - .25, 2.75, 7.6, .1, .12, 1.5, 0x3e2418)
}

// --- Volúmenes provisionales de imágenes: sin rostro, manos ni vestiduras ---
export const SM_FIGURES = [
  { id: 'cristo_crucificado', label: 'Cristo crucificado (provisional)', foto: 'IMG_3743, IMG_6680', kind: 'cross' },
  { id: 'dolorosa', label: 'Dolorosa vestida de negro (provisional)', foto: 'IMG_6682, IMG_3743, IMG_6680', kind: 'stand' },
  { id: 'san_juan', label: 'Imagen masculina joven junto a la cruz, ¿San Juan? (provisional)', foto: 'IMG_3743, IMG_6680', kind: 'stand' },
  { id: 'figura_verde', label: 'Imagen femenina de túnica verde (provisional, advocación por confirmar)', foto: 'IMG_6684, IMG_3743', kind: 'stand' },
  { id: 'cristo_yacente', label: 'Cristo yacente en urna (provisional)', foto: 'IMG_6681, IMG_3743', kind: 'lying' },
  { id: 'virgen_pie_cruz', label: 'Virgen arrodillada al pie de la cruz (provisional, advocación por confirmar)', foto: 'IMG_6679', kind: 'kneel' },
]
function silhouette(b, F, cu, cv, y, h, kind, yaw = 0) {
  const { P } = F, c = Math.cos(yaw), s = Math.sin(yaw)
  const at = (x, yy, z) => [cu + c * x - s * z, yy, cv + s * x + c * z]
  const ring = (y0, y1, r0, r1, k, n = 10) => { for (let i = 0; i < n; i++) { const p = (j, yy, r) => { const t = j * 2 * pi / n; return at(r * Math.cos(t), yy, r * Math.sin(t) * .7) }; F.Q(p(i, y0, r0), p(i + 1, y0, r0), p(i + 1, y1, r1), p(i, y1, r1), k) } }
  ring(y, y + .05, .34, .34, 0xd2a93a, 12)                                  // aro amarillo: marcador provisional
  if (kind === 'stand') { ring(y + .05, y + h * .8, .24 * h / 1.6, .14 * h / 1.6, figure); ring(y + h * .8, y + h, .09, .08, figureDark, 8); ring(y + h, y + h + .02, .08, 0, figureDark, 8) }
  else if (kind === 'kneel') { ring(y, y + h * .6, .32, .2, figure); ring(y + h * .6, y + h * .8, .09, .09, figureDark, 8) }
  else if (kind === 'lying') { F.Q(at(-.85, y, -.12), at(.85, y, -.12), at(.85, y + .16, -.12), at(-.85, y + .16, -.12), figure); F.Q(at(-.85, y + .16, -.12), at(.85, y + .16, -.12), at(.85, y + .16, .12), at(-.85, y + .16, .12), figure); F.Q(at(-.85, y, .12), at(.85, y, .12), at(.85, y + .16, .12), at(-.85, y + .16, .12), figure) }
  else if (kind === 'cross') { F.Q(at(-.11, y, .02), at(.11, y, .02), at(.11, y + h, .02), at(-.11, y + h, .02), figure); F.Q(at(-.75, y + h * .78, .03), at(.75, y + h * .78, .03), at(.75, y + h * .86, .03), at(-.75, y + h * .86, .03), figure); F.Q(at(-.1, y + h * .86, .03), at(.1, y + h * .86, .03), at(.1, y + h, .03), at(-.1, y + h, .03), figureDark) }
}
function imagenes(b, F) {
  const C = IN.chapel, cv = 10.1, u = C.u0 + .35
  const at = (o, s) => [C.u0 + o, cv - s]                // o hacia el norte desde el muro, s hacia el oeste
  silhouette(b, F, ...at(.42, 0), 2.35, 1.75, 'cross', pi / 2)
  silhouette(b, F, ...at(.35, -1.6), 1.86, 1.6, 'stand', pi / 2)
  silhouette(b, F, ...at(.35, 1.6), 1.86, 1.55, 'stand', pi / 2)
  silhouette(b, F, ...at(.9, 2.55), 1.48, 1.55, 'stand', pi / 2)
  silhouette(b, F, ...at(.85, 0), .5, .2, 'lying', pi / 2)
  silhouette(b, F, C.u1 - .75, 7.6, .7, 1.25, 'kneel', -pi / 2)
}

export function santaMariaInterior(batch, row, H, part) {
  const h = H(row[3]), b = batch(), F = frame(b, h, H), glowB = []
  if (part === 'muros') muros(b, F, glowB)
  else if (part === 'techo') techo(b, F)
  else if (part === 'mobiliario') mobiliario(b, F)
  else if (part === 'imagenes') imagenes(b, F)
  else if (part === 'vanos') {
    const tmp = { push() {} }
    const g = []; muros(batch(), frame(batch(), h, H), g)
    for (const e of g) F.T(e[1], e[2], e[3], glow)
  }
  const m = b.mesh(); m.name = 'Santa_Maria_interior_' + part
  m.castShadow = m.receiveShadow = false
  if (part === 'vanos') m.material = new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide })
  if (part === 'imagenes') m.userData.provisional = SM_FIGURES
  return m
}
