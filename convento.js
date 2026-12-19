// Convento de San Francisco de Viveiro (0.24.0): crujías, claustros y cubiertas.
// Marco local de la iglesia (sanfrancisco.js): u hacia el norte, v hacia la cabecera; y sobre el
// pavimento interior de la iglesia. Planta: OSM r3394133 (anillo exterior y dos patios), contrastada
// con PNOA-MA. Alzados: fotografías (ver SAN-FRANCISCO.md):
//  · Fachada occidental encalada, dos plantas, recercos y esquinales de granito (Patacona 2026).
//  · Claustro sur: arquería baja de medio punto sobre pilares y podio; galería alta adintelada con
//    pies derechos y antepecho (Carmellilla 2024, Borrazás 2018).
// Aproximado: alturas, ritmo de huecos de las fachadas norte y este (sin foto), patio norte (solo
// ortofoto: enlosado, fuente central y cuatro árboles), número de arcos.
import { frame } from './santamaria'
import { SF } from './sanfrancisco'

const render = 0xede9de, granite = 0xb5a689, light = 0xc8b998, plinth = 0x8a7f6c, rubble = 0x8f8572,
  dark = 0x2b3035, wood = 0x5a3424, slate = 0x4d5259, slateDark = 0x41454d, lawn = 0x6f8f4a,
  hedge = 0x4f7038, paving = 0xa9a397, paving2 = 0xa19b8f
const pi = Math.PI
// Cotas relativas al pavimento de la iglesia.
export const CONV = { F0: -1.0, EV: 6.4, RISE: 3.0 }
const { F0, EV, RISE } = CONV
// Anillo exterior OSM en coordenadas locales (sentido: oeste → norte → este).
const OUT = [[5.97, -.31], [9.62, -.25], [51.94, 1.01], [68.03, 1.33], [67.23, 27.02], [66.74, 43.08], [27.68, 42.8], [15.6, 42.77]]
const SC = { u0: 9.8, u1: 27.4, v0: 13.1, v1: 30.6 }          // claustro sur (jardín)
const NC = { u0: 38.8, u1: 54.7, v0: 13.0, v1: 31.5 }         // patio norte (enlosado)
const GAL = 3.0                                               // fondo de las pandas del claustro sur

// Cota propia del convento. El atrio de la iglesia queda más bajo que sus patios.
export function cotaConvento(suelo) {
  const { xz } = frame(null, 0, null, SF)
  let maxima = -Infinity
  for (let u = 6; u <= 68; u += 1) {
    for (let v = 0; v <= 43; v += 1) {
      if (OUT.some(([a, b], i) => {
        const [c, d] = OUT[(i + 1) % OUT.length]
        return (c - a) * (v - b) < (d - b) * (u - a)
      })) continue
      maxima = Math.max(maxima, suelo(...xz(u, v)))
    }
  }
  for (const [u, v] of OUT) maxima = Math.max(maxima, suelo(...xz(u, v)))
  return maxima + .15
}

