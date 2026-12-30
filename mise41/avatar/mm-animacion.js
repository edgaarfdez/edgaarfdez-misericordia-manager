// Misericordia Manager · reproducción de animaciones humanas (three.js r180). Solo dibuja: qué hace cada vecino lo decide la IA del juego.
// Individuo: un personaje con esqueleto propio (primer plano). Multitud: cientos de personajes en una llamada de dibujo.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const TALLAS = ['hombre', 'mujer', 'robusto', 'mayor', 'mayora', 'adolescente', 'nino']
export const FAMILIAS = ['desplazamiento', 'vida', 'social', 'religiosa']
export const ZONAS = ['piel', 'ojos', 'pelo', 'superior', 'inferior', 'calzado']
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10) }

/** Carga de recursos. `lee(ruta)` devuelve un ArrayBuffer: así sirve igual para archivos sueltos que para datos incrustados. */
export class Biblioteca {
  constructor(lee) { this.lee = lee; this.gltf = new GLTFLoader(); this.tallas = {}; this.catalogo = null; this.colores = null }
  async abre() { const t = async r => JSON.parse(new TextDecoder().decode(await this.lee(r))); this.catalogo = await t('animaciones/catalogo.json'); this.colores = await t('modelos/colores.json'); return this }
  /** Una talla con los niveles y familias que se pidan. Se puede llamar varias veces para ir añadiendo. */
  async talla(t, { lods = [1], familias = FAMILIAS } = {}) {
    const R = this.tallas[t] ??= { talla: t, modelos: {}, clips: {}, raices: {}, fichas: {} }, P = async r => this.gltf.parseAsync(await this.lee(r), '')
    await Promise.all([...lods.filter(l => !R.modelos[l]).map(async l => { const g = await P(`modelos/${t}-LOD${l}.glb`); g.scene.traverse(o => { if (o.isSkinnedMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false } }); R.modelos[l] = g.scene }),
      ...familias.filter(f => !R[f]).map(async f => { R[f] = true; const g = await P(`animaciones/${t}/${f}.glb`)
        for (const a of g.animations) {                                   // el desplazamiento de la raíz se separa: lo aplica el juego, no la malla
          const e = {}; a.tracks = a.tracks.filter(k => { const m = k.name.match(/^Root\.(position|quaternion)$/); if (m) e[m[1]] = k.createInterpolant(); return !m }); if (e.position) R.raices[a.name] = e; R.clips[a.name] = a; R.fichas[a.name] = { ...this.catalogo.clips[a.name], ...this.catalogo.clips[a.name].tallas[t] } }
      })])
    return R
  }
}
const _e = new T.Euler()
function raizEn(R, clip, t) { const e = R.raices[clip]; if (!e) return [0, 0, 0, 0]; const p = e.position.evaluate(t), q = e.quaternion?.evaluate(t); return [p[0], p[1], p[2], q ? 2 * Math.atan2(q[1], q[3]) : 0] }

/** Fase equivalente entre dos marchas: iguala el momento en que apoya el pie izquierdo. */
export function faseMarcha(de, a, t) { const f = d => d.pisadas_s?.izq?.[0] ?? 0; return (((t - f(de)) / de.duracion_s) % 1 + 1) % 1 * a.duracion_s + f(a) }

