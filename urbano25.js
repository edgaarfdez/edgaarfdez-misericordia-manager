// Correcciones urbanas de la 0.25.0. Coordenadas del juego (x ≈ norte, z ≈ este), suelo H(z).
//  · Cierre del CEIP Lois Tobío junto a Cruz Roja: murete de ladrillo rojo con pilares de ladrillo
//    y paneles de malla electrosoldada galvanizada; portón rojo de dos hojas frente a la entrada.
//    Street View, julio de 2026 (paseo do Enxeñeiro Martín Ledesma). Trazado: vértices leídos en la
//    ortofoto de Google (Airbus/Maxar 2026) y convertidos a EPSG:25829. Ver LEEME-0250.md.
//  · Muro de la Porta do Valado: lienzo de mampostería adosado a la torre, con plataforma y
//    barandilla de acceso a la puerta alta (foto de Fernando Patacona, marzo de 2026). Sustituye a la
//    casita genérica que el generador levantaba sobre la huella OSM 187975700.
import {balaustrada} from './real/kit40'
import {ingletes} from './litoral368.mjs'
import { correccion, anclaPuente, registrarPlataforma } from './altimetria'
const brick = 0x8f4b38, brick2 = 0x9c5641, coping = 0xb9b2a6, zinc = 0x9aa2a4, zinc2 = 0x838b8e,
  gateRed = 0xb3262a, rubble = [0x8d8272, 0x9a8e7c, 0x7f7465, 0xa49884, 0x877b6b], rail = 0x7d8386

// Vértices del cierre (sentido: norte del paseo → esquina de Cruz Roja → poniente).
export const COLEGIO = {
  // 0.25.0b: el recinto llega a la acera de la LU-540 (Street View, agosto de 2026: murete de hormigón y
  // malla verde), de modo que la cuña de césped con la palmera queda dentro del colegio.
  tramos: [[50.2, 152.66], [4.86, 197.37], [-5.13, 172.01], [-31.56, 181.82], [-38.6, 183.6], [-31.9, 150.5], [-27.0, 131.0], [-23.0, 113.5]],
  verde: 3,   // desde este tramo, cierre de hormigón y malla verde
  porton: { tramo: 0, t: .355, ancho: 3.3 },
}

