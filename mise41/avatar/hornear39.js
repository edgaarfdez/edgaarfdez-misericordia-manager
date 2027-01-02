// Horneado de movimientos de la multitud repartido en turnos. Es hornea() de mm-animacion.js (biblioteca 1.0) con cesiones: mismo resultado.
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { relaja48 } from '../../humanidad48/cuerpo48.js'

export function* hornearPorPasos(R, nombres, fps = 15, lod = 2) {
  const m = clone(R.modelos[lod]), x = new T.AnimationMixer(m); let sk; m.traverse(o => { if (o.isSkinnedMesh) sk = o }); const S = sk.skeleton, nb = S.bones.length, I = {}; let filas = 0
  for (const n of nombres) { const f = R.fichas[n]; if (!f) continue; const k = Math.max(2, Math.round(f.duracion_s * fps) + (f.ciclo ? 0 : 1)); I[n] = { fila: filas, n: k, dur: f.duracion_s, ciclo: f.ciclo }; filas += k }
  const D = new Uint16Array(nb * 3 * filas * 4), h = T.DataUtils.toHalfFloat, M = new T.Matrix4(), AN = ['objeto', 'ancla_mano_l', 'ancla_mano_r'].map(n => m.getObjectByName(n)), anclas = new Float32Array(filas * 48), HU = {}; m.traverse(o => { if (o.isBone) HU[o.name] = o })
  for (const n in I) { const c = I[n], a = x.clipAction(R.clips[n]); x.stopAllAction(); a.reset().setLoop(T.LoopRepeat).play()
    for (let i = 0; i < c.n; i++) { if (i % 6 === 5) yield; x.setTime(Math.min(i * c.dur / (c.ciclo ? c.n : c.n - 1), c.dur - 1e-4)); const deshaz = relaja48(HU); m.updateMatrixWorld(true); deshaz(); AN.forEach((o, k) => o.matrixWorld.toArray(anclas, (c.fila + i) * 48 + k * 16)); for (let b = 0; b < nb; b++) { M.multiplyMatrices(S.bones[b].matrixWorld, S.boneInverses[b]); const e = M.elements, o = ((c.fila + i) * nb + b) * 12; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) D[o + r * 4 + k] = h(e[r + k * 4]) } } }
  const t = new T.DataTexture(D, nb * 3, filas, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return { textura: t, clips: I, filas, huesos: nb, anclas, bytes: D.byteLength }
}
