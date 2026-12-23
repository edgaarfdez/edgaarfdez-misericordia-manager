// San Francisco de Viveiro (Igrexa de San Francisco / Santiago). Exterior, intervención exterior/03.
// Coordenadas locales: u hacia el norte, v hacia la cabecera (este, rumbo ~98°) desde el plano de la
// fachada occidental; y sobre el pavimento interior. Planta: huella OSM 151229065, contrastada con PNOA-MA.
// Alturas: estimadas por proporción en fotografías (ver SAN-FRANCISCO.md).
import * as T3 from 'three'
import { frame } from './santamaria'
const pi = Math.PI
import {marcoSF,plazaSF,perfilSF,huella,eje,losa} from './accesoSF.mjs'
export const SF = {...marcoSF}
// Entrada preparada para una futura fase interior (no hay interior modelado).
export const SF_ENTRY = { u: 0, v: -.8, dirU: 0, dirV: 1 }
const granite = 0xaa9a80, light = 0xc6b593, warm = 0xa08a6b, plinth = 0x8a7f6c, dark = 0x222326,
  glass = 0x2b3035, wood = 0x5a3424, slate = 0x4b5058, slateDark = 0x3f434b, render = 0xece8dd, iron = 0x34393d

// Medidas (estimadas salvo planta).
const N = 6.0, S = -6.0, EAVE = 12.0, RIDGE = 15.4, NAVE = 34.9, CROSS = 43.9, FAC = 13.5, APEX = 15.6
const TN = { u0: 6.0, u1: 15.7 }, TS = { u0: -14.2, u1: -6.0 }, TSE = 8.6
const TOWER = { u0: -9.8, u1: -5.5, v0: 3.6, v1: 8.3, shaft: 13.4, bell: 16.2 }
const APSE = [[8, CROSS], [8, 51.8], [6.3, 55.4], [3.2, 57.3], [-1.8, 57.7], [-3.5, 56.6], [-5.4, 55.3], [-6.9, 51.6], [-6.9, CROSS]]
// Ábside: más alto que la nave (foto Nemio 2026 y sombra en PNOA-MA); su zócalo arranca de la plaza este.
const AC = { u: .55, v: 50.6, eave: 17.0, top: 20.0 }
// Atrio occidental elevado sobre la calle (fotos Patacona 2026): 6 peldaños hasta la portada.
export const ATRIO = plazaSF
const rubble = 0x8f8572, balus = 0xc9bb9c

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
  // Dependencia meridional junto al ábside: más baja y encalada con esquinales de granito (foto Nemio 2026).
  prism([[TS.u0, NAVE], [TS.u1, NAVE], [TS.u1, CROSS], [TS.u0, CROSS]], null, TSE, render, false)
  for (const [u, v] of [[TS.u0, NAVE], [TS.u0, CROSS], [TS.u1, CROSS]]) B(u, Math.min(0, G(u, v)) - .4, v, .55, TSE + .4 - Math.min(0, G(u, v)), .55, light)
  B((TS.u0 + TS.u1) / 2, TSE - .3, CROSS + .02, TS.u1 - TS.u0 + .3, .3, .3, light)
  { const f = face((TS.u0 + TS.u1) / 2, CROSS, 1, 0, 0, 1), g = Math.max(0, G(-10, CROSS)); f.quad(-.65, g, .65, g + 2.3, .03, wood); f.box(0, g, 0, 1.75, 2.65, .06, light); f.quad(-2.9, g + 3.6, -2.1, g + 4.8, .03, glass) }
  for (const [u, s] of [[TN.u1, 1]]) T([u, EAVE, NAVE], [u, EAVE, CROSS], [u, RIDGE, (NAVE + CROSS) / 2], granite)   // hastial del crucero norte
  // Muro oriental del crucero sobre la cubierta de la nave, hasta el alero del ábside.
  Q([-6.9, EAVE - .2, CROSS + .01], [8, EAVE - .2, CROSS + .01], [8, AC.eave, CROSS + .01], [-6.9, AC.eave, CROSS + .01], granite)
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
  piedraCruz(F, 0, APEX + .2, -.15)
  // Fachada contrastada con fotos frontales de Wikimedia Commons (véase ART_SOURCES): 39 px/m sobre los 12 m de planta.
  const slab = (s0, s1, y0, y1, o, k) => ff.box((s0 + s1) / 2, y0, 0, s1 - s0, y1 - y0, o, k), zoc = s => Math.min(0, G(-s, -.5)) - .3
  // Contrafuerte: caja con remate en talud de pizarra.
  const contrafuerte = (s0, s1, o, h, cae) => {
    slab(s0, s1, zoc((s0 + s1) / 2), h, o, granite)
    Q([-s0 + .08, h + cae, 0], [-s1 - .08, h + cae, 0], [-s1 - .08, h, -o - .1], [-s0 + .08, h, -o - .1], slate)
    for (const s of [s0, s1]) T([-s, h, 0], [-s, h, -o], [-s, h + cae, 0], granite)
    ff.box((s0 + s1) / 2, h - .16, 0, s1 - s0 + .16, .16, o + .08, light)
  }
  contrafuerte(-6.2, -5.1, 1.0, 9.9, .55)
  contrafuerte(5.35, 6.5, 1.45, 9.7, .7)
  B(-6.9, zoc(6.9), .7, 1.5, 9.4 - zoc(6.9), 1.1, granite); Q([-6, 9.95, .1], [-6, 9.95, 1.3], [-7.75, 9.4, 1.3], [-7.75, 9.4, .1], slate)   // contrafuerte lateral
  // Resaltos del paño derecho (engrosamiento escalonado) e imposta corrida.
  slab(1.9, 5.35, 5.4, 6.9, .14, granite); slab(3.8, 5.35, 6.9, 9.0, .14, granite)
  slab(-5.1, -2.3, 5.4, 5.6, .24, plinth); slab(2.5, 5.35, 5.2, 5.4, .24, plinth); slab(2.5, 5.35, 2.25, 2.4, .2, plinth)
  // Cuerpo saliente de la portada, con vierteaguas y dos muñones sobre él.
  for (const [s0, s1] of [[-2.3, -1.72], [1.72, 2.5]]) slab(s0, s1, 0, 5.35, .4, light)
  slab(-1.72, 1.72, 4.5, 5.35, .4, light)
  Q([2.4, 5.75, 0], [-2.6, 5.75, 0], [-2.6, 5.35, -.55], [2.4, 5.35, -.55], slate); slab(-2.4, 2.6, 5.25, 5.36, .52, plinth)
  for (const s of [-2, 2.15]) slab(s - .28, s + .28, 5.6, 7.1, .34, plinth)
  // Portada: medio punto con arquivoltas y columnas pareadas.
  ff.arched(0, .3, 1.8, 3.4, .06, wood, 3, .28, .14, true)
  for (const y of [0, .15]) ff.box(0, y, 0, 2.7 - y * 2, .15, .75 - y * 2, plinth)
  // Arcosolios laterales apuntados, con banda de dientes de sierra y reja de hierro.
  for (const [s, w, h, ext, imp] of [[-3.65, 2.35, 2.6, .5, .85], [3.85, 2.2, 1.65, .36, 0]]) {
    pointed(ff, s, 0, w + ext * 2, h + ext * 1.1, .05, light)
    pointed(ff, s, 0, w + ext, h + ext * .55, .07, 0xb09f80)
    const yc = pointed(ff, s, 0, w, h, .09, 0x6d6353), n = 13
    // Dientes: rombos claros sobre la banda, siguiendo el arco.
    const r = w * .9 + ext * .5, t1 = Math.acos((w * .9 - w / 2) / (w * .9)), pt = (sg, t) => [s + sg * (w * .9 - w / 2) * -1 + sg * r * Math.cos(t), yc + r * Math.sin(t)]
    for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) { const [x, y] = pt(sg, t1 * (i + .5) / 6), e = ext * .3; Q([-x + e, y, -.1], [-x, y - e, -.1], [-x - e, y, -.1], [-x, y + e, -.1], 0xd2c6ab) }
    for (let i = 1; i < n; i++) { const x = w * (i / n - .5), top = yc + Math.sqrt(Math.max(0, (w * .9) ** 2 - (Math.abs(x) + w * .4) ** 2)); ff.box(s + x, .02, .1, .03, top - .1, .03, iron) }
    ff.box(s, .55, .1, w - .1, .04, .04, iron)
    if (imp) for (const sg of [-1, 1]) { ff.box(s + sg * (w / 2 + ext * .5), imp - .3, .04, ext + .15, .3, .22, light); ff.box(s + sg * (w / 2 + ext * .5), 0, .03, ext * .8, imp - .3, .12, granite) }
  }
  // Ventana con aedícula: pilastras, entablamento, frontón triangular y tres remates.
  ff.box(0, 7.8, 0, 2.2, 2.75, .12, light); ff.quad(-.55, 8.15, .55, 9.8, .15, glass)
  for (const x of [-.18, .18]) ff.box(x, 8.15, .14, .05, 1.65, .03, 0x4c5a4e)
  for (const y of [8.65, 9.25]) ff.box(0, y, .14, 1.1, .05, .03, 0x4c5a4e)
  for (const s of [-.92, .92]) { ff.box(s, 7.95, .12, .26, 2.4, .12, warm); ff.box(s, 7.55, .1, .22, .3, .16, light) }
  ff.box(0, 7.68, .1, 2.0, .14, .18, light); ff.box(0, 10.5, 0, 2.7, .22, .34, light)
  T([1.35, 10.72, -.3], [-1.35, 10.72, -.3], [0, 11.6, -.3], warm)
  for (const sg of [-1, 1]) { Q([0, 11.6, 0], [sg * 1.42, 10.7, 0], [sg * 1.42, 10.7, -.4], [0, 11.6, -.4], light); Q([0, 11.75, -.4], [sg * 1.42, 10.85, -.4], [sg * 1.42, 10.7, -.4], [0, 11.6, -.4], light) }
  for (const [s, y, h] of [[-.95, 11.05, .7], [.95, 11.05, .7], [0, 11.7, .65]]) ff.box(s, y, .06, .16, h, .16, light)
  // Seis peldaños corridos del atrio a la portada (foto Patacona 2026).
  for (let i = 0; i < 6; i++) B(0, ATRIO.y - .25, -.2 - i * .4, 12.6, .25 + (6 - i) / 6, .4, i % 2 ? plinth : 0x998d78)
  atrio(F)
  // Torre-campanario al sur de la fachada (huella; remate aproximado).
  { const { u0, u1, v0, v1, shaft, bell } = TOWER, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0
    prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], null, shaft, 0xd9d3c4, true, light)          // revoco encalado con esquinales de granito
    for (const [u, v] of [[u0, v0], [u0, v1], [u1, v0]]) { const g = Math.min(0, G(u, v)) - .3; for (let y = g, i = 0; y < shaft - .3; y += .52, i++) B(u + (u === u0 ? 1 : -1) * (i % 2 ? .3 : .42), y, v + (v === v0 ? 1 : -1) * (i % 2 ? .42 : .3), (i % 2 ? .66 : .9), .5, (i % 2 ? .9 : .66), i % 3 ? light : granite) }
    B(cu, 6.4, cv, w + .16, .28, d + .16, plinth)
    B(cu, shaft - .3, cv, w + .25, .35, d + .25, light)
    for (const [a, e, du, dv, nu, nv, L] of [[cu, v0, -1, 0, 0, -1, w], [u0, cv, 0, -1, -1, 0, d], [cu, v1, 1, 0, 0, 1, w], [u1, cv, 0, 1, 1, 0, d]]) {
      const f = face(a, e, du, dv, nu, nv)
      f.box(-L / 2 + .45, shaft + .05, -.45, .9, bell - shaft, .9, light); f.box(L / 2 - .45, shaft + .05, -.45, .9, bell - shaft, .9, light)
      f.arched(0, shaft + .5, L - 2.0, 2.0, -.4, dark, 0)
      f.box(0, shaft + 2.5, -.45, L - 1.8, bell - shaft - 2.45, .9, light)   // cuerpo de campanas de cantería (foto Patacona 2026)
    }
    B(cu, bell, cv, w + .3, .3, d + .3, light)
    // Tejado a cuatro aguas de pizarra con pináculos de piedra en las esquinas y cruz de hierro (fotos de Commons).
    { const y = bell + .3, a = w / 2 + .12, e = d / 2 + .12, t = 1.15, C = [[-a, -e], [a, -e], [a, e], [-a, e]]
      C.forEach(([x, z], i) => { const [r, q] = C[(i + 1) % 4]; T([cu + x, y, cv + z], [cu + r, y, cv + q], [cu, y + t, cv], i % 2 ? slate : slateDark) })
      for (const [x, z] of C) { B(cu + x * .86, y, cv + z * .86, .42, .3, .42, light); B(cu + x * .86, y + .3, cv + z * .86, .3, .55, .3, light); B(cu + x * .86, y + .85, cv + z * .86, .16, .4, .16, light) }
      B(cu, y + t - .15, cv, .5, .4, .5, light); cross(F, cu, y + t + .2, cv) }
  }
  // Cabecera: ábside pentagonal alto con contrafuertes escalonados y cinco ventanales apuntados.
  prism(APSE, null, AC.eave, granite, false)
  // Segunda hoja interior de la cabecera con orientación inversa.
  prism(APSE.map(([u,v])=>[u+(AC.u-u)*.024,v+(AC.v-v)*.024]).reverse(),null,AC.eave,granite,false)
  B(0,-.16,16,11.98,.16,32,0xa59c8d)
  const faces = []
  for (let i = 1; i < APSE.length - 2; i++) faces.push([APSE[i], APSE[i + 1]])
  for (const [[u0, v0], [u1, v1]] of faces) {
    const L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L
    const f = face((u0 + u1) / 2, (v0 + v1) / 2, du, dv, dv, -du)
    const y0 = Math.max(4.2, Math.max(G(u0, v0), G(u1, v1)) + 2.4), w = Math.min(1.6, L * .38)
    const yc = pointed(f, 0, y0, w, AC.eave - 1.6 - y0, .03, glass)
    f.box(0, y0, .03, .1, yc - y0 + .1, .06, light)                               // parteluz
    for (const sg of [-1, 1]) f.box(sg * (w / 2 + .1), y0 - .2, .02, .2, yc - y0 + .4, .1, light)   // jambas
    f.box(0, y0 - .25, .02, w + .5, .25, .18, light)                              // alféizar
    f.disc(0, yc + .55, .28, .07, light, 10)
  }
  for (const [u, v] of APSE.slice(1, -1)) {                                     // contrafuertes en los vértices
    const t = Math.atan2(v - AC.v, u - AC.u), du = Math.cos(t), dv = Math.sin(t)
    const f = face(u, v, -dv, du, du, dv)
    const g = G(u, v)
    f.box(0, Math.min(0, g) - .4, -.2, 1.05, g + 7.6 - Math.min(0, g) + .4, 1.6, granite)
    f.box(0, g + 7.4, -.2, .95, 5.2, 1.1, granite); f.box(0, g + 12.4, -.2, .85, 1.8, .72, light)
    f.box(0, g + 7.25, -.25, 1.15, .22, 1.7, light)
  }
  for (let i = 0; i < APSE.length - 1; i++) {                                    // cornisa y zócalo
    const [u0, v0] = APSE[i], [u1, v1] = APSE[i + 1]

    const L = Math.hypot(u1 - u0, v1 - v0), f = face((u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / L, (v1 - v0) / L, (v1 - v0) / L, -(u1 - u0) / L)
    f.box(0, AC.eave - .45, 0, L + .3, .45, .4, light); f.box(0, Math.min(0, G(u0, v0)) - .4, 0, L, Math.max(G(u0, v0), G(u1, v1)) + 1.5 - Math.min(0, G(u0, v0)), .25, plinth)
  }
}
function ball(F, u, y, v, r, k) { const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = (a, e) => { const t = a * 2 * pi / n, f = e * pi / 4 - pi / 2; return [u + r * Math.cos(f) * Math.cos(t), y + r + r * Math.sin(f), v + r * Math.cos(f) * Math.sin(t)] }; F.Q(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), k) } }
function piedraCruz(F, u, y, v) { F.B(u, y, v, .2, .7, .2, 0x8f8a7c); F.B(u, y + .25, v, .75, .22, .2, 0x8f8a7c) }
function cross(F, u, y, v) { F.B(u, y, v, .1, 1.2, .1, iron); F.B(u, y + .75, v, .1, .1, .6, iron) }

