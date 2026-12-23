import {superficie} from './suelo3612.mjs'
// Campo de distancias compartido. Paso de 25 cm y plazas reservadas incluso vacías.
export const pasos=[[9,503.7],[26,503.7],[43,504],[61,508.7],[79,515],[97,521]]
let campo
export function accesos(sitios,punto){
 if(campo)return (...args)=>campo(punto,...args)
 const w=452,N=w*368,idx=(x,z)=>Math.round((x+6)*4)+w*Math.round((z-438)*4)
 const x=i=>i%w/4-6,z=i=>438+Math.floor(i/w)/4
 const coste=new Uint8Array(N),dist=new Float64Array(N).fill(Infinity),sig=new Int32Array(N).fill(-1)
 const cola=[]
 for(let i=0;i<N;i++){
  const a=x(i),b=z(i),t=superficie(a,b)
  if(t==='asfalto'){
   if(pasos.some(([u,v])=>Math.abs(a-u)<.86&&Math.abs(b-v)<4))coste[i]=5
  }else if(t==='parking'||t==='acera'||t==='borde'||!t&&b>507&&b<524)coste[i]=t==='borde'?6:!t?4:1
  if(t==='acera'&&b>=509&&a>5&&a<84&&b<513+Math.max(0,a-48)*.4){
   dist[i]=0;cola.push(i)
  }
 }
 for(const [a,b,g] of sitios){
  const u=Math.cos(g),v=Math.sin(g)
  for(let j=-11;j<=11;j++)for(let k=-11;k<=11;k++)
   if(Math.abs(j*u+k*v)<8.6&&Math.abs(k*u-j*v)<4.2)coste[idx(a+j/4,b+k/4)]=0
 }
 const enCola=new Uint8Array(N)
 for(let n=0;n<cola.length;n++){
  const i=cola[n];enCola[i]=0
  for(const d of [1,-1,w,-w,w+1,w-1,-w+1,-w-1]){
   const j=i+d
   if(!coste[j]||Math.abs(x(j)-x(i))>1)continue
   const nuevo=dist[i]+coste[j]*(Math.abs(d)===1||Math.abs(d)===w?10:14)
   if(nuevo>=dist[j])continue
   dist[j]=nuevo;sig[j]=i
   if(!enCola[j]){cola.push(j);enCola[j]=1}
  }
 }
 campo=(punto,a,b,g)=>{
  const u=Math.cos(g),v=Math.sin(g),tr=[]
  let i=idx(a-v*1.25,b+u*1.25)
  if(!Number.isFinite(dist[i]))i=idx(a+v*1.25,b-u*1.25)
  if(!Number.isFinite(dist[i]))throw Error('Sin acceso '+[a,b,g])
  let prev=-1
  while(i>=0){
   const j=sig[i]
   if(!tr.length||j<0||j-i!==i-prev)tr.push(punto(x(i),z(i)))
   prev=i;i=j
  }
  return tr
 }
 return (...args)=>campo(punto,...args)
}
