// Aparcamiento del muelle viejo (0.44): plazas con una sola línea, franja ajardinada con bordillo, isleta y glorieta de
// bordillo amarillo, rampa de varada, separación con la estación y valla verde de la calle lateral.
// Datos y certezas: cero/fuente/muelle.py. Contornos medidos en la ortofoto PNOA (IGN, CC BY 4.0).
import D from './muelle44.json' with {type:'json'}
import {point} from '../viarioP0.js'
import {suelo} from '../altimetria.js'
import {cota44} from './ambito44.js'
import {F41,S41} from '../mise41/materiales41.js'
import {murete,barrotes,pasos} from '../mise41/taller41.js'
import {pega} from '../fase2/suelo42.js'
import {anotarCopa} from '../grafico/copas.mjs'
import {caja} from '../real/kit40.js'
export const datosMuelle=D
const HIERBA=S41.cesped,MARCA=0xd3cfc2,AMARILLO=0xd2a637,BORD=[0x8f8d88,0x868480,0x99968f],VERDE=0x2f4d40
const seis=(v,f)=>{for(let i=0;i<v.length;i+=6)f([[v[i]*1000,v[i+1]*1000],[v[i+2]*1000,v[i+3]*1000],[v[i+4]*1000,v[i+5]*1000]])}
const sobre=(h,mas)=>(x,z)=>[x/1000,cota44(x/1000,z/1000,h)+mas,z/1000]
export function suelo44(b){
 seis(D.lineas,t=>pega(b,t,sobre(61,.017),MARCA,0,.008))
 seis(D.hierba,t=>pega(b,t,sobre(198,.085),HIERBA));seis(D.pasos,t=>pega(b,t,sobre(198,0),0x9c9a96));seis(D.isleta,t=>pega(b,t,sobre(61,.13),S41.hormigon))
}
// Fuera del ámbito de la fase II el suelo es relativo al terreno: se recorta contra su malla y no puede flotar ni hundirse
export function terraza44(b){for(let i=0,v=D.terraza;i<v.length;i+=6)b.tri(...[0,2,4].map(j=>{const p=point(v[i+j]*1000,v[i+j+1]*1000,61);p[1]+=.05;return p}),0x8a6f4a)}
// Bordillo de anillo cerrado: cara exterior, canto y cara interior
export function bordillo44(b,p,{alto=.14,ancho=.15,k=BORD}={}){
 const q=pasos(p,1.6),n=q.length-1;let s=0;for(let i=0;i<n;i++)s+=q[i][0]*q[i+1][1]-q[i+1][0]*q[i][1]
 const d=s>0?1:-1,N=q.map((c,i)=>{const a=q[(i-1+n)%n],e=q[(i+1)%n],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1;return [-(e[1]-a[1])/l*d,(e[0]-a[0])/l*d]})
 const P=(i,w,h)=>{const j=i%n,x=q[j][0]+N[j][0]*w,z=q[j][1]+N[j][1]*w;return [x,cota44(q[j][0],q[j][1])+h,z]}
 for(let i=0;i<n;i++){const j=i+1,c=Array.isArray(k)?k[i%k.length]:k
  b.quad(P(i,0,-.06),P(j,0,-.06),P(j,.02,alto),P(i,.02,alto),c);b.quad(P(i,.02,alto),P(j,.02,alto),P(j,ancho,alto),P(i,ancho,alto),c);b.quad(P(i,ancho,alto),P(j,ancho,alto),P(j,ancho,alto-.05),P(i,ancho,alto-.05),c)}
}
export function bordillos44(b){
 for(const p of D.franja)bordillo44(b,p,{alto:.25})
 for(const p of D.amarillos)bordillo44(b,p,{alto:.16,ancho:.17,k:AMARILLO})
}
// Rampa de varada adosada a la cara este del muelle (ortofoto: baja hacia la punta)
function rampa(b){
 const A=[91.9,463.75],B=[75.6,432.2],L=Math.hypot(A[0]-B[0],A[1]-B[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1],u[0]],s=n[0]>0?1:-1,W=3.3,N=14
 const y0=suelo(93.5,465)+.02,y=t=>y0-(y0+4.45)*t,P=(t,w,h=0)=>[A[0]+u[0]*L*t+n[0]*s*w,y(t)+h,A[1]+u[1]*L*t+n[1]*s*w]
 for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N
  b.quad(P(a,.05),P(c,.05),P(c,W),P(a,W),S41.hormigon)
  b.quad(P(a,W,.16),P(c,W,.16),P(c,W+.38,.16),P(a,W+.38,.16),F41.granitoG);b.quad(P(a,W,-.02),P(c,W,-.02),P(c,W,.16),P(a,W,.16),F41.granitoG)
  const g=(t,w)=>{const p=P(t,w);p[1]=-4.8;return p};b.quad(P(a,W+.38,.16),P(c,W+.38,.16),g(c,W+.38),g(a,W+.38),F41.granito)}
}
export function muelle44(b){
 rampa(b)
 // Estación: murete corrido con matas hacia el aparcamiento y valla de barrotes verdes sobre zócalo en la calle lateral
 murete(b,D.muroEst,{h:.38,t:.26,k:F41.hormigon,cop:F41.hormigonC,ct:.06})
 const h=murete(b,D.vallaEst,{h:.3,t:.24,k:F41.hormigon});barrotes(b,D.vallaEst,{y:h,h:1.7,sep:.125,paso:2.5,k:VERDE,g:.024,poste:.06,tr:[.08,.93]})
 {const [x,z]=D.vallaEst[0];caja(b,x,suelo(x,z)-.2,z,.42,1.15,.42,F41.hormigon)}
}
// Setos y matas con el follaje instanciado del arbolado
export function verde44(){
 for(const [x,z,w] of [[97.9,474.2,.8],[100.2,478.1,.7],[105.2,485.8,.75],[108.6,492.4,.65],[111.7,499.4,.75],[114.2,505.0,.6]])anotarCopa(x,suelo(x,z)+.5,z,w,.62,w,0x5a7040)
 for(let i=0;i<20;i++){const t=(i+.5)/20,x=98.6+t*51,z=473.35-t*51*.1655+.15*Math.sin(i*4.1),r=.95+.3*Math.sin(i*2.1);anotarCopa(x,suelo(x,z)+.72,z,1.25,.8+.12*Math.sin(i*3.3),r*.85,i%3?0x4c6238:0x5f7444)}
}
import SEN from './senales44.json' with {type:'json'}
// Las de senales44.json salen de cero/fuente/marcas.py: deducidas de la marca vial o del paso, certeza C
export const SENALES44=[...SEN,[95.6,516.5,'prohibida',Math.atan2(.9,-.45)],[60.6,512.3,'paso',Math.atan2(.6,.8)],
 // 0.45: paso del puente, una a cada lado (Street View, ago 2026, certeza A)
 [-61.9,288.6,'cebra',3.0],[-52.6,306.2,'cebra',-.14]]