// Atrio: plaza enlosada ante la fachada a la cota del convento (fotos Patacona 2026: seis peldaños
// hasta la portada y la plaza al mismo nivel que la puerta del convento). Por el sur se asoma a la
// Avenida de Cervantes con muro de mampostería y balaustrada, y una escalinata con balaustres baja
// hasta la avenida. Trazado de muros y escalinata aproximado; la rasante general no se modifica.
function atrio(F) {
  const { B, Q, G } = F, { y, u0, u1, v0 } = ATRIO, v1 = -.3
  const grid = (a, c, e, d) => { const ni = Math.ceil((c - a) / 4), nj = Math.ceil((d - e) / 4); for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const p = (I, J) => [a + (c - a) * I / ni, y, e + (d - e) * J / nj]; Q(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), (i + j) % 2 ? 0xa7a196 : 0xa29d92) } }
  grid(u0, u1, v0, v1); grid(u0, -6.0, v1, 3.5)      // y franja entre la torre y el atrio
  const wall = (a, e, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - e) / 2); for (let i = 0; i < n; i++) { const p = t => [a + (c - a) * t, e + (d - e) * t], [pa, pe] = p(i / n), [qa, qe] = p((i + 1) / n); Q([pa, Math.min(y, G(pa, pe)) - .3, pe], [qa, Math.min(y, G(qa, qe)) - .3, qe], [qa, y, qe], [pa, y, pe], rubble) } }
  wall(u0, v0, u1, v0); wall(u0, 3.5, u0, v0); wall(u1, v0, u1, v1); wall(-9.8, 3.5, u0, 3.5)
  const STAIR = [eje-1.6,eje+1.6]                         // tramo de la escalinata en el frente sur (v)
  const rail = (a, e, c, d) => {
    const L = Math.hypot(c - a, d - e), du = (c - a) / L, dv = (d - e) / L, alongU = Math.abs(du) > .5
    B((a + c) / 2, y + .78, (e + d) / 2, alongU ? L : .32, .14, alongU ? .32 : L, balus)
    B((a + c) / 2, y, (e + d) / 2, alongU ? L : .3, .16, alongU ? .3 : L, balus)
    for (let t = .25; t < L; t += .32) B(a + du * t, y + .16, e + dv * t, .13, .62, .13, balus)
  }
  const par = (a, e, c, d) => { const L = Math.hypot(c - a, d - e), alongU = Math.abs(c - a) > Math.abs(d - e); B((a + c) / 2, y, (e + d) / 2, alongU ? L : .45, .55, alongU ? .45 : L, balus) }
  rail(u0 + .2, v0 + .2, u0 + .2, STAIR[0]); rail(u0 + .2, STAIR[1], u0 + .2, 3.3)          // balaustrada a la avenida
  par(u0 + .2, v0 + .2, u1 - .2, v0 + .2); par(u1 - .2, v0 + .2, u1 - .2, v1 - .3)           // pretil al oeste y al norte
  // escalinata hacia la Avenida de Cervantes (baja hacia el sur), balaustres a ambos lados
  const {calle:g,n,rise}=perfilSF(y,G), run=n*huella
  for (let i = 0; i < n; i++) B(u0 - (i+.5)*huella, g - .3, eje, huella, y - rise * i - g + .3, STAIR[1] - STAIR[0], i % 2 ? plinth : 0x998d78)
  for (const v of STAIR) {
    for (let t = .2; t < run; t += .34) { const yy = y - (t / run) * (y - g); B(u0 - t, yy - .1, v, .13, .7, .13, balus) }
    Q([u0, y + .92, v - .16], [u0, y + .92, v + .16], [u0 - run, g + .92, v + .16], [u0 - run, g + .92, v - .16], balus)
    B(u0 - run, Math.min(g, G(u0 - run, v)) - .3, v, .45, g - Math.min(g, G(u0 - run, v)) + 1.3, .45, balus)
  }
}

