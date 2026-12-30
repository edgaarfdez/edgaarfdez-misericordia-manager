// Mobiliario de las calles rehechas (0.44). Avenida de Cervantes: posiciones trianguladas en Street View (ago 2026, solo consulta) y
// ortofoto PNOA. Certeza A en su existencia y tipo; B en la posición (±0,5 m).
import {caja,prisma} from '../real/kit40.js'
import {parasol40,mesa40} from '../real/praza40.js'
import {barrotes,viga} from '../mise41/taller41.js'
import {anotarCopa} from '../grafico/copas.mjs'
import ciudad from '../city.json'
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
 barrotes(b,VERJA,{h:1.02,sep:.13,paso:1.9,k:0x23272a})
}
export function verdeCalles44(){for(const [x,z,w] of MACETEROS){const y=acera44(x,z);for(const t of [-.3,.3])anotarCopa(x+t*w,y+.86,z,.42,.36,.42,0x4d7040,0)}}
