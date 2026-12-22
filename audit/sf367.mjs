import {city,json,suelo} from './escena29.mjs'
import {validar,caminante,inicio} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
const sf=escalinata(red,suelo),actor=caminante(red)
console.log('SF',sf.grupo,red.nodos.get(inicio).grupo)
assert(actor.ir(sf.id))
import {mundoSF,localSF,pisadaSF,barreraSF,eje,huella} from '../accesoSF.mjs'
import {T,scene} from './escena29.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
const p=red.perfilSF
console.log(p)
const mesh=scene.getObjectByName('San_Francisco_estructura')
scene.updateMatrixWorld(true)
const ray=new T.Raycaster()
function comprobar(u,v){
 const [x,z]=mundoSF(u,v),y=pisadaSF(p,x,z)
 assert(!barreraSF(p,x,z))
 ray.set(new T.Vector3(x,y+.24,z),new T.Vector3(0,-1,0))
 const hit=ray.intersectObject(mesh)[0]
 assert(hit&&Math.abs(hit.point.y-y)<.001,JSON.stringify({u,v,y,hit:hit?.point.y}))
}
for(let i=0;i<p.n;i++){
 for(const d of [-.9,0,.9])comprobar(p.pie+(i+.5)*huella,eje+d)
 for(const d of [-1.6,1.6])assert(barreraSF(p,...mundoSF(p.pie+(i+.5)*huella,eje+d)))
}
for(let i=0;i<6;i++)comprobar(0,-2.2+i*.4)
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
  const {x,y,z}=n.a.punto,[u,v]=localSF(x,z)
  assert(!barreraSF(p,x,z),JSON.stringify({x,y,z}))
  if(u>p.pie&&u< -10.5&&Math.abs(v-eje)<1.6){
   assert(Math.abs(y-pisadaSF(p,x,z))<.001)
   pasos++
  }
  if(n.nodo===b)break
 }
 console.log('NPC',a,b,pasos,n.nodo,n.a.punto)
 assert.equal(n.nodo,b)
 assert(pasos>30)
}
