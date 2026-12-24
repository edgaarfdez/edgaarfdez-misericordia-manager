// Operación Viveiro Altimetría · núcleo del sistema global de alturas.
// Sin dependencias de three ni del navegador: lo usan el juego (altimetria.js), las pruebas y los
// scripts de validación de Node, de modo que la altura consultada y la altura dibujada coinciden.
//
// Marcos de referencia (únicos para todo el proyecto):
//   UTM   ETRS89 / UTM 29N (EPSG:25829), alturas ortométricas del MDT del IGN.
//   juego x = .362*dE + .93218*dN ; z = .93218*dE - .362*dN ; dE = E - 612721.259 ; dN = N - 4835578.943
//   y_juego = altitud - Y0, con Y0 = 4.37 m: la lámina de agua del juego (y = -4.37) es el nivel medio del mar.
//   Blender: X = x, Y = -z, Z = y (conversión glTF habitual, sin cambio de escala). Escala 1:1 en planta y en alzado.
//   "modelo" = geometría tal como la generan los módulos con la rasante histórica H(z) de urban.js;
//   "mundo"  = modelo + corrección(x, z), donde corrección = suelo(x, z) - H(z).

export const E_ORIGEN = 612721.259, N_ORIGEN = 4835578.943
export const PASO_RED = 3                       // paso de la red triangulada del terreno dibujado (m de juego)
export const BLOQUE = 4                         // bloques de 4 x 4 celdas (12 m): se simplifican si el terreno es plano
export const TOL_BLOQUE = .10                   // desviación máxima (m) admitida al simplificar un bloque
export const AGUA = -4.3                        // por debajo de esta cota de modelo nada se desplaza (agua, lecho, mareas)
export const Hmodelo = (z) => Math.max(0, z - 540) * 0.08   // rasante histórica (idéntica a H de urban.js)

export function aUTM(x, z) {
  const de = .362 * x + .93218 * z, dn = .93218 * x - .362 * z
  return [de + E_ORIGEN, dn + N_ORIGEN]
}
export function aJuego(E, N) {
  const de = E - E_ORIGEN, dn = N - N_ORIGEN
  return [.362 * de + .93218 * dn, .93218 * de - .362 * dn]
}

