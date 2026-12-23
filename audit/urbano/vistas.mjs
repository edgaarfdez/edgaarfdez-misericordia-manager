// Cámaras a pie de calle frente a los inmuebles indicados. node vistas.mjs informe.json salida.json id id ...
import {ocupante,huellas} from './auditar.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const inf=JSON.parse(readFileSync(process.argv[2])),out=[]
export function camara(id,x,z,n){
 let d=0;while(d<15&&!ocupante(x+n[0]*(d+1),z+n[1]*(d+1)))d+=.5
 let mejor=null
 for(const lat of [-1,1])for(let l=7;l>=0;l-=1){
  const D=Math.max(1.5,d-.6),X=x+n[0]*D-n[1]*l*lat,Z=z+n[1]*D+n[0]*l*lat
  if(ocupante(X,Z)||ocupante(X+.8,Z)||ocupante(X-.8,Z)||ocupante(X,Z+.8)||ocupante(X,Z-.8))continue
  let ok=true;for(let t=.1;t<.9;t+=.05)if(ocupante(X+(x+n[0]*.4-X)*t,Z+(z+n[1]*.4-Z)*t))ok=false
  if(ok&&(!mejor||l+D*.3>mejor.p))mejor={p:l+D*.3,X,Z}
 }
 return mejor&&{id,de:[mejor.X,mejor.Z],a:[x,z],fov:72,mira:1.6,tam:[1000,640]}
}
for(const id of process.argv.slice(4)){
 const r=inf.inmuebles.find(q=>q.id===id)
 if(!r?.detalle.length){
  const c=(inf.portales?.[id]||[]).map(q=>camara(id,q.x,q.z,[q.nx,q.nz])).find(Boolean)
  if(c){out.push(c);continue}
  // Sin puerta registrada: el lado más largo que admita una cámara.
  const lados=(huellas.get(id)||[]).flatMap(p=>p.map(([x,z],i)=>{const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z)||1;return [L,(x+u)/2,(z+v)/2,[(v-z)/L,-(u-x)/L]]})).sort((a,b)=>b[0]-a[0])
  const e=lados.map(([,x,z,n])=>camara(id,x,z,n)).find(Boolean)
  if(e)out.push(e);else console.log('sin cámara',id)
  continue
 }
 const g=new Map();for(const h of r.detalle){const k=h.n.map(q=>q.toFixed(1)).join();if(!g.has(k))g.set(k,[]);g.get(k).push(h)}
 const peso=h=>(h.tipo==='puerta'?3:1)*({'Crítico':3,Grave:2}[h.grado]||.3)
 let hecho=false
 for(const l of [...g.values()].sort((a,b)=>b.reduce((s,h)=>s+peso(h),0)-a.reduce((s,h)=>s+peso(h),0))){
  for(const h of l.sort((a,b)=>peso(b)-peso(a))){const c=camara(id,h.x,h.z,h.n);if(c){out.push(c);hecho=true;break}}
  if(hecho)break
 }
 if(!hecho)console.log('sin cámara',id)
}
writeFileSync(process.argv[3],JSON.stringify(out))