function roofs(b, F) {
  const { Q, T } = F, ov = .4
  for (const [edge, s] of [[S - ov, -1], [N + ov, 1]]) Q([edge, EAVE - .25, .06], [0, RIDGE + .1, .06], [0, RIDGE + .1, CROSS + .2], [edge, EAVE - .25, CROSS + .2], slate)
  const vc = (NAVE + CROSS) / 2
  for (const [u0, u1] of [[N, TN.u1 + ov]]) for (const [ve, s] of [[NAVE - ov, -1], [CROSS + ov, 1]]) Q([u0, EAVE - .25, ve], [u1, EAVE - .25, ve], [u1, RIDGE + .1, vc], [u0, RIDGE + .1, vc], slateDark)
  { const e = TSE - .2, r = TSE + 2.4, a = TS.u0 - ov, c = S + .05, m0 = NAVE - ov, m1 = CROSS + ov, um = (a + c) / 2   // cubierta a tres aguas de la dependencia
    Q([a, e, m0], [c, e + .9, m0], [c, r, vc], [um, r, vc], slate); Q([c, e + .9, m1], [a, e, m1], [um, r, vc], [c, r, vc], slate); T([a, e, m1], [a, e, m0], [um, r, vc], slateDark) }
  Q([TS.u0 - ov, 7.2, 14], [S, 9.6, 14], [S, 9.6, NAVE], [TS.u0 - ov, 7.2, NAVE], slate)          // capillas a un agua
  Q([-12.6, 8.4, 8.0], [S, 10.2, 8.0], [S, 10.2, 14.2], [-12.6, 8.4, 14.2], slate)
  // ábside: faldones al vértice
  const n = APSE.length
  for (let i = 0; i < n; i++) { const [u0, v0] = APSE[i], [u1, v1] = APSE[(i + 1)%n]; const out = (u, v) => { const t = Math.atan2(v - AC.v, u - AC.u); return [u + .35 * Math.cos(t), AC.eave - .05, v + .35 * Math.sin(t)] }; T(out(u0, v0), out(u1, v1), [AC.u, AC.top, AC.v], slateDark) }

}

