// San Francisco de Viveiro (Igrexa de San Francisco / Santiago). Exterior, intervención exterior/03.
// Coordenadas locales: u hacia el norte, v hacia la cabecera (este, rumbo ~98°) desde el plano de la
// fachada occidental; y sobre el pavimento interior. Planta: huella OSM 151229065, contrastada con PNOA-MA.
// Alturas: estimadas por proporción en fotografías (ver SAN-FRANCISCO.md).
import * as T3 from 'three'
import { frame } from './santamaria'
const pi = Math.PI
export const SF = { X0: 74.22, Z0: 616.82, A: -.23 }
// Entrada preparada para una futura fase interior (no hay interior modelado).
export const SF_ENTRY = { u: 0, v: -.8, dirU: 0, dirV: 1 }
const granite = 0xaa9a80, light = 0xc6b593, warm = 0xa08a6b, plinth = 0x8a7f6c, dark = 0x222326,
  glass = 0x2b3035, wood = 0x5a3424, slate = 0x4b5058, slateDark = 0x3f434b, render = 0xece8dd, iron = 0x34393d

// Medidas (estimadas salvo planta).
const N = 6.0, S = -6.0, EAVE = 12.0, RIDGE = 15.4, NAVE = 34.9, CROSS = 43.9, FAC = 13.5, APEX = 15.6
const TN = { u0: 6.0, u1: 15.7 }, TS = { u0: -14.2, u1: -6.0 }
const TOWER = { u0: -9.8, u1: -5.5, v0: 3.6, v1: 8.3, shaft: 13.4, bell: 16.2 }
const APSE = [[8, CROSS], [8, 51.8], [6.3, 55.4], [3.2, 57.3], [-1.8, 57.7], [-3.5, 56.6], [-5.4, 55.3], [-6.9, 51.6], [-6.9, CROSS]]
const AC = { u: .55, v: 50.6, eave: 13.0, top: 16.4 }

function pointed(f, s, y0, w, hgt, o, k) {      // vano apuntado (arco de tercio-punto aproximado)
  const r = w * .9, yc = y0 + hgt - Math.sqrt(r * r - (r - w / 2) ** 2)
  f.quad(s - w / 2, y0, s + w / 2, yc, o, k)
  const n = 6, L = j => { const t = Math.acos((r - w / 2) / r) * j / n; return [s - w / 2 + r - r * Math.cos(t), yc + r * Math.sin(t)] }
  const R = j => { const t = Math.acos((r - w / 2) / r) * j / n; return [s + w / 2 - r + r * Math.cos(t), yc + r * Math.sin(t)] }
  for (let j = 0; j < n; j++) {
    f.quad(...L(j), ...L(j + 1).map((x, i) => i ? x : s), o, k)
    f.quad(...R(j + 1).map((x, i) => i ? x : s), ...R(j), o, k)
  }
  return yc
}

