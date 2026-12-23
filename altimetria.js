import {construir,entrada,mediaEje} from './rasantes292.mjs'
import {regularizar} from './calles.mjs'
// Sistema global de alturas del juego (Operación Viveiro Altimetría). Ver altimetria_nucleo.mjs.
import { unzlibSync } from 'fflate'
import datos from './altimetria/terreno.bin'
import meta from './altimetria/terreno.json'
import { crearAltimetria, desplazar, Hmodelo, aUTM, aJuego, AGUA } from './altimetria_nucleo.mjs'

export const ALT = regularizar(construir(crearAltimetria(datos, meta, unzlibSync)))
export const { suelo, altitud, correccion, pendiente, perfil, apoyo } = ALT
export { desplazar, Hmodelo, aUTM, aJuego, AGUA }
// Corrección de un cuerpo rígido anclado en (x, z): asiento en el terreno menos la rasante de modelo.
export const rigido = (x, z) => suelo(x, z) - Hmodelo(z)
export const rigidoHuella = (poly, z, modo = 'min') => apoyo(poly, modo) - Hmodelo(z)
// Edificio corriente: asiento en la cota más baja de su huella (planta baja visible desde la calle baja,
// cimentación a la vista). En huellas muy grandes en ladera (más desnivel que el 60 % de la altura) se
// sube el asiento para que el terreno de la calle alta no supere ese 60 % y nunca cubra la cubierta.
export function rigidoEdificio(poly, z, h) {
  const lo = apoyo(poly, 'min'), hi = apoyo(poly, 'max')
  return Math.max(lo, hi - .6 * (h || 6)) - Hmodelo(z)
}
// Superficies transitables superpuestas (puente, paso inferior...): se registran al construirlas.
// nivel 'unico': sustituye al terreno; 'inferior': solo cuando se pide el nivel bajo (túneles bajo un tablero).
const plataformas = []
export function registrarPlataforma(nombre, dentro, y, nivel = 'unico') { plataformas.push({ nombre, dentro, y, nivel }) }
export function transitable(x, z, nivel = 'superior') {
  for (const p of plataformas) if ((p.nivel === 'unico' || p.nivel === nivel) && p.dentro(x, z)) return { y: p.y(x, z), superficie: p.nombre }
  return { y: suelo(x, z), superficie: nivel === 'inferior' ? 'terreno (sin nivel inferior)' : 'terreno' }
}
export const niveles = (x, z) => [...new Set([transitable(x, z).y, transitable(x, z, 'inferior').y].map(v => +v.toFixed(3)))]
export const altitudReal = (y) => y + ALT.Y0

// Adaptación de los objetos que no salen de batch() (modelo de la capilla, jardines, coches, sombras...).
// - grupos con userData.rigido (número): suben o bajan en bloque;
// - objetos pequeños (< 8 m en planta): se desplazan en bloque con la corrección de su centro;
// - instancias: cada instancia con la corrección de su posición;
// - mallas grandes: vértice a vértice (sin teselar: conservan UV y normales).
const _v = { x: 0, y: 0, z: 0 }
export function adaptarEscena(raiz, T) {
  const usadas = new Map()
  raiz.traverse((o) => { if (o.geometry) usadas.set(o.geometry, (usadas.get(o.geometry) || 0) + 1) })
  raiz.updateMatrixWorld(true)
  const caja = new T.Box3(), m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3()
  function visitar(o) {
    if (o.userData.altimetriaHecha) return
    if (o.userData.altimetria) { for (const h of o.children) visitar(h); return }
    if (typeof o.userData.rigido === 'number') { o.position.y += o.userData.rigido; o.userData.altimetriaHecha = true; o.updateMatrixWorld(true); return }
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m); m.decompose(p, q, s)
        const w = p.clone().applyMatrix4(o.matrixWorld)
        p.y += correccion(w.x, w.z); m.compose(p, q, s); o.setMatrixAt(i, m)
      }
      o.instanceMatrix.needsUpdate = true; o.userData.altimetriaHecha = true; return
    }
    if (o.geometry?.attributes?.position) {
      caja.setFromObject(o)
      const dx = caja.max.x - caja.min.x, dz = caja.max.z - caja.min.z
      if (caja.isEmpty()) { o.userData.altimetriaHecha = true; return }
      if (Math.max(dx, dz) < 8 || usadas.get(o.geometry) > 1 || o.children.length) {
        const c = caja.getCenter(p); o.position.y += correccion(c.x, c.z)
        o.userData.altimetriaHecha = true; o.updateMatrixWorld(true); return
      }
      const pos = o.geometry.attributes.position, mw = o.matrixWorld, inv = mw.clone().invert()
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(mw)
        if (p.y > AGUA) p.y += correccion(p.x, p.z)
        p.applyMatrix4(inv); pos.setXYZ(i, p.x, p.y, p.z)
      }
      pos.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere()
      o.userData.altimetriaHecha = true; return
    }
    for (const h of o.children) visitar(h)
  }
  for (const h of raiz.children) visitar(h)
}

