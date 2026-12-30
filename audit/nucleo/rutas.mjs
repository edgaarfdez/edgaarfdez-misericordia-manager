// Coste de A* con búsquedas sin caché, incluida la reconstrucción exacta del camino.
import {city,json,suelo} from '../escena29.mjs'
import {validar} from '../../rutas32.mjs'
import {peatonal} from '../../suelo3612.mjs'
import {escalinata} from '../../portales36.mjs'
import {resumen} from '../../fluido/medidor.js'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const red=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(red,suelo)
const r=peatonal(red),ids=[...r.nodos.values()].filter(p=>p.grupo===r.componentes.indexOf(Math.max(...r.componentes))).map(p=>p.id)
assert(ids.length>1000)
let seed=351993
const pick=()=>ids[(seed=Math.imul(seed,1664525)+1013904223>>>0)%ids.length]
const casos=Array.from({length:400},(_,i)=>[pick(),pick(),i%4===0,i%9===0?'dijkstra':'desvio',i%3?null:pick()])
for(const q of casos.slice(0,30))r.ruta(...q)
const camino=[],ms=[]
for(let k=0;k<3;k++){
 const t=[]
 for(const q of casos){
  const a=performance.now(),o=r.ruta(...q)
  t.push(performance.now()-a)
  if(!k)camino.push(o)
  else assert.deepEqual(o,camino[t.length-1])
 }
 ms.push(t)
 const {media,p50,p95,p99,max}=resumen(t)
 console.log({media,p50,p95,p99,max})
}
const [file,ref]=process.argv.slice(2)
if(ref)assert.deepEqual(camino,JSON.parse(readFileSync(ref)).camino)
if(file)writeFileSync(file,JSON.stringify({camino,ms}))
