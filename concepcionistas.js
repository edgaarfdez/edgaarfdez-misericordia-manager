// Iglesia y convento de las Concepcionistas y Gruta de Lourdes de Viveiro (0.25.0).
// Sustituye al bloque genérico del patio OSM r2531121 y a la gruta esquemática de patrimonio.js.
// Coordenadas del juego: x ≈ norte, z ≈ este, metros. Suelo: H(z).
// Planta: anillo OSM r2531121 (huella, claustro) contrastado con la ortofoto de Google/Airbus 2026.
// Alzados y gruta: fotografías de Google Maps (Borrazás 2018, López Lara 2022, Javier 2024,
// sandra 2026, Els 2023) y la ficha de A Mariña Lucense. Ver LEEME-0250.md.
//  · Iglesia en la crujía occidental, a lo largo de la avenida de Lourdes, con las dos portadas
//    gemelas con cartela a la calle, hastial meridional de cantería sobre la placita y campanario
//    de planta cuadrada en la esquina suroeste.
//  · Gruta (1925): masa de lajas de pizarra con musgo y hiedra, cavidad de medio punto con reja de
//    hierro sobre dos peldaños de granito, altar alicatado en azul y blanco, velas, flores y exvotos
//    de cera colgados de la reja; hornacina alta con la Virgen y corona de luces; farol.
//  · Anexo bajo de granito con medallones y cornisa al este de la gruta; jardín con reja y palmera
//    al oeste; imagen blanca sobre pedestal en la placita; bancos de granito.
// Aproximado: alturas, ritmo de huecos de las fachadas interiores y orientales (sin foto),
// arbolado del claustro (solo ortofoto). Ver los pendientes en LEEME-0250.md.
const pi = Math.PI
const granite = 0xb2a58b, granite2 = 0xa89a80, joint = 0x8c816c, ashlar = 0xc7b99a, plinth = 0x8b8270,
  slate = 0x4e535c, slate2 = 0x464a52, dark = 0x24262a, glass = 0x39444d, wood = 0x5c3526, iron = 0x2f3338,
  lawn = 0x6c8a46, hedge = 0x4b6b35, gravel = 0xb7ab92, white = 0xefede6
// Lajas de la gruta y vegetación.
const ROCK = [0x4b4841, 0x5a564c, 0x403e39, 0x625d52, 0x37352f, 0x55514a]
const MOSS = [0x55603a, 0x5f6c3c, 0x4a5531, 0x6c7742]
const IVY = [0x34472b, 0x2d3d25, 0x3e5530]

// Generador determinista (mismas irregularidades en cada carga).
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }

// Marco local: u a lo largo de (dx,dz) desde (x0,z0), v hacia la normal exterior (nx,nz), y desde y0.
function local(b, x0, z0, y0, dx, dz) {
  const nx = dz, nz = -dx  // normal a la derecha de la dirección
  const P = (u, y, v) => [x0 + dx * u + nx * v, y0 + y, z0 + dz * u + nz * v]
  const a = Math.atan2(dz, dx)
  const Q = (p, q, r, t, k) => b.quad(P(...p), P(...q), P(...r), P(...t), k)
  const T = (p, q, r, k) => b.tri(P(...p), P(...q), P(...r), k)
  const B = (u, y, v, w, h, d, k, r = 0) => b.block(...P(u, y, v), w, h, d, k, a + r)
  return { P, Q, T, B, a }
}

// Crujía rectangular con muros de granito, cornisa y cubierta a cuatro aguas.
function wing(b, H, r, o = {}) {
  const { x0, x1, z0, z1 } = r, eave = o.eave ?? 9.6, rise = o.rise ?? 3.2, over = .45
  const base = H(z0) - .6, top = H((z0 + z1) / 2) + eave
  const wall = o.wall ?? granite
  const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
  if (o.body !== false) for (let i = 0; i < 4; i++) {
    const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4]
    b.quad([ax, base, az], [bx, base, bz], [bx, top, bz], [ax, top, az], wall)
    // zócalo
    b.quad([ax, base, az], [bx, base, bz], [bx, H(Math.max(az, bz)) + .55, bz], [ax, H(Math.max(az, bz)) + .55, az], plinth)
  }
  if (o.body !== false) {
    // cornisa moldurada
    b.block((x0 + x1) / 2, top - .32, (z0 + z1) / 2, x1 - x0 + .34, .32, z1 - z0 + .34, ashlar)
    b.block((x0 + x1) / 2, top - .05, (z0 + z1) / 2, x1 - x0 + .62, .12, z1 - z0 + .62, ashlar)
  }
  if (o.roof === false) return top
  // cubierta a cuatro aguas; cumbrera en el eje largo
  const X0 = x0 - over, X1 = x1 + over, Z0 = z0 - over, Z1 = z1 + over, y = top + .05, Y = y + rise
  const along = (x1 - x0) >= (z1 - z0)
  const k1 = o.slate ?? slate, k2 = o.slate2 ?? slate2
  if (along) {
    const h = (Z1 - Z0) / 2, zm = (Z0 + Z1) / 2
    const ra = X0 + h, rb = Math.max(ra + .01, X1 - h)
    b.quad([X0, y, Z0], [X1, y, Z0], [rb, Y, zm], [ra, Y, zm], k1)
    b.quad([X1, y, Z1], [X0, y, Z1], [ra, Y, zm], [rb, Y, zm], k1)
    b.tri([X0, y, Z1], [X0, y, Z0], [ra, Y, zm], k2)
    b.tri([X1, y, Z0], [X1, y, Z1], [rb, Y, zm], k2)
    b.block((ra + rb) / 2, Y - .06, zm, rb - ra + .1, .12, .2, 0x5d626a)
  } else {
    const h = (X1 - X0) / 2, xm = (X0 + X1) / 2
    const ra = Z0 + h, rb = Math.max(ra + .01, Z1 - h)
    b.quad([X1, y, Z0], [X1, y, Z1], [xm, Y, rb], [xm, Y, ra], k1)
    b.quad([X0, y, Z1], [X0, y, Z0], [xm, Y, ra], [xm, Y, rb], k1)
    b.tri([X0, y, Z0], [X1, y, Z0], [xm, Y, ra], k2)
    b.tri([X1, y, Z1], [X0, y, Z1], [xm, Y, rb], k2)
    b.block(xm, Y - .06, (ra + rb) / 2, .2, .12, rb - ra + .1, 0x5d626a)
  }
  return top
}