export function sanFrancisco(batch, row, H, part) {
  const h = H(row[3]), b = batch(), F = frame(b, h, H, SF)
  if (part === 'estructura') structure(b, F)
  else if (part === 'cubierta') roofs(b, F)
  else if (part === 'pavimento') {
    // Enlosado de la plaza oeste, la calle sur y la plaza este (PNOA), sin tocar la huella del templo.
    const rects = [[-24, -14.4, -18, 62], [-14.4, -10.2, -.7, 8.0], [-14.4, -10.5, -18, -.7], [-14.4, -12.5, 8.0, 14.0], [-24, 11, 58.4, 88], [-24, -7.2, 43.9, 58.4]]
    for (const [u0, u1, v0, v1] of rects) {
      const nu = Math.ceil((u1 - u0) / 4), nv = Math.ceil((v1 - v0) / 4)
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = u0 + (u1 - u0) * i / nu, c = u0 + (u1 - u0) * (i + 1) / nu, e = v0 + (v1 - v0) * j / nv, d = v0 + (v1 - v0) * (j + 1) / nv
        const pt = (u, v) => { const [x, z] = F.xz(u, v); return [x, H(z) + losa, z] }
        b.quad(pt(a, e), pt(c, e), pt(c, d), pt(a, d), 0xa29d92)
      }
    }
    // Muro de cantería con albardilla que cierra por el sur el prado del convento (foto Nemio 2026; trazado aproximado).
    for (let v = 44.2; v < 58.6; v += 2.4) { const [x, z] = F.xz(15.4, v + 1.2); b.block(x, H(z) - .3, z, .7, 2.7, 2.45, 0x8f8572, SF.A); b.block(x, H(z) + 2.4, z, .95, .22, 2.5, 0xc6b593, SF.A) }
    // Pretil con barandilla al norte de la plaza este (foto Nemio 2026, tramo aproximado).
    for (let v = 60; v < 84; v += 2) { const [x, z] = F.xz(9.5, v); b.block(x, H(z), z, .5, .75, 2.0, plinth, SF.A) }
  }
  const m = b.mesh(); m.name = 'San_Francisco_' + part; return m
}
