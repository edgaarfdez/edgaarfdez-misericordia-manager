// Coste de calle completo y coste aislado del selector, sin WebGL.
import {city,json,suelo} from '../audit/escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {fresh} from '../simulation.mjs'
import {jornada} from '../ciudad34.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {valorar} from './mente.mjs'
const actual=await import('../vecinos35.mjs')
const anterior=process.argv[2]?await import(pathToFileURL(resolve(process.argv[2],'vecinos35.mjs'))):null
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const s=fresh(),actor=caminante(r,s.presidente),j=jornada(s)
const salida={},semilla=351993
const stats=tiempos=>{
 const d=[...tiempos].sort((a,b)=>a-b),q=f=>d[Math.ceil(d.length*f)-1]
 return {media:d.reduce((a,b)=>a+b)/d.length,p50:q(.5),p95:q(.95),p99:q(.99),max:d.at(-1)}
}
const h=.05
for(const n of [100,250,500,1000]){
 const ensayos=[]
 for(const modulo of [anterior,actual].filter(Boolean)){
  const g=modulo.vecinos(r,null,n,base.bloqueo,semilla)
  ensayos.push({g,t:[],version:modulo===actual?'0394':'0393'})
 }
 for(let k=0;k<700;k++){
  if(k%2===0)ensayos.reverse()
  for(const {g,t} of ensayos){
   const t0=performance.now()
   g.paso(h,j,actor,[],n,{})
   const ms=performance.now()-t0
   if(k>=100)t.push(ms)
  }
 }
 for(const {g,t,version} of ensayos){
  const d=g.datos()
  const valor={solicitados:n,simulados:d.total,activos:d.activos,renderizados:0,version,ms:stats(t),muestras:t.length,bytes:Buffer.byteLength(JSON.stringify(g.guardar())),viajes:d.viajes,fallos:d.fallos}
  salida[n+'-'+version]=valor;console.log(JSON.stringify(valor))
 }
 if(n===100){
  const muestra=ensayos.find(a=>a.version==='0394').g.gente
  const opciones=['terraza','banco','plaza','jardin','mercado','casa'].map((tipo,i)=>({id:tipo,tipo,disponible:true,exterior:i<4,d:30+i*12,cierre:1260,cola:i%3}))
  for(const cant of [100,250,500,1000,2500,5000,10000]){
   const entidades=Array.from({length:cant},(_,i)=>({...structuredClone(muestra[i%100]),id:i+1}))
   const tiempos=[]
   let elecciones=0
   for(let p=0;p<32;p++){
    const t0=performance.now()
    for(const n of entidades)if(valorar(n,j,p,opciones))elecciones++
    if(p>=2)tiempos.push(performance.now()-t0)
   }
   salida['selector-'+cant]={logicos:cant,elecciones,ms:stats(tiempos)}
  }
 }
 writeFileSync(process.argv[3]||'escala.json',JSON.stringify(salida,null,2))
}