function structure(b, F) {
  const { B, Q, G, face, prism } = F
  // Muro exterior (fachadas oeste, norte y este) desde el terreno hasta el alero.
  const seg = (a, e, c, d, y0, y1, k) => {
    const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - e) / 3))
    for (let i = 0; i < n; i++) {
      const p = t => [a + (c - a) * t, e + (d - e) * t], [pa, pe] = p(i / n), [qa, qe] = p((i + 1) / n)
      const ya = y0 ?? Math.min(F0, G(pa, pe)) - .45, yb = y0 ?? Math.min(F0, G(qa, qe)) - .45
      Q([pa, ya, pe], [qa, yb, qe], [qa, y1, qe], [pa, y1, pe], k)
    }
  }
  const cx = 37, cv = 21
  for (let i = 0; i < OUT.length - 1; i++) {
    const [a, e] = OUT[i], [c, d] = OUT[i + 1]
    seg(a, e, c, d, null, EV, render)
    const L = Math.hypot(c - a, d - e), du = (c - a) / L, dv = (d - e) / L
    let nu = dv, nv = -du
    if (nu * ((a + c) / 2 - cx) + nv * ((e + d) / 2 - cv) < 0) { nu = -nu; nv = -nv }
    const f = face(a, e, du, dv, nu, nv)
    // zócalo de granito que sigue el terreno, cornisa y esquinales
    const n = Math.max(1, Math.ceil(L / 3))
    for (let j = 0; j < n; j++) {
      const s0 = L * j / n, s1 = L * (j + 1) / n, g = Math.min(F0, G(a + du * (s0 + s1) / 2, e + dv * (s0 + s1) / 2))
      f.box((s0 + s1) / 2, g - .45, 0, s1 - s0, F0 + .55 - g + .45, .1, g < F0 - 1 ? rubble : plinth)
    }
    f.box(L / 2, EV - .38, 0, L + .3, .38, .32, light)
    for (const s of [0, L]) { const g = Math.min(F0, G(a + du * s, e + dv * s)); f.box(s, g, 0, .62, EV - g, .14, light) }
    // ventanas: dos plantas con recerco de granito (ritmo aproximado salvo en la fachada occidental)
    const west = Math.abs(nv) > .9 && nv < 0
    for (let s = i === 0 ? 2.6 : 3.2; s < L - (i === 0 ? .8 : 2.4); s += 3.9) {
      const at = [a + du * s, e + dv * s]
      for (const [y0, hgt, w] of [[F0 + 1.25, 1.25, 1.0], [F0 + 4.2, 1.7, 1.15]]) {
        if (y0 < G(...at) + .5 || (west && at[0] < 11 && y0 < F0 + 3)) continue   // junto a la puerta, solo la planta alta
        f.box(s, y0 - .18, 0, w + .36, hgt + .36, .1, light)
        f.quad(s - w / 2, y0, s + w / 2, y0 + hgt, .12, dark)
        f.box(s, y0 - .2, .05, w + .5, .14, .2, light)
      }
    }
    // puerta del convento junto a la iglesia (fachada occidental, foto Patacona 2026)
    if (i === 0) { f.box(L * .5, F0, 0, 1.8, 2.85, .1, light); f.quad(L * .5 - .62, F0, L * .5 + .62, F0 + 2.45, .12, wood) }
  }
  // Muros de cierre junto al crucero norte (contra el templo).
  seg(15.6, 42.77, 15.62, 34.85, null, EV + 1.2, render)
  seg(15.62, 34.85, 5.95, 34.94, null, EV + 1.2, render)

  // 0.25.0: pavimento de las crujías (visible al retirar las cubiertas); sin distribución interior.
  b.flat(OUT.map(([u, v]) => F.xz(u, v)), () => F.P(0, F0 - .06, 0)[1], 0xb8ad99)
  // --- Claustro sur: pandas con arquería baja y galería alta adintelada ---
  const iw = { u0: 6.0, u1: SC.u1 + GAL, v0: SC.v0 - GAL, v1: SC.v1 + GAL }
  seg(iw.u0, iw.v0, iw.u1, iw.v0, F0, EV - .1, render)
  seg(iw.u1, iw.v0, iw.u1, iw.v1, F0, EV - .1, render)
  seg(iw.u1, iw.v1, iw.u0, iw.v1, F0, EV - .1, render)
  // suelo de las pandas
  for (const [u0, u1, v0, v1] of [[iw.u0, iw.u1, iw.v0, SC.v0], [iw.u0, iw.u1, SC.v1, iw.v1], [iw.u0, SC.u0, SC.v0, SC.v1], [SC.u1, iw.u1, SC.v0, SC.v1]])
    Q([u0, F0, v0], [u1, F0, v0], [u1, F0, v1], [u0, F0, v1], paving)
  // 0.25.0: despiece del enlosado de las pandas (losas de granito de 0,9 m) y cenefa junto al podio.
  for (const [u0, u1, v0, v1] of [[iw.u0, iw.u1, iw.v0, SC.v0], [iw.u0, iw.u1, SC.v1, iw.v1], [iw.u0, SC.u0, SC.v0, SC.v1], [SC.u1, iw.u1, SC.v0, SC.v1]]) {
    for (let u = u0 + .9; u < u1 - .05; u += .9) B(u, F0 + .004, (v0 + v1) / 2, .025, .008, v1 - v0, 0x8f897d)
    for (let v = v0 + .9; v < v1 - .05; v += .9) B((u0 + u1) / 2, F0 + .004, v, u1 - u0, .008, .025, 0x8f897d)
  }
  // Techos de las galerías: forjado de madera con vigas sobre la arquería baja (a la altura de la
  // imposta) y techo de la galería alta bajo el dintel corrido. Aproximado (sin foto del techo).
  {
    const yb = F0 + 4.4, yt = F0 + 6.85 + .32
    for (const [u0, u1, v0, v1, along] of [[iw.u0, iw.u1, iw.v0, SC.v0, 'u'], [iw.u0, iw.u1, SC.v1, iw.v1, 'u'], [iw.u0, SC.u0, SC.v0, SC.v1, 'v'], [SC.u1, iw.u1, SC.v0, SC.v1, 'v']]) {
      for (const [y, k] of [[yb, 0x7a5a3e], [yt, 0x86664a]]) {
        Q([u0, y, v0], [u0, y, v1], [u1, y, v1], [u1, y, v0], k)
        if (along === 'u') for (let u = u0 + .55; u < u1; u += 1.1) B(u, y - .2, (v0 + v1) / 2, .16, .2, v1 - v0, 0x5c412b)
        else for (let v = v0 + .55; v < v1; v += 1.1) B((u0 + u1) / 2, y - .2, v, u1 - u0, .2, .16, 0x5c412b)
      }
    }
  }
  // puertas a las crujías (recercos de granito, foto Borrazás 2018)
  for (const v of [16, 22, 28]) face(iw.u1, v, 0, 1, -1, 0).box(0, F0, 0, 1.5, 2.6, .08, light)
  for (const u of [12, 20]) face(u, iw.v0, 1, 0, 0, 1).box(0, F0, 0, 1.5, 2.6, .08, light)
  const sides = [
    [SC.u0, SC.v0, 0, 1, 1, 0, SC.v1 - SC.v0],     // panda sur (junto a la iglesia), mira al norte
    [SC.u1, SC.v0, 0, 1, -1, 0, SC.v1 - SC.v0],    // panda norte, mira al sur
    [SC.u0, SC.v0, 1, 0, 0, 1, SC.u1 - SC.u0],     // panda oeste, mira al este
    [SC.u0, SC.v1, 1, 0, 0, -1, SC.u1 - SC.u0],    // panda este, mira al oeste
  ]
  const BAYS = 5, SPRING = F0 + 2.55, STR = F0 + 4.4, PAR = F0 + 5.35, LIN = F0 + 6.85
  for (const [u0, v0, du, dv, nu, nv, L] of sides) {
    const f = face(u0, v0, du, dv, nu, nv)
    f.box(L / 2, F0, -.3, L, .55, .6, granite)                                  // podio
    const step = L / BAYS, pw = .68, r = (step - pw) / 2
    for (let i = 0; i <= BAYS; i++) {
      const s = i * step
      f.box(s, F0 + .55, -.3, pw, SPRING - F0 - .55, .6, light)                   // pilares
      f.box(s, SPRING - .18, -.33, pw + .14, .18, .66, granite)                 // impostas
    }
    for (let i = 0; i < BAYS; i++) {
      const sc = (i + .5) * step, n = 12
      for (const o of [-.3, .3]) for (let j = 0; j < n; j++) {                  // enjutas hasta la imposta corrida
        const t0 = pi * j / n, t1 = pi * (j + 1) / n
        const p = (t, y) => f.at(sc + r * Math.cos(t), y ?? SPRING + r * Math.sin(t), o)
        Q(p(t0), p(t1), p(t1, STR), p(t0, STR), light)
      }
      f.soffit(sc, SPRING, r, -.3, .3, granite, 12)
      f.ring(sc, SPRING, r, r + .22, .31, granite, 0, pi, 12)                  // rosca del arco
    }
    f.box(L / 2, STR, -.36, L + .4, .2, .72, granite)                            // imposta corrida
    f.box(L / 2, STR + .2, -.25, L, PAR - STR - .2, .5, render)                  // antepecho alto
    f.box(L / 2, PAR - .1, -.28, L + .1, .12, .56, light)
    for (let i = 0; i <= BAYS * 2; i++) f.box(i * step / 2, PAR, -.2, .38, LIN - PAR, .4, light)   // pies derechos
    f.quad(0, PAR, L, LIN, -.08, dark)                                           // vanos de la galería
    f.box(L / 2, LIN, -.3, L + .4, .32, .62, granite)                            // dintel corrido
    f.box(L / 2, LIN + .32, -.1, L, EV - LIN - .32, .2, render)
  }

  // --- Patio norte: muros encalados con dos órdenes de ventanas (sin foto: aproximado) ---
  for (const [u0, v0, du, dv, nu, nv, L] of [
    [NC.u0, NC.v0, 0, 1, 1, 0, NC.v1 - NC.v0], [NC.u1, NC.v0, 0, 1, -1, 0, NC.v1 - NC.v0],
    [NC.u0, NC.v0, 1, 0, 0, 1, NC.u1 - NC.u0], [NC.u0, NC.v1, 1, 0, 0, -1, NC.u1 - NC.u0]]) {
    const f = face(u0, v0, du, dv, nu, nv)
    seg(u0, v0, u0 + du * L, v0 + dv * L, F0, EV, render)
    f.box(L / 2, F0, -.05, L, .5, .12, plinth)
    f.box(L / 2, EV - .3, -.25, L, .3, .3, light)
    for (let s = 2.6; s < L - 1.5; s += 3.6) for (const [y0, hgt] of [[F0 + 1.3, 1.3], [F0 + 4.3, 1.5]]) {
      f.box(s, y0 - .16, -.08, 1.36, hgt + .32, .1, light); f.quad(s - .5, y0, s + .5, y0 + hgt, -.1, dark)
    }
  }
}

