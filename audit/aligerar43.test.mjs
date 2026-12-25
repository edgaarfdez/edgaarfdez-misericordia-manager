import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {aligerar} from '../mise41/avatar/aligerar.js'

// Un personaje de prueba: tres piezas sobre dos huesos; dos comparten material y formas faciales.
function personaje(){
 const raiz=new T.Group(),a=new T.Bone(),b=new T.Bone();b.position.y=1;a.add(b);raiz.add(a);raiz.updateMatrixWorld(true)
 const esqueleto=new T.Skeleton([a,b]),ojos=new T.MeshStandardMaterial(),piel=new T.MeshStandardMaterial()
 const pieza=(nombre,x,mat)=>{const g=new T.BoxGeometry(.2,.2,.2).translate(x,1,0),n=g.attributes.position.count
  g.clearGroups()   // las piezas reales vienen de GLB, sin grupos
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(Array.from({length:n},()=>[1,0,0,0]).flat(),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:n},()=>[1,0,0,0]).flat(),4))
  g.morphTargetsRelative=true;g.morphAttributes.position=[new T.Float32BufferAttribute(Array.from({length:n},()=>[0,.05,0]).flat(),3)]
  const m=new T.SkinnedMesh(g,mat);m.name=nombre;m.updateMorphTargets();m.morphTargetDictionary={parpado:0};m.bind(esqueleto,new T.Matrix4());raiz.add(m);return m}
 pieza('OJO_I',-.3,ojos);pieza('OJO_D',.3,ojos);pieza('CABEZA',0,piel)
 return clone(raiz)   // como en el juego: el clonado da un esqueleto a cada malla
}
const mallas=r=>{const l=[];r.traverse(o=>{if(o.isSkinnedMesh)l.push(o)});return l}
// Posición final de cada vértice, con huesos movidos y la forma facial al máximo.
function vertices(r){
 r.traverse(o=>{if(o.isBone&&o.position.y===1)o.rotation.z=.7});r.updateMatrixWorld(true)
 const l=[],v=new T.Vector3()
 for(const m of mallas(r)){m.morphTargetInfluences[0]=1;m.skeleton.update();const i=m.geometry.index
  for(let k=0;k<(i?i.count:m.geometry.attributes.position.count);k++){m.getVertexPosition(i?i.getX(k):k,v);l.push(v.toArray().map(x=>x.toFixed(5)).join())}}
 return l.sort()
}

test('las piezas del mismo cuerpo comparten un solo esqueleto',()=>{
 const r=personaje();assert.equal(new Set(mallas(r).map(m=>m.skeleton)).size,3)
 aligerar(r);assert.equal(new Set(mallas(r).map(m=>m.skeleton)).size,1)
})
test('se unen las piezas del mismo material y la cara sigue moviéndose',()=>{
 const r=aligerar(personaje()),l=mallas(r)
 assert.equal(l.length,2)
 for(const m of l)assert.deepEqual(m.morphTargetDictionary,{parpado:0})
})
test('la imagen no cambia: mismos vértices con los huesos y la cara movidos',()=>{
 assert.deepEqual(vertices(aligerar(personaje())),vertices(personaje()))
})