function seg(b, H, ax, az, bx, bz, gate, verde = false, enlace = false) {
  const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax), dx = (bx - ax) / L, dz = (bz - az) / L
  const at = s => [ax + dx * s, az + dz * s]
  const y = s => H(at(s)[1])
  // Ajustar las juntas al hueco exacto del portón.
  if(gate){
    const l=at(gate[0]),r=at(gate[1])
    seg(b,H,ax,az,...l,null,verde,enlace)
    seg(b,H,...r,bx,bz,null,verde,true)
  }
  const n = gate?0:Math.max(1, Math.round(L / 2.6)), step = L / (n||1)
  for (let i = 0; i < n; i++) {
    const s0 = i * step, s1 = s0 + step, sm = (s0 + s1) / 2
    if (gate && sm > gate[0] - .2 && sm < gate[1] + .2) continue
    const [x, z] = at(sm), y0 = y(sm)
    if (verde) { b.block(x, y0 - .3, z, step, .8, .22, 0xa7a59c, a); b.block(x, y0 + .5, z, step + .02, .04, .26, 0xb9b7ae, a) }
    else {
    b.block(x, y0 - .3, z, step, .9, .26, brick, a)                   // murete de ladrillo
    b.block(x, y0 + .6, z, step + .02, .07, .32, coping, a)           // albardilla
    }
    // panel de malla: marco y varillas
    const margen = verde ? .035 : .21, w = step - 2*margen, m1 = verde ? 0x3e6a4c : zinc, m2 = verde ? 0x4a7656 : zinc2, yb = verde ? .55 : .7
    b.block(x, y0 + yb, z, w, .05, .05, m1, a)
    b.block(x, y0 + 1.86, z, w, .05, .05, m1, a)
    b.block(x, y0 + 1.28, z, w, .03, .04, m2, a)
    for (let k = 1; k < Math.round(w / .2); k++) {
      const [px, pz] = at(s0 + margen + k * w / Math.round(w / .2))
      b.block(px, y0 + yb, pz, .022, 1.86 - yb, .022, m2, a)
    }
  }
  // pilares de ladrillo en cada junta (también en los extremos)
  for (let i = 0; i <= n; i++) {
    const s = i * step
    if (gate || enlace && i === 0) continue
    if (gate && s > gate[0] + .1 && s < gate[1] - .1) continue
    const [x, z] = at(s)
    if (verde) { b.block(x, y(s) + .5, z, .07, 1.45, .07, 0x3e6a4c, a); continue }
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
  // Enlace con el cierre del paseo de tramos.js. La prolongación transversal
  // que cruzaba la explanada del pabellón se ha eliminado del trazado.
  seg(b,H,50.2,152.66,82.43,135.33,null,false,true)

  const T = COLEGIO.tramos
  for (let i = 0; i < T.length - 1; i++) {
    const [ax, az] = T[i], [bx, bz] = T[i + 1], L = Math.hypot(bx - ax, bz - az)
    let gate = null
    if (i === COLEGIO.porton.tramo) {
      const c = COLEGIO.porton.t * L, w = COLEGIO.porton.ancho
      gate = [c - w / 2, c + w / 2]
    }
    seg(b, H, ax, az, bx, bz, gate, i >= COLEGIO.verde)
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

// Paso inferior del Puente de la Misericordia junto a la Porta de Carlos V (corrección de la 0.25.0).
// Arco rebajado de cantería que atraviesa el estribo del puente, a ras de la plaza del muelle
// (3x3 Urban Basket), y comunica con el paseo del norte. 0.25.0b: sin escaleras; la plaza baja en una
// rampa suave (4,6 %) desde los jardines de Noriega Varela y la salida norte sube igual (9,6 %) (Street View de Antonio Lamas, mayo de 2018:
// boca de unos 3 m de luz y 2,2 m de alto en el estribo, plaza de losas, pretil de granito al río y
// escalinata hacia la Travesía da Mariña). En el juego el tablero llega plano al estribo (y ≈ 0,1),
// así que la plaza y la salida norte se rebajan 2,7 m: el suelo existente se recorta en el sombreador
// (huecoSuelo) y se construyen pavimento, muros de contención, escalinatas, pretiles y el túnel.
// No se modifica la geometría del puente.
export const HUECOS = [
  [-130.2, -70.35, 478.6, 496.2],  // plaza sur (muelle), en rampa suave desde los jardines
  [-70.4, -61.0, 486.7, 490.25],   // túnel bajo el tablero
  [-61.25, -46.0, 486.9, 491.6],   // salida norte: rampa corta hasta la explanada (0.42; ortofoto PNOA). Antes llegaba a x = -31
]
// Caras del estribo medidas con rayos sobre el modelo del puente: sur x = −70,15, norte x = −61,3.
export const PASO = { suelo: -2.7, z0: 486.95, z1: 489.95, xs: -70.22, xn: -61.22, arranque: -1.35, clave: -.62 }
// 0.39: el terreno base tampoco asoma entre las terrazas de la explanada (real/explanada40.js).
const HUECOS40 = [[-103.4,-84,496.1,505.5],[-84.1,-80,496.1,503.9],[-80.1,-77.6,496.1,502.5],[-77.7,-75.5,496.1,500.9],[-75.6,-73.7,496.1,498.9],[-73.8,-72.1,496.1,496.8],[-56.8,-50.4,491.5,495.6]]
const GLSL_RECTS = () => [...HUECOS,...HUECOS40].map(([a, b, c, d]) => `(p.x>${a.toFixed(2)}&&p.x<${b.toFixed(2)}&&p.y>${c.toFixed(2)}&&p.y<${d.toFixed(2)})`).join('||')
function inyectar(material, cond, key) {
  const prev = material.onBeforeCompile
  material.onBeforeCompile = (s, r) => {
    prev?.(s, r)
    s.vertexShader = 'varying vec3 h25;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nh25=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = 'varying vec3 h25;\n' + s.fragmentShader.replace('void main() {', `void main() {\n  { vec3 q=h25; vec2 p=q.xz; if(${cond})discard; }`)
  }
  const k0 = material.customProgramCacheKey
  material.customProgramCacheKey = () => (k0 ? k0.call(material) : '') + key
  material.needsUpdate = true
}
// Suelo, muelles y bordillos existentes: se recortan entre −3,2 y 0,45 dentro de los rebajes.
export function huecoSuelo(material) { inyectar(material, `q.y>-4.0&&q.y<${(1.6 + Math.max(0, PASO_ANCLA)).toFixed(2)}&&(${GLSL_RECTS()})||q.y<5.2&&p.x>-76.4&&p.x<-30.9&&p.y>556.1&&p.y<598.6`, 'hueco28') }
// Puente: solo se abre la boca del túnel (perfil del arco rebajado) en los paramentos del estribo.
export function huecoPuente(material) {
  const P = PASO, zc = ((P.z0 + P.z1) / 2).toFixed(3), r = ((P.z1 - P.z0) / 2 + .02).toFixed(3)
  inyectar(material, `q.x>${(P.xs - .3).toFixed(2)}&&q.x<${(P.xn + .3).toFixed(2)}&&abs(q.z-${zc})<${r}&&q.y>${(-3.1 + PASO_ANCLA).toFixed(2)}&&q.y<${(P.arranque + PASO_ANCLA).toFixed(2)}+${(P.clave - P.arranque).toFixed(2)}*sqrt(max(0.,1.-pow((q.z-${zc})/${r},2.)))`, 'boca28')
}
// Rasante de los rebajes: 0 en el arranque de cada rampa, −2,7 junto al túnel.
// 0.28.0 · Altimetría real: el conjunto del paso inferior es un cuerpo rígido unido al estribo norte del
// puente (PASO_ANCLA). Las rampas arrancan a la cota real del muelle (MDT) y bajan hasta el túnel; su
// rasante se expresa en coordenadas de modelo restando el ancla. El suelo del túnel queda 3 m por debajo
// del tablero, como en la 0.25.0 (2,1 m libres bajo la clave).
export const PASO_ANCLA = anclaPuente()(PASO.x ?? -65.7, (PASO.z0 + PASO.z1) / 2)
const arranque = (x, z) => correccion(x, z) - PASO_ANCLA
const t01 = v => Math.min(1, Math.max(0, v))
export const rasanteSur = x => { const t = t01((x + 130.2) / 58.2), a = arranque(-130.2, 484); return a + (PASO.suelo - a) * t }
export const rasanteNorte = x => { const t = t01((-46 - x) / 13), a = arranque(-45.6, 492.4) + .078; return a + (PASO.suelo - a) * t }
// Superficies transitables del paso inferior: las rampas sustituyen al terreno; bajo el estribo hay dos niveles
// (tablero del puente arriba, túnel abajo) y el túnel se consulta con transitable(x, z, 'inferior').
{
  const [S, Tn, N] = HUECOS, en = ([x0, x1, z0, z1], x, z) => x > x0 && x < x1 && z > z0 && z < z1
  registrarPlataforma('Rampa sur del paso inferior', (x, z) => en(S, x, z), x => rasanteSur(x) + PASO_ANCLA)
  registrarPlataforma('Rampa norte del paso inferior', (x, z) => en(N, x, z), x => rasanteNorte(x) + PASO_ANCLA)
  registrarPlataforma('Túnel del paso inferior', (x, z) => en(Tn, x, z), () => PASO.suelo + PASO_ANCLA, 'inferior')
}
const muelleSur = x => 480.82 + (x + 72.56) * (4.13 / 116.22)
export function pasoInferior(b, explanadaReal = true) {
  const P = PASO, y = P.suelo
  const slab = 0xb5ad9e, slab2 = 0xa9a192, wall = 0xa0957f, wall2 = 0x968b76, cope = 0xc7bfae, rail = 0x353b40, dark = 0x2c2a27
  // Rampa con losas: franjas de 1,2 m a lo largo de x (cota f(x)), entre z0(x) y z1.
  const rampa = (x0, x1, z0f, z1, f) => {
    for (let x = x0, i = 0; x < x1 - 1e-6; x += 1.2, i++) {
      const xb = Math.min(x1, x + 1.2), za = z0f(x), zb = z0f(xb)
      b.quad([x, f(x), za], [xb, f(xb), zb], [xb, f(xb), z1], [x, f(x), z1], i % 2 ? slab : slab2)
      for (let z = Math.ceil(za / 1.2) * 1.2; z < z1; z += 1.2) b.quad([x, f(x) + .004, z], [xb, f(xb) + .004, z], [xb, f(xb) + .004, z + .03], [x, f(x) + .004, z + .03], 0x8e8779)
    }
  }
  // En el jardín el coronamiento sigue el paseo alto, no la altura del tablero.
  // Referencia vertical compartida con viarioP0 y la malla IGN en el borde de HUECOS.
  const jardinAlto = (x,z) => Math.max(rasanteSur(x),arranque(x,z)+.078)
  const jardinMuro = (x0,x1,z) => {
    const n=Math.ceil((x1-x0)/1.2)
    for(let i=0;i<n;i++){
      const a=x0+i*(x1-x0)/n,c=x0+(i+1)*(x1-x0)/n
      const u=jardinAlto(a,z),v=jardinAlto(c,z)
      const tramo=(lo,hi,w,col)=>{
        const P=(d,h)=>[a,u+h,z+.1+d*w/2],Q=(d,h)=>[c,v+h,z+.1+d*w/2]
        for (const d of [-1,1]) b.quad(P(d,lo),Q(d,lo),Q(d,hi),P(d,hi),col)
        b.quad(P(-1,hi),P(1,hi),Q(1,hi),Q(-1,hi),col)
        b.quad(P(-1,lo),P(1,lo),Q(1,lo),Q(-1,lo),col)
      }
      b.quad([a,rasanteSur(a)-.02,z],[c,rasanteSur(c)-.02,z],[c,v,z],[a,u,z],i%2?wall:wall2)
      tramo(-.04,.08,.4,cope)
      if(Math.max(u-rasanteSur(a),v-rasanteSur(c))>.55){
        tramo(1,1.05,.05,rail);tramo(.55,.58,.03,rail)
        b.block(a,u+.08,z+.1,.04,.92,.04,rail)
        if(i===n-1)b.block(c,v+.08,z+.1,.04,.92,.04,rail)
      }
    }
  }
  // Muro de contención de altura variable (de f(x) a 0) a lo largo de x, en z fija.
  const muroRampa = (x0, x1, z, f, side) => {
    const alto=t=>Math.max(f(t),arranque(t,z)+.078)
    for (let x = x0; x < x1 - 1e-6; x += 1.2) {
      const xb = Math.min(x1, x + 1.2)
      const perfil=(t,d,h)=>[t,alto(t)+h,z+side*d]
      b.quad([x,f(x)-.02,z],[xb,f(xb)-.02,z],perfil(xb,0,0),perfil(x,0,0),wall)
      const cinta=(lo,hi,r,k)=>{
        const q=(t,d,y)=>perfil(t,.1+d*r,y)
        for(const d of [-1,1])b.quad(q(x,d,lo),q(xb,d,lo),q(xb,d,hi),q(x,d,hi),k)
        b.quad(q(x,-1,hi),q(xb,-1,hi),q(xb,1,hi),q(x,1,hi),k)
      }
      cinta(-.04,.08,.20,cope)
      if(Math.max(alto(x)-f(x),alto(xb)-f(xb))>.55){
        cinta(1,1.05,.025,rail);cinta(.55,.58,.015,rail)
        b.block(x,alto(x)+.08,z+side*.1,.04,.92,.04,rail)
        if(alto(xb)-f(xb)<=.55)b.block(xb,alto(xb)+.08,z+side*.1,.04,.92,.04,rail)
      }
    }
  }
  const [S, Tn, N] = HUECOS
  // --- Plaza sur en rampa ---
  const [sx0, sx1, , sz1] = S
  const fS = rasanteSur
  if (!explanadaReal) {
  rampa(sx0, sx1, x => muelleSur(x) + .45, sz1, fS)
  jardinMuro(sx0, -71.76, sz1)
  // pretil al río con bolas (Street View de Lamas 2018), siguiendo la rampa
  for (let x = sx0, i = 0; x < sx1 - 1e-6; x += 1.2, i++) {
    const xb = Math.min(sx1, x + 1.2), za = muelleSur(x) + .2, zb = muelleSur(xb) + .2, fa = fS(x), fb = fS(xb)
    b.quad([x, -4.5, za], [xb, -4.5, zb], [xb, fb + .9, zb], [x, fa + .9, za], 0x8d8371)
    b.quad([x, fa, za + .5], [xb, fb, zb + .5], [xb, fb + .9, zb + .5], [x, fa + .9, za + .5], wall2)
    b.quad([x, fa + .92, za - .06], [xb, fb + .92, zb - .06], [xb, fb + .92, zb + .56], [x, fa + .92, za + .56], cope)
    if (i % 2 === 0) bolaGranito(b,x,fa+.92,za+.25,.13,cope)
  }
  // canasta y marcas del 3x3 (foto y ortofoto)
  const marca=(a,c,z,w)=>b.quad([a,fS(a)+.008,z],[c,fS(c)+.008,z],[c,fS(c)+.008,z+w],[a,fS(a)+.008,z+w],0xc8a12a)
  marca(-87.4,-80.6,488.465,.07);marca(-84.035,-83.965,488.535,496.2-488.535)
  const pista=fS(-80.6)
  b.block(-80.6,pista,492.5,.14,3,.14,rail)
  b.block(-80.9,pista+2.9,492.5,.12,.45,1.1,0xf1efe8)
  b.block(-80.74,pista+2.91,492.5,.27,.09,.08,rail)
  b.block(-81.04,pista+2.93,492.5,.19,.035,.04,0xd9662c)
  for(let i=0;i<16;i++){
    const t=(i+.5)*Math.PI/8
    b.block(-81.3+.2*Math.cos(t),pista+2.93,492.5+.2*Math.sin(t),.082,.025,.025,0xd9662c,t+Math.PI/2)
  }
  // Soportes sobre el paseo, no suspendidos sobre el nivel del pretil.
  for (const x of [-124,-110,-96,-82,-73]) farolMuelle(b,x,fS(x),muelleSur(x)+.9,rail)
  // fuente de beber y banco de OSM recolocados sobre la rampa
  b.block(-102.18, fS(-102.18) - .15, 491.14, .48, 1.14, .42, 0xaf9575)
  { const x = -111.24, z = 489.96, f = fS(x)
    for (const dx of [-.65, .65]) b.block(x + dx, f - .16, z, .1, .59, .4, rail)
    b.block(x, f + .4, z, 1.78, .09, .48, 0xa9744d); b.block(x, f + .49, z + .21, 1.78, .4, .08, 0x906044) }
  }
  // El enlosado superior sobresale de las caras del arco. Cerrar intradós,
  // canto y extremos en la propia rasante, y devolver el pasamanos sin cortar la acera.
  for(const [x,interior,zA,zB,dir] of [[-71.76,-70.22,490.09,496.2,-1],[-60.14,-61.22,490.75,491.6,1]]){
    const Y=(u,z)=>arranque(u,z)+.078+.12*Math.min(1,(501-z)/10)
    const P=(d,z,h)=>[x-dir*d,Y(x-dir*d,z)+h,z]
    const L=Math.abs(interior-x),steps=Math.ceil((zB-zA)/.75)
    for(let i=0;i<steps;i++){
      const a=zA+(zB-zA)*i/steps,c=zA+(zB-zA)*(i+1)/steps
      b.quad(P(0,a,-.24),P(L,a,-.24),P(L,c,-.24),P(0,c,-.24),wall2)
      b.quad(P(0,a,-.24),P(0,c,-.24),P(0,c,-.01),P(0,a,-.01),wall)
      for(const h of [0,.54,1]){
        const w=h?.046:.16,H=h?.05:.11,k=h?rail:cope
        for(const d of [0,w])b.quad(P(d,a,h),P(d,c,h),P(d,c,h+H),P(d,a,h+H),k)
        b.quad(P(0,a,h+H),P(w,a,h+H),P(w,c,h+H),P(0,c,h+H),k)
      }
      if(i%2===0)b.block(...P(.026,a,.07),.05,.95,.05,rail)
    }
    b.block(...P(.026,zB,.07),.05,.95,.05,rail)
    for(const z of [zA,zB])b.quad(P(0,z,-.24),P(L,z,-.24),P(L,z,0),P(0,z,0),wall2)
    // Prolongar el muro hasta el frente de la boca bajo el voladizo.
    // Se termina bajo la losa, sin cerrar la galería del paso inferior.
    const fondo=dir<0?rasanteSur:rasanteNorte
    const base=(u,z)=>[u,fondo(u)-.03,z]
    b.quad(base(x,zB),base(interior,zB),P(L,zB,-.24),P(0,zB,-.24),wall)
    for(let i=0;i<Math.floor((zB-zA)/.235);i++){
      const z=zA+(i+.5)*(zB-zA)/Math.floor((zB-zA)/.235)
      b.block(...P(.026,z,.085),.027,.937,.027,rail)
    }
  }
  // --- Túnel bajo el estribo ---
  const z0 = P.z0, z1 = P.z1, zc = (z0 + z1) / 2, r = (z1 - z0) / 2, xs = P.xs, xn = P.xn
  for (const zz of [z0, z1]) b.quad([xs, y, zz], [xn, y, zz], [xn, P.arranque, zz], [xs, P.arranque, zz], 0x8f8574)
  const arc = t => { const k = Math.cos(t), rise = P.clave - P.arranque; return [zc + r * k, P.arranque + rise * Math.sin(t)] }
  const n = 12
  for (let i = 0; i < n; i++) {
    const [za, ya] = arc(Math.PI * i / n), [zb, yb] = arc(Math.PI * (i + 1) / n)
    b.quad([xs, ya, za], [xn, ya, za], [xn, yb, zb], [xs, yb, zb], i % 2 ? 0x837968 : 0x8c8270)    // intradós
  }
  b.block((xs + xn) / 2, P.clave - .06, zc, .2, .05, .2, 0xffe3a6)                                  // luminaria
  // Frentes de cantería del estribo con dovelas, en las dos caras del puente.
  for (const [x, zA, zB] of [[xs, S[2] + .2, S[3]], [xn, N[2], N[3]]]) {
    const top = -.02
    // paños a ambos lados de la boca
    b.quad([x, y, zA], [x, y, z0], [x, .04, z0], [x, .04, zA], wall)
    b.quad([x, y, z1], [x, y, zB], [x, .04, zB], [x, .04, z1], wall)
    b.block(x, -.02, (zA + zB) / 2, .5, .08, zB - zA, cope)   // albardilla del frente (cierra la junta con el estribo)
    // tímpano sobre el arco
    for (let i = 0; i < n; i++) {
      const [za, ya] = arc(Math.PI * i / n), [zb, yb] = arc(Math.PI * (i + 1) / n)
      b.quad([x, ya, za], [x, yb, zb], [x, top, zb], [x, top, za], wall)
      // dovelas
      const frente=x+(x< -65?-.09:.09),dovela=j=>[frente,ya+(yb-ya)*j,za+(zb-za)*j]
      const exterior=j=>{const [u,h,z]=dovela(j);return [u,h+.23,zc+(z-zc)*1.12]}
      b.quad(dovela(.012),dovela(.988),exterior(.988),exterior(.012),i%2?cope:0xbdb4a2)
      b.quad([x,ya,za],[x,yb,zb],dovela(1),dovela(0),wall2)

    }
    b.quad([x, y, z0], [x, y, z0 - .001], [x, P.arranque, z0 - .001], [x, P.arranque, z0], wall)
    for (const zz of [z0 - .25, z1 + .25]) b.block(x + (x < -65 ? -.05 : .05), P.arranque - .1, zz, .12, .16, .7, cope)   // impostas
  }
  // suelo del túnel (cota −2,7)
  { const a=S[1],c=N[0],d=Tn[2],e=Tn[3]; b.quad([a, y, d], [c, y, d], [c, y, e], [a, y, e], slab)
    for (let x = a + 1.2; x < c; x += 1.2) b.block(x, y + .003, (d + e) / 2, .025, .006, e - d, 0x8e8779) }
  // --- Salida norte en rampa ---
  const [nx0, nx1, nz0, nz1] = N
  const fN = rasanteNorte
  rampa(nx0, nx1, () => nz0, nz1, fN)
  // 0.42: muros y barandillas de la rampa norte, con la escalera de la explanada, en fase2/xardin42.js
  void Tn
}

// Parque infantil de la Misericordia, detrás de la capilla (foto de Enrique Hernández, julio de 2019,
// y ficha de Google Maps «Parque de la Misericordia, parque infantil»). Elementos documentados: torre
// doble de madera con tejadillos piramidales, tobogán amarillo, pasarela, caseta con tejado, columpio
// de pórtico, mesa de merendero, gran abeto, talud con muro de mampostería y cartel amarillo.
// Posiciones: el punto de Google (−28,9; −31,4) cae sobre el cierre y un árbol existentes; el conjunto
// se desplaza 7 m hacia el césped abierto. Disposición relativa según la foto.
export const PARQUE = { x: -22.5, z: -44.5, a: -.35 }   // 0.41: posición leída en la ortofoto PNOA (torre y areneros)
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
      // Pata inclinada de una pieza (0.46): antes eran seis tacos escalonados
      const e = .06, Q = (x, h, z) => [[-e, -e], [e, -e], [e, e], [-e, e]].map(([p, q]) => [x + c * p - s * q, h, z + s * p + c * q]), q0 = Q(x0, 0, z0), q1 = Q(x1, y, z1)
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.tri(q0[i], q1[i], q1[j], wood2); b.tri(q0[i], q1[j], q0[j], wood2) }
    }
    B(u, y, v, .14, .14, L + .2, wood)
    for (const dv of [-.7]) {   // 0.46: el otro asiento se mueve (acciones46.js)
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

// Xardíns de Noriega Varela (paseo do muelle entre la Porta de Carlos V y la Travesía da Mariña).
// Referencias: ortofoto Google/Airbus 2026; fotos de Google Maps (Frattini 2022, Bellas 2019, fotinasdejuan
// 2025, Nemio 2026). Explanada enlosada de granito con franjas de césped (polígonos OSM «garden»),
// quiosco de música octogonal (zócalo de cantería, columnas y barandilla de hierro, cubierta de madera),
// fuente circular, bancos de bloque de granito, plataneros (OSM), farolas junto al pretil, paneles de
// acero corten y cañones sobre cureña de madera.
export const NORIEGA = {
  parque: [[-233.66, 518.55], [-232.22, 518.08], [-222.44, 514.09], [-209.36, 509.92], [-189.79, 508.25], [-126.36, 505.97], [-100.59, 505.5], [-96.06, 505.75], [-92.16, 505.97], [-90.86, 506.26], [-87.16, 506.37], [-83.22, 505.94], [-79.35, 504.57], [-76.0, 502.54], [-73.44, 500.49], [-71.64, 497.03], [-70.03, 492.62], [-72.88, 492.73], [-72.67, 484.75], [-72.56, 480.82], [-188.78, 476.69], [-219.24, 480.95], [-238.28, 487.15], [-257.28, 495.47], [-261.16, 499.1], [-260.45, 500.7], [-256.83, 508.87], [-250.01, 524.25], [-249.54, 525.32], [-246.14, 523.88]],
  muelle: [[-130.2, 478.99], [-188.78, 476.69], [-219.24, 480.95], [-238.28, 487.15], [-257.28, 495.47]],
  cesped: [
    [[-220.4, 510.93], [-214.77, 509.15], [-210.8, 508.14], [-206.42, 507.29], [-202.56, 506.67], [-199.26, 506.36], [-195.23, 505.91], [-195.48, 502.14], [-198.32, 502.35], [-201.38, 502.82], [-205.2, 503.35], [-209.66, 504.22], [-213.51, 505.1], [-217.4, 506.08], [-221.68, 507.4], [-224.95, 508.39], [-223.76, 511.95]],
    [[-172.76, 504.16], [-169.47, 504.2], [-168.78, 492.02], [-172.52, 491.91]], [[-243.02, 520.76], [-226.08, 513.42], [-227.86, 509.06], [-245.09, 515.66]],
    [[-243.1, 497.61], [-258.24, 504.04], [-256.95, 506.79], [-241.99, 500.53]], [[-227.76, 498.77], [-226.4, 503.38], [-224.08, 502.52], [-225.42, 497.98]],
    [[-175.59, 504.8], [-175.55, 500.91], [-191.83, 501.6], [-191.18, 505.73]], [[-198.77, 492.37], [-198.23, 497.49], [-195.63, 497.13], [-196.43, 492.02]],
    [[-231.26, 504.93], [-229.47, 504.29], [-230.94, 499.63], [-232.92, 500.44]], [[-236.46, 506.71], [-234.55, 505.93], [-238.0, 495.36], [-240.65, 496.44]],
    [[-205.24, 486.65], [-203.46, 498.16], [-200.92, 497.64], [-201.96, 486.26]], [[-168.86, 488.69], [-168.82, 485.4], [-180.74, 485.02], [-181.1, 488.35]],
    [[-224.33, 490.98], [-221.09, 501.65], [-218.72, 500.93], [-221.91, 490.17]], [[-183.46, 485.09], [-186.75, 485.23], [-187.18, 496.6], [-183.9, 496.64]],
    [[-189.51, 491.52], [-191.77, 491.66], [-191.74, 497.0], [-189.45, 496.93]], [[-255.77, 509.5], [-250.46, 521.64], [-247.11, 520.19], [-252.13, 508.1]],
    [[-211.73, 490.93], [-207.89, 490.23], [-208.46, 487.36], [-211.12, 487.58], [-213.65, 488.1], [-215.55, 488.7], [-217.72, 489.5], [-216.69, 492.44], [-214.09, 491.47]]],
  quiosco: { x: -153.83, z: 495.04 },
  fuente: { x: -207.5, z: 498.0, r: 2.7 },
}
export function dentroNoriega(x, z) {
  const p = NORIEGA.parque; let ok = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, d] = p[j]
    if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) ok = !ok
  }
  return ok
}
export function quiosco(b) {
  const { x, z } = NORIEGA.quiosco, pi = Math.PI
  const stone = 0xd9ccb3, stone2 = 0xcabda4, ironK = 0x24282b, roof = 0x5b3f2d, roof2 = 0x7a5a42
  const oct = (r, y, k = 0) => Array.from({ length: 8 }, (_, i) => { const t = pi / 8 + i * pi / 4 + k; return [x + r * Math.cos(t), y, z + r * Math.sin(t)] })
  const ring = (r0, y0, r1, y1, col) => { const A = oct(r0, y0), B = oct(r1, y1); for (let i = 0; i < 8; i++) b.quad(A[i], A[(i + 1) % 8], B[(i + 1) % 8], B[i], col) }
  const cap = (r, y, col) => { const A = oct(r, y); for (let i = 0; i < 8; i++) b.tri([x, y, z], A[i], A[(i + 1) % 8], col) }
  // zócalo de cantería con cornisa y basa
  ring(3.55, -.2, 3.55, .35, stone2); ring(3.4, .35, 3.4, 2.05, stone); ring(3.62, 2.05, 3.62, 2.3, stone2); cap(3.62, 2.3, 0x8c7d68)
  for (let h = .8; h < 2.0; h += .42) ring(3.415, h, 3.415, h + .03, 0xb6a98f)
  // puerta en la cara este (hacia la travesía) y escalera de hierro en la cara sur
  b.block(x + .1, 0, z + 3.35, 1.0, 1.85, .12, 0x6a5a48)
  // El peldaño más alto llega al borde de la plataforma, con zancas
  // y pasamanos que siguen la subida hacia el centro del quiosco.
  for(let i=0;i<8;i++){
    const u=x-5.16+i*.28,alto=2.3*(i+1)/8
    b.block(u,alto-.12,z-1,.30,.12,1,0x6d6a64)
    for(const side of [-1,1]){
      const zz=z-1+side*.47
      b.block(u,i===0?-.12:alto-.41,zz,.29,i===0?alto+.12:.41,.055,ironK)
      b.block(u,alto,zz,.03,.87,.03,ironK)
      b.block(u,alto+.87,zz,.30,.04,.04,ironK)
    }
  }
  // columnas de fundición, barandilla calada y arcos de hierro
  const C = oct(3.25, 2.3)
  for (const [cx, , cz] of C) b.block(cx, 2.3, cz, .12, 3.4, .12, ironK)
  for (let i = 0; i < 8; i++) {
    const [ax, , az] = C[i], [bx, , bz] = C[(i + 1) % 8], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax)
    // Reservar el desembarco de la escalera existente en la cara X negativa.
    const abertura=i===3?Math.max(0,az-(z-.5)):L
    for (const h of [2.4, 3.25]) b.block(ax+Math.cos(a)*abertura/2,h,az+Math.sin(a)*abertura/2,abertura,.05,.05,ironK,a)
    for (let s = .15; s < abertura; s += .16) b.block(ax + (bx - ax) * s / L, 2.42, az + (bz - az) * s / L, .025, .82, .025, ironK)
    for (let k = 0; k < 6; k++) { const t = (k + .5) / 6; b.block(ax + (bx - ax) * t, 5.45 - .35 * Math.sin(t * pi), az + (bz - az) * t, L / 6 + .02, .05, .05, ironK, a) }
  }
  // cubierta octogonal de madera con alero amplio y remate
  ring(3.3, 5.7, 5.05, 5.55, roof2)            // intradós del alero
  ring(5.05, 5.55, 5.10, 5.60, roof)            // frente del alero
  ring(5.1, 5.85, 1.0, 7.05, roof)             // faldones
  cap(1.0, 7.05, roof)
  // Limatesas y fascia de la cubierta octogonal, sin mover el perímetro.
  for(let i=0;i<8;i++){
    const t=pi/8+i*pi/4
    const ala=(r,h,w)=>[x+Math.cos(t)*r-w*Math.sin(t),h,z+Math.sin(t)*r+w*Math.cos(t)]
    b.quad(ala(5.1,5.87,-.047),ala(5.1,5.87,.047),ala(1,7.07,.047),ala(1,7.07,-.047),0x926f51)
  }
  ring(5.10,5.60,5.14,5.67,0x946949)
  ring(5.14,5.67,5.14,5.74,0x61442d)
  ring(5.14,5.74,5.1,5.85,0x976f4d)
  b.block(x, 7.0, z, .16, .7, .16, ironK); b.block(x, 7.65, z, .22, .22, .22, 0xb08d3a)
  b.block(x, 5.35, z, .45, .45, .45, 0xfff3c4)   // farol central
}
// Mismo repertorio y estaciones del inventario de 0.25.0. Detalle aproximado.
function bolaGranito(b,x,y,z,r,col){
  const pt=(j,i)=>[x+r*Math.sin(j*Math.PI/4)*Math.cos(i*Math.PI/4),y+r*(1-Math.cos(j*Math.PI/4)),z+r*Math.sin(j*Math.PI/4)*Math.sin(i*Math.PI/4)]
  for(let i=0;i<8;i++){
    b.tri(pt(0,i),pt(1,i),pt(1,i+1),col)
    b.tri(pt(4,i),pt(3,i),pt(3,i+1),col)
    for(let j=1;j<=2;j++)b.quad(pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i),col)
  }
}
function farolMuelle(b,x,y,z,iron){
  for(const [alt,h,d,c] of [[-.08,.37,.28,iron],[.29,.17,.21,iron],[.46,3.8,.12,iron],[4.26,.08,.37,iron],[4.34,.42,.32,0xffefc9],[4.76,.08,.44,iron],[4.84,.12,.12,iron]])b.block(x,y+alt,z,d,h,d,c)
  for(const dx of [-.16,.16])for(const dz of [-.16,.16])b.block(x+dx,y+4.34,z+dz,.025,.42,.025,iron)
}
export function noriega(b, H) {
  const N = NORIEGA, lawn = 0x6f9149, kerb = 0xc9c2b4, gran = 0xc8c1b2, corten = 0x7a3f22, iron = 0x2c3135
  // franjas de césped con bordillo de granito
  for (const p of N.cesped) {
    b.flat(p, () => .098, lawn)
    // Matas bajas en el interior de cada polígono, sin ocupar el paso.
    const centro=[0,1].map(k=>p.reduce((t,v)=>t+v[k],0)/p.length)
    for(let i=0;i<p.length;i++){
      const a=p[i],d=p[(i+1)%p.length],L=Math.hypot(d[0]-a[0],d[1]-a[1])
      for(let k=0;k<L*4;k++){
        const f=(k+.5)/Math.ceil(L*4)
        const [u,v]=a.map((x,j)=>.84*(x+f*(d[j]-x))+.16*centro[j])
        b.tri([u-.09,.102,v],[u+.04,.19+.045*Math.sin(u),v+.03],[u+.09,.102,v+.06],k%2?0x659050:0x749451)
      }
    }
    for (let i = 0; i < p.length; i++) {
      const [ax, az] = p[i], [bx, bz] = p[(i + 1) % p.length], L = Math.hypot(bx - ax, bz - az)
      b.block((ax + bx) / 2, 0, (az + bz) / 2, L, .13, .14, kerb, Math.atan2(bz - az, bx - ax))
    }
  }
  // fuente circular de granito
  { const { x, z, r } = N.fuente, n = 32
    b.anchor(correccion(x,z))
    for (let i = 0; i < n; i++) {
      const t0 = 2 * Math.PI * i / n, t1 = 2 * Math.PI * (i + 1) / n
      const P = (rr, y, t) => [x + rr * Math.cos(t), y, z + rr * Math.sin(t)]
      b.quad(P(r, 0, t0), P(r, 0, t1), P(r, .55, t1), P(r, .55, t0), gran)
      b.quad(P(r, .55, t0), P(r, .55, t1), P(r - .35, .55, t1), P(r - .35, .55, t0), 0xd5cfc2)
      b.quad(P(r-.35,.55,t0),P(r-.35,.55,t1),P(r-.35,.38,t1),P(r-.35,.38,t0),0xb2a693)
      b.tri([x, .38, z], P(r - .35, .38, t0), P(r - .35, .38, t1), 0x5e8a93)
    }
    // Lámina y cuatro arcos de agua simulados, dentro del vaso.
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2+.24
      const arco=(u,v)=>[x+(.17+1.43*u)*Math.cos(t)-v*Math.sin(t),1.46+.76*u-1.83*u*u,z+(.17+1.43*u)*Math.sin(t)+v*Math.cos(t)]
      for(let k=0;k<15;k++)b.quad(arco(k/15,-.025),arco(k/15,.025),arco((k+1)/15,.025),arco((k+1)/15,-.025),0xb9d8db)
    }
    // Despiece de las losas de coronación y vaso, manteniendo el radio de inventario.
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,pt=(d,t)=>[x+d*Math.cos(t),.553,z+d*Math.sin(t)]
      b.quad(pt(r-.35,a),pt(r,a),pt(r,a+.008),pt(r-.35,a+.008),0x968977)
    }
    b.block(x, .38, z, .7, .52, .7, gran); b.block(x, .9, z, 1.3, .18, 1.3, gran); b.block(x, 1.08, z, .3, .5, .3, gran)
  }
  b.anchor()
  // bancos de bloque de granito junto a las franjas de césped (aproximado)
  for (const p of N.cesped) {
    const cx = p.reduce((t, q) => t + q[0], 0) / p.length, cz = p.reduce((t, q) => t + q[1], 0) / p.length
    let best = 0, ia = 0
    for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, L = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]); if (L > best) { best = L; ia = i } }
    const [ax, az] = p[ia], [bx, bz] = p[(ia + 1) % p.length], dx = (bx - ax) / best, dz = (bz - az) / best
    let nx = dz, nz = -dx
    const mx = (ax + bx) / 2, mz = (az + bz) / 2
    if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz }
    if (best > 4) b.block(mx + nx * 1.0, 0, mz + nz * 1.0, 2.2, .46, .6, 0xd0c9ba, Math.atan2(dz, dx))
  }
  const M = N.muelle, juntas=ingletes(M)
  // pretil de granito del muelle con bolas (Street View de Lamas 2018 en la plaza del puente)
  for (let i = 0; i < M.length - 1; i++) {
    const [ax, az] = M[i], [bx, bz] = M[i + 1], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, a = Math.atan2(dz, dx)
    // El MDT cae al agua en el borde. Leer la altura 6 m tierra adentro.
    const n=Math.ceil(L/2)
    const planta=(t,w)=>{
      const m=juntas[i],s=juntas[i+1],k=t/L
      return [ax+dx*t+(m[0]+k*(s[0]-m[0]))*w,az+dz*t+(m[1]+k*(s[1]-m[1]))*w]
    }
    const h=t=>1.5+correccion(...planta(t,-6))
    const punto=(t,w,y)=>{
      const [x,z]=planta(t,w-.35)
      return [x,y===null?-3.22:h(t)+y,z]
    }
    b.anchor(-1.5)
    for(let j=0;j<n;j++){
      const u=j*L/n,v=(j+1)*L/n
      // Continuidad con la cota interior del enlosado, sobre la franja erosionada del MDT.
      for(const [a0,a1] of [[.2,1.25],[1.25,2.45],[2.45,3.65],[3.65,4.85],[4.85,5.65]]){
        const losa=(t,w)=>punto(t,-w,.078*(5.65-w)/5.45)
        b.quad(losa(u,a0),losa(v,a0),losa(v,a1),losa(u,a1),0x9a9994)
      }
      // Cara exterior en el cantil cartográfico. La albardilla sobresale
      // 6,5 cm a cada lado. El pie del paño alcanza la cota -4,72 m.
      for(const [w,c] of [[-.225,-.29],[.35,.415]]){
        b.quad(punto(u,w,null),punto(v,w,null),punto(v,w,0),punto(u,w,0),j%2?0x948b7b:0x8d8574)
        b.quad(punto(u,c,0),punto(v,c,0),punto(v,c,.12),punto(u,c,.12),0xb3aa99)
        b.quad(punto(u,w,0),punto(v,w,0),punto(v,c,0),punto(u,c,0),0x897f71)
      }
      b.quad(punto(u,-.29,.12),punto(v,-.29,.12),punto(v,.415,.12),punto(u,.415,.12),0xb3aa99)
    }
    // 0.39: balaustrada de piedra en todo el frente (Street View, ago 2026); antes, pretil macizo con bolas
    {const A=punto(0,.06,.12),C=punto(L,.06,.12);balaustrada(b,[[A[0],A[2]],[C[0],C[2]]],(x,z)=>{const t=Math.max(0,Math.min(L,(x-ax)*dx+(z-az)*dz));return h(t)+.12},{alto:.86,paso:.34,fino:false})}
    // La normal interior es (-dz,dx) solo para el recorrido creciente en X.
    for(let t=6;t<L;t+=14)farolMuelle(b,ax+dx*t+dz*1.6,h(t),az+dz*t-dx*1.6,iron)
    b.anchor()
  }
  // paneles interpretativos de acero corten (foto de Frattini 2022, posiciones aproximadas)
  for (const [x, z, a] of [[-176, 499.5, .3], [-214, 496.5, -.2], [-238, 503, .4]]) {
    b.block(x, 0, z, .55, .95, .14, corten, a); b.block(x, .95, z - .05, .62, .04, .5, corten, a)
  }
  // cañones de la fragata Magdalena sobre cureña de madera (foto; posición aproximada)
  for (const [x, z, a] of [[-242.6, 494.3, 1.75], [-234.2, 492.3, 1.75]]) {
    const c = Math.cos(a), s = Math.sin(a)
    b.block(x, 0, z, 1.5, .45, .8, 0x6b4a2e, a)
    for (const f of [-1, 1]) b.block(x + f * .45 * c, 0, z + f * .45 * s, .34, .34, .9, 0x4b3524, a + Math.PI / 2)
    for (let k = 0; k < 6; k++) b.block(x - c * (.6 - k * .38), .5, z - s * (.6 - k * .38), .4, .36 - k * .02, .36 - k * .02, 0x3d4a43, a)
  }
  // palmera canaria en el extremo sur (foto de Bellas 2019; posición aproximada)
  // 0.39: situada en la ortofoto PNOA; antes estaba a 9 m
  { const x = -235.2, z = 510.6, h = 5.2
    for (let i = 0; i < 7; i++) b.block(x, i * h / 7, z, .7 - i * .02, h / 7 + .02, .7 - i * .02, i % 2 ? 0x6b5a45 : 0x5d4e3b, i * .4)
    for (let k = 0; k < 16; k++) {
      const t = 2 * Math.PI * k / 16, L = 3.2, ex = Math.cos(t) * L, ez = Math.sin(t) * L
      b.tri([x, h, z], [x + ex - ez * .18, h + .5, z + ez + ex * .18], [x + ex + ez * .18, h + .5, z + ez - ex * .18], k % 2 ? 0x46682f : 0x547a37)
      b.tri([x + ex - ez * .18, h + .5, z + ez + ex * .18], [x + ex * 1.3, h - .6, z + ez * 1.3], [x + ex + ez * .18, h + .5, z + ez - ex * .18], 0x3f5e2a)
    }
  }
  void H
}