// Muros de un polígono [[x,z]...] hasta el alero, con zócalo, cornisa y tapa plana.
function prismWalls(b, H, poly, eave, wall) {
  const zs = poly.map(p => p[1]), zm = (Math.min(...zs) + Math.max(...zs)) / 2, top = H(zm) + eave
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length], base = H(Math.min(az, bz)) - .6
    const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax)
    b.quad([ax, base, az], [bx, base, bz], [bx, top, bz], [ax, top, az], wall)
    const ps = H(Math.max(az, bz)) + .55
    b.quad([ax, base, az], [bx, base, bz], [bx, ps, bz], [ax, ps, az], plinth)
    b.block((ax + bx) / 2, top - .3, (az + bz) / 2, L + .3, .3, .34, ashlar, a)
  }
  b.flat(poly, () => top - .02, slate2)
  return top
}

// Hueco cuadrado con recerco de granito, en un muro dado por su marco local (v = 0 en el paramento).
function hole(F, u, y, w, h, bars = false) {
  F.B(u, y - .12, .06, w + .36, h + .3, .1, ashlar)
  F.B(u, y - .16, .1, w + .5, .14, .2, ashlar)     // alféizar
  F.B(u, y, .12, w, h, .05, glass)
  if (bars) for (let j = 1; j < 5; j++) F.B(u - w / 2 + j * w / 5, y, .17, .03, h, .03, iron)
  else F.B(u, y, .15, .04, h, .03, ashlar)
}

// Fila de huecos regulares a lo largo de un muro.
function rows(b, x0, z0, x1, z1, yBase, levels, step = 3.4, w = .8, h = 1.05, skip = () => false) {
  const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L
  const F = local(b, x0, z0, yBase, dx, dz)
  const n = Math.floor((L - 1.6) / step)
  const start = (L - (n - 1) * step) / 2
  for (let i = 0; i < n; i++) for (const y of levels) {
    const u = start + i * step
    if (!skip(u, y)) hole(F, u, y, w, h, y < 2)
  }
}

// Llagas horizontales del sillar en un paño de fachada.
function courses(F, u0, u1, y0, y1, step = .52) {
  for (let y = y0 + step; y < y1; y += step) F.B((u0 + u1) / 2, y, .03, u1 - u0, .035, .04, joint)
}

// Cartela barroca con escudo sobre una puerta (marco local de fachada).
function cartouche(F, u, y) {
  const { B, T } = F
  B(u, y, .1, 1.5, 1.7, .18, ashlar)                         // tarjetón
  B(u, y + .25, .2, .82, 1.0, .1, granite2)                  // escudo
  B(u, y + .12, .26, .55, .22, .05, joint)
  for (const f of [-1, 1]) {
    B(u + f * .92, y + .2, .12, .3, 1.15, .22, ashlar)       // volutas
    B(u + f * 1.05, y + .05, .18, .36, .34, .24, granite2)
    B(u + f * .6, y + 1.62, .14, .55, .2, .2, ashlar)        // frontón partido
  }
  T([u - .95, y + 1.7, .19], [u + .95, y + 1.7, .19], [u, y + 2.2, .19], ashlar)
  B(u, y + 2.12, .16, .18, .3, .18, ashlar)                  // remate
}

// Puerta adintelada de madera con jambas y dintel de granito.
function door(F, u, w, h) {
  const { B } = F
  B(u, 0, .05, w, h, .08, wood)
  for (let j = -3; j <= 3; j++) B(u + j * w / 7, .1, .1, .025, h - .2, .03, 0x43271c)
  for (const f of [-1, 1]) B(u + f * (w / 2 + .17), 0, .1, .34, h + .1, .22, ashlar)
  B(u, h, .1, w + .7, .4, .24, ashlar)
  B(u, -.02, .25, w + .9, .16, .5, plinth)                   // umbral
}

