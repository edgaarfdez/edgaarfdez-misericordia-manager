// Santa María do Campo (Viveiro). Exterior reconstruido en la intervención
// exterior/02. Coordenadas locales en metros: u hacia el norte, v hacia la
// cabecera (este) desde el plano de la fachada, y sobre el pavimento interior.
// Planta: huella OSM 151228821 / DGC 3454901PJ1335S, contrastada con PNOA-MA.
// Alturas y detalles: estimaciones a partir de fotografías (ver SANTA-MARIA.md).
import * as T3 from 'three'
const pi = Math.PI
const granite = 0xb3a184, light = 0xcdb994, warm = 0xa8916f, plinth = 0x8f826d,
  render = 0xeee9dc, dark = 0x232427, wood = 0x5e2c22, slate = 0x4b5058,
  slateDark = 0x40444c, iron = 0x34393d, bronze = 0x6d5a3a, tile = 0x5a5d62
export const SM = { X0: -87.86, Z0: 680.5, A: -.15 }

export function frame(b, h, H, O = SM) {
  const c = Math.cos(O.A), s = Math.sin(O.A)
  const xz = (u, v) => [O.X0 + c * u - s * v, O.Z0 + s * u + c * v]
  const P = (u, y, v) => { const [x, z] = xz(u, v); return [x, h + y, z] }
  const G = (u, v) => (O.suelo ? O.suelo(...xz(u, v)) : H(xz(u, v)[1])) - h          // suelo relativo al pavimento interior (0.28.0: terreno real si el conjunto lo aporta)
  const Q = (p, q, r, t, k) => b.quad(P(...p), P(...q), P(...r), P(...t), k)
  const T = (p, q, r, k) => b.tri(P(...p), P(...q), P(...r), k)
  const B = (u, y, v, w, t, d, k, r = 0) => b.block(...P(u, y, v), w, t, d, k, O.A + r)
  // Prisma vertical sobre un polígono [[u,v]...] entre y0 e y1 (y0 null: hasta el terreno).
  function prism(poly, y0, y1, k, top = true, kt = k) {
    const n = poly.length
    for (let i = 0; i < n; i++) {
      const [u, v] = poly[i], [r, t] = poly[(i + 1) % n]
      const a = y0 ?? Math.min(0, G(u, v)) - .45, d = y0 ?? Math.min(0, G(r, t)) - .45
      Q([u, a, v], [r, d, t], [r, y1, t], [u, y1, v], k)
    }
    if (top) b.flat(poly.map(([u, v]) => xz(u, v)), () => h + y1, kt)
  }
  // Plano de fachada: origen (u0,v0), dirección (du,dv) a lo largo del muro y normal exterior (nu,nv).
  function face(u0, v0, du, dv, nu, nv) {
    const at = (s, y, o) => [u0 + du * s + nu * o, y, v0 + dv * s + nv * o]
    const quad = (s0, y0, s1, y1, o, k) => Q(at(s0, y0, o), at(s1, y0, o), at(s1, y1, o), at(s0, y1, o), k)
    function ring(sc, yc, r0, r1, o, k, a0 = 0, a1 = pi, n = 16) {
      for (let i = 0; i < n; i++) {
        const p = (j, r) => { const t = a0 + (a1 - a0) * j / n; return at(sc + r * Math.cos(t), yc + r * Math.sin(t), o) }
        Q(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), k)
      }
    }
    function soffit(sc, yc, r, o0, o1, k, n = 16) {
      for (let i = 0; i < n; i++) {
        const p = (j, o) => { const t = pi * j / n; return at(sc + r * Math.cos(t), yc + r * Math.sin(t), o) }
        Q(p(i, o0), p(i + 1, o0), p(i + 1, o1), p(i, o1), k)
      }
    }
    // Disco lleno (vano o tímpano) bajo un arco de medio punto.
    function lunette(sc, yc, r, o, k, n = 16) {
      for (let i = 0; i < n; i++) {
        const p = j => { const t = pi * j / n; return at(sc + r * Math.cos(t), yc + r * Math.sin(t), o) }
        b.tri(P(...at(sc, yc, o)), P(...p(i)), P(...p(i + 1)), k)
      }
    }
    function disc(sc, yc, r, o, k, n = 20) {
      for (let i = 0; i < n; i++) {
        const p = j => { const t = 2 * pi * j / n; return at(sc + r * Math.cos(t), yc + r * Math.sin(t), o) }
        b.tri(P(...at(sc, yc, o)), P(...p(i)), P(...p(i + 1)), k)
      }
    }
    // Bloque alineado con la fachada: s a lo largo, o hacia fuera desde el muro.
    function box(s, y, o, w, t, d, k) {
      const corners = [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]].map(([a, e]) => [s + a, o + e])
      const pts = corners.map(([ss, oo]) => at(ss, 0, oo))
      for (let i = 0; i < 4; i++) {
        const p = pts[i], q = pts[(i + 1) % 4]
        Q([p[0], y, p[2]], [q[0], y, q[2]], [q[0], y + t, q[2]], [p[0], y + t, p[2]], k)
      }
      Q(...pts.map(p => [p[0], y + t, p[2]]), k)
      Q(...pts.map(p => [p[0], y, p[2]]).reverse(), k)
    }
    function column(s, o, y0, y1, r, k) {
      for (let i = 0; i < 8; i++) {
        const p = (j, y) => { const t = j * pi / 4; return at(s + r * Math.cos(t), y, o + r * Math.sin(t)) }
        Q(p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), k)
      }
    }
    // Vano de arco de medio punto: ventana estrecha o puerta, con arquivoltas.
    function arched(s, y0, w, hgt, o, k, bands = 0, step = .2, depth = .12, col = false) {
      const r = w / 2, yc = y0 + hgt - r
      quad(s - r, y0, s + r, yc, o + .01, k); lunette(s, yc, r, o + .01, k)
      for (let i = 0; i < bands; i++) {
        const r0 = r + i * step, oi = o + depth * (i + 1)
        ring(s, yc, r0, r0 + step, oi, i % 2 ? granite : light, 0, pi, 14)
        soffit(s, yc, r0, oi - depth, oi, granite, 14)
        for (const f of [-1, 1]) {
          if (col) { column(s + f * (r0 + step / 2), oi - .03, y0 + .25, yc - .2, step * .42, light); box(s + f * (r0 + step / 2), yc - .22, oi - .12, step + .05, .22, .16, light) }
          else quad(s + f * r0, y0, s + f * (r0 + step), yc, oi, i % 2 ? granite : light)
          const sl = s + f * (r0 + step * (f > 0 ? 1 : 0)), sr = s + f * (r0 + step * (f > 0 ? 0 : 1))
          Q(at(s + f * r0, y0, oi - depth), at(s + f * r0, y0, oi), at(s + f * r0, yc, oi), at(s + f * r0, yc, oi - depth), granite)
        }
      }
      return { yc, r }
    }
    return { at, quad, ring, soffit, lunette, disc, box, column, arched }
  }
  return { xz, P, G, Q, T, B, prism, face }
}

