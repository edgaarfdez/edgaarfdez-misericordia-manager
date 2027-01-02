// Asigna a cada triángulo del territorio su material físico, sin cambiar posición, normal ni color.
// El color documentado de cada fachada sigue mandando: aquí solo se decide de qué está hecha la superficie.
import * as T from 'three'
import {N,VIDRIO,ESCAPARATE,LUMINARIA,HOJA,PINTURA} from './capas.mjs'
import {superficieLote,registrarEscaparate,registrarFarola} from '../fachadas35.js'
import {MAT41} from '../mise41/materiales41.js'
import fachadas from '../fachadas_doc.json' with {type:'json'}
const s8=new T.Color()
const cache=new Map()
function perfil(r,g,b){
 const k=Math.round(r*1023)*1048576+Math.round(g*1023)*1024+Math.round(b*1023)
 let v=cache.get(k)
 if(!v){
  s8.setRGB(r,g,b).convertLinearToSRGB()
  const M=Math.max(s8.r,s8.g,s8.b),m=Math.min(s8.r,s8.g,s8.b),d=M-m
  let h=0
  if(d>1e-5)h=M===s8.r?((s8.g-s8.b)/d+6)%6:M===s8.g?(s8.b-s8.r)/d+2:(s8.r-s8.g)/d+4
  v={h:h*60,s:M?d/M:0,v:M,hex:(Math.round(s8.r*255)<<16)|(Math.round(s8.g*255)<<8)|Math.round(s8.b*255)}
  cache.set(k,v)
 }
 return v
}
// Fachadas que la documentación describe en piedra vista (P sillería, R mampostería, L ladrillo) y nunca en revoco.
const piedra=new Map()
{
 const revoco=new Set()
 for(const d of Object.values(fachadas))for(const l of d.l??[]){
  const c=l.c;if(c==null)continue
  if(l.a==='P'||l.a==='R'||l.a==='L')piedra.set(c,l.a);else revoco.add(c)
 }
 for(const c of revoco)piedra.delete(c)
}
const cerca=(hex,lista)=>lista.includes(hex)
// Colores de la cartografía viaria (viario20.json y generadores de pavimento)
const ASFALTO=[0x767470,0x55595e,0x505456,0x4d5259],APARCA=[0x898983,0x838182],MARCA=[0xf3efe0,0xeee9db,0xe8e5d7,0xeee9d7]
const BORDE=[0xded6c4],ARENA=[0xcdbb9e,0xd1c5b4,0xc7b99a],SENDA=[0xb09075,0xb27b6c]
const RUA=[0xb7afa2,0xb4ada4]
export function capaDe({r,g,b,ny,area,largo,sobre,contexto,tipo}){
 if(tipo===1)return VIDRIO
 if(tipo===2)return ESCAPARATE
 if(tipo===3)return LUMINARIA
 const p=perfil(r,g,b),plano=ny>.86,inclinado=ny>.24&&ny<=.985,{h,s,v,hex}=p
 if(tipo===4||(h>68&&h<150&&s>.22&&!plano&&contexto==='verde'))return HOJA
 if(tipo===6)return N.madera
 if(tipo===7)return N.metal
 if(tipo===8)return N.corteza
 if(hex===0x9aa0a2||hex===0x8b9194||hex===0xa6a9a8||hex===0x8d9090)return N.metal   // 0.48: también las persianas metálicas bajadas. 0.44: aluminio de escaparates y zinc de bajantes; caían en hormigón y salían con coqueras
 const verde=h>62&&h<165&&s>.2
 const enSuelo=contexto==='real'&&ny>.86&&sobre<.45||contexto==='suelo'||contexto==='pavimento'||contexto==='puente'||(ny>.86&&sobre<.45)
 if(enSuelo&&ny>.3){
  if(cerca(hex,MARCA))return PINTURA
  if(cerca(hex,ASFALTO)||(v<.42&&s<.2))return N.asfalto
  if(cerca(hex,APARCA))return N.asfalto
  if(verde)return N.cesped
  if(cerca(hex,BORDE))return N.granito
  if(cerca(hex,SENDA)||cerca(hex,ARENA))return N.tierra
  if(cerca(hex,RUA))return N.losa
  if(hex===0xb7ac94)return N.tierra
  if(s>.36&&h<50)return N.tierra
  return N.losa
 }
 if(verde&&plano)return N.cesped
 // Cubiertas: pizarra azulada o gris oscura; teja anaranjada
 if(ny>.24&&sobre>2.2){
  if(tipo===5||(v<.52&&s<.34&&(h>170&&h<290||s<.12)))return N.pizarra
  if((h<34||h>345)&&s>.42&&inclinado)return N.teja
  if(v<.6&&s<.2)return N.pizarra
  return s<.09?N.hormigon:h>20&&h<55&&s<.4?N.granito:N.revoco
 }
 if(tipo===5)return N.pizarra
 const petreo=h>18&&h<62&&s>.07&&s<.42&&v>.4&&v<.86
 if(contexto==='muro'||contexto==='ribeira')return petreo||s<.2?(area>1.2?N.mamposteria:N.granito):N.revoco
 if(contexto==='piedra'){
  if(petreo||s<.12&&v<.8)return area>1.5&&ny<.5?N.silleria:N.granito
  if(v<.3)return N.metal
  return N.revoco
 }
 if(ny<.5&&area>1.1){
  const doc=piedra.get(hex)
  if(doc)return doc==='R'?N.mamposteria:doc==='L'?N.ladrillo:N.silleria
 }
 if(petreo&&area<1.1)return N.granito
 if(v<.34&&s<.3)return N.metal
 if(h>12&&h<40&&s>.34&&v<.62&&area<3.5)return N.madera
 if(s<.05&&v<.78)return N.hormigon
 return N.revoco
}
// 0.39: aceras de la villa. El color fija el material; el giro sale de la calle (real/aceras40.js).
const PAVIMENTO=new Map([[0x9c9a96,N.losagris],[0xa19c97,N.bicolor],[0x94938f,N.losagris],[0x8d8c89,N.hidraulica],[0xb4b0a7,N.losa],[0x85837f,N.adoquin],[0xb3afa4,N.adoquin],
 [0x55595e,N.asfalto],[0x767470,N.asfalto],[0x898983,N.hormigon],[0x9a9994,N.losagris],[0x77766f,N.hormigon]])
