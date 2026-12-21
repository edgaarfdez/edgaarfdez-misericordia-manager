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
const s=fresh(),actor=caminante(red,s.presidente),ruta=recorrido(red)
const g=vecinos(red,null,172,base.bloqueo),c=circulacion35(null,60,[],suelo,red)
const viviendas=new Map(g.viviendas.map(p=>[p.id,p]))
const dentro=new Set(),usuarios=new Set(),llegadas=new Set(),salidas=new Set(),acciones=new Map(),interior={cap:0,sm:0,sf:0}
const puente=json('city.json').bridge
const eje=z=>{
 const i=puente.findIndex(p=>p[1]>=z),[x,a]=puente[i-1],[u,b]=puente[i]
 return x+(z-a)*(u-x)/(b-a)
}
const peatones=[Infinity,0],coches=[Infinity,0],sentidos=[0,0]
let cruces=0,proximidad=0,sentados=0,maxPaso=0
const prev=new Map()
for(let i=1;i<=1440*20;i++){
 const h=.05,j=avanzar(s,h),e=procesion(s,j,ruta),evento=e?.activa?e:null
 const v={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,vecinos:g.gente,traficoMeta:60}
 g.paso(h,j,actor,c.autos,172,v)
 c.paso(h,j.hora,[actor,...g.gente.filter(n=>!n.dentro).map(n=>n.a)],()=>true,true,v)
 for(const n of g.gente){
  const pos=n.a.punto
  if(n.dentro==='casa'){
   const p=viviendas.get(n.hogar)
   assert(p&&Math.hypot(p.x-pos.x,p.z-pos.z)<.013)
   dentro.add(n.id);usuarios.add(n.id)
  }else if(dentro.delete(n.id))salidas.add(n.id)
  if(n.dentro in interior){assert(n.interior);interior[n.dentro]++}
  if(n.banco36)sentados++
  if(pos.z>325&&pos.z<480&&Math.abs(pos.x-eje(pos.z))<6){
   const d=Math.abs(pos.x-eje(pos.z));peatones[0]=Math.min(peatones[0],d);peatones[1]=Math.max(peatones[1],d)
   if(d<4.15)cruces++
  }
 }
 for(const a of c.autos)if(a.p.z>325&&a.p.z<480&&Math.abs(a.p.x-eje(a.p.z))<6){
   const d=Math.abs(a.p.x-eje(a.p.z));coches[0]=Math.min(coches[0],d);coches[1]=Math.max(coches[1],d);sentidos[a.i]++
 }
 for(const a of c.parking.lista){
  if(!acciones.has(a.id))acciones.set(a.id,new Set())
  acciones.get(a.id).add(a.estado)
  if(a.estado==='bajar')llegadas.add(a.id)
  const p=prev.get(a.id)
  if(p)maxPaso=Math.max(maxPaso,Math.hypot(a.p.x-p.x,a.p.z-p.z))
  prev.set(a.id,a.p)
 }
 if(i%20===0)proximidad+=g.datos().proximidad
 if([1,360*20,600*20,720*20,900*20,1440*20].includes(i))console.log('Muestra',i/20,j.hora.toFixed(2),g.datos().activos,dentro.size,c.autos.length,c.parking.lista.length)
}
console.log(JSON.stringify({peatones,coches,sentidos,cruces,proximidad,interior,sentados,regresos:usuarios.size,salidas:salidas.size,llegadas:llegadas.size,ciclos:[...acciones.values()].filter(s=>s.size===9).length,maxPaso}))
