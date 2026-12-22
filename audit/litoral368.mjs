import {city,json,scene,suelo,mapData} from './escena29.mjs'
import {validar,inicio,caminante} from '../rutas32.mjs'
import {secciones368,pared368} from '../litoral368.mjs'
import {nivel368} from '../intermareal368.mjs'
import {vecinos} from '../vecinos35.mjs'
import {escalinata} from '../portales36.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
const walk=caminante(red),m=scene.getObjectByName('Ribeira')
const P=m.geometry.attributes.position
let deg=0
for(let i=0;i<P.count;i+=3){
 const a=['getX','getY','getZ'].map(k=>P[k](i+1)-P[k](i)),b=['getX','getY','getZ'].map(k=>P[k](i+2)-P[k](i))
 const area=Math.hypot(...a.map((_,j)=>a[j]*b[(j+1)%3]-b[j]*a[(j+1)%3]))*.5
 assert(Number.isFinite(area))
 if(area<1e-8)deg++
}
console.log('Ribeira',P.count/3,'triángulos, degenerados',deg)
for(const tramo of secciones368(mapData.shore[0])){
 const pp=pared368({quad(){}},tramo,suelo)
 let d=0
 for(const [i,p] of pp.entries()){
  assert(Math.abs(p.cima-p.apoyo-(tramo[0].tipo==='MIS-003'?.44:.32))<1e-6)
  if(i)d+=Math.hypot(p.x-pp[i-1].x,p.z-pp[i-1].z)
 }
 console.log(tramo[0].tipo,pp.length,d.toFixed(2),'m')
}
const fondo=scene.getObjectByName('Landro').geometry.attributes.fondo.array
for(const modo of ['alta','auto','baja']){
 const h=nivel368(modo,0)+.03,expuestos=fondo.filter(y=>y>h).length
 console.log(modo,h-4.4,'vértices expuestos',expuestos)
 if(modo==='alta')assert.equal(expuestos,0)
 if(modo==='baja')assert(expuestos>0)
}
let puntos=0,choques=[]
for(const e of red.aristas){
 const a=red.nodos.get(e.a),b=red.nodos.get(e.b)
 if(a.nivel==='tablero'||b.nivel==='tablero')continue
 for(let k=0;k<=10;k++){
  const x=a.x+(b.x-a.x)*k/10,z=a.z+(b.z-a.z)*k/10
  if(base.muro(x,z)||base.bloqueo(x,z,'calle')==='agua'){choques.push(e.id);break}
  puntos++
 }
}
console.log('Muestras en planta',puntos,'conflictos',choques.length,choques.slice(0,8))
for(const id of ['calle:-484630:101900','calle:271120:84980','tablero:-54017:310512','tablero:-61000:490689','inferior:-31360:488450','calle:-409200:572130',inicio]){
 const t=performance.now()
 assert(walk.ir(id),id)
 const ms=performance.now()-t
 let pasos=0
 while(walk.cola.length){walk.avanzar(.1);assert(++pasos<50000)}
 assert.equal(walk.nodo.id,id)
 console.log(id,pasos/10,'m, búsqueda',ms.toFixed(2),'ms')
}
const s=fresh(),g=vecinos(red,null,172,base.bloqueo)
const n=g.gente.find(a=>a.puerta===3)
for(const [a,b] of [['calle:-166270:481920','inferior:-31360:488450'],['inferior:-31360:488450','calle:-166270:481920']]){
 const q=red.nodos.get(a)
 Object.assign(n.a.punto,{x:q.x,y:q.y,z:q.z})
 Object.assign(n,{nodo:a,meta:b,ruta:red.ruta(a,b).camino,indice:1,fase:'viaje',actividad:'paseo',puerta:null,dentro:null,bloqueo:0,espera:0,control:null})
 let i=0
 for(;i<5200&&n.nodo!==b;i++){
  const j=avanzar(s,.05)
  g.paso(.05,j,walk,[],172,{})
  const {x,z}=n.a.punto
  assert(!base.muro(x,z)&&base.bloqueo(x,z,'calle')!=='agua')
 }
 console.log('NPC',a,b,n.nodo,i)
 assert.equal(n.nodo,b)
}
assert.equal(choques.length,0)
assert.equal(deg,0)
