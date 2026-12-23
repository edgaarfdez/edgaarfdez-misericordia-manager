import {estacion} from '../estacion36.mjs'
import {superficie} from '../suelo3612.mjs'
import {pasos} from '../pasos37.mjs'
import assert from 'node:assert/strict'
const via={puntos:[{x:180,z:580,s:0},{x:146,z:555,s:40}],en:()=>({x:46,z:516})}
const e=estacion(via,()=>0,null,null)
export function medir(plazas){
 const cuenta={}
 for(const p of plazas)for(let s=0;s<p.pie.largo;s+=.2){
  const {x,z}=p.pie.en(s)
  let t=superficie(x,z)||'sin clasificar'
  if(t==='asfalto'&&pasos.some(([a,b])=>Math.abs(a-x)<1&&Math.abs(z-b)<4.2))t='cruce'
  cuenta[t]=(cuenta[t]||0)+1
 }
 console.log(cuenta)
 assert.equal(plazas.length,75)
 assert(!cuenta.asfalto)
}
medir(e.plazas)
const copia=e.guardar()
delete copia.formato37
for(const [i,a] of copia.lista.entries()){
 a.estado=['entrada','incorporación','retroceso'][i%3];a.s=10
}
const m=estacion(via,()=>0,copia,null,via,true)
for(const a of m.lista)assert(a.s>=0&&a.s<=a.via.largo)
assert.deepEqual(estacion(via,()=>0,m.guardar(),null).guardar(),m.guardar())
