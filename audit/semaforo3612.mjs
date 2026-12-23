import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {fresh} from '../simulation.mjs'
import {recorrido,procesion,avanzar} from '../ciudad34.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
import {peatonal,superficie} from '../suelo3612.mjs'
const r=peatonal(red)
for(const sentido of [1,-1]){
 const ids=['calle:-61500:302340','calle:-54557:303493']
 if(sentido<0)ids.reverse()
 const [a,b]=ids.map(id=>r.nodos.get(id))
 const ruta=r.ruta(a.id,b.id)
 assert(ruta)
 const copia=vecinos(red,null,50,base.bloqueo).guardar()
 copia.gente=copia.gente.slice(0,1)
 Object.assign(copia.gente[0],{nodo:a.id,meta:b.id,siguiente:ruta.camino[1],fase:'viaje',actividad:'paseo',puerta:null,espera:0,pareja:null,dentro:null,a:{punto:{x:a.x,y:a.y,z:a.z}}})
 const g=vecinos(red,copia,50,base.bloqueo),n=g.gente[0],s=fresh()
 const paso=luzVial=>g.paso(.05,{...avanzar(s,.05),luzVial},null,[],50,{})
 for(let i=0;i<60;i++)paso('verde')
 const desvio=Math.hypot(n.a.punto.x-a.x,n.a.punto.z-a.z)
 console.log({sentido,estado:n.estado,desvio,superficieDeEspera:superficie(a.x,a.z)})
 assert.equal(n.estado,'Semáforo');assert.equal(desvio,0)
 assert.equal(superficie(a.x,a.z),'acera')
 let pasos=0
 while(n.nodo!==b.id&&pasos++<240)paso('peatones')
 console.log({segundos:pasos*.05,llega:n.nodo===b.id})
 assert.equal(n.nodo,b.id)
 assert.equal(superficie(n.a.punto.x,n.a.punto.z),'acera')
}
