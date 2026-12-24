import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
const resultados=[]
async function medir(dir,N,T,steps,seed){
 const {vecinos}=await import(resolve(dir,'vecinos35.mjs'))
 const {circulacion35}=await import(resolve(dir,'trafico35.mjs'))
 const s=fresh(),actor=caminante(red,s.presidente)
 s.ciudad.min=540
 const t0=performance.now(),g=vecinos(red,null,N,base.bloqueo,seed)
 const c=circulacion35(null,T,[],suelo,red),ms=performance.now()-t0
 assert.equal(g.gente.length,N)
 const dt=.05,tiempos=[],cpu=process.cpuUsage()
 let max=0,activos=0
 for(let i=0;i<steps;i++){
  const t=performance.now(),j=avanzar(s,dt)
  const v={vecinos:g.gente,luz:j.luzVial,lluvia:j.lluvia,festivo:j.festivo,verano:j.verano,traficoMeta:T,transporte:c.servicioBus.bus,muelle:c.parking.lista}
  g.paso(dt,j,actor,c.autos,N,v)
  const a=[actor]
  for(const n of g.gente)if(!n.dentro)a.push(n.a)
  activos=Math.max(activos,a.length-1)
  c.paso(dt,j.hora,a,()=>true,true,v)
  max=Math.max(max,c.autos.length)
  tiempos.push(performance.now()-t)
 }
 const uso=process.cpuUsage(cpu)
 tiempos.sort((a,b)=>a-b)
 const d=g.datos(),r={dir,N,T,steps,seed,ms,activos,max,cpuMs:(uso.user+uso.system)/1000,media:tiempos.reduce((a,b)=>a+b)/steps,p50:tiempos[steps>>1],p95:tiempos[Math.floor(steps*.95)],p99:tiempos[Math.floor(steps*.99)],fallos:d.fallos,bloqueados:d.bloqueados,atascos:c.diagnostico.atasco}
 console.log(r);resultados.push(r)
 writeFileSync('audit/carga38.json',JSON.stringify(resultados,null,2))
}
for(const dir of [process.argv[2]||'../original','.','.',process.argv[2]||'../original'])await medir(dir,172,60,600,351993)
await medir('.',360,160,1800,945)
