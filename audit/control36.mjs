import {city,json,suelo} from './escena29.mjs'
import {validar,caminante,inicio} from '../rutas32.mjs'
import {vias35,circulacion35} from '../trafico35.mjs'
import {entradas,escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
const sf=escalinata(red,suelo),actor=caminante(red)
console.log('SF',sf.grupo,red.nodos.get(inicio).grupo)
assert(actor.ir(sf.id))
for(const p of actor.cola.filter(q=>q.id.startsWith('atrio36:')))assert(!base.bloqueo(p.x,p.z,'calle'),p.id)
while(actor.cola.length)actor.avanzar(.5)
assert.equal(actor.nodo.id,sf.id)
assert(actor.ir(inicio))
const {lista,atlas}=entradas(red,base.bloqueo)
console.log('Atlas',JSON.stringify(atlas))
const g=vecinos(red,null,172,base.bloqueo)
console.log('Portales, residentes con portal, nombres únicos',lista.length,g.gente.filter(n=>n.hogar).length,new Set(g.gente.map(n=>n.nombre)).size)
const c=circulacion35(null,60,[],suelo,red),estados=new Set(),activas=new Set()
let puertas=0,min=Infinity
for(let i=0;i<24000;i++){
 c.paso(.05,12)
 const ids=new Set(c.autos.map(a=>a.id))
 for(const a of c.parking.lista){
  assert(!ids.has(a.id));ids.add(a.id)
  assert.equal(c.parking.plazas[a.indice].auto,a.id)
  assert(Number.isFinite(a.s+a.p.x+a.p.y+a.p.z+a.peaton.a.punto.x))
  estados.add(a.estado)
  if(a.puerta>.1){puertas++;activas.add(a.indice)}
  if(i%5===0&&a.v>0)for(const b of c.parking.lista)if(a!==b)min=Math.min(min,Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z))
 }
}
console.log('Estación',estados,activas.size,puertas,min)
assert.equal(estados.size,9)
