import {agua38} from '../movilidad31.mjs'
import {obstaculos} from '../autonomia38.mjs'
import litoral from '../mapa368.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
// Mismas posiciones y huellas en ambas variantes. Incluye la construcción
// del índice por paso. No extrapolar estos tiempos al renderizado.
const p=litoral.sea
const agua=(x,z)=>p.reduce((r,[a,b],i)=>{
 const [u,v]=p[(i+1)%p.length]
 return (z<b)!==(z<v)&&x<a+(u-a)*(z-b)/(v-b)?!r:r
},false)
const f=agua38(p)
const c=circulacion35(null,60,[],()=>0)
const coches=[...c.autos,...c.parking.lista,c.servicioBus.bus]
const puntos=Array.from({length:172},(_,i)=>{
 const q=coches[i%coches.length].p
 return {x:q.x+(i%7)-3,z:q.z+(i%9)-4}
})
const o=obstaculos()
function ensayo(nuevo){
 const t=performance.now(),cpu=process.cpuUsage()
 let n=0
 const mar=nuevo?f:agua
 for(let k=0;k<200;k++){
  const lista=[]
  if(nuevo)o.iniciar()
  for(const car of coches){
   if(nuevo)o.incluir(car)
   else{
    const {via,s,tipo}=car,u=via.en(s-.75),v=via.en(s+.75),d=Math.hypot(v.x-u.x,v.z-u.z)||1
    const ligera=['moto','bicicleta','ciclomotor'].includes(tipo),bus=tipo==='autobús'
    lista.push({car,x:(v.x-u.x)/d,z:(v.z-u.z)/d,largo:bus?5.4:ligera?1.44:2.79,ancho:bus?1.57:ligera?.7:1.2})
   }
  }
  for(const {x,z} of puntos){
   if(mar(x,z))n++
   for(const b of nuevo?o.en(x,z):lista){
    const dx=x-b.car.p.x,dz=z-b.car.p.z
    if(Math.abs(dx)>6||Math.abs(dz)>6)continue
    if(Math.abs(dx*b.x+dz*b.z)<b.largo&&Math.abs(dx*b.z-dz*b.x)<b.ancho)n++
   }
  }
 }
 const uso=process.cpuUsage(cpu)
 return {nuevo,n,ms:performance.now()-t,cpu:(uso.user+uso.system)/1000}
}
assert.equal(ensayo(false).n,ensayo(true).n)
const r=[false,true,true,false,true,false,false,true].map(ensayo)
assert.equal(new Set(r.map(x=>x.n)).size,1)
writeFileSync('audit/perfil38.json',JSON.stringify(r,null,2))
console.log(r)
