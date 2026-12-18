// Correcciones urbanas de la 0.25.0. Coordenadas del juego (x ≈ norte, z ≈ este), suelo H(z).
//  · Cierre del CEIP Lois Tobío junto a Cruz Roja: murete de ladrillo rojo con pilares de ladrillo
//    y paneles de malla electrosoldada galvanizada; portón rojo de dos hojas frente a la entrada.
//    Street View, julio de 2026 (paseo do Enxeñeiro Martín Ledesma). Trazado: vértices leídos en la
//    ortofoto de Google (Airbus/Maxar 2026) y convertidos a EPSG:25829. Ver LEEME-0250.md.
//  · Muro de la Porta do Valado: lienzo de mampostería adosado a la torre, con plataforma y
//    barandilla de acceso a la puerta alta (foto de Fernando Patacona, marzo de 2026). Sustituye a la
//    casita genérica que el generador levantaba sobre la huella OSM 187975700.
const brick = 0x8f4b38, brick2 = 0x9c5641, coping = 0xb9b2a6, zinc = 0x9aa2a4, zinc2 = 0x838b8e,
  gateRed = 0xb3262a, rubble = [0x8d8272, 0x9a8e7c, 0x7f7465, 0xa49884, 0x877b6b], rail = 0x7d8386

// Vértices del cierre (sentido: norte del paseo → esquina de Cruz Roja → poniente).
export const COLEGIO = {
  tramos: [[50.2, 152.66], [4.86, 197.37], [-5.13, 172.01], [-20.63, 123.99], [9.41, 107.65]],
  porton: { tramo: 0, t: .355, ancho: 3.3 },
}

function seg(b, H, ax, az, bx, bz, gate) {
  const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax), dx = (bx - ax) / L, dz = (bz - az) / L
  const at = s => [ax + dx * s, az + dz * s]
  const y = s => H(at(s)[1])
  const n = Math.max(1, Math.round(L / 2.6)), step = L / n
  for (let i = 0; i < n; i++) {
    const s0 = i * step, s1 = s0 + step, sm = (s0 + s1) / 2
    if (gate && sm > gate[0] - .2 && sm < gate[1] + .2) continue
    const [x, z] = at(sm), y0 = y(sm)
    b.block(x, y0 - .3, z, step, .9, .26, brick, a)                   // murete de ladrillo
    b.block(x, y0 + .6, z, step + .02, .07, .32, coping, a)           // albardilla
    // panel de malla: marco y varillas
    const w = step - .42
    b.block(x, y0 + .7, z, w, .05, .05, zinc, a)
    b.block(x, y0 + 1.86, z, w, .05, .05, zinc, a)
    b.block(x, y0 + 1.28, z, w, .03, .04, zinc2, a)
    for (let k = 1; k < Math.round(w / .2); k++) {
      const [px, pz] = at(s0 + .21 + k * w / Math.round(w / .2))
      b.block(px, y0 + .7, pz, .022, 1.18, .022, zinc2, a)
    }
  }
  // pilares de ladrillo en cada junta (también en los extremos)
  for (let i = 0; i <= n; i++) {
    const s = i * step
    if (gate && s > gate[0] + .1 && s < gate[1] - .1) continue
    const [x, z] = at(s)
    b.block(x, y(s) - .3, z, .42, 2.3, .42, i % 2 ? brick : brick2, a)
    b.block(x, y(s) + 2.0, z, .5, .08, .5, coping, a)
  }
  if (gate) {
    // portón rojo de dos hojas entre pilares gruesos
    for (const s of gate) {
      const [x, z] = at(s)
      b.block(x, y(s) - .3, z, .6, 2.55, .6, brick2, a)
      b.block(x, y(s) + 2.25, z, .7, .1, .7, coping, a)
    }
    const w = gate[1] - gate[0], sm = (gate[0] + gate[1]) / 2, [x, z] = at(sm), y0 = y(sm)
    b.block(x, y0, z, w - .62, .06, .06, gateRed, a)
    b.block(x, y0 + 1.95, z, w - .62, .07, .07, gateRed, a)
    b.block(x, y0 + 1.0, z, w - .62, .05, .05, gateRed, a)
    for (let k = 0; k <= 16; k++) {
      const [px, pz] = at(gate[0] + .31 + k * (w - .62) / 16)
      b.block(px, y0, pz, .035, 1.95, .035, gateRed, a)
    }
  }
}

