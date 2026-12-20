// Banda paralela para dejar libre el itinerario del presidente. Solo se
// autorizan tramos barridos, con separación lateral y un firme continuo.
import {malla} from './huella32.mjs'
import {city} from './escena29.mjs'
import {validar,inicio} from '../rutas32.mjs'
import fs from 'node:fs'
const f=malla(),base=city.redPeatonal(),r=validar(base,JSON.parse(fs.readFileSync('pasos32.json')))
const grupo=r.nodos.get(inicio).grupo
const red=[...r.nodos.values()],indice=new Map(red.map((q,i)=>[q.id,i]))
const coches=JSON.parse(fs.readFileSync('carriles33.json')).flat().map(([x,y,z])=>({x:x/1000,y:y/1000,z:z/1000}))
const casilla=(x,z)=>Math.floor(x/5)+4096*Math.floor(z/5)
const zonas=new Map()
function incluir(p,tipo){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const k=casilla(p.x+i*5,p.z+j*5)
  if(!zonas.has(k))zonas.set(k,{autos:[],lineas:[]})
  zonas.get(k)[tipo].push(p)
 }
}
for(const p of coches)incluir(p,'autos')
for(const e of r.aristas){
 const a=r.nodos.get(e.a),b=r.nodos.get(e.b)
 if(a.grupo===grupo)incluir({...a,b},'lineas')
}
function libre(x,y,z,nivel){
 const zona=zonas.get(casilla(x,z))
 if(zona?.autos.some(a=>Math.abs(a.y-y)<1.9&&(a.x-x)**2+(a.z-z)**2<1.53**2))return
 if(zona?.lineas.some(a=>{
  const dx=a.b.x-a.x,dz=a.b.z-a.z
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
  return Math.abs(a.y-y)<1.9&&(a.x+t*dx-x)**2+(a.z+t*dz-z)**2<.565**2
 }))return
 if(base.bloqueo(x,z,nivel))return
 const p=f(x,z,y,.29)
 if(!p.error&&Math.abs(p.piso-y)<.135)return p.piso
}
const puntos={},excluir=[]
for(const [i,n] of red.entries()){
 if(n.grupo!==grupo)continue
 const par=n.salidas.map(([k])=>r.nodos.get(k))
 const a=par[0],b=par[1]||n,l=Math.hypot(a.x-b.x,a.z-b.z)
 if(!l)continue
 for(const s of [.66,-.66]){
  let dx=Math.round(1000*s*(a.z-b.z)/l),dz=Math.round(1000*s*(b.x-a.x)/l)
  // Preferir el lado interior de la acera, con independencia del orden de las aristas.
  if(dz>0||dz===0&&dx>0){dx=-dx;dz=-dz}
  if(s<0){dx=-dx;dz=-dz}
  const y=libre(n.x+dx/1000,n.y,n.z+dz/1000,n.nivel)
  if(y!==undefined){puntos[i]=[dx,Math.round((y-n.y)*1000),dz];break}
 }
}
function ajustar(q){
 const p=puntos[indice.get(q.id)]
 if(!p)return q.grupo===grupo?null:q
 return {...q,x:q.x+p[0]/1000,y:q.y+p[1]/1000,z:q.z+p[2]/1000}
}
for(const [i,e] of r.aristas.entries()){
 const a=ajustar(r.nodos.get(e.a)),b=ajustar(r.nodos.get(e.b))
 if(!a||!b){excluir.push(i);continue}
 if(a.grupo!==grupo&&!zonas.has(casilla(a.x,a.z)))continue
 const m=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15)
 for(let j=0;j<=m;j++){
  const t=j/m
  if(libre(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t,a.nivel)===undefined){excluir.push(i);break}
 }
}
console.log('Nodos con banda reservada',Object.keys(puntos).length,'tramos ambientales',r.aristas.length-excluir.length)
fs.writeFileSync('banda33.json',JSON.stringify({puntos,excluir}))
