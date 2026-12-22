import {suelo} from './altimetria'
import {recorta,area2} from './atlas31.mjs'

// Sustituir solo la cara vertical preexistente. Mantener el contorno cartográfico
// y llevar el encuentro con el terreno a cada corte de la red de altimetría.
export function talud31(b,p,i,suelo){
 const [x,z]=p[i-1],[u,v]=p[i]
 const oeste=p[0][0]===-508.6&&p[i][0]<=-164.94
 const este=p[0][0]===380&&i<=10
 if(x===u&&z===v)return true
 const cortes=new Set([0,1]),l=Math.hypot(u-x,v-z)
 for(let j=1;j<Math.ceil(l/1.35);j++)cortes.add(j/Math.ceil(l/1.35))
 for(const [a,c] of [[x,u],[z,v],[x+z,u+v]]){
  for(let k=3*Math.ceil(Math.min(a,c)/3);k<Math.max(a,c);k+=3){
   const f=(k-a)/(c-a)
   if(f>0&&f<1)cortes.add(f)
  }
 }
 const ts=[...cortes].sort((a,c)=>a-c)
 b.anchor(0)
 const pos=(t,f)=>{
  const X=x+t*(u-x),Z=z+t*(v-z),top=suelo(X,Z)-.10
  return [X,-4.62+(top+4.62)*f,Z]
 }
 for(let j=1;j<ts.length;j++){
  const a=ts[j-1],c=ts[j]
  if(c-a<1e-8)continue
  // Franja húmeda, roca y coronación. Despiece interpretativo sin acceso nuevo.
  const pal=oeste||este?[0x766f59,0x716d5c,0x837c68,0x88836e]:[0x8e8879,0x948c7b,0x88847b,0x969184]
  for(const [y0,y1,color] of [[0,.35,0x586558],[.35,.86,pal[(j*31+i*17+(j>>2))%4]],[.86,1,oeste||este?0x85836c:0x9a9880]]){
   b.quad(pos(a,y0),pos(c,y0),pos(c,y1),pos(a,y1),color)
  }
 }
 b.anchor()
 return true
}
// Juntas longitudinales y transversales en viario20. Se subdivide la cara
// original sin superponer pavimento, ocupar calzada ni desplazar el bordillo.
export function paseo31(b,p,name,jardin=false){
 if(!['acera','borde','zona'].includes(name))return false
 const x=(p[0][0]+p[1][0]+p[2][0])/3,z=(p[0][2]+p[1][2]+p[2][2])/3
 const sur=x< -113&&z<126&&z> -35, norte=x>207&&x<382&&z>354&&z<427
 if(!sur&&!norte&&!jardin)return false
 const verde=name==='zona',borde=name==='borde'
 const ang=jardin?(x< -213?-.385:-.038):norte?-.24:x< -455?-.64:x< -221?-.207:x< -165?.09:.32
 const c=Math.cos(ang),s=Math.sin(ang)
 const coord=([a,,d])=>(a*c+d*s)/(verde?4.7:borde?.88:1.55)
 const dist=([a,,d])=>(d*c-a*s)/(verde?3.7:1.12)
 const pal=verde?[0x729459,0x77975a,0x759857,0x739755]:borde?[0xb3ada0,0xc0b9ab,0xbfb8aa,0xb5ad9e]:[0xc8beac,0xccc3b2,0xd1c7b6,0xc8c0b1]
 function bandas(t,fn,emit){
  const min=Math.floor(Math.min(...t.map(fn))),max=Math.floor(Math.max(...t.map(fn)))
  for(let i=min;i<=max;i++){
   const q=recorta(recorta(t,v=>fn(v)-i),v=>i+1-fn(v))
   if(q.length>=3)emit(q,i)
  }
 }
 bandas(p,coord,(t,i)=>{
  const dibuja=(q,j)=>{
   const color=pal[((31*i)^(61*j))&3]
   for(let k=2;k<q.length;k++){
    const [a,e,f]=[q[0],q[k-1],q[k]]
    if(Math.abs(area2([a[0],a[2]],[e[0],e[2]],[f[0],f[2]]))>1e-9)b.tri(a,e,f,color)
   }
  }
  if(borde)dibuja(t,0)
  else bandas(t,dist,dibuja)
 })
 return true
}

// Única huella nueva asignada, OSM 219485064. Dos niveles del inventario.
// Conservar aleros y vanos orientativos, sustituir el volumen genérico con
// tapa plana por cuatro faldones con cumbrera sobre el eje largo.
export function ameixoa(b,p,h,fine){
 const cota=Math.min(...p.map(([x,z])=>suelo(x,z)))
 const pared=0xe6d7bd,marco=0xf5ebd6,pizarra=0x505664
 const mix=(a,c,t)=>a.map((v,i)=>v+(c[i]-v)*t)
 const at=([x,z],y)=>[x,y,z]
 const a=mix(p[0],p[3],.5),c=mix(p[1],p[2],.5)
 const r=at(mix(a,c,.44),h+1.55),s=at(mix(a,c,.56),h+1.55)
 for(let i=0;i<4;i++){
  const u=p[i],v=p[(i+1)%4],A=at(u,h),C=at(v,h)
  const dx=v[0]-u[0],dz=v[1]-u[1],L=Math.hypot(dx,dz),ang=Math.atan2(dz,dx)
  const pt=(t,y,d=0)=>[u[0]+(dx*t-dz*d)/L,y,u[1]+(dz*t+dx*d)/L]
  const panel=(t,y,w,l,d,k)=>b.quad(pt(t-w/2,y,d),pt(t+w/2,y,d),pt(t+w/2,y+l,d),pt(t-w/2,y+l,d),k)
  b.quad(at(u,-.28),at(v,-.28),C,A,pared)
  if(i===0)b.quad(A,C,s,r,0x474e59)
  if(i===2)b.quad(A,C,r,s,pizarra)
  if(i%2)b.tri(A,C,i===1?s:r,0x596068)
  b.block(...pt(L/2,h-.17),L,.17,.24,marco,ang)
  // Encuentro de los cuatro faldones y goterón del alero ya modelado.
  const R=i===0||i===3?r:s,Q=i===0||i===3?s:r
  const arista=(U,V)=>{
   const offset=(p,k)=>[p[0]+k*dz/L,p[1]+.045,p[2]-k*dx/L]
   b.quad(offset(U,-.08),offset(V,-.08),offset(V,.08),offset(U,.08),0x383e47)
  }
  arista(A,R)
  if(i===0)arista(R,Q)
  if(!fine)continue
  b.block(...pt(L/2,h-.27,.096),L,.105,.082,0x595957,ang)
  panel(L/2,-.18,L,.67,.011,0x948773)
  panel(L/2,3.21,L,.11,.015,marco)
  for(let j=0;j<3;j++)for(let n=0;n<2;n++){
   const t=L*(j+.5)/3,y=.73+n*3.22
   const [X,,Z]=pt(t,0,.07)
   if(!n&&(i===0||suelo(X,Z)-cota>y-.12))continue // evitar huecos ficticios enterrados en el talud alto
   panel(t,y-.1,1.31,1.71,.031,marco)
   panel(t,y,1.11,1.48,.055,0x3c5965)
   panel(t,y,.052,1.49,.072,marco)
   panel(t,y+1.01,1.1,.048,.075,marco)
   b.block(...pt(t,y-.12,.078),1.42,.09,.18,0xbdb6a9,ang)
  }
 }
}
