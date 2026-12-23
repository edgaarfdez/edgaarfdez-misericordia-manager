import {linea} from '../linea3612.mjs'
import {superficie} from '../suelo3612.mjs'
import assert from 'node:assert/strict'
let l=linea(()=>0),km=0,maxGiro=0,velPrevia=0,maxFreno=0,maxAcel=0,puertas=0,errores=0,acceso=0,fuera=0,minRadio=Infinity
for(let i=0;i<57600;i++){
 const b=l.bus,t=.05,s=b.s,ang=l.pose(s,0,0).g
 l.paso(t,i/1200%24,[],[],false)
 const delta=b.s>=s?b.s-s:b.s+b.via.largo-s
 const giro=l.pose(b.s,0,0).g-ang
 const arco=Math.abs(Math.atan2(Math.sin(giro),Math.cos(giro)))
 if(delta>.001&&arco>.00001)minRadio=Math.min(minRadio,delta/arco)
 maxGiro=Math.max(maxGiro,arco)
 km+=delta/1000;maxAcel=Math.max(maxAcel,(b.v-velPrevia)/t);maxFreno=Math.max(maxFreno,(velPrevia-b.v)/t);velPrevia=b.v
 if(b.puerta>0){puertas++;assert.equal(b.v,0)}
 assert(b.puerta>=0&&b.puerta<=1)
 for(const n of l.viajeros){
  if((n.estado==='Subiendo'||n.estado==='Bajando')&&b.puerta<1)errores++
  if(n.acceso>0&&n.estado!=='Estancia en la estación'){
   acceso++
   const p=n.a.punto
   if(superficie(p.x,p.z)!=='acera')fuera++
  }
 }
 if(i%3600===0){
  const copia=JSON.parse(JSON.stringify(l.guardar()))
  l=linea(()=>0,copia)
  assert.deepEqual(l.bus.p,b.p)
 }
}
console.log({km,maxGiroGradosPorPaso:maxGiro*180/Math.PI,minRadio,maxFreno,maxAcel,puertas,errores,acceso,fuera,vueltas:l.bus.vueltas,subidas:l.bus.subidas,bajadas:l.bus.bajadas})
assert(l.bus.vueltas>0&&l.bus.subidas===l.bus.bajadas&&!errores)