export function crearAltimetria(bytes, meta, unzlib) {
  const raw = unzlib(bytes)
  const d = new Int16Array(raw.buffer, raw.byteOffset, raw.byteLength >> 1)
  const { ancho: W, alto: R, paso: P, Y0 } = meta, [E0, N1] = meta.origen
  const h = new Float32Array(W * R)
  for (let r = 0; r < R; r++) {
    let acc = 0
    for (let c = 0; c < W; c++) { acc = (acc + d[r * W + c]) << 16 >> 16; h[r * W + c] = acc / 100 }
  }
  // Altitud ortométrica en un punto UTM: bilineal sobre la rejilla de 1 m (centros de celda).
  function altitudUTM(E, N) {
    let c = (E - E0) / P - .5, r = (N1 - N) / P - .5
    c = Math.min(W - 1.001, Math.max(0, c)); r = Math.min(R - 1.001, Math.max(0, r))
    const c0 = c | 0, r0 = r | 0, fc = c - c0, fr = r - r0, i = r0 * W + c0
    return (h[i] * (1 - fc) + h[i + 1] * fc) * (1 - fr) + (h[i + W] * (1 - fc) + h[i + W + 1] * fc) * fr
  }
  const altitud = (x, z) => altitudUTM(...aUTM(x, z))

  // Red triangulada del terreno dibujado: nodos cada PASO_RED en x y z, diagonal u + v = 1.
  // Todas las capas del suelo (tierra, aceras, calzadas, plazas) se recortan contra esta red, de modo
  // que comparten exactamente la misma superficie y ninguna atraviesa a otra.
  const X0 = -624, Z0 = -204, NX = 389, NZ = 401, PR = PASO_RED, LB = PR * BLOQUE
  const nodo = new Float32Array(NX * NZ)
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) nodo[j * NX + i] = altitud(X0 + i * PR, Z0 + j * PR) - Y0
  // Simplificación adaptativa: un bloque de 12 m es "llano" si sus 25 nodos se apartan menos de TOL_BLOQUE del
  // plano a trozos de sus cuatro esquinas. En los bordes entre bloques llanos y detallados, los nodos intermedios
  // se ajustan a la recta del bloque llano para que no haya grietas. La red así definida es la superficie única.
  const BX = (NX - 1) / BLOQUE, BZ = (NZ - 1) / BLOQUE, llano = new Uint8Array(BX * BZ)
  const N = (i, j) => nodo[j * NX + i]
  function planoBloque(I, J, a, b) {            // a, b en [0, 1] dentro del bloque
    const i = I * BLOQUE, j = J * BLOQUE, p00 = N(i, j), p10 = N(i + BLOQUE, j), p01 = N(i, j + BLOQUE), p11 = N(i + BLOQUE, j + BLOQUE)
    return a + b <= 1 ? p00 + (p10 - p00) * a + (p01 - p00) * b : p11 + (p01 - p11) * (1 - a) + (p10 - p11) * (1 - b)
  }
  for (let J = 0; J < BZ; J++) for (let I = 0; I < BX; I++) {
    let ok = true
    for (let dj = 0; dj <= BLOQUE && ok; dj++) for (let di = 0; di <= BLOQUE && ok; di++)
      if (Math.abs(N(I * BLOQUE + di, J * BLOQUE + dj) - planoBloque(I, J, di / BLOQUE, dj / BLOQUE)) > TOL_BLOQUE) ok = false
    llano[J * BX + I] = ok ? 1 : 0
  }
  for (let J = 0; J < BZ; J++) for (let I = 0; I < BX; I++) {
    if (!llano[J * BX + I]) continue
    const i = I * BLOQUE, j = J * BLOQUE
    for (let k = 1; k < BLOQUE; k++) {         // aristas del bloque llano: nodos intermedios sobre la recta
      nodo[j * NX + i + k] = N(i, j) + (N(i + BLOQUE, j) - N(i, j)) * k / BLOQUE
      nodo[(j + BLOQUE) * NX + i + k] = N(i, j + BLOQUE) + (N(i + BLOQUE, j + BLOQUE) - N(i, j + BLOQUE)) * k / BLOQUE
      nodo[(j + k) * NX + i] = N(i, j) + (N(i, j + BLOQUE) - N(i, j)) * k / BLOQUE
      nodo[(j + k) * NX + i + BLOQUE] = N(i + BLOQUE, j) + (N(i + BLOQUE, j + BLOQUE) - N(i + BLOQUE, j)) * k / BLOQUE
    }
  }
  function esLlano(x, z) {
    const I = Math.floor((x - X0) / LB), J = Math.floor((z - Z0) / LB)
    return I >= 0 && J >= 0 && I < BX && J < BZ && llano[J * BX + I] === 1
  }
  function suelo(x, z) {                        // y de juego del terreno dibujado
    let u = (x - X0) / PR, v = (z - Z0) / PR
    u = Math.min(NX - 1.0001, Math.max(0, u)); v = Math.min(NZ - 1.0001, Math.max(0, v))
    const I = Math.floor(u / BLOQUE), J = Math.floor(v / BLOQUE)
    if (llano[J * BX + I]) return planoBloque(I, J, u / BLOQUE - I, v / BLOQUE - J)
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i
    const p00 = nodo[k], p10 = nodo[k + 1], p01 = nodo[k + NX], p11 = nodo[k + NX + 1]
    return a + b <= 1 ? p00 + (p10 - p00) * a + (p01 - p00) * b : p11 + (p01 - p11) * (1 - a) + (p10 - p11) * (1 - b)
  }
  const correccion = (x, z) => suelo(x, z) - Hmodelo(z)
  function pendiente(x, z, r = 2) {             // pendiente local (tanto por uno) y dirección de máxima pendiente
    const gx = (suelo(x + r, z) - suelo(x - r, z)) / (2 * r), gz = (suelo(x, z + r) - suelo(x, z - r)) / (2 * r)
    return { valor: Math.hypot(gx, gz), gx, gz }
  }
  function perfil(a, b, paso = 1) {             // perfil longitudinal entre dos puntos de juego
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / paso)), pts = []
    for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; pts.push([t * L, suelo(x, z)]) }
    let sube = 0, baja = 0, max = 0
    for (let i = 1; i < pts.length; i++) { const dy = pts[i][1] - pts[i - 1][1]; if (dy > 0) sube += dy; else baja -= dy; max = Math.max(max, Math.abs(dy) / (pts[i][0] - pts[i - 1][0] || 1)) }
    return { L, desnivel: pts[n][1] - pts[0][1], sube, baja, media: L ? (pts[n][1] - pts[0][1]) / L : 0, maxima: max, puntos: pts }
  }
  function apoyo(poly, modo = 'min') {          // cota de asiento de un cuerpo rígido sobre su huella
    const v = []
    for (let i = 0; i < poly.length; i++) {
      const [x, z] = poly[i], [u, w] = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(u - x, w - z) / 2))
      for (let k = 0; k < n; k++) v.push(suelo(x + (u - x) * k / n, z + (w - z) * k / n))
    }
    if (!v.length) return 0
    if (modo === 'max') return Math.max(...v)
    if (modo === 'media') return v.reduce((s, q) => s + q, 0) / v.length
    return Math.min(...v)
  }
  return { altitud, altitudUTM, suelo, esLlano, correccion, pendiente, perfil, apoyo, Y0, red: { X0, Z0, NX, NZ, paso: PASO_RED, bloque: LB, llanos: llano.reduce((s, v) => s + v, 0), bloques: llano.length }, meta }
}

