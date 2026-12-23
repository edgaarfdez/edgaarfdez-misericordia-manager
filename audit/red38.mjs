import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {peatonal,superficie,invade} from '../suelo3612.mjs'
import {circulacion35} from '../trafico35.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(base,suelo)
const red=peatonal(base),errores=[],tipos={}
for(const q of red.nodos.values())for(const [id,l,t] of q.salidas){
 const b=red.nodos.get(id)
 tipos[t]=(tipos[t]||0)+1
 if(!b||!Number.isFinite(l)||l<0||t!=='paso'&&invade(q,b))errores.push([q.id,id,t])
}
const c=circulacion35(null,60,[],suelo,base)
function comprobar(via,id){
 const capas={},acera=[]
 for(let s=0;s<via.largo;s+=.5){
  const {x,z}=via.en(s)
  assert(Number.isFinite(x+z))
  const t=superficie(x,z)||'sin clasificar'
  capas[t]=(capas[t]||0)+1
  if(t==='acera')acera.push({s,x,z})
 }
 return {id,capas,acera}
}
const rutas=[...c.vias,c.servicioBus.bus.via].map((v,i)=>comprobar(v,v.id||'L1'))
const estacion=c.parking.plazas.flatMap(p=>[comprobar(p.ruta,p.id+' entrada'),comprobar(p.salida,p.id+' salida')])
const resumen={nodos:red.nodos.size,componentes:red.componentes.length,descartes:red.baja.length,tipos,errores,rutas,estacion}
writeFileSync('audit/red38.json',JSON.stringify(resumen))
console.log(resumen.nodos,resumen.componentes,errores.length,rutas.map(r=>[r.id,r.capas]),estacion.reduce((s,a)=>s+a.acera.length,0))
assert.equal(errores.length,0)
