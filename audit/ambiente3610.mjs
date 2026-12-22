import {nivel,transicion} from '../marea3610.mjs'
import {fresh} from '../simulation.mjs'
import {jornada} from '../ciudad34.mjs'
import assert from 'node:assert/strict'
const s=fresh()
for(const week of [2,15,28,41]){
 s.week=week
 const cambios=[],climas=new Set()
 let anterior,prev=0
 for(let min=0;min<1440;min++){
  s.ciudad.min=min
  const j=jornada(s),h=nivel(min),dif=h-anterior
  climas.add(j.clima)
  assert(h>=.09&&h<=1.0351&&j.luz>=0&&j.luz<=1)
  if(min)assert(Math.abs(dif)<.0041)
  if(prev*dif<0)cambios.push([min-1,+(anterior-4.37).toFixed(3)])
  prev=dif;anterior=h
 }
 console.log(week,cambios,[...climas])
}
for(const modo of ['alta','baja']){
 let h=.5625
 for(let i=0;i<300;i++){
  const next=transicion(h,nivel(0,modo),1/60)
  assert(Math.abs(next-h)<.013)
  h=next
 }
 assert(Math.abs(h-nivel(0,modo))<.001)
}