// Medidas principales (estimadas salvo la planta).
const N = 8.1, S = -7.7, EAVE = 9.2, RIDGE = 13.4, RU = .2, BODY = 20.6
const roofY = u => RIDGE - (RIDGE - EAVE) * Math.abs(u - RU) / (u > RU ? N - RU : RU - S)
const APSE = { u: .6, v: 24.1, r: 4.0, eave: 7.2, top: 9.0 }
const PRES = { u0: -3.4, u1: 4.6, eave: 7.4, ridge: 9.5 }
const NT = { u0: 3.35, u1: 8.15, v0: -1.0, v1: 3.75, shaft: 15.0, clock: 19.0 }
const ST = { u0: -7.7, u1: -3.3, v0: -1.1, v1: 3.4, shaft: 15.6, bell: 20.0 }

function bellCap(F, cu, cv, y, half, k, prof) {
  // Remate «en campana» de sección cuadrada.
  for (let i = 0; i < prof.length - 1; i++) {
    const [s0, h0] = prof[i], [s1, h1] = prof[i + 1]
    const c = (sx, sy, s, hh) => [cu + sx * s * half, y + hh, cv + sy * s * half]
    for (const [a, e] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]])
      F.Q(c(...a, s0, h0), c(...e, s0, h0), c(...e, s1, h1), c(...a, s1, h1), k)
  }
}
function cross(F, u, y, v, k = iron) {
  F.B(u, y, v, .09, 1.15, .09, k); F.B(u, y + .72, v, .09, .09, .58, k)
}
function ball(F, u, y, v, r, k) {
  const n = 6
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
    const p = (a, e) => { const t = a * 2 * pi / n, f = e * pi / 4 - pi / 2; return [u + r * Math.cos(f) * Math.cos(t), y + r + r * Math.sin(f), v + r * Math.cos(f) * Math.sin(t)] }
    F.Q(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), k)
  }
}