// ---------------------------------------------------------------------------------------------
// Iglesia, crujías y claustro
// ---------------------------------------------------------------------------------------------
export const CONC = {
  iglesia: { x0: -117.2, x1: -86.5, z0: 719.8, z1: 730.6 },
  oeste: { x0: -86.5, x1: -67.6, z0: 719.9, z1: 730.6 },
  norte: { x0: -80.4, x1: -66.5, z0: 730.6, z1: 759.6 },
  norte2: { x0: -73.4, x1: -66.9, z0: 759.6, z1: 769.4 },
  este: { x0: -121.5, x1: -80.4, z0: 747.2, z1: 759.0 },
  sur: { x0: -117.2, x1: -99.2, z0: 730.6, z1: 747.2 },
  anexo: { x0: -134.6, x1: -117.2, z0: 728.3, z1: 745.1 },
  // Anexo meridional (Belén) con el quiebro diagonal donde se apoya la gruta (vértices OSM).
  anexoPoly: [[-133.47, 728.17], [-128.08, 728.38], [-124.47, 731.12], [-119.27, 732.31], [-117.2, 731.95], [-117.2, 745.0], [-134.72, 745.19]],
  anexoTechos: [{ x0: -134.6, x1: -128.0, z0: 728.3, z1: 745.1 }, { x0: -128.0, x1: -117.2, z0: 731.7, z1: 745.1 }],
  claustro: { x0: -99.16, x1: -80.45, z0: 730.6, z1: 747.25 },
}

export function conventoConcepcion(batch, H, part) {
  const b = batch()
  if (part === 'estructura') structure(b, H)
  else if (part === 'cubierta') roofs(b, H)
  else if (part === 'gruta') gruta(b, H)
  else if (part === 'entorno') entorno(b, H)
  const m = b.mesh(); m.name = 'Concepcionistas_' + part
  return m
}

