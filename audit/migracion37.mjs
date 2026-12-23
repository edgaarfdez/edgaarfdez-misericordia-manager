import {circulacion35} from '../trafico35.mjs'
import {verify} from '../simulation.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const suelo=()=>0
const json=a=>JSON.parse(JSON.stringify(a))
for(const carpeta of process.argv.slice(2)){
 const leer=f=>import(pathToFileURL(resolve(carpeta,f)))
 const {circulacion35:vieja}=await leer('trafico35.mjs')
 const {fresh,play}=await leer('simulation.mjs')
 const {version}=JSON.parse((await import('node:fs')).readFileSync(resolve(carpeta,'package.json')))
 const s=play(fresh(),{type:'advance'})
 const viejo=vieja(null,60,[],suelo,null)
 const casos=[]
 for(const [i,a] of viejo.parking.lista.entries()){
  const p=viejo.parking.plazas[a.indice]
  a.estado=['entrada','incorporación','retroceso'][i%3]
  const f=.1+.8*i/viejo.parking.lista.length
  a.s=i%3===0?f*p.ruta.largo:i%3===1?f*p.salida.largo:p.ruta.largo-f*(p.ruta.largo-(p.retroceso??p.ruta.largo-4.6))
  casos.push({id:a.id,indice:a.indice,f})
 }
 s.ciudad.trafico35=viejo.guardar()
 const t=verify(json(s))
 assert.deepEqual(t.ledger,s.ledger)
 assert.equal(t.hermandad.socios.length,s.members)
 const nuevo=circulacion35(t.ciudad.trafico35,60,[],suelo,null)
 for(const [i,a] of nuevo.parking.lista.entries()){
  const p=nuevo.parking.plazas[a.indice],obj=casos[i]
  const f=i%3===0?a.s/p.ruta.largo:i%3===1?a.s/p.salida.largo:(p.ruta.largo-a.s)/(p.ruta.largo-p.retroceso)
  assert.equal(obj.id,a.id);assert.equal(obj.indice,a.indice)
  assert(Math.abs(f-obj.f)<1e-8)
 }
 const otra=circulacion35(json(nuevo.guardar()),60,[],suelo,null)
 assert.deepEqual(json(otra.guardar().estacion),json(nuevo.guardar().estacion))
 console.log(version,casos.length,'maniobras sintéticas. Longitud relativa, identidad, plaza, doble carga, saldo y censo conservados.')
}
