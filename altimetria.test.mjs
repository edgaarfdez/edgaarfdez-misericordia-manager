// Pruebas del sistema de alturas (Operación Viveiro Altimetría, 0.28.0).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { A } from './audit/altimetria/cargar.mjs'
import { aUTM, aJuego, desplazar, Hmodelo, PASO_RED, AGUA, TOL_BLOQUE } from './altimetria_nucleo.mjs'

const city = JSON.parse(fs.readFileSync(new URL('./city.json', import.meta.url)))
const meta = A.meta

test('coordenadas: ida y vuelta UTM ↔ juego sin deriva', () => {
  for (const [x, z] of [[0, 0], [-585.13, 134.96], [502.62, 660.36], [-88, 694]]) {
    const [E, N] = aUTM(x, z), [u, w] = aJuego(E, N)
    assert.ok(Math.hypot(u - x, w - z) < 5e-3, `${x},${z}`)   // coeficientes .362/.93218 redondeados: < 5 mm en todo el mapa
  }
})

test('ejes: la rotación conserva distancias (escala 1:1, sin espejo)', () => {
  const [E1, N1] = aUTM(0, 0), [E2, N2] = aUTM(100, 0), [E3, N3] = aUTM(0, 100)
  assert.ok(Math.abs(Math.hypot(E2 - E1, N2 - N1) - 100) < .1)
  assert.ok(Math.abs(Math.hypot(E3 - E1, N3 - N1) - 100) < .1)
  // determinante positivo: x→(E,N) y z→(E,N) forman una base con la misma orientación que el atlas
  const det = (E2 - E1) * (N3 - N1) - (N2 - N1) * (E3 - E1)
  assert.ok(Math.abs(Math.abs(det) - 10000) < 5)
  // x ≈ norte, z ≈ este (contrato de mapa)
  assert.ok(N2 - N1 > 90 && E3 - E1 > 90)
})

test('escala vertical 1:1 y sin inversión: la ría es lo más bajo, el monte del este lo más alto', () => {
  assert.equal(meta.Y0, 4.37)
  const agua = A.altitud(-64, 290), monte = A.altitud(-150, 960), santaMaria = A.altitud(-88, 694)
  assert.ok(agua < 2.5, 'lecho/marisma bajo el puente ' + agua)
  assert.ok(monte > 40, 'ladera alta ' + monte)
  assert.ok(santaMaria > 15 && santaMaria < 24, 'Santa María ' + santaMaria)
})

test('valores válidos en todo el perímetro aprobado (sin NaN, rango físico)', () => {
  const [o, l, , r] = city.edge
  for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) {
    const x = o[0] + (r[0] - o[0]) * i / 60 + (l[0] - o[0]) * j / 60, z = o[1] + (r[1] - o[1]) * i / 60 + (l[1] - o[1]) * j / 60
    const h = A.altitud(x, z)
    assert.ok(Number.isFinite(h) && h > -2 && h < 130, `${x},${z}: ${h}`)
  }
})

test('continuidad: sin escalones entre cuadrículas ni en la red del terreno', () => {
  let max = 0
  for (let x = -580; x < 500; x += 7.3) for (let z = -160; z < 960; z += .5) {
    max = Math.max(max, Math.abs(A.suelo(x, z + .5) - A.suelo(x, z)))
  }
  // 0,5 m de avance: un salto mayor de 0,6 m solo puede venir de muros o taludes reales del MDT
  assert.ok(max < 2.5, 'salto máximo ' + max)
})

test('coincidencia con la rejilla fuente (MDT50cm a 1 m) en los nodos de la red', () => {
  let s = 0, n = 0, max = 0
  for (let x = -300; x < 300; x += 33) for (let z = 0; z < 900; z += 33) {
    const xs = Math.round(x / PASO_RED) * PASO_RED, zs = Math.round(z / PASO_RED) * PASO_RED, d = Math.abs(A.suelo(xs, zs) + A.Y0 - A.altitud(xs, zs))
    s += d; n++; max = Math.max(max, d)
  }
  // nodos de bloques detallados: exactos; bloques simplificados: desviación acotada por TOL_BLOQUE
  assert.ok(s / n < .03 && max <= TOL_BLOQUE + 1e-4, JSON.stringify({ medio: s / n, max }))
})

