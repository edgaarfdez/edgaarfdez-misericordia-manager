import {city,json,suelo} from './escena29.mjs'
import {validar,caminante,inicio,destinos} from '../rutas32.mjs'
import {entradas,escalinata} from '../portales36.mjs'
import {circulacion35} from '../trafico35.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
const {lista,atlas}=entradas(red,base.bloqueo)
const pendientes=lista.filter(p=>p.q.grupo!==red.nodos.get(inicio).grupo||Math.abs(suelo(p.x,p.z)-p.q.y)>.2*p.d).map(p=>p.id)
console.log('Portales candidatos',lista.length,'otro componente o desnivel superior al 20%',pendientes.length)
writeFileSync('audit/h369/accesos.json',JSON.stringify({atlas,pendientes}))
const c=circulacion35(null,60,[],suelo,red),ps=c.parking.plazas
assert.equal(ps.length,75)
const ocupadas=ps.filter(p=>p.auto!=null)
assert.equal(ocupadas.length,c.parking.lista.length)
const pts=ps.map(p=>p.ruta.en(p.ruta.largo))
let min=Infinity
for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++)min=Math.min(min,Math.hypot(pts[i].x-pts[j].x,pts[i].z-pts[j].z))
console.log('Plazas',pts.length,'mínimo entre centros',min)
assert(min>2.45)
const actor=caminante(red)
for(const i of [6,0]){
 const [nombre,x,z]=destinos[i],q=red.cerca(x,z,5)
 assert(actor.ir(q.id))
 let n=0,puente=0,muros=0
 while(actor.cola.length){
  actor.avanzar(.1)
  const {x,z}=actor.punto
  if(actor.nodo.nivel==='tablero')puente++
  else if(base.muro(x,z))muros++
  assert(++n<15000)
 }
 console.log(nombre,q.id,'pasos de 10 cm',n,'tablero',puente,'contactos fuera del tablero',muros)
 assert(actor.nodo.id===q.id&&puente>1000&&muros===0)
}
