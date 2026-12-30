import {city,json,suelo} from './escena29.mjs'
import {validar,caminante,inicio} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
const sf=escalinata(red,suelo),actor=caminante(red)
console.log('SF',sf.grupo,red.nodos.get(inicio).grupo)
assert(actor.ir(sf.id))
import {mundoSF,localSF,pisadaSF,barreraSF,borde,PELDANOS,MUROS44} from '../accesoSF.mjs'
import {T,scene} from './escena29.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
const p=red.perfilSF
console.log(p)
// 0.44: la obra del atrio es una malla propia; la grada de la fachada sigue en la estructura del templo
const mallas=[scene.getObjectByName('Cero_San_Francisco'),scene.getObjectByName('San_Francisco_estructura')]
assert(mallas.every(Boolean))
scene.updateMatrixWorld(true)
const ray=new T.Raycaster()
function comprobar(x,z){
 const y=pisadaSF(p,x,z)
 assert(!barreraSF(p,x,z),[x,z].join())
 ray.set(new T.Vector3(x,y+.24,z),new T.Vector3(0,-1,0))
 const hit=ray.intersectObjects(mallas,true)[0]
 assert(hit&&Math.abs(hit.point.y-y)<.001,JSON.stringify({x,z,y,hit:hit?.point.y}))
}
let huellas=0
for(const t of p.tramos)for(let i=0;i<t.n;i++){const [a,b]=borde(t,(i+.5)/t.n);for(const k of [.3,.5,.7]){comprobar(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);huellas++}}
for(const [[a,b],[e,d]] of MUROS44)for(const k of [.2,.5,.8])assert(barreraSF(p,a+(e-a)*k,b+(d-b)*k))
for(let i=0;i<4;i++)comprobar(...mundoSF(0,-2.2+i*.4))   // el quinto y el sexto quedan bajo el umbral de la portada (ya ocurría antes de 0.44)
console.log('huellas comprobadas',huellas)
const salida='atrio36:5'
for(const dest of [sf.id,salida]){
 assert(actor.ir(dest))
 let count=0,last
 while(actor.cola.length){
  const q=actor.avanzar(.04)
  if(q.x>53&&q.x<85&&q.z>598&&q.z<618){
   assert(!barreraSF(p,q.x,q.z),JSON.stringify(q))
   const y=pisadaSF(p,q.x,q.z)??q.y
   if(last!=null)assert(Math.abs(last-y)<.2,JSON.stringify({q,last,y}))
   last=y
  }
  assert(++count<100000)
 }
 assert.equal(actor.nodo.id,dest)
 console.log(dest,count)
}
// Fijar solo el itinerario inicial. La locomoción y evasión las gobierna el simulador.
const s=fresh(),g=vecinos(red,null,172,base.bloqueo)
const n=g.gente.find(a=>a.puerta===3)
const atrio=red.cerca(74.1,605.55,10)
const quieto=caminante(red)
for(const [a,b] of [[salida,atrio.id],[atrio.id,salida]]){
 const q=red.nodos.get(a)
 Object.assign(n.a.punto,{x:q.x,y:q.y,z:q.z})
 Object.assign(n,{nodo:a,meta:b,ruta:red.ruta(a,b).camino,indice:1,fase:'viaje',actividad:'paseo',puerta:null,dentro:null,bloqueo:0,espera:0,control:null})
 let pasos=0
 for(let i=0;i<1100;i++){
  const j=avanzar(s,.05)
  g.paso(.05,j,quieto,[],172,{})
  const {x,y,z}=n.a.punto
  assert(!barreraSF(p,x,z),JSON.stringify({x,y,z}))
  if(x>60&&x<68&&z>603&&z<612.4&&pisadaSF(p,x,z)!==undefined){
   assert(Math.abs(y-pisadaSF(p,x,z))<.001)
   pasos++
  }
  if(n.nodo===b)break
 }
 console.log('NPC',a,b,pasos,n.nodo,n.a.punto)
 assert.equal(n.nodo,b)
 assert(pasos>30)
}