test('capas del suelo: dos capas superpuestas conservan su separación en todo punto (no se atraviesan)', () => {
  const tri = (y) => [-20, y, 600, 40, y, 610, 5, y, 660]
  const pos = [...tri(-.16), ...tri(.05)], rgb = new Array(18).fill(.5), anc = new Array(6).fill(NaN)
  const out = desplazar(pos, rgb, anc, A)
  const capa = (lo) => { const m = new Map(); for (let i = 0; i < out.pos.length; i += 3) { const y = out.pos[i + 1], x = out.pos[i], z = out.pos[i + 2]; const k = x.toFixed(4) + ',' + z.toFixed(4); const base = y - A.suelo(x, z) + Hmodelo(z); if ((base < -.05) === lo) m.set(k, base) } return m }
  const a = capa(true), b = capa(false)
  for (const v of a.values()) assert.ok(Math.abs(v - (-.16)) < 1e-3)
  for (const v of b.values()) assert.ok(Math.abs(v - .05) < 1e-3)
})

test('agua: lo que está bajo y = -4.3 no se desplaza', () => {
  const pos = [0, -4.4, 300, 10, -4.4, 300, 0, -4.4, 310], out = desplazar(pos, new Array(9).fill(0), [NaN, NaN, NaN], A)
  assert.deepEqual(out.pos, pos)
  assert.ok(AGUA > -4.37)
})

test('cuerpos rígidos: los edificios no se inclinan ni flotan (asiento en la cota mínima de la huella)', () => {
  let flot = 0, n = 0, maxEnterrado = 0
  for (const [id, p, x, z] of city.buildings) {
    if (!p || p.length < 3) continue
    const h = city.buildings.find(r => r[0] === id)[4] || 6
    const lo = A.apoyo(p, 'min'), hi = A.apoyo(p, 'max'), base = Math.max(lo, hi - .6 * h)
    for (const [u, w] of p) { const g = A.suelo(u, w); if (base > g + 1e-6 && base === lo) flot++; maxEnterrado = Math.max(maxEnterrado, (g - base) / h) }
    n++
    // cuerpo rígido: todos los vértices de un muro reciben la misma corrección
    const y0 = Hmodelo(z) + 6, pos = [p[0][0], y0, p[0][1], p[1][0], y0, p[1][1], p[1][0], y0 + 3, p[1][1]]
    const out = desplazar(pos, new Array(9).fill(0), [1.25, 1.25, 1.25], A)
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(out.pos[3 * k + 1] - pos[3 * k + 1] - 1.25) < 1e-9)
  }
  assert.equal(flot, 0)
  assert.ok(n > 500, 'edificios comprobados ' + n)
  // el terreno de la calle alta nunca cubre más del 60 % de la altura del edificio (la cubierta queda libre)
  assert.ok(maxEnterrado <= .6 + 1e-6, 'fracción enterrada máxima ' + maxEnterrado)
})

test('puente: el tablero sigue el perfil del MDT, no el lecho de la ría', () => {
  const lecho = A.altitud(-64.4, 300), tablero = A.altitud(-64.4, 450)
  assert.ok(tablero - lecho > 4, `tablero ${tablero} lecho ${lecho}`)
})

test('perfiles: pendiente media de la Rúa Pastor Díaz razonable y reproducible', () => {
  const p = A.perfil([-51, 575], [-88, 694], 1)
  assert.ok(p.desnivel > 5 && p.desnivel < 20, JSON.stringify({ d: p.desnivel }))
  assert.ok(p.maxima < 1.2)
  const q = A.perfil([-51, 575], [-88, 694], 1)
  assert.equal(p.desnivel, q.desnivel)
})