const enJuego = () => !!SM.suelo                                  // dentro del juego hay terreno real; el maestro de Blender conserva la escalinata antigua
function structure(b, F) {
  const { B, Q, T, prism, face, G } = F
  // Cuerpo de tres naves bajo una sola cubierta a dos aguas.
  prism([[S, 0], [N, 0], [N, BODY], [S, BODY]], null, EAVE, granite, false)
  for (const v of [0, BODY]) T([S, EAVE, v], [N, EAVE, v], [RU, RIDGE, v], granite)   // hastiales
  // Cornisa con canecillos en los muros laterales.
  for (const [u, sgn] of [[N, 1], [S, -1]]) {
    B(u + sgn * .12, EAVE - .32, BODY / 2, .45, .32, BODY + .2, light)
    for (let v = 4.2; v < BODY - .2; v += .62) B(u + sgn * .16, EAVE - .62, v, .3, .3, .2, warm)
  }
  // Zócalo.
  for (const [u, sgn] of [[N, 1], [S, -1]]) B(u + sgn * .1, Math.min(0, G(u, 10)) - .4, BODY / 2 + 1.8, .3, .85 - Math.min(0, G(u, 10)), BODY - 3.6, plinth)
  // Contrafuertes norte, ritmo de cuatro tramos.
  for (const v of [9.25, 14.45, 19.75]) {
    B(N + .3, Math.min(0, G(N, v)) - .4, v, .6, 7.9 - Math.min(0, G(N, v)), .95, granite)
    B(N + .22, 7.5, v, .45, .55, .95, light)
  }
  // Muro norte: saeteras y portada norte con tres arquivoltas.
  const fn = face(N, 0, 0, 1, 1, 0)
  for (const v of [11.8, 17.1]) fn.arched(v, 5.2, .32, 1.55, 0, dark, 1, .14, .1)
  fn.box(6.3, 0, 0, 3.4, 5.0, .38, granite)
  fn.box(6.3, 5.0, 0, 3.6, .22, .46, light)
  fn.arched(6.3, 0, 1.3, 2.75, .38, wood, 3, .22, .1, true)
  fn.quad(6.3 - .65, 0, 6.3 + .65, 2.1, .52, wood)

  // Fachada occidental entre torres: portada, tornalluvias, rosetón y piñón.
  const ff = face(0, 0, -1, 0, 0, -1)                          // s hacia el sur desde el eje, mirando al oeste
  const yr = u => roofY(u)
  Q([NT.u0, EAVE, 0], [ST.u1, EAVE, 0], [ST.u1, yr(ST.u1) + .3, 0], [NT.u0, yr(NT.u0) + .3, 0], granite)
  T([NT.u0, yr(NT.u0) + .3, 0], [ST.u1, yr(ST.u1) + .3, 0], [RU, RIDGE + .45, 0], granite)
  for (const [u0, u1] of [[NT.u0, RU], [RU, ST.u1]]) {        // albardilla del piñón
    const a = [u0, yr(u0) + .3, -.08], e = [u1, yr(u1) + .3, -.08]
    Q(a, e, [e[0], e[1] + .26, -.08], [a[0], a[1] + .26, -.08], light)
  }
  cross(F, RU, RIDGE + .7, -.04, light)
  ff.box(-RU, RIDGE + .35, -.06, .5, .38, .4, light)
  // Cuerpo saliente de la portada.
  for (const f of [-1, 1]) ff.box(f * 2.45, 0, 0, .54, 6.25, .78, granite)
  for (let i = 0; i < 12; i++) {                              // enjutas sobre la arquivolta exterior
    const t0 = i * pi / 12, t1 = (i + 1) * pi / 12, R = 2.2
    Q(ff.at(R * Math.cos(t0), 3.35 + R * Math.sin(t0), .78), ff.at(R * Math.cos(t1), 3.35 + R * Math.sin(t1), .78), ff.at(R * Math.cos(t1), 6.25, .78), ff.at(R * Math.cos(t0), 6.25, .78), granite)
  }
  ff.box(0, 6.25, 0, 5.7, .24, .92, light)
  for (let s = -2.6; s <= 2.61; s += .52) ff.box(s, 5.95, .78, .22, .3, .2, warm)
  { // cuatro arquivoltas, columnas acodilladas y tímpano liso
    const r0 = .98, yc = 3.35, o0 = .02, depth = .19
    ff.quad(-r0, 0, r0, 3.05, .8 - .76 + o0, wood)
    for (let i = -4; i <= 4; i++) ff.quad(i * .21 - .012, .05, i * .21 + .012, 3.0, .8 - .73 + o0, 0x3e1d17)
    ff.quad(-r0, 3.05, r0, yc, .06, light); ff.lunette(0, yc, r0, .06, granite)
    for (let i = 0; i < 4; i++) {
      const ra = r0 + i * .3, oi = .06 + depth * (i + 1)
      ff.ring(0, yc, ra, ra + .3, oi, i % 2 ? granite : light, 0, pi, 18)
      ff.soffit(0, yc, ra, oi - depth, oi, warm, 18)
      for (const f of [-1, 1]) {
        if (i < 3) { ff.column(f * (ra + .15), oi - .06, .45, yc - .28, .12, light); ff.box(f * (ra + .15), yc - .3, oi - .2, .36, .3, .22, light); ff.box(f * (ra + .15), .2, oi - .2, .34, .25, .22, warm) }
        else ff.quad(f > 0 ? ra : -ra - .3, 0, f > 0 ? ra + .3 : -ra, yc, oi, granite)
        Q(ff.at(f * ra, 0, oi - depth), ff.at(f * ra, 0, oi), ff.at(f * ra, yc, oi), ff.at(f * ra, yc, oi - depth), warm)
      }
    }
    ff.ring(0, yc, r0 + 1.2, r0 + 1.36, .86, light, 0, pi, 18)  // chambrana
  }
  // Rosetón.
  { const yc = 8.55
    ff.disc(0, yc, 1.62, .1, light, 24); ff.disc(0, yc, 1.3, .13, dark, 24)
    ff.ring(0, yc, 1.3, 1.62, .16, granite, 0, 2 * pi, 24)
    ff.ring(0, yc, 1.62, 1.78, .12, light, 0, 2 * pi, 24)
    for (let i = 0; i < 12; i++) { const t = i * pi / 6; for (const r of [.45, .9]) ff.box(r * Math.cos(t), yc + r * Math.sin(t) - .04, .14, .09, .09, .08, light) ;
      const p = (r, w) => ff.at(r * Math.cos(t) - w * Math.sin(t), yc + r * Math.sin(t) + w * Math.cos(t), .17)
      Q(p(.3, -.04), p(1.3, -.04), p(1.3, .04), p(.3, .04), light) }
    ff.disc(0, yc, .3, .18, light, 12)
    
  }

  // Torre norte (reloj, barroca): fuste de cantería, cuerpo encalado con reloj, remate en campana.
  { const { u0, u1, v0, v1, shaft, clock } = NT, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0
    prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], null, shaft, granite, true, light)
    { const y = Math.min(0, G(u0, v0)) - .4; B(cu, y, cv, w + .24, 1.25, d + .24, plinth) }
    for (const y of [EAVE - .3, shaft - .35]) B(cu, y, cv, w + .22, .32, d + .22, light)
    for (const su of [-1, 1]) for (const sv of [-1, 1]) B(cu + su * (w / 2 - .22), Math.min(0, G(cu, v0)), cv + sv * (d / 2 - .22), .5, shaft - Math.min(0, G(cu, v0)), .5, light)
    const fw = face(cu, v0, -1, 0, 0, -1), fnn = face(u1, cv, 0, 1, 1, 0)
    for (const y of [5.6, 11.2]) { fw.arched(0, y, .3, 1.2, .02, dark, 1, .12, .08); fnn.arched(0, y, .3, 1.2, .02, dark, 1, .12, .08) }
    // cuerpo del reloj
    B(cu, shaft, cv, w - .12, clock - shaft, d - .12, render)
    for (const su of [-1, 1]) for (const sv of [-1, 1]) B(cu + su * (w / 2 - .3), shaft, cv + sv * (d / 2 - .3), .62, clock - shaft, .62, granite)
    for (const y of [shaft, clock - .28]) B(cu, y, cv, w + .05, .28, d + .05, granite)
    const fc = face(cu, v0 + .06, -1, 0, 0, -1)
    fc.disc(0, (shaft + clock) / 2, .86, .02, granite, 20); fc.disc(0, (shaft + clock) / 2, .74, .05, 0xf3f0e6, 20)
    fc.box(0, (shaft + clock) / 2 - .03, .06, .06, .55, .03, dark); fc.box(.18, (shaft + clock) / 2, .07, .4, .06, .03, dark)
    const fcn = face(u1 - .06, cv, 0, 1, 1, 0); fcn.arched(0, shaft + 1.1, .5, 1.8, .0, dark, 1, .12, .06)
    B(cu, clock, cv, w + .42, .34, d + .42, light)
    B(cu, clock + .34, cv, w - .3, .7, d - .3, granite)
    bellCap(F, cu, cv, clock + 1.04, (w - .3) / 2, warm, [[1, 0], [.97, .45], [.86, 1.0], [.64, 1.5], [.42, 1.85], [.24, 2.2], [.12, 2.45]])
    ball(F, cu, clock + 3.45, cv, .2, light); cross(F, cu, clock + 3.8, cv)
  }
  // Torre sur (campanario, s. XIX): fuste, cuerpo de campanas abierto, pináculos y remate en campana.
  { const { u0, u1, v0, v1, shaft, bell } = ST, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0
    prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], null, shaft, granite, true, light)
    B(cu, Math.min(0, G(cu, v0)) - .4, cv, w + .24, 1.25, d + .24, plinth)
    for (const y of [EAVE - .3, shaft - .35]) B(cu, y, cv, w + .22, .32, d + .22, light)
    for (const su of [-1, 1]) for (const sv of [-1, 1]) B(cu + su * (w / 2 - .22), Math.min(0, G(cu, v0)), cv + sv * (d / 2 - .22), .5, shaft - Math.min(0, G(cu, v0)), .5, light)
    const fw = face(cu, v0, -1, 0, 0, -1), fs = face(u0, cv, 0, -1, -1, 0)
    for (const y of [5.4, 11.0]) { fw.arched(0, y, .3, 1.2, .02, dark, 1, .12, .08); fs.arched(0, y, .3, 1.2, .02, dark, 1, .12, .08) }
    // cuerpo de campanas: pilares de esquina y arcos en cada frente
    const ob = 1.25, top = bell - .35
    for (const su of [-1, 1]) for (const sv of [-1, 1]) B(cu + su * (w / 2 - .55), shaft, cv + sv * (d / 2 - .55), 1.1, top - shaft, 1.1, granite)
    B(cu, shaft, cv, w - .1, .55, d - .1, granite)
    const sides = [[cu, v0, -1, 0, 0, -1, w], [cu, v1, 1, 0, 0, 1, w], [u0, cv, 0, -1, -1, 0, d], [u1, cv, 0, 1, 1, 0, d]]
    for (const [a, e, du, dv, nu, nv, L] of sides) {
      const f = face(a, e, du, dv, nu, nv), yc = top - .75 - ob
      // relleno sobre el arco
      for (let i = 0; i < 8; i++) {
        const t0 = i * pi / 8, t1 = (i + 1) * pi / 8
        Q(f.at(ob * Math.cos(t0), yc + ob * Math.sin(t0), .01), f.at(ob * Math.cos(t1), yc + ob * Math.sin(t1), .01), f.at(ob * Math.cos(t1), top, .01), f.at(ob * Math.cos(t0), top, .01), granite)
      }
      f.ring(0, yc, ob, ob + .18, .05, light, 0, pi, 12)
      f.box(0, shaft + .55, -.1, L - 2.1, .6, .18, 0x9b8a6e)          // antepecho
    }
    B(cu, shaft + .6, cv, .25, top - shaft - .6, .25, iron)
    ball(F, cu, top - 2.3, cv, .5, bronze)
    for (const y of [shaft - .05, top]) B(cu, y, cv, w + .3, .35, d + .3, light)
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const pu = cu + su * (w / 2 - .1), pv = cv + sv * (d / 2 - .1)
      B(pu, top + .35, pv, .5, .45, .5, light)
      bellCap(F, pu, pv, top + .8, .2, light, [[1, 0], [.5, .7], [.05, 1.2]]); ball(F, pu, top + 1.95, pv, .14, light)
    }
    B(cu, top + .35, cv, w - .5, .5, d - .5, granite)
    bellCap(F, cu, cv, top + .85, (w - .5) / 2, warm, [[1, 0], [.97, .5], [.87, 1.1], [.66, 1.7], [.44, 2.15], [.25, 2.55], [.1, 2.85]])
    ball(F, cu, top + 3.65, cv, .2, light); cross(F, cu, top + 4.0, cv)
  }

  // Cabecera: tramo recto del presbiterio y ábside semicircular con dos semicolumnas.
  prism([[PRES.u0, BODY], [PRES.u1, BODY], [PRES.u1, APSE.v], [PRES.u0, APSE.v]], null, PRES.eave, granite, false)
  const pc = (PRES.u0 + PRES.u1) / 2
  T([PRES.u0, PRES.eave, BODY + .01], [PRES.u1, PRES.eave, BODY + .01], [pc, PRES.ridge, BODY + .01], granite)
  const n = 24
  const ap = (r, t) => [APSE.u - r * Math.sin(t), APSE.v + r * Math.cos(t)]   // t=0 al este, t=+π/2 al norte
  for (let i = 0; i < n; i++) {
    const t0 = -pi / 2 + pi * i / n, t1 = -pi / 2 + pi * (i + 1) / n
    const [a, e] = ap(APSE.r, t0), [c, d] = ap(APSE.r, t1)
    Q([a, Math.min(0, G(a, e)) - .45, e], [c, Math.min(0, G(c, d)) - .45, d], [c, APSE.eave, d], [a, APSE.eave, e], granite)
    const [a2, e2] = ap(APSE.r + .18, t0), [c2, d2] = ap(APSE.r + .18, t1)
    const g0 = Math.min(0, G(a2, e2)) - .45, g1 = Math.min(0, G(c2, d2)) - .45
    Q([a2, g0, e2], [c2, g1, d2], [c2, .75, d2], [a2, .75, e2], plinth)
    Q([a2, .75, e2], [c2, .75, d2], [c, .75, d], [a, .75, e], plinth)
    for (const [y, r, k] of [[3.05, .12, light], [APSE.eave - .3, .32, light]]) {
      const [p, q] = ap(APSE.r + r, t0), [s, x] = ap(APSE.r + r, t1)
      Q([p, y, q], [s, y, x], [s, y + .3, x], [p, y + .3, q], k)
      Q([p, y + .3, q], [s, y + .3, x], [c, y + .3, d], [a, y + .3, e], k)
    }
  }
  for (let t = -pi / 2 + .1; t < pi / 2; t += pi / 15) { const [a, e] = ap(APSE.r + .14, t); B(a, APSE.eave - .62, e, .26, .3, .26, warm, -t) }
  for (const t of [-pi / 6, pi / 6]) {                           // semicolumnas
    const [a, e] = ap(APSE.r + .12, t), f = face(a, e, Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t))
    f.column(0, 0, .75, APSE.eave - .65, .27, light)
    f.box(0, APSE.eave - .75, -.15, .7, .4, .45, light)
  }
  for (const t of [-pi / 3, 0, pi / 3]) {                        // ventanas con columnillas
    const [a, e] = ap(APSE.r, t), f = face(a, e, Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t))
    f.arched(0, 3.35, .34, 1.75, .0, dark, 2, .17, .09, true)
  }
  // Hastial oriental sobre la cabecera: rosetón pequeño y espadaña.
  const fe = face(RU, BODY, 1, 0, 0, 1)
  { const yc = 11.25
    fe.disc(0, yc, .78, .02, light, 18); fe.disc(0, yc, .6, .05, dark, 18); fe.ring(0, yc, .6, .78, .07, granite, 0, 2 * pi, 18)
    for (let i = 0; i < 8; i++) { const t = i * pi / 4, p = (r, w) => fe.at(r * Math.cos(t) - w * Math.sin(t), yc + r * Math.sin(t) + w * Math.cos(t), .08); Q(p(.15, -.03), p(.6, -.03), p(.6, .03), p(.15, .03), light) }
    // espadaña de un vano
    const y0 = RIDGE - .55
    fe.box(0, y0, -.35, 1.9, 2.75, .7, granite)
    fe.box(0, y0 + 2.75, -.4, 2.1, .2, .8, light)
    fe.arched(0, y0 + .85, .78, 1.55, .36, dark, 1, .13, .06)
    fe.arched(0, y0 + .85, .78, 1.55, -.36, dark, 0)
    for (const f of [-1, 1]) { const a = fe.at(f * 1.05, y0 + 2.95, -.4), e = fe.at(0, y0 + 3.55, -.4), a2 = fe.at(f * 1.05, y0 + 2.95, .4), e2 = fe.at(0, y0 + 3.55, .4); Q(a, e, e2, a2, light) }
    for (const o of [-.4, .4]) T(fe.at(-1.05, y0 + 2.95, o), fe.at(1.05, y0 + 2.95, o), fe.at(0, y0 + 3.55, o), granite)
    ball(F, RU, y0 + 1.05, BODY, .28, bronze)
    cross(F, RU, y0 + 3.5, BODY)
  }

  // Anexo meridional bajo (sacristía y capillas): muros y huecos.
  const annex = [[S, 6.0], [-13.2, 5.94], [-13.29, 25.93], [-3.34, 26.17], [-3.34, BODY], [S, BODY]]
  prism(annex, null, 5.3, granite, false)
  for (const v of [5.97, 26.05]) T([-13.25, 5.3, v], [S, 5.3, v], [S, 7.3, v], granite)
  Q([S, 5.3, 26.1], [-3.34, 5.3, 26.15], [-3.34, 5.95, 26.15], [S, 5.95, 26.1], granite)
  { const fs = face(-13.25, 16, 0, -1, -1, 0)
    for (const s of [-6.5, -1.5]) fs.quad(s - .35, 2.1, s + .35, 3.3, .02, dark)
    fs.arched(16 - 12.25, 2.75, .3, 1.2, .02, dark, 1, .1, .06)   // ventana de la capilla del Calvario (IMG_6682)
    fs.arched(-3.8, 0, 1.1, 2.4, .02, wood, 1, .16, .08)
    const fe2 = face(-8.3, 26.05, 1, 0, 0, 1); fe2.quad(-.4, 2.2, .4, 3.2, .02, dark)
    for (let v = 6.4; v < 25.8; v += .7) B(-13.36, 5.0, v, .22, .26, .2, warm)
  }
  // Muro sur del cuerpo, visible a los pies: saetera.
  face(S, 0, 0, 1, -1, 0).arched(4.8, 5.4, .3, 1.3, .0, dark, 1, .12, .08)
  for (const v of [11.8, 17.1]) face(S, 0, 0, 1, -1, 0).arched(v, 7.3, .3, 1.2, .0, dark, 1, .12, .08)   // vanos altos sobre el anexo

  // 0.47: la escalinata corrida de esta fachada se retira; el encuentro real con el atrio está en santamaria47/entorno47.js
  if (enJuego()) return
  // Escalinata de la fachada: peldaños corridos hasta el terreno de Felipe Prieto.
  const g = Math.min(G(0, -4.6), G(8, -4.6), G(-8, -4.6))
  const steps = Math.max(2, Math.round(-g / .19))
  for (let i = 0; i < steps; i++) {
    const y = -(i + 1) * (-g / steps)
    B(.2, g - .3, -.8 - i * .42 - .21, 16.6 + i * .3, y - g + .3 + (-g / steps), .42, i % 2 ? plinth : 0x9d917c)
  }
  B(0, -.2, -.4, 16, .2, .8, plinth)
}

