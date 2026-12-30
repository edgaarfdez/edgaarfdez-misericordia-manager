// Mobiliario de las calles rehechas (0.44). Avenida de Cervantes: posiciones trianguladas en Street View (ago 2026, solo consulta) y
// ortofoto PNOA. Certeza A en su existencia y tipo; B en la posición (±0,5 m).
import {caja,prisma} from '../real/kit40.js'
import {parasol40,mesa40,cota40,PLAZA,X1} from '../real/praza40.js'
import {barrotes,viga} from '../mise41/taller41.js'
import {anotarCopa} from '../grafico/copas.mjs'
import ciudad from '../city.json' with {type:'json'}
import {ALCORQUES44} from './arboles44.mjs'
import {acera44} from './ambito44.js'
const PARASOLES=[[48.9,560.4,2.7],[48.4,564.4,2.9],[48.9,567.6,2.7],[48.1,571.4,2.9]]
const MACETEROS=[[51.3,575.6,1.5,.62,.12],[50.7,583.6,1.5,.62,.05],[62.3,535.6,1.3,.6,1.2]],TONELES=[[46.7,573.1],[50.4,562.4],[50.3,569.6]]
const BANCO=[[51.25,576.7],[50.85,582.6]],VERJA=[[47.6,553.75],[51.35,554.15],[51.75,549.4]]
export function calles44(b){
 // Alcorques cuadrados de los magnolios, con marco de losa y albero
 for(const [x,z] of ALCORQUES44(ciudad.trees)){const c=(r,k,e)=>{const q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+u*.949+v*.314,z-u*.314+v*.949]),P=q.map(([a,d])=>[a,acera44(a,d)+e,d]);b.quad(P[3],P[2],P[1],P[0],k)};c(.68,0x8f8d88,.02);c(.56,0xa07c4c,.028)}
 for(const [i,[x,z,l]] of PARASOLES.entries()){const y=acera44(x,z)+.012;parasol40(b,x,y,z,l);for(const [u,v] of [[-.72,-.6],[.74,.6]])mesa40(b,x+u,acera44(x+u,z+v)+.012,z+v,.4+i*.8,0xa9adad,false)}
 for(const [x,z] of TONELES){const y=acera44(x,z)+.012;prisma(b,x,z,[[y,.25],[y+.3,.32],[y+.55,.32],[y+.86,.26],[y+.87,.38],[y+.91,.38]],[0x3a2c22,0x4a3829,0x4a3829,0x3a2c22,0x2c2f31,0x2c2f31],12)}
 for(const [x,z,w,d,a] of MACETEROS){const y=acera44(x,z);caja(b,x,y-.05,z,w,.62,d,0x4b4540,a,false);caja(b,x,y+.57,z,w-.1,.03,d-.1,0x4f3d2c,a,false)}
 // Banco corrido de acero oxidado con asiento de tablón
 {const [A,B]=BANCO,a=Math.atan2(B[1]-A[1],B[0]-A[0]),n=5;for(let i=0;i<n;i++){const t=(i+.5)/n,x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t,y=acera44(x,z);caja(b,x,y-.05,z,.12,.38,.42,0x4c3126,a);}
  const P=([x,z])=>[x,acera44(x,z)+.4,z];for(const d of [-.2,0,.2])viga(b,...[A,B].map(P).map(([x,y,z])=>[x-Math.sin(a)*d,y,z+Math.cos(a)*d]),.17,.09,0x5a3a2a)}
 // Prolongación de Constanza de Castro: banco bajo de listones junto al muro ciego (Street View, junio de 2016)
 {const x=-16.02,z=796.6,y=acera44(x,z);for(const d of [-.55,.55])caja(b,x,acera44(x,z+d)-.1,z+d,.5,.36+y-acera44(x,z+d)+.1,.16,0x2a2724);for(let i=-3;i<=3;i++)caja(b,x+i*.092,y+.36,z,.075,.05,1.75,0x4d2f26,0,false)}
 barrotes(b,VERJA,{h:1.02,sep:.13,paso:1.9,k:0x23272a})
}
// Praza Maior: tabicas entre el enlosado de la plaza y las calles que la rodean, también donde la calle queda más alta.
// Había rendijas por las que se veía el cielo.
export function tabicas44(b){
 const [x0,x1,z0,z1]=PLAZA,B=[[[x1,z0],[x1,z1],[-.06,0]],[[x0,z1],[x0,z0],[.06,0]],[[x1,z1],[x0,z1],[0,-.06]],[[x0,z0],[x1,z0],[0,.06]],[[X1,559.2],[X1,586.9],[-.06,0],1]]
 for(const [a,c,d,dentro] of B){const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(L/.8),g=dentro?2.4:.3,q=i=>{const x=a[0]+(c[0]-a[0])*i/n,z=a[1]+(c[1]-a[1])*i/n,p=cota40(x+d[0],z+d[1]),s=dentro?cota40(x-d[0],z-d[1]):acera44(x-d[0],z-d[1]);return [x,z,Math.max(p,s)-.004,Math.min(p,s)-.35]}
  for(let i=0;i<n;i++){const u=q(i),v=q(i+1);if(!(Math.abs(u[2]-u[3])<1.6))continue
   for(const e of [-1,1]){const P=(p,h)=>[p[0]+d[0]*g*e,p[h],p[1]+d[1]*g*e];e<0?b.quad(P(u,3),P(v,3),P(v,2),P(u,2),0xa9a59c):b.quad(P(v,3),P(u,3),P(u,2),P(v,2),0xa9a59c)}
   b.quad([u[0]+d[0]*g,u[2],u[1]+d[1]*g],[v[0]+d[0]*g,v[2],v[1]+d[1]*g],[v[0]-d[0]*g,v[2],v[1]-d[1]*g],[u[0]-d[0]*g,u[2],u[1]-d[1]*g],0xb4b0a7)}}
}
export function verdeCalles44(){for(const [x,z,w] of MACETEROS){const y=acera44(x,z);for(const t of [-.3,.3])anotarCopa(x+t*w,y+.86,z,.42,.36,.42,0x4d7040,0)}}
