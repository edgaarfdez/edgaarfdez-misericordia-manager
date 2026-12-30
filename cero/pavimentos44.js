// Pavimento enrasado (0.44): calles de plataforma única donde el viario dibujaba asfalto, arena o tiras de acera con bordillo.
// Datos: cero/fuente/pavimentos.py. El adoquín y la losa van a la cota de las aceras vecinas, sin escalón.
import D from './pavimentos44.json' with {type:'json'}
import {pega} from '../fase2/suelo42.js'
import {cota44,acera44,relleno44,sinBordillo44} from './ambito44.js'
import {hundimientoSF} from './sanfrancisco44.js'
const COLOR={losa:0xb4b0a7,adoquin:0xb3afa4,adoquin_ribera:0x85837f,asfalto:0x767470,caucho_azul:0x5f7488,caucho_gris:0x9aa3a6,caucho_rojo:0x7d4a45,losa_gris:0x9c9a96,bicolor:0xa19c97,losa_vial:0x94938f,hidraulica:0x8d8c89,losa_casco:0xb4b0a7}
// Al pie de la escalinata de San Francisco el MDT mezcla calle, peldaños y jardín: se pasa a una superficie reglada
const sua=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function cotaCalle(x,z){
 const y=acera44(x,z)-hundimientoSF(x,z);if(!(x>60&&x<66.5&&z>615.4&&z<623.5))return y
 const o=acera44(60,z)-hundimientoSF(60,z),e=z<617.5?3.24:3.24+(z-617.5)*.053,r=o+(e-o)*sua((x-60)/2.2);return r+(y-r)*sua((z-621)/2.5)
}
export function enrasado44(b){
 for(const {m,h,t,c} of D.zonas){const f=c?(x,z)=>[x/1000,cota44(x/1000,z/1000)+h,z/1000]:(x,z)=>[x/1000,cotaCalle(x/1000,z/1000)+h,z/1000]   // c: a la cota de la calzada
 ;for(let i=0;i<t.length;i+=6)pega(b,[[t[i],t[i+1]],[t[i+2],t[i+3]],[t[i+4],t[i+5]]],f,COLOR[m])}
 // Vado corrido: el enlosado baja hasta la calzada en 1,1 m
 for(const [x,z,u,w] of D.vados){const L=Math.hypot(u-x,w-z),n=Math.ceil(L/1.2),nx=(w-z)/L*1.1,nz=-(u-x)/L*1.1
  for(let i=0;i<n;i++){const p=t=>[x+(u-x)*t,z+(w-z)*t],a=p(i/n),c=p((i+1)/n),A=(q,d)=>{const X=q[0]+nx*d,Z=q[1]+nz*d;return [X,d?cota44(X,Z)+.012:acera44(X,Z)+.012,Z]};b.quad(A(a,1),A(c,1),A(c,0),A(a,0),COLOR.losa)}}
 // Bordillo de una línea abierta: canto y coronación de 15 cm hacia la acera (a la izquierda del sentido de la línea)
 for(const p of D.cantos)for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,w]=p[i],L=Math.hypot(u-x,w-z),nx=-(w-z)/L*.15,nz=(u-x)/L*.15,Q=([a,c],d,h)=>[a+nx*d,(h?acera44(a,c)+.014:cota44(a,c)-.05),c+nz*d]
  b.quad(Q(p[i-1],0,0),Q(p[i],0,0),Q(p[i],0,1),Q(p[i-1],0,1),0x8f8d88);b.quad(Q(p[i-1],0,1),Q(p[i],0,1),Q(p[i],1,1),Q(p[i-1],1,1),0x99968f)}
 // Canto de la plataforma donde el relleno la deja por encima de la acera antigua: sin él se veía la tierra por la junta
 for(const p of D.plataformas)for(let i=0,giro=p.reduce((s,[x,z],k)=>s+x*p[(k+1)%p.length][1]-p[(k+1)%p.length][0]*z,0);i<p.length;i++){const [x,z]=p[i],[u,w]=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(u-x,w-z)/.6))
  for(let j=0;j<n;j++){const q=t=>{const X=x+(u-x)*t,Z=z+(w-z)*t;return [X,Z,cotaCalle(X,Z)+.012,relleno44(X,Z)]},A=q(j/n),B=q((j+1)/n);if(Math.max(A[3],B[3])<.02&&A[1]>531)continue
   const P=(a,h)=>[a[0],a[2]-h*(a[3]+.18),a[1]];giro>0?b.quad(P(B,1),P(A,1),P(A,0),P(B,0),0xa79f8f):b.quad(P(A,1),P(B,1),P(B,0),P(A,0),0xa79f8f)}}
 // Costado de la acera en los pasos rebajados
 for(let i=0;i<D.faldas.length;i+=6){const [x,z,h,u,w,g]=D.faldas.slice(i,i+6),P=(X,Z,H,d)=>[X/1000,cota44(X/1000,Z/1000,198)-(198-H)/1000-d,Z/1000]
  if(sinBordillo44((x+u)/2000,(z+w)/2000))continue
  const a=P(x,z,h,0),c=P(u,w,g,0),e=P(u,w,g,.3),f=P(x,z,h,.3);b.quad(a,c,e,f,0xa79f8f)}
}