// 0.45: bloques de la escollera del paseo (mise41/entorno41.js). Por el suelo caían en losa, asfalto o adoquín y la piedra salía embaldosada.
// Los dos últimos tonos se comparten con tapas y adoquines, que son planos y están a cota de calle.
const ESCOLLERA=new Set([0x8f8b82,0x7d7a73,0xa09b90,0x55564f,0x4d5048]),ESCOLLERA_COMUN=new Set([0x6d6a64,0x86827a])
let suelo=()=>0
export const usarSuelo=f=>{suelo=f}
const azar=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return (n^n>>>16)>>>0}
const huella=id=>{let h=2166136261;for(const c of String(id??''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
// Genera acabado35 (turnos y esquinas de vano, ya existente), capa38 y uv38 en metros sobre la propia superficie.
export function vestir(g,{contexto='edificio',id,giro}={}){
 superficieLote(g)
 const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,q=g.attributes.acabado35.array
 const total=g.attributes.position.count,capa=new Uint8Array(total*4),uv=new Float32Array(total*2)
 const lote=huella(id)
 let tx=0,tz=0,bx=0,by=0,bz=0,ax=9,ay=9,az=9,af=-1
 for(let t=0,i=0;t<total;t+=3,i+=9){
  const nx=n[i],ny=n[i+1],nz=n[i+2]
  const ux=p[i+3]-p[i],uy=p[i+4]-p[i+1],uz=p[i+5]-p[i+2],vx=p[i+6]-p[i],vy=p[i+7]-p[i+1],vz=p[i+8]-p[i+2]
  const area=Math.sqrt((uy*vz-uz*vy)**2+(uz*vx-ux*vz)**2+(ux*vy-uy*vx)**2) // cuadrilátero de dos triángulos
  const tipo=q[t*2]>>2,any=Math.abs(ny)
  let sobre=9
  if(any>.24&&contexto!=='suelo'&&contexto!=='pavimento')sobre=(p[i+1]+p[i+4]+p[i+7])/3-suelo((p[i]+p[i+3]+p[i+6])/3,(p[i+2]+p[i+5]+p[i+8])/3)
  let k=contexto==='real'&&any>.5?PAVIMENTO.get(perfil(c[i],c[i+1],c[i+2]).hex):undefined
  if(contexto==='mise'&&tipo!==1&&tipo!==2&&tipo!==3){const m=MAT41.get(perfil(c[i],c[i+1],c[i+2]).hex);if(m)k=N[m];else if(any>.86&&sobre<.4&&perfil(c[i],c[i+1],c[i+2]).v>.7)k=PINTURA}
  if(contexto==='mise'&&tipo===0){const h=perfil(c[i],c[i+1],c[i+2]).hex;if(ESCOLLERA.has(h)||ESCOLLERA_COMUN.has(h)&&(any<.97||p[i+1]<-1.7||h===0x6d6a64&&area>.3))k=N.granito}
  if(k===undefined)k=capaDe({r:c[i],g:c[i+1],b:c[i+2],ny:any,area,sobre,contexto,tipo})
  // Linternas del Puente de la Misericordia: el modelo las distingue por su color (ffdd92)
  if(contexto==='puente'&&c[i]>.97&&Math.abs(c[i+1]-.723)<.02&&c[i+2]<.4){
   k=LUMINARIA;registrarFarola((p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3)
  }
  // Dos triángulos del mismo paño comparten base: la junta de la piedra no se corta en la diagonal.
  const plano=any>.93||((contexto==='suelo'||contexto==='pavimento'||contexto==='mise'&&sobre<.6)&&any>.3)
  if(!(af===+plano&&nx*ax+ny*ay+nz*az>.99990)){
   ax=nx;ay=ny;az=nz;af=+plano
   if(plano){tx=1;tz=0;bx=0;by=0;bz=1}
   else{
    const l=Math.sqrt(nx*nx+nz*nz)||1;tx=nz/l;tz=-nx/l
    bx=ny*tz;by=nz*tx-nx*tz;bz=-ny*tx
   }
  }
  let w=0,alto=0,semilla
  const x0=Math.min(p[i],p[i+3],p[i+6]),x1=Math.max(p[i],p[i+3],p[i+6]),z0=Math.min(p[i+2],p[i+5],p[i+8]),z1=Math.max(p[i+2],p[i+5],p[i+8])
  if(k===VIDRIO||k===ESCAPARATE){
   const y0=Math.min(p[i+1],p[i+4],p[i+7]),y1=Math.max(p[i+1],p[i+4],p[i+7])
   alto=y1-y0
   w=Math.sqrt((x1-x0)**2+(z1-z0)**2)
   // La semilla sale de la caja del vano: sus dos triángulos y sus dos caras comparten estancia y turno
   semilla=azar(Math.round((x0+x1)*5)*73856093^Math.round(y0*7)*19349663^Math.round((z0+z1)*5)*83492791)&255
   if(k===ESCAPARATE&&w>1&&alto>1&&any<.1)registrarEscaparate((x0+x1)/2,y0+alto*.62,(z0+z1)/2,nx,nz)
  }else semilla=lote?lote&255:azar(Math.round(p[i]/11)*73856093^Math.round(p[i+2]/11)*83492791)&255
  const g40=plano&&giro?giro((p[i]+p[i+3]+p[i+6])/3,(p[i+2]+p[i+5]+p[i+8])/3):0,cg=Math.cos(g40),sg=Math.sin(g40)
  for(let j=0;j<3;j++){
   const v=t+j,m=i+3*j
   capa[v*4]=k;capa[v*4+1]=Math.min(255,w*20);capa[v*4+2]=Math.min(255,alto*20);capa[v*4+3]=semilla
   uv[v*2]=g40?p[m]*cg+p[m+2]*sg:p[m]*tx+p[m+2]*tz
   uv[v*2+1]=g40?p[m+2]*cg-p[m]*sg:plano?p[m+2]:p[m]*bx+p[m+1]*by+p[m+2]*bz
  }
 }
 g.setAttribute('capa38',new T.BufferAttribute(capa,4))
 g.setAttribute('uv38',new T.BufferAttribute(uv,2))
 return g
}
