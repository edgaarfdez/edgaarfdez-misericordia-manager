// Piezas pequeñas de la fase II sobre la rasante del ámbito (cota42). Cotas absolutas: lotes batch({modelo:true}).
import {caja,prisma} from '../real/kit40'
import {viga} from '../mise41/taller41'
import {suelo} from '../altimetria'
import {cota42,enFase2,CALZADA42,rampa42,suelo42} from './ambito42'
import {registrarFarola} from '../fachadas35'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
export const HIERRO=0x26302f,GRIS=0x8e9494
export const Y=(x,z)=>enFase2(x,z)?cota42(x,z):suelo(x,z)+.078
export const YC=(x,z)=>suelo42(x,z)+rampa42(x,z)+CALZADA42
// El motor atenúa la luz a 17 m: el foco se registra a 4,6 m para que el charco de luz llegue al suelo
export function bacul42(b,x,z,a,h=9){          // báculo municipal: caña oscura abajo, tubo gris y luminaria plana (Street View, ago 2026)
 const y=Y(x,z),c=Math.cos(a),s=Math.sin(a);prisma(b,x,z,[[y-.05,.19],[y+.1,.17],[y+.14,.13],[y+h*.52,.105],[y+h*.525,.07],[y+h,.05]],[0x2f3337,0x2f3337,0x2f3337,0x2f3337,GRIS],10)
 viga(b,[x,y+h-.03,z],[x+c*1.25,y+h+.12,z+s*1.25],.06,.06,GRIS);caja(b,x+c*1.5,y+h+.06,z+s*1.5,.7,.11,.27,0x4d5458,a,false);caja(b,x+c*1.52,y+h+.045,z+s*1.52,.5,.016,.19,0xffe6bc,a,false);registrarFarola(x+c*1.5,y+4.6,z+s*1.5)
}
export function proyector42(b,x,z,a,h=8.4){     // poste con dos proyectores
 const y=Y(x,z);prisma(b,x,z,[[y-.05,.16],[y+.12,.14],[y+h,.07]],0x3a3f43,10);const c=Math.cos(a),s=Math.sin(a);caja(b,x,y+h-.05,z,1.2,.07,.07,0x3a3f43,a+Math.PI/2)
 for(const g of [-.42,.42])caja(b,x-s*g+c*.12,y+h-.28,z+c*g+s*.12,.34,.36,.4,0x2f3337,a,false),caja(b,x-s*g+c*.3,y+h-.25,z+c*g+s*.3,.02,.28,.32,0xffe6bc,a,false);registrarFarola(x+c*.6,y+4.6,z+s*.6)
}
export function fernandina42(b,x,z,h=3.7){       // farol fernandino de fundición, el mismo del puente
 const y=Y(x,z);prisma(b,x,z,[[y-.05,.17],[y+.1,.165],[y+.16,.12],[y+.78,.1],[y+.84,.125],[y+.92,.07],[y+1.9,.055],[y+1.95,.075],[y+2,.052],[y+h,.042],[y+h+.06,.09],[y+h+.12,.05]],HIERRO,8)
 prisma(b,x,z,[[y+h+.12,.09],[y+h+.6,.185]],0xffe6bc,4,Math.PI/4);prisma(b,x,z,[[y+h+.58,.235],[y+h+.64,.24],[y+h+.8,.13],[y+h+.92,.075],[y+h+1.02,.085],[y+h+1.12,.015]],HIERRO,6)
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;viga(b,[x+Math.cos(a)*.1,y+h+.13,z+Math.sin(a)*.1],[x+Math.cos(a)*.2,y+h+.6,z+Math.sin(a)*.2],.02,.02,HIERRO)}
 registrarFarola(x,y+4.55,z)
}
export function bolardo42(b,x,z){const y=Y(x,z);prisma(b,x,z,[[y-.05,.055],[y+.86,.05],[y+.89,.065],[y+.95,.055],[y+.97,.01]],0x24282a,8)}
export function papelera42(b,x,z){const y=Y(x,z);prisma(b,x,z,[[y,.17],[y+.08,.17],[y+.1,.2],[y+.78,.22],[y+.82,.24],[y+.86,.2]],0x2c3336,10);prisma(b,x,z,[[y+.861,.17],[y+.862,.02]],0x14181a,10)}
export function tapa42(b,x,z,calle=false){const y=(calle?YC(x,z):Y(x,z))+.004;for(const [r,k,e] of [[.36,0x6d6a64,0],[.31,0x55524d,.004]])for(let i=0;i<14;i++){const p=j=>[x+r*Math.cos(j*Math.PI/7),y+e,z+r*Math.sin(j*Math.PI/7)];b.tri([x,y+e,z],p(i+1),p(i),k)}}
export function rejilla42(b,x,z,a){const y=YC(x,z)+.006;caja(b,x,y-.03,z,.74,.034,.42,0x5e5b55,a);for(let i=-4;i<=4;i++)caja(b,x+Math.cos(a)*i*.075,y+.003,z+Math.sin(a)*i*.075,.035,.004,.34,0x1f2021,a)}
export function contenedor42(b,x,z,a,k){const y=Y(x,z),c=Math.cos(a),s=Math.sin(a);caja(b,x,y+.16,z,1.35,.98,.95,k,a,false);caja(b,x,y+1.14,z,1.42,.1,1.02,k,a,false);caja(b,x-s*.12,y+1.23,z+c*.12,1.3,.08,.7,k,a,false);for(const i of [-1,1])for(const j of [-1,1])prisma(b,x+c*i*.55-s*j*.38,z+s*i*.55+c*j*.38,[[y,.07],[y+.17,.07]],0x222527,6)}
// Arbolado medido en la ortofoto: posición y radio de cada copa
export function arbol42(x,z,R,{H=2.6+R*1.35,k=0x55733c,alto=.68,tr,esp=0}={}){const y=Y(x,z);anotarCopa(x,y+H-R*alto,z,R,R*alto,R,k,esp);anotarTronco(x,y-.1,z,y+H-R*alto*.9,tr??(.09+R*.045),R)}
// Palmera canaria: estípite con cicatrices, corona de palmas arqueadas con foliolos y faldón seco
export function palmera42(b,x,z,h=6,R=3.9){
 const y=Y(x,z),n=12;for(let i=0;i<n;i++){const u=i/n,w=.42-.1*Math.sin(u*3);prisma(b,x,z,[[y-.1+(h+.1)*u,w+.05],[y-.1+(h+.1)*(u+1/n),w]],i%2?0x7a6750:0x6a5945,9,i*.35)}
 prisma(b,x,z,[[y+h-.3,.4],[y+h+.35,.62],[y+h+.8,.3]],0x7d6a45,9)
 const r=i=>{const v=Math.sin(i*91.7)*4375.5;return v-Math.floor(v)}
 for(let i=0;i<46;i++){
  const t=i*2.39996,e=1.25-2.05*(i/46),L=R*(.86+.25*r(i)),P=u=>{const d=L*u*Math.cos(e*(1-u*.45)),v=L*u*Math.sin(e)*(1-.35*u)-1.5*u*u*(1.1-.35*e);return [x+Math.cos(t)*(.25+d),y+h+.45+v,z+Math.sin(t)*(.25+d)]},k=i>40?0x8a7a4c:[0x4c6b35,0x587a3c,0x3f5d2e][i%3],N=9
  for(let j=0;j<N;j++){const A=P(j/N),B=P((j+1)/N),w=.62*Math.sin(Math.PI*Math.min(.97,(j+1.1)/N))**.6,nx=-Math.sin(t)*w,nz=Math.cos(t)*w
   for(const s of [-1,1]){b.tri(A,B,[A[0]+(B[0]-A[0])*1.5+nx*s,A[1]+(B[1]-A[1])*1.5-.16,A[2]+(B[2]-A[2])*1.5+nz*s],k);b.tri(A,[A[0]+(B[0]-A[0])*.45,A[1]+(B[1]-A[1])*.45,A[2]+(B[2]-A[2])*.45],[A[0]+(B[0]-A[0])*.9+nx*s,A[1]+(B[1]-A[1])*.9-.13,A[2]+(B[2]-A[2])*.9+nz*s],k)}}
 }
}
