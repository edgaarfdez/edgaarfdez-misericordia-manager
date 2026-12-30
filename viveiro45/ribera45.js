// Ribera del antiguo casino y campa del puerto deportivo, A6 (0.45). Trazado sobre la ortofoto PNOA (IGN, CC BY 4.0) a 0,23 m/px, certeza A:
// escollera de roca hasta el espigón de la campa y piedra al pie del muelle; la campa es tierra y hierba seca, no losa. Tamaño de roca: B.
import {pega} from '../fase2/suelo42.js'
import {suelo} from '../altimetria.js'
import {S41} from '../mise41/materiales41.js'
import {caja} from '../real/kit40.js'
export const ORILLA45=[[226.1,381.7],[251.2,379],[269.7,375.2],[292.9,370.7],[306,365.9],[317.4,360.2],[325.4,361.3],[329.1,364.2],[337.9,364.4],[358.7,360.2],[377.4,356.8]]
const CAMPA=[[326.6,367.5],[377.2,357.6],[381.9,381.5],[326.7,393.3]]
const az=n=>{const v=Math.sin(n*91.7+13.1)*24634.6;return v-Math.floor(v)},PIEDRA=[0x8f8a7f,0x7d786e,0x9c968a,0x6f6b62,0x87806f]
// Roca irregular: octaedro truncado deformado, 18 caras
function roca(b,x,y,z,r,s){
 const k=PIEDRA[Math.floor(az(s)*5)],g=az(s+.3)*6.28,n=6,P=(i,h,f)=>{const a=g+i/n*Math.PI*2,q=r*f*(.78+.4*az(s*7+i+h*3));return [x+Math.cos(a)*q,y+h*r*(.8+.35*az(s*3+i*2+h)),z+Math.sin(a)*q]}
 const A=[...Array(n)].map((_,i)=>P(i,-.55,.85)),B=[...Array(n)].map((_,i)=>P(i,.18,1)),C=[...Array(n)].map((_,i)=>P(i,.72,.52)),t=[x,y+r*.82,z]
 for(let i=0;i<n;i++){const j=(i+1)%n;b.quad(A[i],B[i],B[j],A[j],k);b.quad(B[i],C[i],C[j],B[j],k);b.tri(C[i],t,C[j],k)}
}
export function escollera45(b){
 let s=1
 for(let i=1;i<ORILLA45.length;i++){const [x,z]=ORILLA45[i-1],[u,w]=ORILLA45[i],L=Math.hypot(u-x,w-z),n=[(w-z)/L,-(u-x)/L],o=n[1]<0?n:[-n[0],-n[1]],muelle=i>8,filas=muelle?3:5
  for(let d=0;d<L;d+=1.25)for(let f=0;f<filas;f++){s++;const t=(d+az(s)*.9)/L,v=(muelle?.5:-.6)+f*1.05+az(s+.5)*.5,X=x+(u-x)*t+o[0]*v,Z=z+(w-z)*t+o[1]*v,alto=suelo(x+(u-x)*t-o[0]*1.5,z+(w-z)*t-o[1]*1.5)
   // Talud desde la coronación hasta bajo la lámina de agua; al pie del muelle, solo la banda baja
   const y=muelle?-3.55-f*.55:alto-.35-(alto+4.7)*(f/(filas-1))**1.15;roca(b,X,y,Z,.62+.4*az(s+.7),s)}}
}
export function campa45(b){
 const f=(x,z)=>[x/1000,suelo(x/1000,z/1000)+.145,z/1000],q=CAMPA.map(([x,z])=>[x*1000,z*1000]);pega(b,[q[0],q[1],q[2]],f,S41.jabre);pega(b,[q[0],q[2],q[3]],f,S41.jabre)
}
// Carros de varada y calzos vistos en la ortofoto junto a la campa
export function varada45(b){for(const [x,z,a] of [[352,384,.2],[357,383,.25],[362,381.8,.2],[368,380.7,.2],[340,379,1.1]]){const y=suelo(x,z)+.15,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
 for(const v of [-.7,.7]){const [X,Z]=p(0,v);caja(b,X,y+.35,Z,4.6,.12,.1,0x6d7a80,a,false)}for(const u of [-1.9,0,1.9]){const [X,Z]=p(u,0);caja(b,X,y+.33,Z,.1,.1,1.5,0x6d7a80,a,false);for(const v of [-.72,.72]){const [M,N]=p(u,v);caja(b,M,y,N,.42,.42,.16,0x2a2b2c,a)}}}}