function roofs(b, F) {
  const { Q, T } = F, e = EV - .05, r = EV + RISE, ov = .4
  // Ejes de cumbrera (mitad del fondo de cada crujía) y aleros exteriores con vuelo.
  const vW = 6.7, uN = 61.3, vE = 37.0, uC = 33.1
  const wOut = u => -.31 + (u - 5.97) * 1.64 / 62.06 - ov           // alero de la fachada occidental
  const uOut = 68.0 + ov, vOut = 43.1 + ov
  // Crujía occidental: faldón exterior (con limatesa en la esquina NO) y faldón al patio.
  Q([5.9, e, wOut(5.9)], [uOut, e, wOut(68)], [uN, r, vW], [5.9, r, vW], slate)
  Q([5.9, r, vW], [uN, r, vW], [NC.u1, e, SC.v0], [5.9, e, SC.v0], slateDark)
  // Crujía norte.
  Q([uOut, e, wOut(68)], [uOut, e, vOut], [uN, r, vE], [uN, r, vW], slate)
  Q([uN, r, vW], [uN, r, vE], [NC.u1, e, NC.v1], [NC.u1, e, NC.v0], slateDark)
  // Crujía oriental (hasta el crucero norte).
  Q([uOut, e, vOut], [15.6, e, vOut], [15.6, r, vE], [uN, r, vE], slate)
  Q([uN, r, vE], [15.6, r, vE], [15.6, e, SC.v1], [NC.u1, e, NC.v1], slateDark)
  T([15.6, e, SC.v1], [15.6, e, vOut], [15.6, r, vE], slateDark)
  // Crujía central entre los dos patios (cumbrera norte-sur).
  Q([SC.u1, e, SC.v0], [SC.u1, e, SC.v1], [uC, r, vE], [uC, r, vW], slate)
  Q([NC.u0, e, NC.v1], [NC.u0, e, NC.v0], [uC, r, vW], [uC, r, vE], slate)
  // Panda sur del claustro, a un agua contra el muro norte de la iglesia.
  Q([6.0, EV + 1.3, SC.v0 - GAL], [6.0, EV + 1.3, SC.v1 + GAL], [SC.u0 + .3, e, SC.v1], [SC.u0 + .3, e, SC.v0], slate)
  // Cuerpo entre la panda este y el crucero norte, a un agua.
  Q([5.95, EV + 1.5, 34.9], [15.6, EV + 1.5, 34.9], [15.6, e, SC.v1], [5.95, e, SC.v1], slate)
}