export function colegio(b, H) {
  const T = COLEGIO.tramos
  for (let i = 0; i < T.length - 1; i++) {
    const [ax, az] = T[i], [bx, bz] = T[i + 1], L = Math.hypot(bx - ax, bz - az)
    let gate = null
    if (i === COLEGIO.porton.tramo) {
      const c = COLEGIO.porton.t * L, w = COLEGIO.porton.ancho
      gate = [c - w / 2, c + w / 2]
    }
    seg(b, H, ax, az, bx, bz, gate)
  }
}

// Muro adosado a la Porta do Valado (huella OSM 187975700).
const VALADO = [[-72.56, 797.06], [-71.5, 791.38], [-76.14, 791.49], [-77.9, 796.27]]
export function muroValado(b, H, fine) {
  const y0 = H(794) - .7, top = H(794) + 4.35
  const n = VALADO.length
  let seed = 7
  const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < n; i++) {
    const [ax, az] = VALADO[i], [bx, bz] = VALADO[(i + 1) % n]
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, a = Math.atan2(bz - az, bx - ax)
    const cx0 = VALADO.reduce((t, p) => t + p[0], 0) / n, cz0 = VALADO.reduce((t, p) => t + p[1], 0) / n
    const sg = (dz * ((ax + bx) / 2 - cx0) - dx * ((az + bz) / 2 - cz0)) > 0 ? 1 : -1   // normal exterior
    // paramento de mampostería en hiladas irregulares (la cara contra la torre no se ve)
    if (i === 0) continue
    const rows = fine ? 11 : 6, hR = (top - y0) / rows
    for (let j = 0; j < rows; j++) {
      let s = (j % 2) * .35
      while (s < L) {
        const w = Math.min(L - s, .55 + r() * .75)
        const o = sg * (.03 + r() * .05), x = ax + dx * (s + w / 2) + dz * o, z = az + dz * (s + w / 2) - dx * o
        b.block(x, y0 + j * hR, z, w - .03, hR - .03, .12, rubble[Math.floor(r() * rubble.length)], a)
        s += w
      }
    }
    // remate irregular de la coronación
    for (let s = 0; s < L; s += .6) {
      const x = ax + dx * (s + .3), z = az + dz * (s + .3)
      b.block(x, top - .05, z, .62, .12 + r() * .22, .5, rubble[(Math.floor(s * 5) + i) % rubble.length], a)
    }
  }
  // núcleo y plataforma superior
  b.flat(VALADO, () => top + .02, 0x8a8172)
  for (let i = 0; i < n; i++) {
    const [ax, az] = VALADO[i], [bx, bz] = VALADO[(i + 1) % n]
    b.quad([ax, y0, az], [bx, y0, bz], [bx, top, bz], [ax, top, az], 0x7d7363)
  }
  // barandilla perimetral de la plataforma (salvo contra la torre)
  for (let i = 1; i < n; i++) {
    const [ax, az] = VALADO[i], [bx, bz] = VALADO[(i + 1) % n]
    const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax), dx = (bx - ax) / L, dz = (bz - az) / L
    const cx0 = VALADO.reduce((t, p) => t + p[0], 0) / n, cz0 = VALADO.reduce((t, p) => t + p[1], 0) / n
    const sg = (dz * ((ax + bx) / 2 - cx0) - dx * ((az + bz) / 2 - cz0)) > 0 ? 1 : -1
    const ix = -sg * dz * .35, iz = sg * dx * .35   // retranqueo hacia el interior
    const cx = (ax + bx) / 2 + ix, cz = (az + bz) / 2 + iz
    b.block(cx, top + 1.0, cz, L - .5, .05, .05, rail, a)
    b.block(cx, top + .5, cz, L - .5, .04, .04, rail, a)
    for (let s = .25; s < L - .2; s += 1.2) b.block(ax + dx * s + ix, top, az + dz * s + iz, .05, 1.05, .05, rail)
  }
}