// Puente da Misericordia. El MDT50cm provisional (NPC01, vuelo 2024) clasifica el tablero como suelo, así que da
// el perfil longitudinal real del puente: sube de unos 4,5 m en el estribo de la Misericordia a 6,7 m hacia el
// centro y baja a 5,5 m en el estribo de Carlos V. El modelo tiene el tablero a y≈0, así que la corrección del
// puente es ese perfil (suavizado 12 m, fuera de los estribos se mantiene constante). Los arcos y pilas siguen
// verticales; las cimentaciones bajo el agua (y < -4.3) no se mueven.
export const PUENTE = { x: -64.4, zs: 336, zn: 490, tablero: 0 }
let perfilPuente = null
export function anclaPuente() {
  if (!perfilPuente) {
    perfilPuente = []
    for (let z = PUENTE.zs; z <= PUENTE.zn; z += 2) {
      perfilPuente.push(mediaEje(ALT,z)-PUENTE.tablero)
    }
  }
  return (x, z) => {
    if(z<336)return entrada(ALT,Math.max(303,z))
    if(z>490)return perfilPuente.at(-1)+(z-490)*(perfilPuente.at(-1)-perfilPuente.at(-2))/2
    const t = Math.min(perfilPuente.length - 1.0001, Math.max(0, (z - PUENTE.zs) / 2)), i = t | 0, f = t - i
    return perfilPuente[i] * (1 - f) + perfilPuente[i + 1] * f
  }
}

// ---------------------------------------------------------------------------------------------------
// Herramienta temporal de inspección topográfica (solo desarrollo; no tiene botón ni menú).
// Consola: __topografia('altitud' | 'pendiente' | 'malla' | 'cuadricula' | 'diferencia' | 'circulacion' | 'off')
//          __topografia('clic')  -> al pulsar en el mapa muestra x, z, UTM, altitud y superficie.
//          __topografia('puntos', [[x, z, error], ...]) -> puntos de control coloreados por error.
const MODOS = { off: 0, altitud: 1, pendiente: 2, malla: 3, cuadricula: 4, diferencia: 5, circulacion: 6 }
const U = { modoTopo: { value: 0 } }
const GLSL = `
uniform float modoTopo; varying vec3 wTopo;
vec3 rampaTopo(float t){t=clamp(t,0.,1.);return t<.25?mix(vec3(.10,.42,.30),vec3(.45,.68,.30),t*4.):t<.5?mix(vec3(.45,.68,.30),vec3(.93,.84,.42),(t-.25)*4.):t<.75?mix(vec3(.93,.84,.42),vec3(.78,.45,.22),(t-.5)*4.):mix(vec3(.78,.45,.22),vec3(.97,.95,.93),(t-.75)*4.);}
float lineaTopo(float v,float paso,float ancho){float f=abs(fract(v/paso-.5)-.5)*paso;return 1.-smoothstep(0.,ancho*fwidth(v),f);}
vec3 topo(vec3 c){
 if(modoTopo<.5)return c;
 vec3 n=normalize(cross(dFdx(wTopo),dFdy(wTopo)));float ny=abs(n.y),alt=wTopo.y+${'' }4.37;
 float hz=max(0.,wTopo.z-540.)*.08;
 if(modoTopo<1.5){vec3 k=rampaTopo(alt/70.);k=mix(k,vec3(.15),.55*lineaTopo(alt,1.,1.2));k=mix(k,vec3(.05),.8*lineaTopo(alt,5.,1.6));return ny<.5?mix(c,vec3(.55),.6):k;}
 if(modoTopo<2.5){float s=sqrt(max(0.,1.-ny*ny))/max(ny,.05);vec3 k=s<.02?vec3(.2,.55,.3):s<.06?vec3(.55,.75,.3):s<.10?vec3(.95,.85,.3):s<.16?vec3(.95,.55,.2):vec3(.85,.15,.12);return ny<.5?vec3(.45):k;}
 if(modoTopo<3.5){float l=max(lineaTopo(wTopo.x,3.,1.),lineaTopo(wTopo.z,3.,1.));l=max(l,lineaTopo(wTopo.x+wTopo.z,3.,1.));return mix(c*.85,vec3(.05,.1,.12),.8*l*step(.5,ny));}
 if(modoTopo<4.5){float de=.362*wTopo.x+.93218*wTopo.z+(612721.259-612625.6),dn=.93218*wTopo.x-.362*wTopo.z+(4835578.943-4834984.6);
   float l=max(lineaTopo(de,112.85,2.5),lineaTopo(dn,102.98,2.5));return mix(c,vec3(.9,.1,.5),l);}
 if(modoTopo<5.5){float d=wTopo.y-hz;vec3 k=d<0.?mix(vec3(.95),vec3(.15,.35,.9),clamp(-d/6.,0.,1.)):mix(vec3(.95),vec3(.9,.2,.1),clamp(d/6.,0.,1.));return ny<.5?mix(c,vec3(.5),.6):k;}
 return ny>.5?mix(c,vec3(.1,.8,.95),.45):c*.6;
}`
export function prepararTopografia(raiz) {
  raiz.traverse((o) => {
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    for (const m of ms) {
      if (m.userData.topo || !m.isMaterial || m.isShaderMaterial || m.isLineBasicMaterial || m.isPointsMaterial) continue
      m.userData.topo = true
      const prev = m.onBeforeCompile, k0 = m.customProgramCacheKey
      m.onBeforeCompile = (s, r) => {
        prev?.call(m, s, r)
        s.uniforms.modoTopo = U.modoTopo
        s.vertexShader = 'varying vec3 wTopo;\n' + s.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nwTopo=(modelMatrix*vec4(transformed,1.)).xyz;')
        if (!s.vertexShader.includes('wTopo=')) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwTopo=(modelMatrix*vec4(transformed,1.)).xyz;')
        s.fragmentShader = GLSL + '\n' + s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=topo(gl_FragColor.rgb);')
        if (!s.fragmentShader.includes('topo(gl_FragColor')) s.fragmentShader = s.fragmentShader.replace(/}\s*$/, 'gl_FragColor.rgb=topo(gl_FragColor.rgb);\n}')
      }
      m.customProgramCacheKey = () => (k0 ? k0.call(m) : '') + '|topo'
      m.needsUpdate = true
    }
  })
}
export function modoTopografia(nombre) { U.modoTopo.value = MODOS[nombre] ?? 0; return U.modoTopo.value }