function courts(b, F) {
  const { Q, B, xz } = F
  // Claustro sur: jardín con seto circular central y cuatro árboles (PNOA, fotos).
  Q([SC.u0, F0 - .02, SC.v0], [SC.u1, F0 - .02, SC.v0], [SC.u1, F0 - .02, SC.v1], [SC.u0, F0 - .02, SC.v1], lawn)
  const cu = (SC.u0 + SC.u1) / 2, cv = (SC.v0 + SC.v1) / 2
  for (let i = 0; i < 16; i++) {
    const t0 = 2 * pi * i / 16, t1 = 2 * pi * (i + 1) / 16
    for (const [r0, r1, y0, y1] of [[2.7, 2.7, F0, F0 + .7], [2.7, 1.2, F0 + .7, F0 + 1.05]])
      Q([cu + r0 * Math.cos(t0), y0, cv + r0 * Math.sin(t0)], [cu + r0 * Math.cos(t1), y0, cv + r0 * Math.sin(t1)], [cu + r1 * Math.cos(t1), y1, cv + r1 * Math.sin(t1)], [cu + r1 * Math.cos(t0), y1, cv + r1 * Math.sin(t0)], hedge)
  }
  const tree = (u, v, s) => {
    B(u, F0, v, .22, 2.2 * s, .22, 0x6a5038)
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
      const p = (a, k) => { const t = a * 2 * pi / 7, ph = k * pi / 3; return [u + 1.5 * s * Math.sin(ph) * Math.cos(t), F0 + 2.0 * s + 1.4 * s * (1 - Math.cos(ph)), v + 1.5 * s * Math.sin(ph) * Math.sin(t)] }
      if (j === 0) F.T(p(i, 0), p(i + 1, 1), p(i, 1), 0x52703f)
      else if (j === 2) F.T(p(i, 2), p(i + 1, 2), p(i, 3), 0x6a894e)
      else Q(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), 0x5e7d45)
    }
  }
  for (const [u, v, s] of [[12.6, 16.2, 1], [24.6, 16.0, .9], [24.8, 27.6, 1.05], [12.4, 27.4, .85]]) tree(u, v, s)
  // 0.25.0: andenes de grava en cruz desde las cuatro pandas hasta el seto central y orla de boj en
  // los cuatro cuadros (aproximado: la ortofoto solo deja ver el césped, el seto y los árboles).
  const gravel = 0xbdb29a, box = 0x47663a
  B(cu, F0 - .015, (SC.v0 + cv - 2.7) / 2, 1.4, .03, cv - 2.7 - SC.v0, gravel)
  B(cu, F0 - .015, (SC.v1 + cv + 2.7) / 2, 1.4, .03, SC.v1 - cv - 2.7, gravel)
  B((SC.u0 + cu - 2.7) / 2, F0 - .015, cv, cu - 2.7 - SC.u0, .03, 1.4, gravel)
  B((SC.u1 + cu + 2.7) / 2, F0 - .015, cv, SC.u1 - cu - 2.7, .03, 1.4, gravel)
  for (const [fu, fv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const a0 = fu < 0 ? SC.u0 + .9 : cu + .9, a1 = fu < 0 ? cu - .9 : SC.u1 - .9
    const b0 = fv < 0 ? SC.v0 + .9 : cv + .9, b1 = fv < 0 ? cv - .9 : SC.v1 - .9
    B((a0 + a1) / 2, F0, b0, a1 - a0, .38, .32, box); B((a0 + a1) / 2, F0, b1, a1 - a0, .38, .32, box)
    B(a0, F0, (b0 + b1) / 2, .32, .38, b1 - b0, box); B(a1, F0, (b0 + b1) / 2, .32, .38, b1 - b0, box)
  }
  // Patio norte: enlosado con fuente central y cuatro árboles alineados al norte (PNOA).
  const nn = 4
  for (let i = 0; i < nn; i++) for (let j = 0; j < nn; j++) {
    const a = NC.u0 + (NC.u1 - NC.u0) * i / nn, c = NC.u0 + (NC.u1 - NC.u0) * (i + 1) / nn
    const d = NC.v0 + (NC.v1 - NC.v0) * j / nn, g = NC.v0 + (NC.v1 - NC.v0) * (j + 1) / nn
    Q([a, F0 - .02, d], [c, F0 - .02, d], [c, F0 - .02, g], [a, F0 - .02, g], (i + j) % 2 ? paving : paving2)
  }
  const fu = (NC.u0 + NC.u1) / 2, fv = (NC.v0 + NC.v1) / 2
  for (let i = 0; i < 8; i++) {
    const t0 = 2 * pi * i / 8, t1 = 2 * pi * (i + 1) / 8
    Q([fu + 1.35 * Math.cos(t0), F0, fv + 1.35 * Math.sin(t0)], [fu + 1.35 * Math.cos(t1), F0, fv + 1.35 * Math.sin(t1)], [fu + 1.35 * Math.cos(t1), F0 + .5, fv + 1.35 * Math.sin(t1)], [fu + 1.35 * Math.cos(t0), F0 + .5, fv + 1.35 * Math.sin(t0)], light)
    F.T([fu + 1.2 * Math.cos(t0), F0 + .38, fv + 1.2 * Math.sin(t0)], [fu + 1.2 * Math.cos(t1), F0 + .38, fv + 1.2 * Math.sin(t1)], [fu, F0 + .38, fv], 0x5d7f86)
  }
  B(fu, F0, fv, .35, 1.4, .35, light); B(fu, F0 + 1.4, fv, .7, .12, .7, light)
  for (const v of [17.3, 20.6, 23.9, 27.2]) tree(52.6, v, .55)
}

export function convento(batch, row, H, part, cota, suelo) {
  const b = batch()
  const F = cota === undefined
    ? frame(b, H(row[3]), H, SF)
    : frame(b, cota - F0, H, { ...SF, suelo })
  if (part === 'estructura') structure(b, F)
  else if (part === 'cubierta') roofs(b, F)
  else if (part === 'patios') courts(b, F)
  const m = b.mesh(); m.name = 'Convento_San_Francisco_' + part; return m
}
