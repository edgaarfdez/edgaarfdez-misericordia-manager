import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
const red=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(red,suelo)
const c=circulacion35(null,60,[],suelo,red),fases=new Map(),fin=new Set()
let completo=0
for(let i=0;i<86400;i++){
 c.paso(.05,(12+i/1200)%24)
 for(const a of c.parking.lista){
  if(!fases.has(a.id))fases.set(a.id,new Set())
  fases.get(a.id).add(a.estado)
 }
 for(const a of c.autos)if(a.origen==='Estación'&&!fin.has(a.id)){
  fin.add(a.id)
  if(fases.get(a.id)?.size===9)completo++
 }
}
console.log('Estación aislada con tráfico, 72 h de simulación. Incorporaciones',fin.size,'ciclos completos con nueve estados e incorporación',completo)
assert(completo>0)