// ---------------------------------------------------------------------------------------------------
// Teselado y desplazamiento de mallas de triángulos sueltos (formato de batch(): x,y,z por vértice).
// anc[v] = NaN -> el vértice se desplaza con la corrección local (suelo, calzadas, muros lineales);
// anc[v] = valor -> cuerpo rígido: se suma ese valor constante (edificios, monumentos, puente, mobiliario).
// En los cuerpos rígidos, los vértices de muros que estaban a la rasante del modelo bajan hasta el
// terreno si este queda por debajo (cimentación visible), sin inclinar ni escalar el edificio.
// huecos: rectángulos [x0, x1, z0, z1] en planta donde se retira el suelo de modelo entre y = -3.2 e y = 0.45
// (rebajes del paso inferior): se recortan geométricamente, de modo que tampoco interceptan rayos ni colisiones.
export function desplazar(pos, rgb, anc, A, huecos = []) {
  const P = [], C = [], L = PASO_RED, { correccion, suelo } = A
  const push = (p, c) => { P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]) }
  const col = (i) => [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]]
  const libre = (p) => p[1] <= AGUA ? p : [p[0], p[1] + correccion(p[0], p[2]), p[2]]
  for (let t = 0; t < pos.length / 9; t++) {
    const k = anc[3 * t], o = 9 * t
    const ax = pos[o], ay = pos[o + 1], az = pos[o + 2], bx = pos[o + 3], by = pos[o + 4], bz = pos[o + 5], cx = pos[o + 6], cy = pos[o + 7], cz = pos[o + 8]
    const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay)
    const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az)
    const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    const nl = Math.hypot(nx, ny, nz) || 1, plano = Math.abs(ny) / nl > .35
    if (!Number.isNaN(k)) {                                   // cuerpo rígido (casi toda la ciudad): sin objetos temporales
      // cimentación: solo en paramentos que atraviesan la rasante del modelo (no en obras enterradas: túneles)
      const muro = !plano && (ay > Hmodelo(az) + .02 || by > Hmodelo(bz) + .02 || cy > Hmodelo(cz) + .02)
      for (let i = o; i < o + 9; i += 3) {
        const x = pos[i], y0 = pos[i + 1], z = pos[i + 2]
        let y = y0 <= AGUA ? y0 : y0 + k
        if (muro && y0 > AGUA && y0 <= Hmodelo(z) + .02) y = Math.min(y, suelo(x, z) + y0 - Hmodelo(z))
        P.push(x, y, z); C.push(rgb[i], rgb[i + 1], rgb[i + 2])
      }
      continue
    }
    const a = [ax, ay, az], b = [bx, by, bz], c = [cx, cy, cz], ca = col(3 * t), cb = col(3 * t + 1), cc = col(3 * t + 2)
    if (a[1] <= AGUA && b[1] <= AGUA && c[1] <= AGUA) { push(a, ca); push(b, cb); push(c, cc); continue }
    const enHueco = huecos.length && [a, b, c].every(p => p[1] > -3.2 && p[1] < .45)
    if (plano) { recortar(a, b, c, ca, L, enHueco ? (p, q) => acumular(p, q) : push, libre, suelo, A.esLlano); if (enHueco) vaciar(huecos, push); continue }
    if (enHueco) { const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3; if (huecos.some(([x0, x1, z0, z1]) => cx > x0 && cx < x1 && cz > z0 && cz < z1)) continue }
    // Paramentos y piezas verticales: se parten las aristas largas en planta y se desplaza cada vértice.
    const cola = [[a, b, c]]
    while (cola.length) {
      const [p, q, r] = cola.pop()
      const d = [[p, q, Math.hypot(p[0] - q[0], p[2] - q[2])], [q, r, Math.hypot(q[0] - r[0], q[2] - r[2])], [r, p, Math.hypot(r[0] - p[0], r[2] - p[2])]]
      let m = 0; if (d[1][2] > d[m][2]) m = 1; if (d[2][2] > d[m][2]) m = 2
      if (d[m][2] > L) {
        const [u, v] = d[m], w = [p, q, r][(m + 2) % 3], mid = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2]
        cola.push([u, mid, w], [mid, v, w])
      } else { push(libre(p), ca); push(libre(q), ca); push(libre(r), ca) }
    }
  }
  return { pos: P, rgb: C }
}

