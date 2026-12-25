// Menos trabajo para dibujar un personaje sin cambiar su imagen.
// El clonado de three.js da a cada malla su propio esqueleto: se calculaban y enviaban a la gráfica
// tantas copias de los mismos huesos como piezas. Aquí comparten uno, y las piezas que se dibujan igual se unen.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const mismosHuesos=(a,b)=>a.bones.length===b.bones.length&&a.bones.every((h,i)=>h===b.bones[i]&&a.boneInverses[i].equals(b.boneInverses[i]))
const forma=m=>{const g=m.geometry,a=o=>Object.keys(o).sort().map(k=>{const x=[].concat(o[k]);return k+':'+x.map(v=>[v.itemSize,v.normalized,(v.array??v.data.array).constructor.name,!!v.isInterleavedBufferAttribute].join('/')).join('+')}).join()
 return [m.parent.uuid,m.material.uuid,m.skeleton.uuid,m.matrix.elements.join(),m.bindMatrix.elements.join(),m.bindMode,m.visible,m.castShadow,m.receiveShadow,m.frustumCulled,m.renderOrder,!!g.index,g.morphTargetsRelative,a(g.attributes),a(g.morphAttributes),JSON.stringify(m.morphTargetDictionary??null)].join('|')}

/** Modifica y devuelve `raiz`. Las piezas unidas conservan el nombre de la primera. */
export function aligerar(raiz){
 const mallas=[];raiz.traverse(o=>{if(o.isSkinnedMesh)mallas.push(o)})
 const esqueletos=[],grupos=new Map()
 for(const m of mallas){
  const igual=esqueletos.find(e=>mismosHuesos(e,m.skeleton))
  if(igual)m.skeleton=igual;else esqueletos.push(m.skeleton)
  if(Array.isArray(m.material)||m.geometry.groups.length>1||m.children.length)continue
  m.updateMatrix();const k=forma(m);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(m)
 }
 for(const l of grupos.values()){
  if(l.length<2)continue
  const g=mergeGeometries(l.map(m=>m.geometry));if(!g)continue   // formatos que three.js no sabe unir: se dejan como están
  g.morphTargetsRelative=l[0].geometry.morphTargetsRelative
  const [una,...resto]=l,formas=una.morphTargetDictionary,pesos=una.morphTargetInfluences
  una.geometry=g
  if(formas){una.updateMorphTargets();una.morphTargetDictionary=formas;una.morphTargetInfluences=pesos}
  for(const m of resto)m.removeFromParent()
 }
 return raiz
}