function roofs(b, F) {
  const { Q, T, B } = F
  const ov = .35
  for (const edge of [S - ov, N + ov]) {
    const y0 = roofY(edge) + .12
    Q([edge, y0, -.1], [RU, RIDGE + .12, -.1], [RU, RIDGE + .12, BODY + .3], [edge, y0, BODY + .3], slate)
  }
  // líneas de cumbrera y aleros
  B(RU, RIDGE - .02, BODY / 2, .3, .16, BODY + .4, slateDark)
  // presbiterio a dos aguas
  for (const [a, e] of [[PRES.u0 - .3, (PRES.u0 + PRES.u1) / 2], [PRES.u1 + .3, (PRES.u0 + PRES.u1) / 2]])
    Q([a, PRES.eave - .15, BODY], [e, PRES.ridge, BODY], [e, PRES.ridge, APSE.v], [a, PRES.eave - .15, APSE.v], tile)
  // ábside: medio cono de losa
  const n = 24, pc = (PRES.u0 + PRES.u1) / 2
  for (let i = 0; i < n; i++) {
    const t0 = -pi / 2 + pi * i / n, t1 = -pi / 2 + pi * (i + 1) / n, r = APSE.r + .4
    T([APSE.u - r * Math.sin(t0), APSE.eave + .05, APSE.v + r * Math.cos(t0)], [APSE.u - r * Math.sin(t1), APSE.eave + .05, APSE.v + r * Math.cos(t1)], [pc, APSE.top, APSE.v], tile)
  }
  // anexo meridional: faldones apoyados en el cuerpo de la iglesia
  Q([-13.6, 5.2, 5.65], [S, 7.35, 5.65], [S, 7.35, 26.45], [-13.6, 5.2, 26.45], tile)
  Q([S, 7.35, BODY], [-3.0, 7.35, BODY], [-3.0, 5.9, 26.45], [S, 5.9, 26.45], tile)
}

