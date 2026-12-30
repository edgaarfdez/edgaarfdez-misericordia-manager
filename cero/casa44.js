// Casa del jugador (inmueble 204520319, la casa de la cuña de Rúa Viveiro): cierre de la finca, entrada y jardín en su sitio real.
// Contorno del cierre: ortofoto PNOA (±0,2 m). Murete de hormigón encalado con barandilla blanca de dos tubos, paso abierto de pizarra al
// sureste y jardineras: Street View de julio de 2026 (solo consulta). Mesa de piedra del patio: ortofoto, tipo provisional (certeza B).
import {caja,prisma} from '../real/kit40.js'
import {murete,pasos,viga,pilar,terr} from '../mise41/taller41.js'
import {F41} from '../mise41/materiales41.js'
import {anotarCopa} from '../grafico/copas.mjs'
const SUR=[[-91.2,12.5],[-84.2,14.6],[-77,16.5],[-69.9,18.15]],ESTE=[[-68.55,12.9],[-66.25,6.75],[-69.3,5.35],[-72.75,3.95]]
export const CIERRE_CASA=[SUR,ESTE]
const BLANCO=0xe8e8e4
export function casa44(b){
 for(const p of [SUR,ESTE]){const h=murete(b,p,{h:.78,t:.2,k:F41.hormigonC,cop:0xd9d6cd,ct:.05,vuelo:.02,paso:2.4}),q=pasos(p,2.2)
  q.forEach((c,i)=>{const y=terr(...c)+h;caja(b,c[0],y-.02,c[1],.05,.56,.05,BLANCO);if(i)for(const e of [.27,.52]){const a=q[i-1];viga(b,[a[0],terr(...a)+h+e,a[1]],[c[0],y+e,c[1]],.05,.05,BLANCO)}})}
 for(const c of [SUR.at(-1),ESTE[0]])pilar(b,...c,.34,1.15,F41.hormigonC,{cop:0xd9d6cd})
 // Jardinera entre el cierre y la acera, al este del paso
 murete(b,[[-68.1,14.0],[-65.95,13.2],[-65.05,9.6]],{h:.42,t:.18,k:F41.hormigonC,cop:0xd9d6cd,ct:.04,vuelo:.02,paso:2})
 // Mesa y bancos de piedra del patio
 {const x=-71.3,z=11.6,y=terr(x,z)+.1;prisma(b,x,z,[[y-.1,.26],[y+.08,.26],[y+.12,.12],[y+.66,.12],[y+.68,.62],[y+.76,.62]],[0xaaa69d,0xaaa69d,0xa09c92,0xa09c92,0xb7b3aa,0xb7b3aa],14);for(const a of [.6,2.7,4.8])caja(b,x+Math.cos(a)*1.12,y-.05,z+Math.sin(a)*1.12,.95,.48,.36,0xaaa69d,a+Math.PI/2)}
}
export function verdeCasa44(){
 const mata=(x,z,r,h,k=0x4b6a38)=>anotarCopa(x,terr(x,z)+h*.55,z,r,h*.55,r,k)
 for(const [x,z,r,h] of [[-66.9,11.9,.95,1.5],[-66.3,9.6,.85,1.3],[-67.0,12.9,.7,1.2],[-68.9,18.9,.85,1.6],[-73.2,16.6,.6,1.0]])mata(x,z,r,h)
 for(let i=0;i<9;i++)mata(-86.6+i*1.15,13.0+i*.335,.55,.8,0x55733c)          // seto entre la galería y el cierre sur
 for(let i=0;i<5;i++)mata(-89.1,3.2+i*1.5,.6,1.3,0x466339)                       // seto oeste
}