// Paso inferior del Puente de la Misericordia junto a la Porta de Carlos V.
// Pasarela de granito bajo el último arco de la orilla de la villa (clave en z = 477,33 según la
// rasante analítica de landro.js: pilas cada 11,88 m desde 376,35, arranque −4,95, clave −1,06),
// (paso libre de 2,4 m de ancho y 2,1 m de alto como mínimo bajo el intradós apuntado del modelo),
// con escaleras desde los paseos sur y norte (Street View de junio de 2026: escalera junto al pretil
// sur). El terreno del juego es plano junto al puente, por eso el paso se resuelve sobre la lámina
// de agua, adosado al muelle, sin excavar ni tapar el tablero. Geometría aproximada: ver LEEME-0250.md.
export const PASO = { zc: 477.33, ancho: 2.4, suelo: -3.6, xs: -73.8, xn: -55.0 }
export function pasoInferior(b) {
  const P = PASO, z0 = P.zc - P.ancho / 2, z1 = P.zc + P.ancho / 2, y = P.suelo
  const gran = 0xb9b1a1, gran2 = 0xa9a090, wall = 0x8e8576, dark = 0x3a3833
  const rail = (x0, z0_, x1, z1_, y0, y1) => {
    const L = Math.hypot(x1 - x0, z1_ - z0_), a = Math.atan2(z1_ - z0_, x1 - x0)
    const cx = (x0 + x1) / 2, cz = (z0_ + z1_) / 2, cy = (y0 + y1) / 2
    const k = Math.atan2(y1 - y0, L)
    // pasamanos inclinado como serie de tramos cortos
    const n = Math.max(1, Math.ceil(L / .6))
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n
      b.block(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + .95, z0_ + (z1_ - z0_) * t, L / n + .02, .05, .05, 0x3b4146, a)
    }
    for (let i = 0; i <= n; i += 2) {
      const t = i / n
      b.block(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0_ + (z1_ - z0_) * t, .045, 1.0, .045, 0x3b4146)
    }
    void cx; void cz; void cy; void k
  }
  // Losa del paso bajo el arco y sus muretes laterales (antepechos hacia el agua).
  b.block((P.xs + P.xn) / 2, y - .45, P.zc, P.xn - P.xs, .45, P.ancho, gran)
  for (let x = P.xs + .6; x < P.xn; x += .6) b.block(x, y + .005, P.zc, .02, .01, P.ancho - .1, 0x8f877a)
  for (const z of [z0 + .12, z1 - .12]) {
    // bajo el tablero (x de −68,3 a −60,2) los antepechos se sustituyen por bordillos
    for (const [a, c, h] of [[P.xs, -68.3, .9], [-68.3, -60.2, .22], [-60.2, P.xn, .9]])
      b.block((a + c) / 2, y, z, c - a, h, .24, gran2)
  }
  // Ménsulas de apoyo bajo la losa (vistas desde el agua).
  for (let x = P.xs + 1.2; x < P.xn - 1; x += 3.1) b.block(x, y - 1.3, P.zc, .5, .9, P.ancho - .4, wall)
  // Faroles de pared en las bocas del paso.
  for (const x of [-68.6, -59.9]) b.block(x, y + 2.0, z0 + .2, .22, .3, .18, 0xffd890)

  // Escalera sur: baja desde el paseo (y = 0, z ≈ 482) junto al pretil, hacia el oeste del puente.
  const stair = (xTop, xBot, zA, zB) => {
    const n = 20, dy = -y / n, run = (xBot - xTop) / n
    for (let i = 0; i < n; i++) {
      const x = xTop + run * (i + .5), top = -dy * (i + 1)
      b.block(x, top - .17, (zA + zB) / 2, Math.abs(run) + .01, .17, zB - zA, i % 2 ? gran : gran2)
      b.block(x, top - .5, (zA + zB) / 2, Math.abs(run) + .01, .33, zB - zA, wall)
    }
    // zanca y muro hacia el agua
    b.block((xTop + xBot) / 2, y - .6, zA - .15, Math.abs(xBot - xTop), -y + .6, .3, wall)
    rail(xTop, zA - .15, xBot, zA - .15, -.02, y + .02)
    rail(xTop, zB + .05, xBot, zB + .05, -.02, y + .02)
  }
  // Rellano superior sur sobre el muelle y tramo hacia el arco.
  b.block(-80.6, -.45, 480.8, 2.4, .45, 2.6, gran)
  stair(-79.4, -73.8, 479.6, 482.0)
  b.block((P.xs - 1.2 + -68.3) / 2, y - .45, (z0 + 482.0) / 2, -68.3 - (P.xs - 1.2), .45, 482.0 - z0, gran)   // rellano inferior sur
  rail(P.xs - 1.2, z0 - .1, -68.4, z0 - .1, y, y)
  rail(P.xs - 1.2, z0 - .1, P.xs - 1.2, 482.0, y, y)
  // Rellano inferior norte y escalera que sube hasta el paseo de la Ribeira (z ≈ 487,5).
  b.block((-60.2 + P.xn + 1.2) / 2, y - .45, (z0 + 481.4) / 2, P.xn + 1.2 + 60.2, .45, 481.4 - z0, gran)
  rail(-60.1, z0 - .1, P.xn + 1.2, z0 - .1, y, y)
  stair(-49.0, -54.6, 479.4, 481.4)
  b.block(-48.2, -.45, 483.8, 2.0, .45, 7.6, gran)               // pasarela hasta el muelle norte
  rail(-47.2, 480.0, -47.2, 487.6, 0, 0)
  rail(-49.2, 481.6, -49.2, 487.6, 0, 0)
  // Sombra del intradós: banda oscura en las bocas para leer el hueco desde la cámara isométrica.
  for (const x of [-68.25, -60.25]) b.block(x, y + .01, P.zc, .08, .01, P.ancho - .3, dark)
}