function structure(b, F) {
  const { B, Q, T, prism, face, G } = F
  // Nave única y crucero (transepto) a la altura de la nave.
  prism([[S, 0], [N, 0], [N, CROSS], [S, CROSS]], null, EAVE, granite, false)
  prism([[TN.u0, NAVE], [TN.u1, NAVE], [TN.u1, CROSS], [TN.u0, CROSS]], null, EAVE, granite, false)
  prism([[TS.u0, NAVE], [TS.u1, NAVE], [TS.u1, CROSS], [TS.u0, CROSS]], null, EAVE, granite, false)
  for (const [u, s] of [[TN.u1, 1], [TS.u0, -1]]) T([u, EAVE, NAVE], [u, EAVE, CROSS], [u, RIDGE, (NAVE + CROSS) / 2], granite)   // hastiales del crucero
  T([S, EAVE, CROSS], [N, EAVE, CROSS], [0, RIDGE, CROSS], granite)
  for (const [u, sg] of [[N, 1], [S, -1]]) B(u + sg * .14, EAVE - .35, NAVE / 2, .4, .35, NAVE, light)
  // Capillas meridionales bajas (huella y PNOA; alzado sin foto).
  prism([[TS.u0, 14.2], [S, 14.2], [S, NAVE], [TS.u0, NAVE]], null, 7.4, granite, false)
  prism([[-12.3, 8.2], [S, 8.2], [S, 14.2], [-12.3, 14.2]], null, 8.6, granite, false)
  for (const v of [18.5, 24, 29.5]) face(TS.u0, 0, 0, -1, -1, 0).quad(-v - .35, 2.6, -v + .35, 4.0, .02, dark)
  // Fachada occidental: muro hasta 13,5 m y piñón bajo con cruz y pináculos (foto Patacona 2026).
  const ff = face(0, 0, -1, 0, 0, -1)
  Q([N, EAVE, 0], [S, EAVE, 0], [S, FAC, 0], [N, FAC, 0], granite)
  T([N, FAC, 0], [S, FAC, 0], [0, APEX, 0], granite)
  for (const [a, e] of [[N, 0], [0, S]]) { const y = u => FAC + (APEX - FAC) * (1 - Math.abs(u) / 6); Q([a, y(a), -.1], [e, y(e), -.1], [e, y(e) + .28, -.1], [a, y(a) + .28, -.1], light) }
  for (const u of [N - .35, S + .35]) { B(u, FAC, -.2, .7, .5, .7, light); B(u, FAC + .5, -.2, .32, 1.1, .32, light); ball(F, u, FAC + 1.6, -.2, .18, light) }
  B(0, APEX, -.15, .5, .4, .45, light); cross(F, 0, APEX + .4, -.15)
  for (const s of [-5.6, 5.6]) ff.box(s, Math.min(0, G(s, 0)) - .3, 0, .9, FAC + .3 - Math.min(0, G(s, 0)), .25, light)   // pilastras de esquina
  ff.box(0, 5.5, 0, 12, .25, .22, light)                           // imposta
  // Portada principal: medio punto con tres arquivoltas y columnas; dos arcos menores laterales.
  ff.arched(0, 0, 1.9, 3.65, .02, wood, 3, .28, .14, true)
  for (const s of [-3.5, 3.5]) ff.arched(s, 0, 1.7, 2.85, .02, s < 0 ? wood : 0x7d6f5c, 2, .22, .12, true)
  // Ventana con marco barroco (aedícula) y ventana superior.
  ff.box(0, 7.9, 0, 2.5, 3.9, .14, light); ff.quad(-.55, 8.6, .55, 10.2, .16, glass)
  for (const s of [-1.05, 1.05]) ff.box(s, 7.9, .14, .3, 3.3, .12, warm)
  ff.box(0, 11.5, .1, 2.8, .25, .3, light); ff.box(0, 11.75, .1, 1.0, .55, .22, warm)
  // Escalinata corrida ante la fachada y el convento.
  const g = Math.min(G(0, -6), G(8, -6), G(-6, -6)), n = Math.max(3, Math.round(-g / .18))
  for (let i = 0; i < n; i++) B(1.4, g - .3, -.6 - i * .4 - .2, 15.6 + i * .2, -(i + 1) * (-g / n) - g + .3 + (-g / n), .4, i % 2 ? plinth : 0x998d78)
  // Torre-campanario al sur de la fachada (huella; remate aproximado).
  { const { u0, u1, v0, v1, shaft, bell } = TOWER, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0
    prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], null, shaft, granite, true, light)
    B(cu, shaft - .3, cv, w + .25, .35, d + .25, light)
    for (const [a, e, du, dv, nu, nv, L] of [[cu, v0, -1, 0, 0, -1, w], [u0, cv, 0, -1, -1, 0, d], [cu, v1, 1, 0, 0, 1, w], [u1, cv, 0, 1, 1, 0, d]]) {
      const f = face(a, e, du, dv, nu, nv)
      f.box(-L / 2 + .45, shaft + .05, -.45, .9, bell - shaft, .9, render); f.box(L / 2 - .45, shaft + .05, -.45, .9, bell - shaft, .9, render)
      f.arched(0, shaft + .5, L - 2.0, 2.0, -.4, dark, 0)
      f.box(0, shaft + 2.5, -.45, L - 1.8, bell - shaft - 2.45, .9, render)
    }
    B(cu, bell, cv, w + .3, .3, d + .3, light)
    bell4(F, cu, cv, bell + .3, w / 2, warm)
    cross(F, cu, bell + 2.0, cv)
  }
  // Cabecera: ábside pentagonal alto con contrafuertes escalonados y cinco ventanales apuntados.
  prism(APSE, null, AC.eave, granite, false)
  const faces = []
  for (let i = 1; i < APSE.length - 2; i++) faces.push([APSE[i], APSE[i + 1]])
  for (const [[u0, v0], [u1, v1]] of faces) {
    const L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L
    const f = face((u0 + u1) / 2, (v0 + v1) / 2, du, dv, dv, -du)
    const yc = pointed(f, 0, 2.1, Math.min(1.7, L * .42), 8.6, .03, glass)
    f.box(0, 2.1, .03, .1, yc - 2.0, .06, light)                                 // parteluz
    f.disc(0, yc + .55, .28, .07, light, 10)
  }
  for (const [u, v] of APSE.slice(1, -1)) {                                     // contrafuertes en los vértices
    const t = Math.atan2(v - AC.v, u - AC.u), du = Math.cos(t), dv = Math.sin(t)
    const f = face(u, v, -dv, du, du, dv)
    f.box(0, Math.min(0, G(u, v)) - .4, -.2, 1.0, 6.2 - Math.min(0, G(u, v)) + .4, 1.5, granite)
    f.box(0, 5.8, -.2, .9, 4.6, 1.05, granite); f.box(0, 10.3, -.2, .8, 1.6, .7, light)
  }
  for (let i = 0; i < APSE.length - 1; i++) {                                    // cornisa y zócalo
    const [u0, v0] = APSE[i], [u1, v1] = APSE[i + 1]
    if (i === APSE.length - 2) continue
    const L = Math.hypot(u1 - u0, v1 - v0), f = face((u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / L, (v1 - v0) / L, (v1 - v0) / L, -(u1 - u0) / L)
    f.box(0, AC.eave - .45, 0, L + .3, .45, .4, light); f.box(0, Math.min(0, G(u0, v0)) - .4, 0, L, 1.6 - Math.min(0, G(u0, v0)), .25, plinth)
  }
}
function ball(F, u, y, v, r, k) { const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = (a, e) => { const t = a * 2 * pi / n, f = e * pi / 4 - pi / 2; return [u + r * Math.cos(f) * Math.cos(t), y + r + r * Math.sin(f), v + r * Math.cos(f) * Math.sin(t)] }; F.Q(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), k) } }
function cross(F, u, y, v) { F.B(u, y, v, .1, 1.2, .1, iron); F.B(u, y + .75, v, .1, .1, .6, iron) }
function bell4(F, cu, cv, y, half, k) {
  const prof = [[1, 0], [.8, .55], [.45, 1.15], [.15, 1.55], [.05, 1.7]]
  for (let i = 0; i < prof.length - 1; i++) {
    const [s0, h0] = prof[i], [s1, h1] = prof[i + 1], c = (a, e, s, h) => [cu + a * s * half, y + h, cv + e * s * half]
    for (const [a, e] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) F.Q(c(...a, s0, h0), c(...e, s0, h0), c(...e, s1, h1), c(...a, s1, h1), k)
  }
}

