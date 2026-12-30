import {crearCoche41} from '../../conducir/coche41.mjs'
import {vias35} from '../../trafico35.mjs'
import {resumen} from '../../fluido/medidor.js'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Se aísla la búsqueda en la red real, con calzada plana o cerrada por completo.
const datos=[]
for(const cerrado of [true,false]){
 const col={preparar(){},suelo:()=>cerrado?null:0,apartar:(x,z)=>({x,z})}
 const c=crearCoche41({col,vida:()=>({ponerCoche41(){}}),vias:vias35})
 const casos=Array.from({length:64},(_,i)=>{const v=vias35[i%2];return v.en(.02*v.largo+.96*v.largo*i/63)})
 const ms=[],puntos=[]
 for(let k=0;k<3;k++)for(const p of casos){
  const t=performance.now(),ok=c.aparcar(p)
  ms.push(performance.now()-t)
  puntos.push(ok?[c.estado.x,c.estado.z,c.estado.rumbo]:null)
 }
 const {media,p50,p95,p99,max}=resumen(ms)
 console.log({cerrado,media,p50,p95,p99,max})
 datos.push({cerrado,ms,puntos})
}
const [file,ref]=process.argv.slice(2)
if(ref)assert.deepEqual(datos.map(r=>r.puntos),JSON.parse(readFileSync(ref)).map(r=>r.puntos))
if(file)writeFileSync(file,JSON.stringify(datos))