export class Individuo {
  constructor(R, { lod = 1, tintes, colores } = {}) {
    this.R = R; this.grupo = new T.Group(); this.malla = clone(R.modelos[lod]); this.grupo.add(this.malla); this.mezcla = new T.AnimationMixer(this.malla); this.huesos = {}; this.malla.traverse(o => { if (o.isBone || o.name.startsWith('ancla_')) this.huesos[o.name] = o }); this.accion = null; this.nombre = null; this.ritmo = 1; this.reloj = 0
    if (tintes) this.malla.traverse(o => { if (o.isMesh && tintes[o.material.name] != null) { o.material = o.material.clone(); const b = colores[R.talla][o.material.name], c = new T.Color(tintes[o.material.name]); o.material.color.setRGB(c.r / Math.max(b[0], .004), c.g / Math.max(b[1], .004), c.b / Math.max(b[2], .004)) } })
  }
  get ficha() { return this.R.fichas[this.nombre] }
  /** Cambia de clip. fundido en segundos; `inicio` en segundos dentro del clip; entre marchas se sincroniza el paso solo. */
  pon(nombre, { fundido = .3, inicio, ritmo = 1, repite } = {}) {
    if (nombre === this.nombre && this.ficha.ciclo) { this.ritmo = ritmo; return this }
    const c = this.R.clips[nombre]; if (!c) throw Error(`La talla ${this.R.talla} no tiene el clip ${nombre}`)
    const f = this.R.fichas[nombre], ant = this.accion, fa = this.ficha; let a = this.mezcla.clipAction(c); if (a === ant) a = this.mezcla.clipAction(c.clone())
    let t = inicio ?? 0; if (inicio == null && ant && fa?.enlaza?.clip === nombre) t = fa.enlaza.fase * f.duracion_s; else if (inicio == null && ant && f.velocidad_m_s && fa?.velocidad_m_s) t = faseMarcha(fa, f, ant.time)
    a.reset().setLoop(f.ciclo ? T.LoopRepeat : T.LoopOnce, Infinity); a.clampWhenFinished = true; a.time = t % c.duration; a.play(); this.ritmo = ritmo
    if (ant && fundido > 0) { ant.crossFadeTo(a, fundido, false) } else { ant?.stop() }
    this.accion = a; this.nombre = nombre; this.previo = raizEn(this.R, nombre, a.time); return this
  }
  get acabado() { return !this.ficha?.ciclo && this.accion.time >= this.accion.getClip().duration - 1e-3 }
  /** Avanza el tiempo. Devuelve lo que se ha movido la raíz en ejes del mundo; con `mueve` lo aplica al grupo. */
  avanza(dt, mueve = true) {
    this.accion.timeScale = this.ritmo; this.mezcla.update(dt); const f = this.ficha, g = this.grupo.rotation.y; let x = 0, y = 0, z = 0, w = 0
    if (this.R.raices[this.nombre]) { const n = raizEn(this.R, this.nombre, this.accion.time), p = this.previo, c = Math.cos(g - p[3]), s = Math.sin(g - p[3]), dx = n[0] - p[0], dz = n[2] - p[2]; x = c * dx + s * dz; z = -s * dx + c * dz; y = n[1] - p[1]; w = n[3] - p[3]; this.previo = n }
    else if (f.velocidad_m_s) { const d = f.velocidad_m_s * dt * this.ritmo; x = Math.sin(g) * d; z = Math.cos(g) * d; y = (f.sube_m_por_ciclo || 0) * dt * this.ritmo / f.duracion_s }
    if (mueve) { this.grupo.position.add(_v.set(x, y, z)); this.grupo.rotation.y += w }
    return { x, y, z, giro: w }
  }
  /** Adapta los pies a un suelo irregular. altura(x, z) da la cota del terreno; llamar después de avanza(). */
  asienta(altura, max = .35) {
    this.grupo.updateMatrixWorld(true); const H = this.huesos, esc = this.grupo.scale.y, y0 = this.grupo.position.y, d = {}; let baja = 0
    for (const l of 'lr') { H['foot_' + l].getWorldPosition(_v); d[l] = T.MathUtils.clamp(altura(_v.x, _v.z) - y0, -max, max); baja = Math.min(baja, d[l]) }
    this.baja = T.MathUtils.lerp(this.baja ?? 0, baja, .25); H.pelvis.position.y += this.baja / esc; this.grupo.updateMatrixWorld(true)
    for (const l of 'lr') { H['foot_' + l].getWorldPosition(_v); H['foot_' + l].getWorldQuaternion(_q0); _v.y += d[l] - this.baja; ikDos(H['thigh_' + l], H['calf_' + l], H['foot_' + l], _v); H['calf_' + l].getWorldQuaternion(_q1); H['foot_' + l].quaternion.copy(_q1.invert().multiply(_q0)); H['foot_' + l].updateMatrixWorld(true) }
  }
  /** Lleva una mano a un punto del mundo (manilla, barandilla, mano de otra persona). peso 0..1. */
  alcanza(lado, punto, peso = 1) { const H = this.huesos; this.grupo.updateMatrixWorld(true); H['hand_' + lado].getWorldPosition(_v).lerp(punto, peso); ikDos(H['upperarm_' + lado], H['lowerarm_' + lado], H['hand_' + lado], _v) }
  destruye() { this.mezcla.stopAllAction(); this.grupo.removeFromParent() }
}
const _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _u = new T.Vector3(), _w = new T.Vector3(), _q = new T.Quaternion(), _q0 = new T.Quaternion(), _q1 = new T.Quaternion(), _qp = new T.Quaternion()
function giraMundo(h, q) { h.parent.getWorldQuaternion(_qp); h.quaternion.premultiply(_qp.clone().invert().multiply(q).multiply(_qp)); h.updateMatrixWorld(true) }
/** IK analítica de dos huesos conservando el plano actual de la articulación. */
export function ikDos(A, B, C, obj) {
  obj = obj.clone(); A.getWorldPosition(_a); B.getWorldPosition(_b); C.getWorldPosition(_c); const l1 = _a.distanceTo(_b), l2 = _b.distanceTo(_c), d = Math.min(_a.distanceTo(obj), (l1 + l2) * .999), ang = (a, b, c) => Math.acos(T.MathUtils.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1))
  _u.copy(_a).sub(_b).normalize(); _w.copy(_c).sub(_b).normalize(); const eje = _u.clone().cross(_w); if (eje.lengthSq() < 1e-8) return; eje.normalize(); giraMundo(B, _q.setFromAxisAngle(eje, ang(l1, l2, d) - _u.angleTo(_w)))
  C.getWorldPosition(_c); _q.setFromUnitVectors(_c.sub(_a).normalize(), _w.copy(obj).sub(_a).normalize()); giraMundo(A, _q.clone())
}

