// Cada directorio debe contener run1.json, run2.json y run3.json de audit/hiper/cpu.mjs.
// Mide trabajo del hilo principal en ms. Excluye la rasterización y la espera de pantalla.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
const media=a=>a.reduce((s,v)=>s+v,0)/a.length
const red=v=>+v.toFixed(3)
function resumen(a){
 assert(a.length&&a.every(v=>Number.isFinite(v)&&v>=0))
 const o=a.slice().sort((x,y)=>x-y),q=f=>o[Math.ceil(f*o.length)-1]
 const cola=f=>red(media(o.slice(-Math.ceil(o.length*f))))
 return {n:a.length,p50:q(.5),p95:q(.95),p99:q(.99),p999:q(.999),max:q(1),
  peor1:cola(.01),peor01:cola(.001),sobre16:a.filter(v=>v>1000/60).length,
  sobre33:a.filter(v=>v>1000/30).length,sobre50:a.filter(v=>v>50).length}
}
function datos(dir){
 const ensayos=[1,2,3].map(i=>JSON.parse(readFileSync(join(dir,'run'+i+'.json'))))
 const rs=ensayos.flatMap(e=>{
  assert.deepEqual(e.errores,[])
  assert.equal(e.cine?.id,'cine-entrada')
  assert.equal(e.capillaDentro?.id,'capilla-puerta')
  return [e.casos.ruta0,e.casos.ruta1]
 })
 for(const r of rs){
  assert.equal(r.poblacion,172)
  assert.equal(r.tiempos.length,1200)
  assert.equal(r.sectores.length,1200)
 }
 const porCaso={}
 for(const k of Object.keys(ensayos[0].casos))
  porCaso[k]=resumen(ensayos.flatMap(e=>e.casos[k].tiempos))
 return {cpu:resumen(rs.flatMap(r=>r.tiempos)),sectores:resumen(rs.flatMap(r=>r.sectores)),
  sinCobertura:rs.reduce((s,r)=>s+r.vacios,0),
  inicio:ensayos.map(e=>e.inicio.mundo),arranque:ensayos.map(e=>e.arranque),
  porRecorrido:rs.map(r=>resumen(r.tiempos)),porCaso,
  promedio:Object.fromEntries(['llamadas','tri','bytes','subidas','m2'].map(k=>[k,red(media(rs.map(r=>r[k])))]))}
}
const antes=datos(process.argv[2]),despues=datos(process.argv[3])
const alertas=[]
for(const k of ['p50','p95','p99'])if(despues.cpu[k]>antes.cpu[k]*1.1)alertas.push(k)
if(despues.cpu.sobre50>antes.cpu.sobre50||despues.sinCobertura>antes.sinCobertura)alertas.push('pausas o cobertura')
console.log(JSON.stringify({unidad:'ms de CPU sin rasterización',antes,despues,alertas},null,2))
if(alertas.length)process.exitCode=1