// Parque infantil de la Misericordia, detrás de la capilla (foto de Enrique Hernández, julio de 2019,
// y ficha de Google Maps «Parque de la Misericordia, parque infantil»). Elementos documentados: torre
// doble de madera con tejadillos piramidales, tobogán amarillo, pasarela, caseta con tejado, columpio
// de pórtico, mesa de merendero, gran abeto, talud con muro de mampostería y cartel amarillo.
// Posiciones: el punto de Google (−28,9; −31,4) cae sobre el cierre y un árbol existentes; el conjunto
// se desplaza 7 m hacia el césped abierto. Disposición relativa según la foto.
export const PARQUE = { x: -23.6, z: -26.0, a: -.35 }
export function parque(b) {
  const { x: X, z: Z, a } = PARQUE, c = Math.cos(a), s = Math.sin(a)
  const P = (u, v) => [X + c * u - s * v, Z + s * u + c * v]
  const B = (u, y, v, w, h, d, k, r = 0) => { const [x, z] = P(u, v); b.block(x, y, z, w, h, d, k, a + r) }
  const T = (p, q, r, k) => b.tri(...[p, q, r].map(([u, y, v]) => { const [x, z] = P(u, v); return [x, y, z] }), k)
  const wood = 0x8a6440, wood2 = 0x6f4f33, roofW = 0x7b5a3a, yellow = 0xf2c230, sand = 0xcbb68c, rope = 0xb59a6b
  // Superficies de arena bajo los juegos.
  B(0, .02, 0, 9.5, .05, 4.6, sand); B(-7.2, .02, .4, 4.4, .05, 3.4, sand)
  // Torre doble: plataformas a 1,25 m, pies derechos, barandillas y tejadillos piramidales.
  const tower = (u, v) => {
    for (const du of [-.75, .75]) for (const dv of [-.75, .75]) B(u + du, 0, v + dv, .12, 2.6, .12, wood2)
    B(u, 1.2, v, 1.7, .1, 1.7, wood)
    for (const dv of [-.78, .78]) B(u, 1.3, v + dv, 1.6, .55, .05, wood)
    const y = 2.6, h = 1.0, r = .95
    T([u - r, y, v - r], [u + r, y, v - r], [u, y + h, v], roofW); T([u + r, y, v - r], [u + r, y, v + r], [u, y + h, v], roofW)
    T([u + r, y, v + r], [u - r, y, v + r], [u, y + h, v], roofW); T([u - r, y, v + r], [u - r, y, v - r], [u, y + h, v], roofW)
    B(u, y + h, v, .06, .35, .06, wood2)
  }
  tower(-1.6, 0); tower(2.0, 0)
  // pasarela colgante entre torres
  for (let i = 0; i < 7; i++) B(-.75 + i * .25, 1.15 - .12 * Math.sin(i / 6 * Math.PI), 0, .2, .05, 1.0, wood)
  for (const dv of [-.5, .5]) B(.2, 1.85, dv, 2.0, .03, .03, rope)
  // tobogán amarillo desde la torre este
  for (let i = 0; i < 8; i++) {
    const t = i / 8
    B(2.0 + .9 + t * 2.6, 1.2 - t * 1.05, 0, .36, .06, .62, yellow, 0)
    for (const dv of [-.32, .32]) B(2.0 + .9 + t * 2.6, 1.26 - t * 1.05, dv, .36, .16, .05, yellow)
  }
  // escalera y rampa de trepa en la torre oeste
  for (let i = 0; i < 5; i++) B(-2.6 - i * .22, .25 + i * .24, 0, .12, .04, .7, wood)
  // Caseta con tejado a cuatro aguas (a la derecha de la torre en la foto).
  {
    const u = 0, v = 3.6
    for (const du of [-.8, .8]) for (const dv of [-.8, .8]) B(u + du, 0, v + dv, .1, 1.7, .1, wood2)
    B(u, .1, v - .82, 1.6, .9, .06, wood); B(u - .82, .1, v, .06, .9, 1.6, wood)
    const y = 1.7
    T([u - 1.05, y, v - 1.05], [u + 1.05, y, v - 1.05], [u, y + .8, v], roofW); T([u + 1.05, y, v - 1.05], [u + 1.05, y, v + 1.05], [u, y + .8, v], 0x6c4f33)
    T([u + 1.05, y, v + 1.05], [u - 1.05, y, v + 1.05], [u, y + .8, v], roofW); T([u - 1.05, y, v + 1.05], [u - 1.05, y, v - 1.05], [u, y + .8, v], 0x6c4f33)
  }
  // Columpio de pórtico de madera con dos asientos.
  {
    const u = -7.2, v = .4, L = 3.4, y = 2.35
    for (const dv of [-L / 2, L / 2]) for (const du of [-.7, .7]) {
      const [x0, z0] = P(u + du, v + dv), [x1, z1] = P(u, v + dv)
      const n = 6
      for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.block(x0 + (x1 - x0) * t, y * i / n, z0 + (z1 - z0) * t, .12, y / n + .02, .12, wood2, a) }
    }
    B(u, y, v, .14, .14, L + .2, wood)
    for (const dv of [-.7, .7]) {
      for (const dd of [-.2, .2]) B(u, .45, v + dv + dd, .02, y - .45, .02, 0x60666a)
      B(u, .42, v + dv, .25, .05, .48, 0x2f3a44)
    }
  }
  // Mesa de merendero.
  {
    const u = 5.5, v = 5.2
    B(u, .72, v, .8, .05, 1.9, wood)
    for (const du of [-.62, .62]) B(u + du, .42, v, .28, .04, 1.9, wood)
    for (const dv of [-.7, .7]) for (const du of [-.3, .3]) B(u + du, 0, v + dv, .08, .72, .08, wood2, du * 2)
  }
  // Gran abeto a la izquierda de los juegos.
  {
    const [x, z] = P(-5.6, -6.6)
    b.block(x, 0, z, .45, 2.2, .45, 0x4b3a2c)
    for (let i = 0; i < 6; i++) {
      const y0 = 1.4 + i * 1.35, r = 2.6 - i * .38, h = 1.9
      for (let k = 0; k < 8; k++) {
        const t0 = k * Math.PI / 4, t1 = (k + 1) * Math.PI / 4
        b.tri([x + r * Math.cos(t0), y0, z + r * Math.sin(t0)], [x + r * Math.cos(t1), y0, z + r * Math.sin(t1)], [x, y0 + h, z], k % 2 ? 0x2f4a2e : 0x375636)
      }
    }
  }
  // Talud con muro bajo de mampostería al fondo y cartel amarillo.
  for (let i = 0; i < 14; i++) B(-6 + i * 1.1, 0, -4.4 - .04 * i, 1.12, .7 + .12 * Math.sin(i * 1.7), .5, [0x8d8474, 0x9a917f, 0x7f7667][i % 3])
  B(8.2, 0, -2.2, .06, 1.0, .06, 0x55595c); B(8.2, 1.0, -2.2, .5, .6, .04, yellow)
}