function structure(b, H) {
  const C = CONC
  // Cuerpos (sin cubierta: van en la capa 'cubierta').
  wing(b, H, C.iglesia, { eave: 12.4, roof: false })
  wing(b, H, C.oeste, { eave: 10.2, roof: false })
  wing(b, H, C.norte, { eave: 9.6, roof: false })
  wing(b, H, C.norte2, { eave: 9.0, roof: false })
  wing(b, H, C.este, { eave: 9.6, roof: false })
  wing(b, H, C.sur, { eave: 9.6, roof: false })
  prismWalls(b, H, C.anexoPoly, 4.4, granite2)

  // Huecos de las crujías conventuales: ventanas pequeñas en dos plantas, rejas en la baja.
  const y0 = z => H(z)
  rows(b, C.oeste.x0, C.oeste.z0, C.oeste.x1, C.oeste.z0, y0(C.oeste.z0), [1.6, 4.8, 7.6], 3.6, .7, .9)
  rows(b, C.norte.x1, C.norte.z0, C.norte.x1, C.norte.z1, y0(745), [4.6, 7.4], 3.6, .75, 1.0)
  rows(b, C.este.x1, C.este.z1, C.este.x0, C.este.z1, y0(C.este.z1), [1.8, 4.6, 7.4], 3.6, .75, 1.0)
  rows(b, C.este.x0, C.este.z1, C.este.x0, C.este.z0, y0(752), [4.6, 7.4], 3.6, .75, 1.0)
  // Claustro: fachadas interiores con huecos regulares (aproximado).
  const K = C.claustro
  rows(b, K.x0, K.z0, K.x0, K.z1, y0(738), [1.2, 4.4, 7.3], 3.1, .7, 1.0)          // panda sur
  rows(b, K.x1, K.z1, K.x1, K.z0, y0(738), [1.2, 4.4, 7.3], 3.1, .7, 1.0)          // panda norte
  rows(b, K.x1, K.z0, K.x0, K.z0, y0(K.z0), [1.2, 4.4, 7.3], 3.1, .7, 1.0)         // panda oeste (iglesia)
  rows(b, K.x0, K.z1, K.x1, K.z1, y0(K.z1), [1.2, 4.4, 7.3], 3.1, .7, 1.0)         // panda este
  // Anexo meridional (Belén): sillería con cornisa y dos medallones heráldicos hacia la placita.
  {
    // Paño entre la gruta y el templo (-124.47,731.12 → -119.27,732.31), visto en el Street View.
    const dx = 5.2, dz = 1.19, L = Math.hypot(dx, dz), F = local(b, -124.47, 731.11, H(731), dx / L, dz / L)
    courses(F, 0, L, .55, 4.1, .5)
    for (const u of [1.7, 3.8]) {
      F.B(u, 2.75, .08, .95, .95, .14, ashlar)
      F.B(u, 2.9, .16, .62, .62, .08, granite2)
      F.B(u, 3.05, .22, .3, .32, .06, joint)
    }
    F.B(L / 2, 3.75, .1, L, .22, .3, ashlar)
    const F2 = local(b, -133.47, 728.16, H(728), 5.39 / 5.4, .21 / 5.4)
    courses(F2, 0, 5.4, .55, 4.1, .5)
    rows(b, -134.72, 745.19, -133.47, 728.17, H(737), [1.4], 4.2, .7, .9)
  }

  // --- Iglesia ---
  const I = C.iglesia
  // Hastial meridional sobre la placita (x = x0, mirando al sur): sillería, puerta con cartela y huecos.
  {
    const F = local(b, I.x0 - .01, I.z1, H(I.z0), 0, -1)  // u: de este a oeste; normal hacia -x
    const L = I.z1 - I.z0
    courses(F, 0, L, .6, 12.2, .55)
    for (const f of [0, L]) F.B(f, 0, .06, .5, 12.4, .12, ashlar)      // esquinales
    door(F, 2.2, 1.35, 2.75)
    cartouche(F, 2.2, 3.45)
    hole(F, 2.2, 6.6, .75, .9, true)
    hole(F, 7.6, 5.2, .7, .95)
    hole(F, 7.6, 8.6, .7, .95)
    hole(F, 4.6, 9.9, .62, .7)
  }
  // Fachada occidental a la avenida de Lourdes: dos portadas gemelas con cartela (planta contrastada
  // con 0.18.0 y con las fotografías) y ventanas altas.
  {
    const F = local(b, I.x0, I.z0 - .01, H(I.z0), 1, 0)   // u hacia el norte; normal hacia -z
    courses(F, 0, I.x1 - I.x0, .6, 12.2, .55)
    for (const u of [10.5, 13.9]) {
      door(F, u, 1.5, 3.05)
      for (const f of [-1, 1]) F.B(u + f * 1.2, 0, .14, .32, 3.6, .3, ashlar)   // pilastras
      F.B(u, 3.4, .16, 2.9, .38, .36, ashlar)
      cartouche(F, u, 3.85)
    }
    for (const u of [4.2, 20.5, 25.5]) hole(F, u, 8.3, .9, 1.4)
    for (const u of [4.2, 20.5, 25.5]) hole(F, u, 4.6, .7, .9, true)
  }
  // Campanario de planta cuadrada en la esquina suroeste del templo.
  {
    const s = 3.1, cx = I.x0 + s / 2, cz = I.z0 + s / 2
    const top = H((I.z0 + I.z1) / 2) + 12.4, yb = top - .4, h1 = 4.6
    b.block(cx, yb, cz, s, h1, s, granite)
    b.block(cx, yb + h1, cz, s + .3, .3, s + .3, ashlar)
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      // vano de medio punto con campana
      const Fo = local(b, cx + dx * (s / 2 + .02), cz + dz * (s / 2 + .02), yb, -dz, dx)
      Fo.B(0, 1.2, 0, 1.1, 1.7, .06, dark)
      for (let i = 0; i < 10; i++) {
        const t0 = pi * i / 10, t1 = pi * (i + 1) / 10
        Fo.T([.55 * Math.cos(t0), 2.9 + .55 * Math.sin(t0), .03], [.55 * Math.cos(t1), 2.9 + .55 * Math.sin(t1), .03], [0, 2.9, .03], dark)
      }
      Fo.B(0, 1.05, .05, 1.4, .16, .14, ashlar)
    }
    b.block(cx, yb + 1.4, cz, .55, .7, .55, 0x7a6a3c)            // campana
    // chapitel piramidal de cantería con bola y cruz
    const yc = yb + h1 + .3, r = s / 2 + .1, ap = yc + 2.3
    const c4 = [[cx - r, cz - r], [cx + r, cz - r], [cx + r, cz + r], [cx - r, cz + r]]
    for (let i = 0; i < 4; i++) {
      const [ax, az] = c4[i], [bx, bz] = c4[(i + 1) % 4]
      b.tri([ax, yc, az], [bx, yc, bz], [cx, ap, cz], i % 2 ? granite2 : granite)
    }
    b.block(cx, ap - .05, cz, .34, .34, .34, ashlar)
    b.block(cx, ap + .25, cz, .07, .9, .07, iron)
    b.block(cx, ap + .85, cz, .07, .07, .45, iron)
  }

  // Patio del claustro: césped, andenes en cruz, arriates y cuatro árboles (ortofoto).
  {
    const K = C.claustro, y = H((K.z0 + K.z1) / 2) + .04
    b.flat([[K.x0, K.z0], [K.x1, K.z0], [K.x1, K.z1], [K.x0, K.z1]], () => y, lawn)
    const xm = (K.x0 + K.x1) / 2, zm = (K.z0 + K.z1) / 2
    b.block(xm, y - .02, zm, K.x1 - K.x0 - 1, .06, 1.2, gravel)
    b.block(xm, y - .02, zm, 1.2, .06, K.z1 - K.z0 - 1, gravel)
    b.block(xm, y - .02, zm, K.x1 - K.x0 - .2, .05, K.z1 - K.z0 - .2, 0x9d9480)  // andén perimetral
    b.flat([[K.x0 + 1.1, K.z0 + 1.1], [K.x1 - 1.1, K.z0 + 1.1], [K.x1 - 1.1, K.z1 - 1.1], [K.x0 + 1.1, K.z1 - 1.1]], () => y + .05, lawn)
    b.block(xm, y - .02, zm, K.x1 - K.x0 - 2.2, .1, 1.2, gravel)
    b.block(xm, y - .02, zm, 1.2, .1, K.z1 - K.z0 - 2.2, gravel)
    b.block(xm, y, zm, 1.6, .4, 1.6, ashlar)                    // pila central
    b.block(xm, y + .4, zm, .5, .5, .5, granite)
    for (const [fx, fz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const tx = xm + fx * 4.4, tz = zm + fz * 4.0
      b.block(tx, y, tz, .3, 2.2, .3, 0x5b4636)
      b.block(tx, y + 2.0, tz, 2.6, 2.4, 2.6, hedge, .4)
      b.block(tx, y + 3.4, tz, 1.8, 1.6, 1.8, 0x56783b, .9)
    }
  }
}