// Trozos pendientes de recortar contra los huecos (se acumulan de tres en tres vértices).
let pendientes = []
function acumular(p, c) { pendientes.push([p, c]) }
function vaciar(huecos, push) {
  const lista = pendientes; pendientes = []
  for (let k = 0; k < lista.length; k += 3) {
    let trozos = [lista.slice(k, k + 3).map(([p]) => p)], color = lista[k][1]
    for (const [x0, x1, z0, z1] of huecos) {
      const fuera = []
      for (const t of trozos) {
        const xs = t.map(p => p[0]), zs = t.map(p => p[2])
        if (Math.max(...xs) <= x0 || Math.min(...xs) >= x1 || Math.max(...zs) <= z0 || Math.min(...zs) >= z1) { fuera.push(t); continue }
        for (const planos of [[[-1, 0, x0]], [[1, 0, -x1]], [[1, 0, -x0], [-1, 0, x1], [0, -1, z0]], [[1, 0, -x0], [-1, 0, x1], [0, 1, -z1]]]) {
          let q = t
          for (const [A, B, C] of planos) q = cortar3(q, A, B, C)
          for (let i = 1; i + 1 < q.length; i++) fuera.push([q[0], q[i], q[i + 1]])
        }
      }
      trozos = fuera
    }
    for (const t of trozos) {
      const ar = (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]) - (t[1][2] - t[0][2]) * (t[2][0] - t[0][0])
      if (Math.abs(ar) > 1e-8) for (const p of t) push(p, color)
    }
  }
}
function cortar3(p, A, B, C) {                     // recorte de un polígono 3D por el semiplano A x + B z + C >= 0
  const out = [], n = p.length
  for (let k = 0; k < n; k++) {
    const P = p[k], Q = p[(k + 1) % n], fp = A * P[0] + B * P[2] + C, fq = A * Q[0] + B * Q[2] + C
    if (fp >= 0) out.push(P)
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, P[2] + (Q[2] - P[2]) * t]) }
  }
  return out
}

