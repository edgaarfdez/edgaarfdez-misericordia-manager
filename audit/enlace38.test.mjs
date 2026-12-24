import test from 'node:test'
import assert from 'node:assert/strict'
import {circulacion35} from '../trafico35.mjs'
import {arbitrar} from '../enlace38.mjs'
test('La L1 espera a que se despejen la maniobra y el retorno',()=>{
 const bus={s:392}
 assert.equal(arbitrar(bus,true,[]).limiteBus,405)
 assert.equal(arbitrar(bus,false,[{s:260}]).limiteBus,405)
 assert.equal(arbitrar(bus,false,[{s:241}]).limiteBus,Infinity)
 assert(arbitrar({s:419},false,[]).ceder)
 assert(arbitrar({s:0},false,[]).cerrado)
})
test('Geometría del tramo compartido y zona de cruce',()=>{
 const c=circulacion35(null,60,[],()=>0),bus=c.servicioBus.bus.via
 const mapa=new Map(),clave=(p)=>Math.floor(p.x/4)+4096*Math.floor(p.z/4)
 for(let s=0;s<bus.largo;s+=.5){
  const q=bus.en(s),k=clave(q)
  if(!mapa.has(k))mapa.set(k,[])
  mapa.get(k).push({...q,s})
 }
 for(const v of [c.vias[1],...c.parking.plazas.flatMap(p=>[p.ruta,p.salida])]){
  for(let d=0;d<v.largo;d+=.5){
   const q=v.en(d),k=clave(q)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of mapa.get(k+i+4096*j)||[]){
    if((p.x-q.x)**2+(p.z-q.z)**2>=9)continue
    if(v===c.vias[1])assert(p.s>405&&p.s<441&&d>243&&d<281)
    else assert(p.s<55||p.s>405,'conflicto a '+p.s)
   }
  }
 }
})
test('24 h de circulación, con ocupación simultánea prohibida',()=>{
 const c=circulacion35(null,60,[],()=>0)
 let entradas=0,salidas=0,min=Infinity
 const visto=new Set()
 for(let i=0;i<28800;i++){
  c.paso(.05,i/1200,[],()=>true,true,{traficoMeta:60})
  const b=c.servicioBus.bus
  for(const a of c.parking.lista){
   if(!['entrada','retroceso','incorporación'].includes(a.estado))continue
   const key=a.id+'-'+a.estado
   if(!visto.has(key)){
    visto.add(key)
    if(a.estado==='entrada')entradas++
    if(a.estado==='incorporación')salidas++
   }
   min=Math.min(min,Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z))
  }
 }
 console.log({entradas,salidas,min,vueltas:c.servicioBus.bus.vueltas,trafico:c.diagnostico})
 assert(entradas>0&&salidas>0&&min>6&&c.servicioBus.bus.vueltas>0)
 assert.equal(c.diagnostico.perdidos,0)
})