function roofs(b, H) {
  const C = CONC
  wing(b, H, C.iglesia, { eave: 12.4, rise: 4.0, body: false })
  wing(b, H, C.oeste, { eave: 10.2, rise: 3.6, body: false })
  wing(b, H, C.norte, { eave: 9.6, rise: 3.6, body: false })
  wing(b, H, C.norte2, { eave: 9.0, rise: 3.0, body: false })
  wing(b, H, C.este, { eave: 9.6, rise: 3.6, body: false })
  wing(b, H, C.sur, { eave: 9.6, rise: 3.6, body: false })
  for (const r of C.anexoTechos) wing(b, H, r, { eave: 4.4, rise: 2.2, body: false })
  // chimeneas de cantería
  for (const [x, z] of [[-74, 742], [-108, 752], [-92, 725]]) b.block(x, H(z) + 10.6, z, .8, 2.6, .8, granite2)
}

// ---------------------------------------------------------------------------------------------
// Gruta de Lourdes
// ---------------------------------------------------------------------------------------------
// Apoyada en el quiebro diagonal del muro (OSM: -128.08,728.38 → -124.47,731.12), mirando al
// noroeste hacia la placita, como en el Street View de Borrazás (2018, rumbo 160°).
export const GRUTA = { x: -126.15, z: 729.6, dx: .797, dz: .605, W: 3.35, TOP: 4.7, D: 2.3 }
const ARCH = { c: .35, w: 1.22, spring: 1.45, deep: 1.55 }   // semiancho, arranque y fondo de la cavidad

