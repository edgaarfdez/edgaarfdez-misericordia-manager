// Aislar el planificador y la rutina con un calendario anual de intervalos de 15 minutos.
// Las actividades se aplican localmente. No mide recorridos ni simula el tráfico.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {iniciales,rutina} from '../necesidades3611.mjs'
import {personalidad} from '../relaciones3611.mjs'
import {experiencia,iniciarMente,valorar,pagar} from './mente.mjs'
const ids=Array.from({length:100},(_,i)=>i+1)
let censo=ids.map(id=>{
 const n={id,turno:375+(id*3)%120,ritmo:.87+(id%7)/10,necesidades:iniciales(id),dentro:'casa'}
 personalidad(n);iniciarMente(n,0);return n
})
const resumen=[],actividades={},dt=15
let maxMemoria=0,inicios=0
for(let d=0;d<365;d++){
 const fecha=new Date(Date.UTC(2027,0,1+d)),festivo=[0,6].includes(fecha.getUTCDay())
 for(let min=0;min<1440;min+=dt){
  const j={min,hora:min/60,fecha,festivo,lluvia:(d*37+Math.floor(min/180)*7)%11/10}
  const t=d*1440+min
  const opciones=['terraza','banco','jardin','mercado','casa','plaza'].map((tipo,i)=>({id:tipo,tipo,disponible:tipo!=='mercado'||fecha.getUTCDay()!==0,exterior:![3,4].includes(i),d:13+i*5,cierre:tipo==='mercado'?900:1260,cola:(d+i)%3}))
  for(const n of censo){
   if(min<n.turno||min>=1320)n.actividad='casa'
   else if(!festivo&&min<n.turno+300)n.actividad='laboral'
   else if(min%60===0||n.actividad==='laboral'){
    const ganadora=valorar(n,j,t,opciones)
    n.actividad=ganadora?.tipo??'paseo';inicios++
    if(ganadora){assert(pagar(n,n.actividad));experiencia(n,n.actividad,6,t)}
    actividades[n.actividad]=(actividades[n.actividad]||0)+1
   }
   n.dentro=['laboral','casa','mercado'].includes(n.actividad)?n.actividad:null
   n.sentado=['terraza','banco'].includes(n.actividad)
   n.v=n.dentro||n.sentado?0:n.ritmo
   rutina(n,j,t,dt)
   assert(Object.values(n.necesidades).every(x=>x>=0&&x<=100))
   maxMemoria=Math.max(maxMemoria,n.ia.lugares.length)
  }
 }
 for(const n of censo)if(!festivo)n.ia.saldo=Math.min(25000,n.ia.saldo+780)
 if([1,3,7,30,90,180,365].includes(d+1)){
  const raw=JSON.stringify(censo);censo=JSON.parse(raw)
  assert.deepEqual(censo.map(n=>n.id),ids);assert(maxMemoria<=6)
  resumen.push({dia:d+1,inicios,actividades:{...actividades},maxMemoria,bytes:Buffer.byteLength(raw),heap:process.memoryUsage().heapUsed})
 }
}
writeFileSync(process.argv[2]||'anual.json',JSON.stringify(resumen,null,2))
console.log(resumen.at(-1))
