// Santa María Real (0.47): terreno y urbanización alrededor de la iglesia. No toca el templo.
// Muro de contención de sillería con imposta y pretil sobre la Rúa Teodoro de Quirós, escalinatas de la Rúa Felipe Prieto y
// del atrio, enlosado, cruceiro, farolas, bancos y arbolado. Fuentes y certezas: docs-santa-maria-real/INFORME.md.
import * as T from 'three'
import {suelo,registrarPlataforma} from '../altimetria.js'
import {F41,S41} from '../mise41/materiales41.js'
import {caja,prisma,paralela} from '../real/kit40.js'
import {viga} from '../mise41/taller41.js'
import {HIERRO} from '../fase2/taller42.js'
import {registrarFarola} from '../fachadas35.js'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
import {SM} from '../santamaria.js'
import {DATOS47 as D,ESCALERAS47,campo47,cota47,enHuella47,enTemplo47} from './cota47.mjs'
export {cota47,enHuella47}
registrarPlataforma('Santa María',(x,z)=>enHuella47(x,z)&&!enTemplo47(x,z)&&cota47(x,z)!==null,(x,z)=>cota47(x,z)-D.capa)   // la red a pie suma el grueso del enlosado
const M=D.muro,LOSA=0xb4b0a7,LOSAS=[0xb4b0a7,0xaea697,0xb9b3a6,0xa9a49b]
const azar=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
// --- Pavimento ---
export function suelo47(b){
 for(const q of D.zonas){const v=q.v,P=i=>[v[i*3]/100,v[i*3+2]/1000,v[i*3+1]/100]
  for(let i=0;i<q.t.length;i+=3)b.tri(P(q.t[i]),P(q.t[i+1]),P(q.t[i+2]),LOSA)
  // Canto hacia abajo en todo el borde: la unión con el pavimento contiguo nunca enseña el vacío
  for(let i=0;i<q.borde.length;i++){const [x,z]=q.borde[i],[u,w]=q.borde[(i+1)%q.borde.length],n=Math.max(1,Math.ceil(Math.hypot(u-x,w-z)/2))
   for(let j=0;j<n;j++){const a=[x+(u-x)*j/n,z+(w-z)*j/n],c=[x+(u-x)*(j+1)/n,z+(w-z)*(j+1)/n],ya=campo47(q.id,...a),yc=campo47(q.id,...c);b.quad([a[0],ya-.3,a[1]],[c[0],yc-.3,c[1]],[c[0],yc,c[1]],[a[0],ya,a[1]],LOSA)}}
 }
}
export const giro47=(x,z)=>x>-68.6?Math.PI/2:x<-103?0:-.17
// --- Peldaños: losas de 1,2 a 2 m con tonos distintos, como en las fotos ---
const GRADA=[0xa79c89,0x9c907d,0xb0a694,0x958a7a],TABICA=0x8d8374
function peldanos(b,e,semilla){
 const W=Math.hypot(e.alta[1][0]-e.alta[0][0],e.alta[1][1]-e.alta[0][1]),n=e.n
 for(let i=0;i<n;i++){                               // tabica i en s=i/(n-1); huella hasta la siguiente
  const s=i/(n-1),s1=(i+1)/(n-1);let t=0,j=0
  while(t<1-1e-6){let d=(1.15+azar(semilla*977+i*131+j*17)*.95)/W;if(t+d*1.5>1)d=1-t
   const a=e.en(s,t),c=e.en(s,t+d),k=GRADA[Math.floor(azar(semilla*31+i*57+j*7)*4)],P=(q,y)=>[q[0],y,q[1]]
   const f0=i===n-1?.7:.02;b.quad(P(a,e.y(i+1,t)-f0),P(c,e.y(i+1,t+d)-f0),P(c,e.y(i,t+d)),P(a,e.y(i,t)),i===n-1?TABICA:k)
   if(i<n-1){const f=e.en(s1,t+d),g=e.en(s1,t);b.quad(P(a,e.y(i+1,t)),P(g,e.y(i+1,t)),P(f,e.y(i+1,t+d)),P(c,e.y(i+1,t+d)),k)}
   t+=d;j++}
 }
 // Costados cerrados hasta bajo el terreno
 for(const t of [0,1])for(let i=0;i<n-1;i++){const a=e.en(i/(n-1),t),c=e.en((i+1)/(n-1),t),y=e.y(i+1,t),v=[[a[0],y-1.2,a[1]],[c[0],y-1.2,c[1]],[c[0],y,c[1]],[a[0],y,a[1]]];b.quad(...v,TABICA);b.quad(...v.reverse(),TABICA)}
}
// --- Muro de sillería ---
const SILLAR=[0xa3947c,0x9a8c78,0xab9d86,0x92877a,0xb0a08a,0xa08a72,0x8b8276,0xa99a8c],MORTERO=0x6f685c,LABRA=0xb3a992,LABRA2=0xa89e8a
// Paño visto de A a B: hiladas paralelas a la imposta (alta), sillares de 35 a 75 cm; el pie sigue al pavimento de abajo
function sillares(b,A,B,alta,pie,sal,semilla,hil=.31){
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[u[1],-u[0]],P=(s,y,o)=>[A[0]+u[0]*s+n[0]*o*sal,y,A[1]+u[1]*s+n[1]*o*sal]
 const q=(s0,s1,ya0,ya1,yb0,yb1,o,k)=>{const v=[P(s0,yb0,o),P(s1,yb1,o),P(s1,ya1,o),P(s0,ya0,o)];b.quad(...(sal>0?v:v.reverse()),k)}
 const N=Math.ceil(L/2);for(let i=0;i<N;i++){const s0=L*i/N,s1=L*(i+1)/N;q(s0,s1,alta(s0),alta(s1),pie(s0)-.5,pie(s1)-.5,0,MORTERO)}
 let H=0;for(let i=0;i<=20;i++)H=Math.max(H,alta(L*i/20)-pie(L*i/20))
 for(let f=0;f*hil<H+.1;f++){const C=[0];let s=(.3+azar(semilla+f*71)*.4)*(f%2?1:.62),j=0
  while(s<L-.3){C.push(s);s+=.36+azar(semilla*7+f*137+j++*29)*.42}C.push(L)                     // esquinas trabadas: el primer y el último sillar llegan al canto
  for(j=1;j<C.length;j++){const s0=j>1?C[j-1]+.007:-.013,s1=j<C.length-1?C[j]-.007:L+.013,a=alta(s0)-f*hil-.006,c=alta(s1)-f*hil-.006;if(Math.max(a-pie(s0),c-pie(s1))<-.1)continue
   q(s0,s1,a,c,a-hil+.013,c-hil+.013,.014,SILLAR[Math.floor(azar(semilla*13+f*331+j*97)*8)])}}
}
const medio=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]
// Pretil con imposta y albardilla. ejes: puntos del eje; arriba(x,z) cota del atrio; ALTO sobre él
const ALTO=.56
function pretil(b,p,lado,semilla){
 const g=M.G/2,q1=paralela(p,g),q2=paralela(p,-g),d1=(q1[0][0]-p[0][0])*(p[1][1]-p[0][1])*lado-(q1[0][1]-p[0][1])*(p[1][0]-p[0][0])*lado>0,FU=d1?q1:q2,DE=d1?q2:q1   // caras a inglete en las esquinas
 for(let i=1;i<p.length;i++){
  const A=p[i-1],B=p[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],m=[u[1]*lado,-u[0]*lado]   // m: normal hacia la calle de abajo
  const a0=A,b0=B,Lx=L,F=FU[i-1],E=FU[i],I=DE[i-1],J=DE[i]
  const alto=(P,Q)=>s=>campo47('atrio',...medio(P,Q,s/Lx)),aF=alto(a0,b0),fuera=s=>{const [x,z]=medio(F,E,s/Lx);const y=cota47(x+m[0]*.12,z+m[1]*.12);return y??suelo(x,z)}
  sillares(b,F,E,s=>aF(s)-.02,fuera,lado,semilla+i*11)                    // muro de contención
  sillares(b,F,E,s=>aF(s)+ALTO-.13,s=>aF(s)+.13,lado,semilla+i*11+5,.3)     // cara exterior del pretil
  sillares(b,I,J,s=>aF(s)+ALTO-.13,s=>aF(s)-.02,-lado,semilla+i*11+8,.44)   // cara interior
  const N=Math.max(1,Math.round(Lx/1.25))
  for(let j=0;j<N;j++){const c=medio(a0,b0,(j+.004)/N),d=medio(a0,b0,(j+.996)/N),y0=aF(Lx*j/N),y1=aF(Lx*(j+1)/N),k=j%3?LABRA:LABRA2,o=[m[0]*(g+.0),m[1]*(g+.0)]
   viga(b,[c[0]+o[0],y0+.055,c[1]+o[1]],[d[0]+o[0],y1+.055,d[1]+o[1]],.17,.15,k)                                        // imposta: bocel saliente a la cota del atrio
   viga(b,[c[0],y0+ALTO-.065,c[1]],[d[0],y1+ALTO-.065,d[1]],M.G+.1,.13,k)}                                            // albardilla
  for(const [P,Q,s] of [[a0,F,0],[b0,E,Lx]]){if(s?i<p.length-1:i>1)continue;const y=aF(s),R=[2*P[0]-Q[0],2*P[1]-Q[1]],pie=Math.min(fuera(s),y)-.5;b.quad([Q[0],pie,Q[1]],[R[0],pie,R[1]],[R[0],y+ALTO-.12,R[1]],[Q[0],y+ALTO-.12,Q[1]],SILLAR[(i+(s?1:3))%8])}
 }
}
// --- Piezas ---
export const FAROLAS47=[[-68.5,673.45,1],[-68.5,685.2,1],[-68.5,698.3,1],[-68.5,711.7,1],[-77.0,674.75,1],[-97.75,677.5,1],[-103.25,678.75,1]],DADOS47=[[-68.5,679.4],[-68.5,691.8],[-68.5,705],[-72.8,674.1],[-103.25,682.4]]
function farola(b,x,y,z,h=3.15){
 prisma(b,x,z,[[y,.2],[y+.09,.2],[y+.14,.15],[y+.3,.165],[y+.46,.13],[y+.56,.075],[y+.62,.105],[y+.68,.06],[y+h*.62,.05],[y+h*.64,.072],[y+h*.66,.046],[y+h,.038],[y+h+.05,.085],[y+h+.1,.05]],HIERRO,10)
 const Y=y+h;prisma(b,x,z,[[Y+.1,.09],[Y+.56,.18]],0xffe6bc,4,Math.PI/4);prisma(b,x,z,[[Y+.55,.235],[Y+.6,.24],[Y+.76,.12],[Y+.86,.07],[Y+.95,.08],[Y+1.04,.015]],HIERRO,6)
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;viga(b,[x+Math.cos(a)*.1,Y+.11,z+Math.sin(a)*.1],[x+Math.cos(a)*.195,Y+.56,z+Math.sin(a)*.195],.02,.02,HIERRO)}
 registrarFarola(x,Y+.4,z)
}
export function piezas47(b){
 const alto=(x,z)=>campo47('atrio',x,z)
 for(const [x,z] of FAROLAS47){const y=alto(x,z)+ALTO,a=x<-70?-.17:0;caja(b,x,y-.03,z,.6,.46,.6,LABRA2,a);caja(b,x,y+.43,z,.64,.05,.64,LABRA,a);farola(b,x,y+.48,z)}
 for(const [x,z] of DADOS47){const y=alto(x,z)+ALTO;caja(b,x,y-.03,z,.54,.5,.54,LABRA,x<-70?-.17:0)}
 // Cruceiro: gradas y basa provisionales (en las fotos las tapa el pretil); fuste, capitel y cruz por proporción fotográfica. Sin figura.
 {const x=-70.6,z=675.9,y=alto(x,z),a=-.17
  for(const [w,h,o] of [[1.5,.2,0],[1.05,.2,.2]])caja(b,x,y+o-(o?0:.12),z,w,h+(o?0:.12),w,LABRA2,a);caja(b,x,y+.4,z,.5,.42,.5,LABRA,a)
  prisma(b,x,z,[[y+.82,.155],[y+.95,.15],[y+2.95,.125]],LABRA2,8,Math.PI/8);prisma(b,x,z,[[y+2.93,.13],[y+2.98,.17],[y+3.03,.13],[y+3.16,.2],[y+3.24,.23],[y+3.3,.23]],LABRA,8,Math.PI/8)
  caja(b,x,y+3.3,z,.17,1.05,.15,LABRA2,a);caja(b,x,y+3.86,z,.17,.17,.74,LABRA2,a,false)}
 // Hito informativo, sin rótulo legible en las fotos
 {const x=-70.7,z=681.4,y=alto(x,z);caja(b,x,y-.05,z,.16,1.95,.55,0x4b4f52,0)}
 // Bancos de piedra tosca junto a los tres árboles del este
 for(const [x,z] of [[-75.9,713.75],[-80.9,713.75],[-90.6,713.45]]){const y=alto(x,z);for(const d of [-.62,.62])caja(b,x+d,y-.08,z,.3,.41,.42,LABRA2);caja(b,x,y+.32,z,1.75,.17,.5,LABRA,.02,false)}
}
// --- Encuentro con el templo: gradas de la portada y de la puerta norte. El templo no se mueve. ---
export function gradas47(b,piso){
 const c=Math.cos(SM.A),s=Math.sin(SM.A),P=(u,y,v)=>[SM.X0+c*u-s*v,y,SM.Z0+s*u+c*v]
 const grada=(u0,u1,v0,v1,fu,fv,hu,meseta)=>{                       // rectángulo de la meseta y avance (fu,fv) de cada peldaño
  const pie=Math.min(...[[u0,v0],[u1,v0],[u0,v1],[u1,v1]].map(([u,v])=>{const q=P(u+fu*2,0,v+fv*2);return campo47('atrio',q[0],q[2])})),n=Math.max(1,Math.round((piso-pie)/.185)),h=(piso-pie)/n
  for(let i=0;i<n;i++){const e=i*hu,a=[u0+Math.min(0,fu)*e-(fv?0:0),u1+Math.max(0,fu)*e],d=[v0+Math.min(0,fv)*e,v1+Math.max(0,fv)*e]
   const y=piso-h*i-(i?0:.004),y0=pie-.35,C=[[a[0],d[0]],[a[1],d[0]],[a[1],d[1]],[a[0],d[1]]],k=GRADA[(i*3+1)%4]
   b.quad(P(C[0][0],y,C[0][1]),P(C[3][0],y,C[3][1]),P(C[2][0],y,C[2][1]),P(C[1][0],y,C[1][1]),k)
   for(let j=0;j<4;j++){const p=C[j],q=C[(j+1)%4];b.quad(P(p[0],y0,p[1]),P(p[0],y,p[1]),P(q[0],y,q[1]),P(q[0],y0,q[1]),k)}}
 }
 grada(-3.28,3.33,-1.12,.1,0,-1,.31)      // portada, entre las dos torres
 grada(8,9.05,5.15,7.45,1,0,.3)           // puerta norte
}
// --- Arbolado: ocho ejemplares podados en sombrilla (posiciones OSM contrastadas con PNOA) ---
export const ARBOLES47=[[-70.14,683.2],[-70.12,688.4],[-69.9,694],[-69.85,699.5],[-69.6,705],[-75.98,712.3],[-80.9,712.3],[-90.8,711.9]]
export function verde47(){
 ARBOLES47.forEach(([x,z],i)=>{const y=campo47('atrio',x,z),s=Math.sin(i*2.1),R=2.35+.18*s,X=x<-75?x:x-.55
  anotarTronco(X,y-.1,z,y+2.9,.17+.02*s,R);anotarCopa(X,y+4.35+.15*s,z,R,1.35,R,i%3?0x3d5a39:0x41633b)
  for(let k=0;k<4;k++){const a=k*1.57+i;anotarCopa(X+Math.cos(a)*R*.52,y+4.0+.12*Math.sin(k+i),z+Math.sin(a)*R*.52,R*.6,.95,R*.6,k%2?0x3d5a39:0x415b37)}})
}
// --- Retirada del dibujo antiguo bajo la obra ---
const REC=D.recorte.map(t=>{const [a,b,c]=t,s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return s>0?t:[a,c,b]}),HX=D.huella.map(q=>q[0]),HZ=D.huella.map(q=>q[1]),X0=Math.min(...HX),X1=Math.max(...HX),Z0=Math.min(...HZ),Z1=Math.max(...HZ)
const corta=(p,f)=>{const d=[],e=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=f(a),v=f(b);(u>=0?d:e).push(a);if(u*v<0){const t=u/(u-v),m=a.map((q,k)=>q+(b[k]-q)*t);d.push(m);e.push(m)}}return [d,e]}
const area=p=>{let s=0;for(let i=1;i<p.length-1;i++)s+=Math.abs((p[i][0]-p[0][0])*(p[i+1][1]-p[0][1])-(p[i][1]-p[0][1])*(p[i+1][0]-p[0][0]));return s/2}
/** Recorta de una malla sin índice (aún sin sectorizar) todo lo que cae en la huella de la obra. Conserva el resto intacto. */
export function recortar47(malla){
 const g=malla.geometry;if(!g?.attributes.position||g.index)return malla
 const A=g.attributes,p=A.position.array,n=p.length/9,fuera=[];let hay=false;const quita=new Uint8Array(n)
 for(let t=0;t<n;t++){const i=t*9;if(p[i+1]<5||Math.max(p[i],p[i+3],p[i+6])<X0||Math.min(p[i],p[i+3],p[i+6])>X1||Math.max(p[i+2],p[i+5],p[i+8])<Z0||Math.min(p[i+2],p[i+5],p[i+8])>Z1)continue
  let trozos=[[[p[i],p[i+2],1,0,0],[p[i+3],p[i+5],0,1,0],[p[i+6],p[i+8],0,0,1]]],toca=false;const vertical=area(trozos[0])<1e-5
  if(vertical){if(enHuella47((p[i]+p[i+3]+p[i+6])/3,(p[i+2]+p[i+5]+p[i+8])/3)){quita[t]=1;hay=true}continue}
  for(const r of REC){const sig=[];for(let q of trozos){const antes=q,sale=[];let dentroQ=q
    for(let k=0;k<3&&dentroQ.length>2;k++){const a=r[k],b=r[(k+1)%3],[d,e]=corta(dentroQ,v=>(b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]));if(e.length>2&&area(e)>2e-5)sale.push(e);dentroQ=d}
    if(dentroQ.length>2&&area(dentroQ)>2e-5){toca=true;sig.push(...sale)}else sig.push(antes)}trozos=sig}
  if(!toca)continue;quita[t]=1;hay=true;for(const q of trozos)for(let k=1;k<q.length-1;k++)fuera.push([t,q[0],q[k],q[k+1]])}
 if(!hay)return malla
 let q=0;for(let t=0;t<n;t++)if(!quita[t])q++
 for(const k in A){const a=A[k],m=a.itemSize,o=a.array,r=new o.constructor((q+fuera.length)*3*m);let w=0
  for(let t=0;t<n;t++)if(!quita[t]){r.set(o.subarray(t*3*m,(t+1)*3*m),w);w+=3*m}
  const mezcla=o instanceof Float32Array;for(const [t,...v] of fuera)for(let j=0;j<3;j++)for(let e=0;e<m;e++)r[w++]=mezcla?o[t*3*m+e]*v[j][2]+o[(t*3+1)*m+e]*v[j][3]+o[(t*3+2)*m+e]*v[j][4]:o[(t*3+j)*m+e]
  g.setAttribute(k,new T.BufferAttribute(r,m,a.normalized))}
 g.boundingBox=g.boundingSphere=null;return malla
}
/** Lotes ya sectorizados: anula los triángulos de suelo que caen enteros en la huella. */
export function vaciar47(grupo){
 grupo.traverse(m=>{const I=m.geometry?.index;if(!I||m.isInstancedMesh||!/suelo|bordillos|tabicas/i.test(m.name))return
  const p=m.geometry.attributes.position,a=I.array;let n=0;for(let i=0;i<a.length;i+=3)if([0,1,2].every(k=>enHuella47(p.getX(a[i+k]),p.getZ(a[i+k])))){a[i+1]=a[i+2]=a[i];n++}if(n)I.needsUpdate=true})
 return grupo
}
/** Monta la obra completa. piso: cota absoluta del pavimento interior del templo. */
export function* entorno47PorPasos(batch,porCajas,piso){
 const g=new T.Group();g.name='SantaMaria47'
 const lote=function*(nombre,f,celda,{sombra=true,...o}={}){const b=batch({modelo:true,contexto:'mise',...o});f(b);yield;const m=yield* b.meshPorPasos();m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo|peldanos/.test(nombre)?'atrio':'santamaria47';g.add(yield* porCajas(m,celda));yield}
 yield* lote('SantaMaria47_suelo',suelo47,24,{sombra:false,contexto:'pavimento',giro:giro47})
 yield* lote('SantaMaria47_peldanos',b=>{ESCALERAS47.forEach((e,i)=>peldanos(b,e,i+3));gradas47(b,piso)},24,{contexto:'piedra'})
 yield* lote('SantaMaria47_muro',b=>{pretil(b,[M.N1,M.NO,M.O1],-1,41);pretil(b,[M.SO0,M.SO1,M.SO2],-1,97)},24,{contexto:'piedra'})
 yield* lote('SantaMaria47_mobiliario',piezas47,30)
 verde47()
 return g
}
