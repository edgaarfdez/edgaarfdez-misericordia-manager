// Muros, vallas y separaciones (0.44). Supermercado: murete de mampostería oscura con albardilla entre la acera de la avenida y el
// aparcamiento, interrumpido en la senda peatonal (Street View, jun 2026, solo consulta; ortofoto PNOA). Certeza A; altura ±10 cm.
import {caja,prisma} from '../real/kit40.js'
import {murete,barrotes,interp,terr} from '../mise41/taller41.js'
import {F41} from '../mise41/materiales41.js'
import {bordillo44} from './muelle44.js'
import {cota44} from './ambito44.js'
export const MURO_SUPER=[[[216.3,543.05],[229.1,541.0]],[[232.2,540.5],[258,536.45],[283.4,532.55]]]
const ISLETA=[[200.6,524.4],[201.9,526.6],[202.4,529.6],[203.5,533.6],[202.9,534.3],[201.4,531.6],[200.3,528.2],[200.1,525.6]]
export function cierres44(b){
 for(const p of MURO_SUPER)murete(b,p,{h:.5,t:.34,k:F41.laja??0x6b665d,cop:0x55524c,ct:.08,vuelo:.04,base:.07,paso:2.6})
 // Isleta en media luna que cierra la batería oeste del aparcamiento
 bordillo44(b,ISLETA,{alto:.14});{const c=[201.6,529.4];for(let i=0;i<ISLETA.length;i++){const A=ISLETA[i],B=ISLETA[(i+1)%ISLETA.length],q=(p,t)=>{const m=[p[0]+(c[0]-p[0])*t,p[1]+(c[1]-p[1])*t];return [m[0],cota44(...m)+.135,m[1]]};b.tri(q(A,.05),q(c,0),q(B,.05),0x9c9a96);b.tri(q(A,.05),q(B,.05),q(c,0),0x9c9a96)}}
}