// Recorta un triángulo (casi) horizontal contra la red del terreno y emite los trozos desplazados.
// Optimización: si el terreno es plano bajo el triángulo (todos los nodos de la red a menos de 1,5 cm del plano que
// pasa por sus tres vértices) no hace falta trocearlo; así las llanuras de la ribera conservan triángulos grandes.
const TOL_PLANO = .015
function recortar(a, b, c, color, L, push, libre, suelo, esLlano) {
  // Plano original: y = y(x,z) por baricéntricas (los trozos conservan exactamente la cota del modelo).
  const det = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
  if (Math.abs(det) < 1e-9) return
  const yAt = (x, z) => {
    const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / det
    const l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det
    return l1 * a[1] + l2 * b[1] + (1 - l1 - l2) * c[1]
  }
  const xs = [a[0], b[0], c[0]], zs = [a[2], b[2], c[2]]
  const i0 = Math.floor(Math.min(...xs) / L), i1 = Math.floor(Math.max(...xs) / L)
  const j0 = Math.floor(Math.min(...zs) / L), j1 = Math.floor(Math.max(...zs) / L)
  const tri = [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]]]
  if (i1 - i0 + j1 - j0 > 1) {
    const sa = suelo(a[0], a[2]), sb = suelo(b[0], b[2]), sc = suelo(c[0], c[2])
    let ok = true
    for (let i = i0; i <= i1 + 1 && ok; i++) for (let j = j0; j <= j1 + 1 && ok; j++) {
      const x = i * L, z = j * L
      const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / det, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det
      // todos los nodos de las celdas que toca (también los de fuera): cota segura entre nodos
      if (Math.abs(l1 * sa + l2 * sb + (1 - l1 - l2) * sc - suelo(x, z)) > TOL_PLANO) ok = false
    }
    if (ok) { push(libre(a), color); push(libre(b), color); push(libre(c), color); return }
  }
  for (let I = Math.floor(i0 / BLOQUE); I <= Math.floor(i1 / BLOQUE); I++) for (let J = Math.floor(j0 / BLOQUE); J <= Math.floor(j1 / BLOQUE); J++) {
    if (esLlano((I + .5) * L * BLOQUE, (J + .5) * L * BLOQUE)) { for (const s of [0, 1]) emitir(clip(tri, I, J, L * BLOQUE, s), yAt, color, push, libre); continue }
    for (let i = Math.max(i0, I * BLOQUE); i <= Math.min(i1, I * BLOQUE + BLOQUE - 1); i++) for (let j = Math.max(j0, J * BLOQUE); j <= Math.min(j1, J * BLOQUE + BLOQUE - 1); j++)
      for (const s of [0, 1]) emitir(clip(tri, i, j, L, s), yAt, color, push, libre)
  }
}
// Intersección del triángulo con el semitriángulo s de la celda (i, j). La red está anclada en múltiplos de L
// a partir de (X0, Z0) = (-624, -204), múltiplos de 12: la diagonal es u + v = 1 con u, v locales (celda o bloque).
function clip(poly, i, j, L, s) {
  const x0 = i * L, z0 = j * L
  const planos = s === 0
    ? [[1, 0, -x0], [0, 1, -z0], [-1, -1, x0 + z0 + L]]            // u >= 0, v >= 0, u + v <= 1
    : [[-1, 0, x0 + L], [0, -1, z0 + L], [1, 1, -(x0 + z0 + L)]]    // u <= 1, v <= 1, u + v >= 1
  let p = poly
  for (const [A, B, Cc] of planos) {
    const out = [], n = p.length
    if (!n) break
    for (let k = 0; k < n; k++) {
      const P = p[k], Q = p[(k + 1) % n], fp = A * P[0] + B * P[1] + Cc, fq = A * Q[0] + B * Q[1] + Cc
      if (fp >= 0) out.push(P)
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]) }
    }
    p = out
  }
  return p
}
function emitir(p, yAt, color, push, libre) {
  if (p.length < 3) return
  const v = p.map(([x, z]) => libre([x, yAt(x, z), z]))
  for (let k = 1; k + 1 < v.length; k++) {
    const A = v[0], B = v[k], Cc = v[k + 1]
    if (Math.abs((B[0] - A[0]) * (Cc[2] - A[2]) - (B[2] - A[2]) * (Cc[0] - A[0])) < 1e-7) continue
    push(A, color); push(B, color); push(Cc, color)
  }
}