/** Hornea clips en una textura de matrices: 3 téxeles por hueso y una fila por fotograma. */
export function hornea(R, nombres, fps = 15, lod = 2) {
  const m = clone(R.modelos[lod]), x = new T.AnimationMixer(m); let sk; m.traverse(o => { if (o.isSkinnedMesh) sk = o }); const S = sk.skeleton, nb = S.bones.length, I = {}; let filas = 0
  for (const n of nombres) { const f = R.fichas[n]; if (!f) continue; const k = Math.max(2, Math.round(f.duracion_s * fps) + (f.ciclo ? 0 : 1)); I[n] = { fila: filas, n: k, dur: f.duracion_s, ciclo: f.ciclo }; filas += k }
  const D = new Uint16Array(nb * 3 * filas * 4), h = T.DataUtils.toHalfFloat, M = new T.Matrix4(), AN = ['objeto', 'ancla_mano_l', 'ancla_mano_r'].map(n => m.getObjectByName(n)), anclas = new Float32Array(filas * 48)
  for (const n in I) { const c = I[n], a = x.clipAction(R.clips[n]); x.stopAllAction(); a.reset().setLoop(T.LoopRepeat).play()
    for (let i = 0; i < c.n; i++) { x.setTime(Math.min(i * c.dur / (c.ciclo ? c.n : c.n - 1), c.dur - 1e-4)); m.updateMatrixWorld(true); AN.forEach((o, k) => o.matrixWorld.toArray(anclas, (c.fila + i) * 48 + k * 16)); for (let b = 0; b < nb; b++) { M.multiplyMatrices(S.bones[b].matrixWorld, S.boneInverses[b]); const e = M.elements, o = ((c.fila + i) * nb + b) * 12; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) D[o + r * 4 + k] = h(e[r + k * 4]) } } }
  const t = new T.DataTexture(D, nb * 3, filas, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return { textura: t, clips: I, filas, huesos: nb, anclas, bytes: D.byteLength }
}
const empaca = c => c.r * 255 + .5 | 0 | (c.g * 255 + .5 | 0) << 8 | (c.b * 255 + .5 | 0) << 16
const _m = new T.Matrix4(), _q2 = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _k = new T.Color(), Y = new T.Vector3(0, 1, 0)
/** Muchos personajes de una talla con una sola malla y un solo material. El tiempo corre en la GPU: quieto o andando, no cuesta CPU. */
export class Multitud {
  constructor(R, nombres, { max = 256, lod = 2, fps = 15, colores, sombras = true, horneado, pieza } = {}) {
    this.R = R; this.max = max; this.h = horneado || hornea(R, nombres, fps, lod); this.t = 0; const base = colores[R.talla], G = pieza ? [pieza.geometria] : []
    if (!pieza) R.modelos[lod].traverse(o => { if (!o.isSkinnedMesh) return; const g = o.geometry.clone(), z = ZONAS.indexOf(o.material.name), n = g.attributes.position.count, c = g.attributes.color, b = base[o.material.name], C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.getX(i) / Math.max(b[0], .004); C[i * 3 + 1] = c.getY(i) / Math.max(b[1], .004); C[i * 3 + 2] = c.getZ(i) / Math.max(b[2], .004) } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aZona', new T.BufferAttribute(new Float32Array(n).fill(z), 1)); G.push(g) })
    const g = this.geometria = pieza ? pieza.geometria : mergeGeometries(G); for (const k of ['skinIndex', 'skinWeight']) { g.setAttribute(k === 'skinIndex' ? 'aHueso' : 'aPeso', g.attributes[k]); g.deleteAttribute(k) }
    const A = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a }
    this.aA = A('aClipA', 4); this.aB = A('aClipB', 4); this.aM = A('aMezcla', 4); this.aT = A('aTinte', 3); this.aU = A('aTinte2', 3)
    this.u = { uHuesos: { value: this.h.textura }, uReloj: { value: 0 } }
    const cab = `attribute vec4 aHueso,aPeso,aClipA,aClipB,aMezcla;uniform highp sampler2D uHuesos;uniform float uReloj;
mat4 fila_(int h,int f){vec4 a=texelFetch(uHuesos,ivec2(h*3,f),0),b=texelFetch(uHuesos,ivec2(h*3+1,f),0),c=texelFetch(uHuesos,ivec2(h*3+2,f),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 pose_(vec4 k,float ini,vec4 hu,vec4 pe){float n=abs(k.y),t=(uReloj-ini)*k.z+k.w,f=k.y>0.?fract(t)*n:clamp(t,0.,1.)*(n-1.);float i=floor(f),e=f-i;int a=int(k.x+i),b=int(k.x+(k.y>0.?mod(i+1.,n):min(i+1.,n-1.)));mat4 m=mat4(0.);for(int q=0;q<${lod >= 2 ? 2 : 4};q++){if(pe[q]<.004)continue;int h=int(hu[q]+.5);m+=(fila_(h,a)*(1.-e)+fila_(h,b)*e)*pe[q];}return m;}
mat4 piel_(){vec4 p=aPeso;${lod >= 2 ? 'p.zw=vec2(0.);p/=max(p.x+p.y,.001);' : ''}float w=clamp((uReloj-aMezcla.x)/max(aMezcla.y,.001),0.,1.);w=w*w*(3.-2.*w);mat4 m=pose_(aClipA,aMezcla.x,aHueso,p);if(w<.999)m=pose_(aClipB,aMezcla.z,aHueso,p)*(1.-w)+m*w;return m;}\n`
    const mete = (s, color) => { Object.assign(s.uniforms, this.u); s.vertexShader = cab + (color ? (pieza ? 'varying float vZona44;' : '') + 'attribute vec3 aTinte,aTinte2;attribute float aZona;vec3 desem(float v){return vec3(mod(v,256.),mod(floor(v/256.),256.),floor(v/65536.))/255.;}\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `${color ? '' : 'mat4 pk=piel_();'}vec3 transformed=(pk*vec4(position,1.)).xyz;`).replace('#include <beginnormal_vertex>', 'mat4 pk=piel_();vec3 objectNormal=mat3(pk)*normal;').replace('#include <color_vertex>', (pieza ? 'vZona44=aZona;vColor=color.rgb*(color.rgb*(color.rgb*.305306011+.682171111)+.012522878);' : 'vColor=color.rgb;') + 'int z=int(aZona+.5);vec3 ti=z==0?desem(aTinte.x):z==1?vec3(.60,.57,.52):z==2?desem(aTinte.y):z==3?desem(aTinte.z):z==4?desem(aTinte2.x):desem(aTinte2.y);' + (pieza ? 'vColor*=z>5?vec3(1.):z==5?ti*2.5:ti*2.;' : 'vColor*=ti;')) }
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: T.DoubleSide }); mat.onBeforeCompile = s => { mete(s, true); if (pieza) s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vZona44;\nvoid main() {').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vZona44>6.5?.16:vZona44>5.5?.62:vZona44<2.5?.60:.88;') }; if (pieza) { Object.assign(mat, { map: pieza.mapa, normalMap: pieza.normal, alphaTest: .42 }); mat.normalScale.setScalar(.45); mat.customProgramCacheKey = () => 'retrato44' }
    this.malla = new T.InstancedMesh(g, mat, max); this.malla.count = 0; this.malla.frustumCulled = false; this.malla.castShadow = sombras; this.malla.receiveShadow = sombras; this.malla.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); d.onBeforeCompile = s => mete(s, false); if (pieza) { d.map = pieza.mapa; d.alphaTest = .42; d.customProgramCacheKey = () => 'retrato44s' } this.malla.customDepthMaterial = d; this.estado = []
  }
  /** `pieza` (0.44): persona completa con rostro y ropa en una hoja de textura; ver rescate44/retratos44.js. */
  /** Añade un personaje y devuelve su índice. tintes: {piel, pelo, superior, inferior, calzado}; fase 0..1. */
  crea({ x = 0, y = 0, z = 0, giro = 0, escala = 1, clip, fase = 0, ritmo = 1, tintes = {} }) {
    const i = this.malla.count++; if (i >= this.max) throw Error('Multitud llena'); this.estado[i] = { x, y, z, giro, escala, clip, ritmo, ini: this.t }; this.lleva(i, x, y, z, giro, escala); const e = k => empaca(_k.set(tintes[k] ?? 0x888888)); this.aT.setXYZ(i, e('piel'), e('pelo'), e('superior')); this.aU.setXYZ(i, e('inferior'), e('calzado'), 0); this.aT.needsUpdate = this.aU.needsUpdate = true; this._pon(this.aA, i, clip, ritmo, fase); this._pon(this.aB, i, clip, ritmo, fase); this.aM.setXYZW(i, this.t, .001, this.t, 0); this.aM.needsUpdate = true; return i
  }
  _pon(a, i, clip, ritmo, fase) { const c = this.h.clips[clip]; if (!c) throw Error('Clip sin hornear: ' + clip); a.setXYZW(i, c.fila, c.ciclo ? c.n : -c.n, ritmo / c.dur, fase); a.needsUpdate = true }
  lleva(i, x, y, z, giro, escala = this.estado[i].escala) { const e = this.estado[i]; e.x = x; e.y = y; e.z = z; e.giro = giro; this.malla.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q2.setFromAxisAngle(Y, giro), _s.setScalar(escala))); this.malla.instanceMatrix.needsUpdate = true }
  /** Cambia de clip con fundido. fase: 0..1 o null para igualar el paso entre marchas. */
  cambia(i, clip, { fundido = .3, fase = null, ritmo = 1 } = {}) { const e = this.estado[i], A = this.h.clips[e.clip], F = this.R.fichas; let f = fase; const t = (((this.t - e.ini) * this.aA.getZ(i) + this.aA.getW(i)) % 1 + 1) % 1; if (f == null) f = F[clip].velocidad_m_s && F[e.clip].velocidad_m_s ? faseMarcha(F[e.clip], F[clip], t * A.dur) / F[clip].duracion_s % 1 : 0; for (let k = 0; k < 4; k++) this.aB.setComponent(i, k, this.aA.getComponent(i, k)); this.aB.needsUpdate = true; this.aM.setXYZW(i, this.t, fundido, e.ini, 0); this.aM.needsUpdate = true; this._pon(this.aA, i, clip, ritmo, f); e.clip = clip; e.ritmo = ritmo; e.ini = this.t }
  /** Matriz del mundo de un útil llevado por el personaje i. hueso: 0 objeto, 1 mano izquierda, 2 mano derecha. */
  ancla(i, hueso, destino) {
    const e = this.estado[i], c = this.h.clips[e.clip], t = (this.t - e.ini) * this.aA.getZ(i) + this.aA.getW(i), f = c.ciclo ? ((t % 1) + 1) % 1 * c.n : Math.min(1, Math.max(0, t)) * (c.n - 1), a = Math.floor(f), b = c.ciclo ? (a + 1) % c.n : Math.min(a + 1, c.n - 1), w = f - a, A = this.h.anclas, oa = (c.fila + a) * 48 + hueso * 16, ob = (c.fila + b) * 48 + hueso * 16
    for (let k = 0; k < 16; k++) destino.elements[k] = A[oa + k] * (1 - w) + A[ob + k] * w
    this.malla.getMatrixAt(i, _m); return destino.premultiply(_m)
  }
  velocidad(i) { const e = this.estado[i]; return (this.R.fichas[e.clip].velocidad_m_s || 0) * e.ritmo * e.escala }
  avanza(dt) { this.t += dt; this.u.uReloj.value = this.t }
  destruye() { this.malla.removeFromParent(); this.geometria.dispose(); this.malla.material.dispose(); this.malla.dispose() }
}
/** Colores de ropa, piel y pelo de prueba para variar la población. */
export const ARMARIO = { piel: ['#d9a487', '#c48a6a', '#dba78d', '#b57f5e', '#e2b196', '#9a6747'], pelo: ['#2e211b', '#4b2d1d', '#6b4529', '#1f1a18', '#8a6a48', '#3a261a'], canas: ['#a9a49d', '#c4c0ba', '#8d8882'], superior: ['#2f4a66', '#8c2f45', '#4d5b3f', '#5b5348', '#c08a2d', '#2c7a74', '#7d8894', '#d8d2c4', '#3a3a42', '#54405c', '#a65a3a', '#31536e'], inferior: ['#3b3d44', '#26304a', '#4a4238', '#3c5273', '#2f2c33', '#6b6252'], calzado: ['#2b221d', '#3a2a26', '#c9c5bc', '#241d1a', '#5a3d2a'] }
export function vestuario(talla, azar = Math.random) { const e = a => a[Math.floor(azar() * a.length)], A = ARMARIO; return { piel: e(A.piel), pelo: e(talla.startsWith('mayor') ? A.canas : A.pelo), superior: e(A.superior), inferior: e(A.inferior), calzado: e(A.calzado) } }