// Plátanos de sombra podados en la plaza (posiciones OSM, contrastadas con PNOA).
function planeTree(b, x, y, z, seed) {
  const bark = 0x6f6352, trunk = (a, e, r0, r1, k) => {
    for (let i = 0; i < 6; i++) {
      const p = (j, P, r) => { const t = j * pi / 3; return [P[0] + r * Math.cos(t), P[1], P[2] + r * Math.sin(t)] }
      b.quad(p(i, a, r0), p(i + 1, a, r0), p(i + 1, e, r1), p(i, e, r1), k)
    }
  }
  const base = [x, y - .2, z], fork = [x, y + 3.4, z]
  trunk(base, fork, .34, .27, bark)
  const greens = [0x4e6b3c, 0x5b7a42, 0x688a4b, 0x46613a]
  for (let k = 0; k < 4; k++) {
    const a = seed + k * pi / 2, end = [x + 1.2 * Math.cos(a), y + 5.6, z + 1.2 * Math.sin(a)]
    trunk(fork, end, .17, .11, bark)
    const c = [x + 1.05 * Math.cos(a + .3), y + 6.9 + .3 * Math.sin(seed + k), z + 1.05 * Math.sin(a + .3)]
    const R = 1.55 + .18 * Math.sin(seed * 3 + k)
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
      const p = (I, J) => { const t = I * 2 * pi / 7 + k, f = -pi / 2 + J * pi / 4; return [c[0] + R * Math.cos(f) * Math.cos(t), c[1] + R * .82 * Math.sin(f), c[2] + R * Math.cos(f) * Math.sin(t)] }
      b.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), greens[(i + j + k) % 4])
    }
  }
}
export const SM_TREES = [[-70.14, 682.8], [-70.12, 688.08], [-69.66, 693.68], [-69.51, 699.01], [-69.31, 704.22], [-75.98, 712.22], [-80.85, 712.18], [-90.72, 711.84]]

