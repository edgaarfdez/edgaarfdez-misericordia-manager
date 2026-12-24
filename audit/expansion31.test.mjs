import {test} from 'node:test'
import assert from 'node:assert/strict'
import {city,scene,mapData,cells,T,district,suelo} from './escena29.mjs'
import {sectoresAgua,celda} from '../atlas31.mjs'
const g=sectoresAgua(mapData.tide),red=city.redPeatonal()
test('Polígonos de agua en las 19 celdas, área por sector con tolerancia de un metro cuadrado',()=>{
 const nuevas='A4 A5 B4 B5 D1 E1 E2 F1 F2 F3 F4 G1 G2 G3 G4 H1 H2 H3 H4'.split(' ')
 const agua=scene.getObjectByName('Landro')
 assert(agua)
 assert.equal(agua.geometry.attributes.position.count,g.reduce((s,r)=>s+3*r.tri.length,0))
 for(const id of nuevas){
  const q=g.find(r=>r.id===id)
  assert(q.tri.length>0&&Math.abs(q.area-cells.find(c=>c.id===id).agua)<1,id)
  for(const tri of q.tri){
   const centro=[0,1].map(i=>tri.reduce((s,p)=>s+p[i]/3,0))
   assert.equal(celda(...centro),id)
  }
 }
 assert(Math.abs(g.reduce((s,r)=>s+r.area,0)-306449.8323425)<.01)
})
test('E1 conserva su huella y dos niveles de detalle finitos con cumbrera común',()=>{
 const row=mapData.buildings.find(o=>o[0]==='219485064')
 const cajas=[false,true].map(f=>{
  const p=district([row],f).geometry.attributes.position
  assert(p.array.every(Number.isFinite))
  return [p.count,new T.Box3().setFromBufferAttribute(p)]
 })
 assert(cajas[1][0]>cajas[0][0])
 assert.equal(cajas[0][1].max.y,cajas[1][1].max.y)
})
test('La Travesía deja libre la rampa y la pista al sur del estribo',()=>{
 scene.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
 for(const [x,z] of [[-79,493],[-76,493],[-76,492],[-73,493],[-72.5,491]]){
  ray.ray.origin.set(x,14,z)
  assert.equal(ray.intersectObject(scene.getObjectByName('Enlace_Travesia')).length,0)
  // 0.39: en esos puntos el suelo lo da ahora la explanada reconstruida
  assert(ray.intersectObjects(['Paso_inferior_Ponte','Explanada_Noriega_Varela','Xardins_Noriega_Varela'].map(n=>scene.getObjectByName(n)).filter(Boolean)).length>0,x+','+z)
 }
})
test('Bifurcación, menor salto entre nodos manteniendo el asiento de la casa',()=>{
 let max=0
 for(let x=-99;x<=-63;x+=3)for(let z=-6;z<=18;z+=3)
  for(const [u,v] of [[0,3],[3,0]])max=Math.max(max,Math.abs(suelo(x,z)-suelo(x+u,z+v))/3)
 assert(max<.77)
 assert(Math.abs(suelo(-75.5421279476604,6.889887683056763)+1.30384047)<.00001)
})
test('Paseo, pasos de peatones y calles enlazadas por sus vértices reales',()=>{
 assert.equal(city.redPeatonal(),red)
 const p=red.ruta('calle:-442200:77660','calle:-39780:114490')
 assert(p.metros>430&&p.metros<435)
 assert(red.ruta('calle:-117970:55380','calle:-56530:2660',true).metros>100)
 assert(red.aristas.filter(e=>e.tipo==='paso').length>0)
 assert(red.aristas.some(e=>e.tipo==='steps'))
 assert(red.aristas.some(e=>red.nodos.get(e.a).celda!==red.nodos.get(e.b).celda))
})
test('Dos aceras y corredor inferior continuos, sin atajo vertical bajo el puente',()=>{
 for(const id of ['561891597','561891598','paso:Landro']){
  const e=red.aristas.filter(e=>e.id===id)
  const p=red.ruta(e[0].a,e.at(-1).b)
  assert(Math.abs(p.metros-(id==='paso:Landro'?99:181))<1)
 }
 assert.equal(red.aristas.filter(e=>e.tipo==='enlace').length,4)
 assert.equal(red.ruta('inferior:-61000:488450','tablero:-61000:490689'),null)
 assert(red.ruta('calle:-39780:114490','calle:-72380:497860').metros>365)
})
test('Sin navegación sobre agua abierta ni a través de huellas bloqueadas',()=>{
 assert.equal(red.bloqueo(-304,240,'calle'),'agua')
 assert.equal(red.bloqueo(-246,5,'calle'),'obstáculo')
 assert.equal(red.bloqueo(0,0,'calle'),'obstáculo')
 assert.equal(red.bloqueo(2000,0,'calle'),'límite')
 for(const n of red.nodos.values()){
  assert(n.celda&&Number.isFinite(n.y)&&n.salidas.length>0)
  assert.equal(red.bloqueo(n.x,n.z,n.nivel),null)
 }
 assert(red.vehiculos.every(r=>r.id!=='220427296'))
 assert(red.portales.every(p=>red.edificios.has(p.edificio)&&!p.habilitado))
})