function gruta(b, H) {
  const G = GRUTA, R = rng(1925)
  const y0 = H(G.z) + .02
  // u a lo largo del muro (hacia el nordeste), v hacia la placita (noroeste).
  const F = local(b, G.x, G.z, y0, G.dx, G.dz)
  const { P, Q, T, B } = F
  // Masa rocosa: superficie (u, y) → v con abombamiento elíptico y relieve de lajas.
  const NU = 22, NY = 14
  const crest = u => G.TOP * (1 - .55 * (u / G.W) ** 4) + .45 * Math.sin(u * 2.1 + 1) + .25 * Math.sin(u * 5.3)
  const noise = []
  for (let i = 0; i <= NU; i++) { noise.push([]); for (let j = 0; j <= NY; j++) noise[i].push(R()) }
  const inArch = (u, y) => {
    const du = u - ARCH.c
    if (Math.abs(du) > ARCH.w) return false
    return y < ARCH.spring || Math.hypot(du, y - ARCH.spring) < ARCH.w
  }
  const pt = (i, j) => {
    const u = -G.W + 2 * G.W * i / NU, t = j / NY, top = crest(u), y = t * top
    const e = Math.max(0, 1 - (u / (G.W + .25)) ** 2)
    let v = G.D * Math.sqrt(e) * (1 - .78 * t ** 2.2) + .05
    // lajas: escalones horizontales y salientes
    v += .16 * Math.sin(y * 4.2 + u * 1.3) * (1 - t) + (noise[i][j] - .5) * .32
    const du = (noise[(i + 3) % (NU + 1)][j] - .5) * .12, dy = (noise[i][(j + 5) % (NY + 1)] - .5) * .14 * (j > 0 && j < NY ? 1 : 0)
    return [u + du, Math.max(0, y + dy), Math.max(.05, v)]
  }
  const grid = []
  for (let i = 0; i <= NU; i++) { grid.push([]); for (let j = 0; j <= NY; j++) grid[i].push(pt(i, j)) }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NY; j++) {
    const a = grid[i][j], c = grid[i + 1][j], d = grid[i + 1][j + 1], e = grid[i][j + 1]
    const um = (a[0] + c[0]) / 2, ym = (a[1] + e[1]) / 2
    if (inArch(um, ym + .05)) continue
    const t = j / NY, r = noise[i][j]
    let k = ROCK[Math.floor(r * ROCK.length)]
    if (t > .55 && r < .45) k = MOSS[Math.floor(r * 8) % MOSS.length]
    if (t > .78 && r > .55) k = IVY[Math.floor(r * 6) % IVY.length]
    if (t < .2 && r < .3) k = MOSS[2]
    T(a, c, d, k)
    T(a, d, e, r > .5 ? k : ROCK[(Math.floor(r * 17)) % ROCK.length])
  }
  // Coronación y flancos cerrados contra el muro.
  for (let i = 0; i < NU; i++) {
    const a = grid[i][NY], c = grid[i + 1][NY]
    Q([a[0], a[1], 0], [c[0], c[1], 0], c, a, IVY[i % 3])
  }
  for (const i of [0, NU]) for (let j = 0; j < NY; j++) {
    const a = grid[i][j], e = grid[i][j + 1]
    Q([a[0], a[1], 0], [e[0], e[1], 0], e, a, ROCK[j % ROCK.length])
  }
  // Lajas salientes sueltas (irregularidades visibles desde la cámara isométrica).
  for (let k = 0; k < 46; k++) {
    const i = 1 + Math.floor(R() * (NU - 2)), j = 1 + Math.floor(R() * (NY - 3))
    const p = grid[i][j]
    if (inArch(p[0], p[1]) || Math.abs(p[0] - ARCH.c) < ARCH.w + .25 && p[1] < ARCH.spring + ARCH.w + .3) continue
    B(p[0], p[1] - .06, p[2] - .03, .35 + R() * .55, .08 + R() * .1, .16 + R() * .14, ROCK[k % ROCK.length], (R() - .5) * .5)
  }
  // Mechones de musgo, helechos y hiedra colgante.
  for (let k = 0; k < 34; k++) {
    const i = Math.floor(R() * NU), j = Math.floor(NY * (.35 + .6 * R()))
    const p = grid[i][j]
    if (inArch(p[0], p[1])) continue
    B(p[0], p[1] - .1, p[2] + .04, .22 + R() * .3, .14 + R() * .2, .14, MOSS[k % MOSS.length], R())
  }
  for (let k = 0; k < 14; k++) {
    const u = -G.W * .8 + R() * G.W * 1.6, p = grid[Math.round((u + G.W) / (2 * G.W) * NU)][NY]
    B(p[0], p[1] - .9 - R() * .8, p[2] * .4 + .25, .26, 1 + R() * .7, .1, IVY[k % 3])
  }

  // Cavidad: intradós de medio punto, jambas, suelo y fondo.
  const front = (u, y) => {
    // profundidad de la superficie exterior en (u, y)
    const e = Math.max(0, 1 - (u / (G.W + .25)) ** 2), t = y / crest(u)
    return G.D * Math.sqrt(e) * (1 - .78 * t ** 2.2) + .05
  }
  const back = front(ARCH.c, 0) - ARCH.deep
  const cave = 0x2a241e, cave2 = 0x352d24, cave3 = 0x1f1b17
  const outline = []
  outline.push([ARCH.c - ARCH.w, 0])
  for (let i = 0; i <= 16; i++) { const t = pi - pi * i / 16; outline.push([ARCH.c + ARCH.w * Math.cos(t), ARCH.spring + ARCH.w * Math.sin(t)]) }
  outline.push([ARCH.c + ARCH.w, 0])
  for (let i = 0; i < outline.length - 1; i++) {
    const [u1, y1] = outline[i], [u2, y2] = outline[i + 1]
    const f1 = front(u1, y1) + .02, f2 = front(u2, y2) + .02
    // intradós con ligera irregularidad
    const s1 = .92 + .08 * Math.sin(i * 2.3), s2 = .92 + .08 * Math.sin((i + 1) * 2.3)
    const ib = (u, y, s) => [ARCH.c + (u - ARCH.c) * s, y * (.9 + .1 * s), back]
    Q([u1, y1, f1], [u2, y2, f2], ib(u2, y2, s2), ib(u1, y1, s1), i % 2 ? cave : cave2)
  }
  // fondo y suelo
  const bw = ARCH.w * .92
  Q([ARCH.c - bw, 0, back], [ARCH.c + bw, 0, back], [ARCH.c + bw, ARCH.spring, back], [ARCH.c - bw, ARCH.spring, back], cave3)
  for (let i = 0; i < 12; i++) {
    const t0 = pi * i / 12, t1 = pi * (i + 1) / 12
    T([ARCH.c, ARCH.spring, back], [ARCH.c + bw * Math.cos(t0), ARCH.spring + bw * .95 * Math.sin(t0), back], [ARCH.c + bw * Math.cos(t1), ARCH.spring + bw * .95 * Math.sin(t1), back], cave3)
  }
  Q([ARCH.c - ARCH.w, .01, front(ARCH.c, 0) + .05], [ARCH.c + ARCH.w, .01, front(ARCH.c, 0) + .05], [ARCH.c + bw, .01, back], [ARCH.c - bw, .01, back], 0x5d574c)

  // Altar alicatado (azul y blanco) con repisa de velas y flores, al fondo de la cavidad.
  const va = back + .42
  B(ARCH.c, 0, va, 1.55, .92, .62, 0xe4e8ea)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++)
    if ((r + c) % 2 === 0) B(ARCH.c - .62 + c * .25, .12 + r * .26, va + .32, .2, .2, .02, 0x2e5d9e)
  B(ARCH.c, .92, va, 1.68, .08, .7, 0xd9d5cc)
  B(ARCH.c, 1.0, va - .05, 1.2, .16, .34, 0xa63b27)            // portavelas rojo
  for (let c = 0; c < 9; c++) B(ARCH.c - .48 + c * .12, 1.16, va - .05, .05, .09, .05, 0xffbe5c)
  for (const [du, k] of [[-.6, 0xd6487a], [.6, 0xf0e3a2], [-.25, 0xf4f1ea], [.3, 0xc94a3a]]) {
    B(ARCH.c + du, .94, va + .1, .16, .18, .16, 0x6f4c32)
    B(ARCH.c + du, 1.1, va + .1, .26, .2, .26, k, du)
  }
  // ramos y macetas en el suelo junto a la reja
  for (const [du, k] of [[-.95, 0xf6d23c], [-.7, 0xf4f1ea], [.75, 0x7e4fb3], [1.0, 0xf6d23c]]) {
    B(ARCH.c + du, 0, front(ARCH.c, 0) - .35, .24, .26, .24, 0x4a3a2c)
    B(ARCH.c + du, .24, front(ARCH.c, 0) - .35, .36, .3, .32, k, du)
    B(ARCH.c + du, .2, front(ARCH.c, 0) - .35, .42, .16, .38, 0x4f7a33, du * 2)
  }

  // Dos peldaños de granito delante de la reja.
  const vf = front(ARCH.c, 0)
  B(ARCH.c, 0, vf + .32, 3.5, .17, .62, 0xc9c0ae)
  B(ARCH.c, .17, vf + .08, 3.1, .17, .4, 0xd2cab9)
  B(ARCH.c, 0, vf + .66, 3.7, .04, .05, joint)

  // Reja de hierro de medio punto con puerta.
  const vg = vf - .02, gy = .34, r0 = ARCH.w - .04
  const bar = (u, ya, yb) => B(u, ya, vg, .028, yb - ya, .028, iron)
  for (let j = -7; j <= 7; j++) {
    const u = ARCH.c + j * r0 / 7.6
    const du = (u - ARCH.c) / r0, h = ARCH.spring + r0 * Math.sqrt(Math.max(0, 1 - du * du))
    bar(u, gy, h - .02)
  }
  for (const y of [gy, gy + .12, 1.0, ARCH.spring]) B(ARCH.c, y, vg, 2 * r0, .045, .05, iron)
  for (let i = 0; i < 20; i++) {
    const t0 = pi * i / 20, t1 = pi * (i + 1) / 20
    const a = [ARCH.c + r0 * Math.cos(t0), ARCH.spring + r0 * Math.sin(t0)], c = [ARCH.c + r0 * Math.cos(t1), ARCH.spring + r0 * Math.sin(t1)]
    Q([a[0], a[1], vg + .03], [c[0], c[1], vg + .03], [c[0], c[1] - .06, vg + .03], [a[0], a[1] - .06, vg + .03], iron)
  }
  for (const f of [-1, 1]) B(ARCH.c + f * r0, gy, vg, .06, ARCH.spring - gy, .06, iron)
  // hoja de la puerta (arco rebajado interior) y cartela metálica en punta
  B(ARCH.c - .32, gy, vg + .02, .05, 2.1, .05, iron)
  B(ARCH.c + .32, gy, vg + .02, .05, 2.1, .05, iron)
  B(ARCH.c, gy + 2.1, vg + .02, .7, .05, .05, iron)
  B(ARCH.c - .02, .9, vg + .06, .14, .5, .03, 0x6e5a4a)

  // Exvotos de cera colgados de la reja y sobre la roca (muy característicos del lugar).
  const wax = [0xe9d48a, 0xf0dea0, 0xdcc277, 0xe6cf8f]
  for (let i = 0; i < 26; i++) {
    const t = pi * (i + .5) / 26, rr = r0 + .14 + (i % 3) * .06
    B(ARCH.c + rr * Math.cos(t), ARCH.spring + rr * Math.sin(t) - .2, vg + .06, .07, .22, .06, wax[i % 4], (i % 5 - 2) * .2)
  }
  for (let i = 0; i < 30; i++) {
    const u = ARCH.c - r0 - .25 - R() * 1.25, y = .9 + R() * 2.3
    B(u, y, front(u, y) + .05, .07, .16 + R() * .1, .06, wax[i % 4], (R() - .5))
  }
  for (let i = 0; i < 6; i++) {
    const u = ARCH.c + r0 + .2 + R() * .6, y = 1.4 + R() * 1.3
    B(u, y, front(u, y) + .05, .07, .2, .06, wax[i % 4], R() - .5)
  }

  // Hornacina alta con la Virgen de Lourdes y corona de luces.
  {
    const u = -1.6, y = 2.75, v = front(u, y + .6)
    for (let i = 0; i < 12; i++) {
      const t0 = pi * i / 12, t1 = pi * (i + 1) / 12
      T([u, y + .95, v - .25], [u + .42 * Math.cos(t0), y + .95 + .42 * Math.sin(t0), v - .25], [u + .42 * Math.cos(t1), y + .95 + .42 * Math.sin(t1), v - .25], cave)
    }
    B(u, y, v - .28, .84, .95, .04, cave)
    B(u, y - .08, v - .15, .7, .1, .4, 0x6a655c)                 // repisa
    // imagen: túnica blanca, faja azul, velo y manos juntas
    B(u, y + .02, v - .1, .34, .2, .24, white)
    B(u, y + .2, v - .1, .3, .42, .21, white)
    B(u, y + .52, v - .08, .08, .38, .05, 0x5b8bd0)              // cintas de la faja
    B(u, y + .58, v - .1, .32, .08, .22, 0x5b8bd0)
    B(u, y + .64, v - .1, .26, .3, .19, white)
    B(u, y + .9, v - .07, .08, .12, .08, 0xe9c9a6)               // manos
    B(u, y + .94, v - .1, .15, .17, .15, 0xe9c9a6)               // rostro
    B(u, y + .96, v - .14, .21, .26, .2, white)                  // velo
    for (let i = 0; i < 14; i++) {                               // corona de luces
      const t = pi * i / 13
      B(u + .36 * Math.cos(t), y + 1.0 + .36 * Math.sin(t), v - .05, .05, .05, .04, 0xffe7a3)
    }
    B(u, y - .5, v + .02, .3, .2, .05, 0xd8d0c0)                 // cartela «Soy la Inmaculada Concepción»
  }
  // Farol de hierro con luz cálida sobre el hombro derecho de la gruta.
  {
    const u = -2.4, y = 3.55, v = front(u, y) + .18
    B(u, y - .35, v - .1, .05, .5, .05, iron)
    B(u, y + .15, v, .26, .34, .26, 0xffd68a)
    B(u, y + .12, v, .3, .06, .3, iron)
    B(u, y + .5, v, .3, .05, .3, iron)
    B(u, y + .55, v, .14, .14, .14, iron)
  }
  // Placa a la izquierda de la reja.
  B(ARCH.c + ARCH.w + .55, 1.55, front(ARCH.c + ARCH.w + .55, 1.55) + .03, .32, .42, .06, 0x7c6a58)
  void P
}

