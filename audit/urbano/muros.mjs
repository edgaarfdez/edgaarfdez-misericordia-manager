// Muros de contención con evidencia topográfica. Busca en el MDT del IGN (1 m) escalones reales: más de 1 m de salto en 2 m,
// fuera de edificios y sin cortar calles ni sendas. node audit/urbano/muros.mjs → muros_doc.json
import {ALT0,aUTM} from './mdt.mjs'
import {ocupante,huellas} from './auditar.mjs'
import {protegido,mapaBase as mapa} from './ambito.mjs'
import {suelo} from '../escena29.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const alt=(x,z)=>ALT0.altitud(x,z)-4.37
const vias=mapa.roads.map(([id,t,w,p,n])=>({id,t,w,p,n}))
export function via(x,z,mas=0){
 for(const q of vias)for(let i=1;i<q.p.length;i++){
  const [a,b]=q.p[i-1],[c,d]=q.p[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  if(Math.hypot(x-a-u*t,z-b-v*t)<Math.max(q.w,q.t==='footway'||q.t==='path'?2:q.w)/2+mas)return q
 }
 return null
}
const cerca=(x,z,r)=>{for(let a=0;a<8;a++)if(ocupante(x+r*Math.cos(a*.785),z+r*Math.sin(a*.785)))return true;return !!ocupante(x,z)}
const X0=-380,X1=500,Z0=332,Z1=862,W=X1-X0+1,g=new Map()
for(let x=X0;x<=X1;x++)for(let z=Z0;z<=Z1;z++){
 if(protegido(x,z))continue
 const dx=alt(x+1,z)-alt(x-1,z),dz=alt(x,z+1)-alt(x,z-1),s=Math.hypot(dx,dz)
 if(s>=1.05&&!cerca(x,z,.9)&&!via(x,z,.2))g.set((x-X0)+W*(z-Z0),{x,z,dx:dx/s,dz:dz/s,s})
}
// Cresta del gradiente
const K=(x,z)=>g.get((x-X0)+W*(z-Z0)),cresta=[...g.values()].filter(q=>{
 const a=K(Math.round(q.x+q.dx*1.2),Math.round(q.z+q.dz*1.2)),c=K(Math.round(q.x-q.dx*1.2),Math.round(q.z-q.dz*1.2))
 return !(a&&a.s>q.s)&&!(c&&c.s>=q.s)})
const libre=new Set(cresta),lineas=[]
cresta.sort((a,b)=>b.s-a.s)
for(const q of cresta){
 if(!libre.has(q))continue
 libre.delete(q);const l=[q]
 for(const sg of [1,-1])for(let c=q;;){
  const tx=-c.dz*sg,tz=c.dx*sg;let m=null,mp=0
  for(const e of libre){const u=e.x-c.x,v=e.z-c.z,d=Math.hypot(u,v);if(d>2.6)continue;const p=(u*tx+v*tz)/d;if(p>.72&&e.dx*c.dx+e.dz*c.dz>.7&&p/d>mp){m=e;mp=p/d}}
  if(!m)break
  libre.delete(m);sg>0?l.push(m):l.unshift(m);c=m
 }
 for(const e of [...libre])if(l.some(p=>Math.hypot(p.x-e.x,p.z-e.z)<1.6))libre.delete(e)
 lineas.push(l)
}
const muros=[]
for(const l of lineas){
 // suavizar el trazado y medir coronación y pie
 const p=l.map((q,i)=>{const v=l.slice(Math.max(0,i-2),i+3),n=v.length;return {x:v.reduce((a,e)=>a+e.x,0)/n,z:v.reduce((a,e)=>a+e.z,0)/n,dx:v.reduce((a,e)=>a+e.dx,0)/n,dz:v.reduce((a,e)=>a+e.dz,0)/n}})
 const r=[p[0]];for(const q of p.slice(1,-1))if(Math.hypot(q.x-r.at(-1).x,q.z-r.at(-1).z)>=2.4)r.push(q);if(p.length>1)r.push(p.at(-1))
 let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i].x-r[i-1].x,r[i].z-r[i-1].z)
 if(L<5)continue
 for(const q of r){
  const m=Math.hypot(q.dx,q.dz)||1;q.dx/=m;q.dz/=m
  const sube=s=>{let d=.5,h=alt(q.x+q.dx*s*.5,q.z+q.dz*s*.5);while(d<3){const e=alt(q.x+q.dx*s*(d+.5),q.z+q.dz*s*(d+.5));if((e-h)*s<.16)break;h=e;d+=.5}return [h,d]}
  ;[q.alto,q.da]=sube(1);[q.pie,q.dp]=sube(-1)
 }
 const salto=r.map(q=>q.alto-q.pie).sort((a,b)=>a-b),med=salto[salto.length>>1],ancho=r.map(q=>q.da+q.dp).sort((a,b)=>a-b)[r.length>>1]
 const mx=r[r.length>>1],v=via(mx.x-mx.dx*3,mx.z-mx.dz*3,2.5)||via(mx.x+mx.dx*3,mx.z+mx.dz*3,2.5)
 muros.push({L:+L.toFixed(1),salto:+med.toFixed(2),ancho,pend:+(med/ancho).toFixed(2),via:v?.n||v?.id||'',junto:cerca(mx.x,mx.z,3),p:r.map(q=>[q.x,q.z,q.alto,q.pie,q.dx,q.dz,q.da,q.dp].map(e=>+e.toFixed(2)))})
}
muros.sort((a,b)=>b.L*b.salto-a.L*a.salto)
//
console.log(muros.length,'escalones',muros.reduce((a,m)=>a+m.L,0).toFixed(0),'m')
for(const m of muros.slice(0,60))console.log(m.L,m.salto,'ancho',m.ancho,'p',m.pend,m.via,m.junto?'junto a edificio':'',m.p[m.p.length>>1].slice(0,2).join())
// ---- Muros que se construyen: solo los que tienen foto de la parcela sobre un escalón medido. Los demás se listan sin construir.
const suma=(l,n)=>l.reduce((a,b)=>a+b,0)/n
const cercano=(x,z)=>muros.map(m=>[Math.min(...m.p.map(q=>Math.hypot(q[0]-x,q[1]-z))),m]).sort((a,b)=>a[0]-b[0])[0][1]
const obra=(m,o)=>{
 m.usado=true
 const p=m.p.map(([x,z,alto,pie,dx,dz,da,dp])=>{
  // El paramento va al pie del escalón; el trasdós se rellena hasta la cota alta.
  let r=Math.max(0,dp-.3);while(r>0&&via(x-dx*r,z-dz*r,.35))r-=.1
  const X=x-dx*r,Z=z-dz*r,T=r+da
  return [X,Z,suelo(X+dx*T,Z+dz*T),suelo(X-dx*.5,Z-dz*.5),dx,dz,T].map(e=>+e.toFixed(2))
 }).filter(q=>q[2]-q[3]>.35)
 return p.length>1&&{...o,L:m.L,salto:+(suma(p.map(q=>q[2]-q[3]),p.length)).toFixed(2),pend:m.pend,p}
}
// Cierres vistos en foto y colocados sobre la linde oficial de la parcela (documental/parcelas.json): [ref, lado, id, datos].
function lindes(){
 const P=JSON.parse(readFileSync('audit/urbano/documental/parcelas.json')),g=([E,N])=>{const e=E-612721.259,n=N-4835578.943;return [.362*e+.93218*n,.93218*e-.362*n]}
 return [
  ['3353408',6,{id:'M4',mat:'revoco',libre:2.8,puerta:[.5,1.1,2.1],foto:'3353408PJ1335S',nota:'cierre revocado de solar, de unos 3 m, con puerta'}],
  ['3353931',4,{id:'M5',mat:'mamposteria',libre:2.5,puerta:[.5,2,2.2],foto:'3353931PJ1335S',nota:'patio cerrado con muro de mampostería y portón'}],
  ['3456310',3,{id:'M6',mat:'hormigon',libre:.35,reja:1,jardin:1,foto:'3456310PJ1335N',nota:'ladera ajardinada con murete de hormigón y malla'}],
 ].map(([ref,i,o])=>{
  const q=P[ref].map(g),a=q[i],b=q[(i+1)%q.length],cx=q.reduce((s,r)=>s+r[0],0)/q.length,cz=q.reduce((s,r)=>s+r[1],0)/q.length,L=Math.hypot(b[0]-a[0],b[1]-a[1])
  let dx=-(b[1]-a[1])/L,dz=(b[0]-a[0])/L;if((cx-a[0])*dx+(cz-a[1])*dz<0){dx=-dx;dz=-dz}
  const n=Math.max(1,Math.round(L/(o.jardin?1.6:3))),tramos=[[]]
  // Solo donde la linde no está edificada.
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;const e=k===0?.4:k===n?-.4:0,ux=(b[0]-a[0])/L*e,uz=(b[1]-a[1])/L*e;if(ocupante(x+ux+dx*.25,z+uz+dz*.25)||o.jardin&&[1,2,3].some(d=>ocupante(x+ux+dx*d,z+uz+dz*d))){tramos.push([]);continue};const pie=suelo(x-dx*.3,z-dz*.3);tramos.at(-1).push([x,z,Math.max(pie,suelo(x+dx*.6,z+dz*.6)),pie,dx,dz,0].map(e=>+e.toFixed(2)))}
  const p=tramos.sort((a,b)=>b.length-a.length)[0]   // tramo continuo más largo, sin saltar por delante de un edificio
  return p.length>1&&{...o,L:+Math.hypot(p.at(-1)[0]-p[0][0],p.at(-1)[1]-p[0][1]).toFixed(1),p}
 })
}
const hechos=[
 obra(cercano(145.4,571.4),{id:'M1',mat:'revoco',reja:1,foto:'3456513PJ1335N',nota:'finca elevada con muro revocado y verja hacia la avenida'}),
 obra(cercano(340.6,573.2),{id:'M2',mat:'hormigon',foto:'3558305PJ1335N',nota:'muro de contención de hormigón de la explanada bajo el colegio'}),
 {id:'M3',mat:'hormigon',reja:1,foto:'3353977PJ1335S, 3353978PJ1335S',nota:'jardín elevado junto a la muralla: murete con verja; borde del jardín según OSM 220629927',libre:.75,L:12.8,p:[[-133.2,720.75],[-129,720.83],[-124.8,720.92],[-120.6,721]].map(([x,z])=>[x,z,suelo(x,z)+.02,suelo(x,z-.6),0,1,0].map(e=>+e.toFixed(2)))},
...lindes(),
].filter(Boolean)
writeFileSync('muros_doc.json',JSON.stringify(hechos))
const resto=muros.filter(m=>!m.usado&&Math.min(...m.p.map(q=>q[3]))>-1.2)
writeFileSync('audit/urbano/resultados/escalones_terreno.json',JSON.stringify(resto.map(({p,...m})=>({...m,tipo:m.pend>=.95?'escarpe sin confirmar':'talud',centro:p[p.length>>1].slice(0,4)}))))
console.log('muros',hechos.map(m=>`${m.id} ${m.mat} ${m.L} m, ${m.salto??m.libre} m`));console.log('sin construir',resto.length,'taludes',resto.filter(m=>m.pend<.95).length)