function roofs(b, F) {
  const { Q, T } = F, ov = .4
  for (const [edge, s] of [[S - ov, -1], [N + ov, 1]]) Q([edge, EAVE - .25, -.1], [0, RIDGE + .1, -.1], [0, RIDGE + .1, CROSS + .2], [edge, EAVE - .25, CROSS + .2], slate)
  const vc = (NAVE + CROSS) / 2
  for (const [u0, u1] of [[TS.u0 - ov, S], [N, TN.u1 + ov]]) for (const [ve, s] of [[NAVE - ov, -1], [CROSS + ov, 1]]) Q([u0, EAVE - .25, ve], [u1, EAVE - .25, ve], [u1, RIDGE + .1, vc], [u0, RIDGE + .1, vc], slateDark)
  Q([TS.u0 - ov, 7.2, 14], [S, 9.6, 14], [S, 9.6, NAVE], [TS.u0 - ov, 7.2, NAVE], slate)          // capillas a un agua
  Q([-12.6, 8.4, 8.0], [S, 10.2, 8.0], [S, 10.2, 14.2], [-12.6, 8.4, 14.2], slate)
  // ábside: faldones al vértice
  const n = APSE.length
  for (let i = 0; i < n - 1; i++) { const [u0, v0] = APSE[i], [u1, v1] = APSE[i + 1]; const out = (u, v) => { const t = Math.atan2(v - AC.v, u - AC.u); return [u + .35 * Math.cos(t), AC.eave - .05, v + .35 * Math.sin(t)] }; if (i === n - 2) continue; T(out(u0, v0), out(u1, v1), [AC.u, AC.top, AC.v], slateDark) }
  T([8.35, AC.eave - .05, CROSS], [-7.25, AC.eave - .05, CROSS], [AC.u, AC.top, AC.v], slateDark)
}

export function sanFrancisco(batch, row, H, part) {
  const h = H(row[3]), b = batch(), F = frame(b, h, H, SF)
  if (part === 'estructura') structure(b, F)
  else if (part === 'cubierta') roofs(b, F)
  else if (part === 'pavimento') {
    // Enlosado de la plaza oeste, la calle sur y la plaza este (PNOA), sin tocar la huella del templo.
    const rects = [[-12.5, 13, -18, -.7], [-24, -14.4, -18, 62], [-14.4, -10.2, -.7, 8.0], [-14.4, -12.5, 8.0, 14.0], [-24, 11, 58.4, 88], [-24, -7.2, 43.9, 58.4]]
    for (const [u0, u1, v0, v1] of rects) {
      const nu = Math.ceil((u1 - u0) / 4), nv = Math.ceil((v1 - v0) / 4)
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = u0 + (u1 - u0) * i / nu, c = u0 + (u1 - u0) * (i + 1) / nu, e = v0 + (v1 - v0) * j / nv, d = v0 + (v1 - v0) * (j + 1) / nv
        const pt = (u, v) => { const [x, z] = F.xz(u, v); return [x, H(z) + .05, z] }
        b.quad(pt(a, e), pt(c, e), pt(c, d), pt(a, d), 0xa29d92)
      }
    }
    // Pretil con barandilla al norte de la plaza este (foto Nemio 2026, tramo aproximado).
    for (let v = 60; v < 84; v += 2) { const [x, z] = F.xz(9.5, v); b.block(x, H(z), z, .5, .75, 2.0, plinth, SF.A) }
  }
  const m = b.mesh(); m.name = 'San_Francisco_' + part; return m
}