// ---------------------------------------------------------------------------------------------
// Placita de Lourdes: jardín con reja y palmera, imagen sobre pedestal, bancos, farolas.
// ---------------------------------------------------------------------------------------------
function entorno(b, H) {
  // Losas de granito de la placita (llagas sobre el pavimento existente).
  const x0 = -133.6, x1 = -117.4, z0 = 720.4, z1 = 728.6
  for (let x = x0 + 1.2; x < x1; x += 1.2) b.block(x, H((z0 + z1) / 2) + .03, (z0 + z1) / 2, .03, .02, z1 - z0, 0x8f897c)
  // Jardín cerrado con murete y reja junto a la esquina del templo (fotografía de López Lara 2022).
  const jx0 = -122.6, jx1 = -117.4, jz0 = 720.0, jz1 = 723.6, y = H(722)
  const ring = [[jx0, jz0], [jx0, jz1], [jx1, jz1]]
  for (let i = 0; i < ring.length - 1; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[i + 1], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax)
    const cx = (ax + bx) / 2, cz = (az + bz) / 2
    b.block(cx, y, cz, L, .45, .3, ashlar, a)
    b.block(cx, y + .45, cz, L, .05, .06, iron, a)
    b.block(cx, y + 1.35, cz, L, .05, .06, iron, a)
    for (let s = 0; s <= L; s += .14) b.block(ax + (bx - ax) * s / L, y + .45, az + (bz - az) * s / L, .025, .95, .025, iron)
  }
  b.flat([[jx0 + .15, jz0 + .1], [jx1, jz0 + .1], [jx1, jz1 - .15], [jx0 + .15, jz1 - .15]], () => y + .28, 0x4f4436)
  for (const [x, z, s] of [[-121.6, 721.0, 1], [-119.8, 722.8, .8], [-118.4, 720.8, 1.1], [-121.9, 723.0, .7]]) {
    b.block(x, y + .28, z, .9 * s, .7 * s, .9 * s, hedge, x)
    b.block(x, y + .6, z, .6 * s, .5 * s, .6 * s, 0x5e8240, x * 2)
  }
  // Palmera (Trachycarpus) con tronco fibroso y abanico de hojas.
  {
    const px = -120.2, pz = 721.6, h = 7.2
    for (let i = 0; i < 9; i++) b.block(px + i * .02, y + .28 + i * h / 9, pz, .38 - i * .012, h / 9 + .02, .38 - i * .012, i % 2 ? 0x5a4a39 : 0x4c3f31, i * .3)
    const top = y + .28 + h
    for (let k = 0; k < 14; k++) {
      const t = 2 * pi * k / 14, e = .5 + .35 * Math.sin(k * 1.7)
      const L = 1.8, ex = Math.cos(t) * L, ez = Math.sin(t) * L
      b.tri([px, top, pz], [px + ex - ez * .25, top + e - .5, pz + ez + ex * .25], [px + ex + ez * .25, top + e - .5, pz + ez - ex * .25], k % 2 ? 0x45642f : 0x527238)
      b.tri([px + ex - ez * .25, top + e - .5, pz + ez + ex * .25], [px + ex * 1.35, top + e - 1.1, pz + ez * 1.35], [px + ex + ez * .25, top + e - .5, pz + ez - ex * .25], 0x3f5c2b)
    }
    b.block(px, top - .3, pz, .5, .5, .5, 0x3d3226)
  }
  // Imagen blanca sobre pedestal de granito en la placita (fotografía de Javier 2024). Identidad
  // pendiente de confirmar: se representa como figura de piedra blanca sin detalle iconográfico.
  {
    const G = GRUTA, F = local(b, G.x, G.z, H(G.z), G.dx, G.dz)
    const u = -2.7, v = 4.4
    F.B(u, 0, v, 1.25, .25, 1.25, 0xc4bba8)
    F.B(u, .25, v, 1.0, 1.55, 1.0, 0xb9b09c)
    F.B(u, 1.8, v, 1.15, .2, 1.15, 0xc4bba8)
    F.B(u, 2.0, v, .55, .55, .42, 0xe4e1d8)
    F.B(u, 2.55, v, .48, .55, .36, 0xe7e4dc)
    F.B(u, 3.1, v, .42, .32, .32, 0xe7e4dc)
    F.B(u, 3.15, v - .16, .12, .18, .1, 0xe0ddd4)              // manos juntas
    F.B(u, 3.42, v, .22, .26, .22, 0xe9e6de)
    F.B(u, 3.48, v + .03, .3, .3, .28, 0xdedbd2)               // velo
  }
  // Bancos de granito (bloques macizos) y bolardos.
  for (const [x, z, a] of [[-130.2, 724.4, 0], [-126.4, 722.0, pi / 2], [-131.8, 721.4, pi / 2]]) {
    b.block(x, H(z), z, 2.3, .46, .5, 0xc6bead, a)
    b.block(x, H(z) + .44, z, 2.36, .04, .54, 0xd2cab9, a)
  }
  for (const [x, z] of [[-133.2, 719.6], [-129.6, 719.6], [-126, 719.6]]) b.block(x, H(z), z, .2, .85, .2, 0x3a3f44)
  // Farola de brazo en el anexo.
  b.block(-129.8, H(729) + 3.4, 728.85, .06, .06, .7, iron)
  b.block(-129.8, H(729) + 3.05, 728.45, .26, .4, .26, 0xffe0a0)
}
