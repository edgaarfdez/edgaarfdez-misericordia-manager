import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {fresh} from '../simulation.mjs'
import {escalinata} from '../portales36.mjs'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
const s=fresh(),actor=caminante(red,s.presidente)
const grupo=actor.nodo.grupo
for(const [x,z] of [[63.544,540.165],[83.52,536.755],[66.858,541.833],[81.835,540.056],[-179,499]]){
 const q=red.cerca(x,z,2)
 const cant=[...red.nodos.values()].filter(n=>n.grupo===grupo).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))
 console.log([x,z],grupo,q?.grupo,cant.slice(0,4).map(n=>[n.id,Math.hypot(n.x-x,n.z-z),n.y]))
}