// Huerta de las Concepcionistas entre el convento y la Porta do Valado (0.25.0b). La ortofoto muestra
// una huerta cerrada con muro de mampostería hacia la avenida Nicolás Cora y hacia el Valado, con una
// entrada peatonal junto a la esquina noreste del convento; no hay calzada. Se retira el bucle de
// servicio OSM 220427296 (el viario se pinta como césped) y se levanta el muro.
export const HUERTA = {
  poli: [[-110.24, 763.09], [-114.56, 763.24], [-117.46, 760.71], [-126.75, 760.78], [-128.09, 764.38], [-128.9, 766.76], [-121.2, 771.92], [-111.71, 778.57], [-103.84, 783.32], [-91.49, 789.3], [-83.15, 793.58], [-84.2, 795.3], [-79.2, 795.3], [-80.85, 790.36], [-77.3, 777.14], [-76.22, 777.1], [-80.77, 766.2], [-100.09, 762.43]],
  muro: [[-128.9, 766.76], [-121.2, 771.92], [-111.71, 778.57], [-103.84, 783.32], [-91.49, 789.3], [-83.15, 793.58], [-82.13, 789.88], [-80.85, 790.36], [-77.3, 777.14], [-76.22, 777.1], [-78.2, 772.4]],
}
export function dentroHuerta(x, z) {
  const p = HUERTA.poli; let ok = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, d] = p[j]
    if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) ok = !ok
  }
  return ok
}
export function huerta(b, H) {
  const M = HUERTA.muro, rub = [0x8a8070, 0x978b79, 0x7d7364, 0xa09482, 0x857a6a]
  let seed = 11; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < M.length - 1; i++) {
    const [ax, az] = M[i], [bx, bz] = M[i + 1], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, a = Math.atan2(dz, dx)
    for (let s = 0; s < L - .01; s += 1.0) {
      const w = Math.min(1.0, L - s), x = ax + dx * (s + w / 2), z = az + dz * (s + w / 2), y = H(z), h = 2.6 + .25 * Math.sin(x * 1.7 + z)
      b.block(x, y - .5, z, w + .02, h + .5, .55, rub[Math.floor(r() * 5)], a)
      for (let k = 0; k < 4; k++) b.block(x + (r() - .5) * .4 * dx, y + .2 + k * .6, z + (r() - .5) * .4 * dz, .3 + r() * .4, .22, .6, rub[Math.floor(r() * 5)], a)
      b.block(x, y + h, z, w + .04, .14, .66, 0x9e9483, a)        // albardilla de lajas
    }
  }
  // portilla de entrada junto a la esquina del convento
  { const x = -78.9, z = 769.2, y = H(z); b.block(x, y, z, .08, 2.0, 1.4, 0x3a3f43, -1.2) }
  // senda de tierra, frutales y bancales (ortofoto: césped con árboles dispersos)
  for (let k = 0; k < 7; k++) { const t = k / 6, x = -79.5 - t * 10, z = 768 + t * 6; b.block(x, H(z) + .02, z, 1.6, .03, 1.2, 0xb9a88a, .6) }
  for (const [x, z, s] of [[-96, 772, 1], [-104, 768, .9], [-112, 770, 1.1], [-90, 780, .8], [-118, 766, .9], [-99, 779, 1]]) {
    const y = H(z)
    b.block(x, y, z, .22, 1.6 * s, .22, 0x5b4636)
    b.block(x, y + 1.4 * s, z, 2.4 * s, 1.8 * s, 2.4 * s, 0x4e6d36, x)
    b.block(x, y + 2.4 * s, z, 1.6 * s, 1.1 * s, 1.6 * s, 0x5d7e40, z)
  }
}