export function santaMaria(batch, row, H, part) {
  const h = H(row[3]), b = batch(), F = frame(b, h, H)
  if (part === 'estructura') structure(b, F)
  else if (part === 'cubierta') roofs(b, F)
  else if (part === 'pavimento') {
    // Enlosado de granito de la plaza alrededor del templo, sobre la rasante del juego.
    const plaza = [[-10.5, -8.5], [19.5, -8.5], [19.5, 37], [-17.5, 37], [-17.5, 27.5], [-13.6, 26.6], [-13.6, 5.5], [-10.5, 4.8]]
    const hole = row[1].map(([x, z]) => { const c = Math.cos(SM.A), s = Math.sin(SM.A), dx = x - SM.X0, dz = z - SM.Z0; return [c * dx + s * dz, -s * dx + c * dz] })
    const tris = T3.ShapeUtils.triangulateShape(plaza.map(([u, v]) => new T3.Vector2(u, v)), [hole.map(([u, v]) => new T3.Vector2(u, v))])
    const all = plaza.concat(hole)
    for (const [i, j, k] of tris) {
      const pt = ([u, v]) => { const [x, z] = F.xz(u, v); return [x, H(z) + .045, z] }
      b.tri(pt(all[i]), pt(all[j]), pt(all[k]), 0xa29d92)
    }
  } else if (part === 'arbolado') {
    SM_TREES.forEach(([x, z], i) => planeTree(b, x, H(z), z, i * 1.7))
  }
  const m = b.mesh(); m.name = 'Santa_Maria_' + part; return m
}
