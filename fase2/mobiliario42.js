// Mobiliario viario de la fase II: báculos, faroles, bolardos, barandillas, papeleras, registros y señales.
// Báculos: pies y rumbo leídos por su sombra en la ortofoto. Bolardos, faroles y señales: Street View (ago 2026).
import D from './suelo42.json'
import {caja,prisma} from '../real/kit40'
import {viga} from '../mise41/taller41'
import {F41} from '../mise41/materiales41'
import {suelo} from '../altimetria'
import {Y,YC,HIERRO,bacul42,proyector42,fernandina42,bolardo42,papelera42,tapa42,rejilla42} from './taller42'
const PI=Math.PI
const SUR=D.bordillos[1],lin=c=>{const o=[];for(let i=1;i<c.length;i+=3)o.push([c[i]/1000,c[i+1]/1000]);return o[0][0]<o.at(-1)[0]?o:o.reverse()}
const S=lin(SUR)
const tras=(x,d)=>{for(let i=1;i<S.length;i++)if(S[i][0]>=x){const a=S[i-1],c=S[i],t=(x-a[0])/(c[0]-a[0]||1),l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [x-(c[1]-a[1])/l*d,a[1]+(c[1]-a[1])*t+(c[0]-a[0])/l*d,Math.atan2(c[1]-a[1],c[0]-a[0])]}}
export function mobiliario42(b){
 for(const [x,z,a] of [[-164.6,505.8,1.2],[-233.2,514.6,1.25],[-294.4,549.6,1.05],[-44.3,509.9,1.45],[-13.6,511.5,1.5],[18.3,511.2,1.55],[50.2,512.9,1.6],[-206,508,1.4],[-265,533.2,1.05]])bacul42(b,x,z,a,9.4)
 for(const [x,z,a] of [[25.6,455.6,1.9],[68.5,436.9,2.0],[89,470.5,2.7],[55,489,1],[8,489.5,1]])proyector42(b,x,z,a,9.6)
 // Farolas bajas del jardín
 for(const [x,z] of [[-235.4,501.4],[-199.8,492],[-187.2,490.8],[-219.4,509.4],[-292.4,532.2],[-307.8,541.2],[-262.4,496.8],[-150,482]]){const y=Y(x,z);prisma(b,x,z,[[y-.05,.11],[y+.1,.1],[y+.14,.06],[y+4.4,.045]],0x3a3f43,8);prisma(b,x,z,[[y+4.38,.1],[y+4.44,.26],[y+4.5,.3]],0x3a3f43,12);prisma(b,x,z,[[y+4.5,.22],[y+4.72,.2]],0xffe6bc,12);prisma(b,x,z,[[y+4.72,.32],[y+4.78,.3],[y+4.86,.05]],0x3a3f43,12)
  registro(x,y+4.6,z)}
 for(const x of [-116,-60.8,-36.4,-13,19.2,41]){const p=tras(x,.62);if(p)fernandina42(b,p[0],p[1])}
 for(let x=-58;x<-29;x+=2.5){if(Math.abs(x+36.4)<1)continue;const p=tras(x,.42);bolardo42(b,p[0],p[1])}
 // Barandilla del frente de la Porta de Carlos V, abierta delante del arco, y dos marmolillos
 for(const [x0,x1] of [[-80,-73.8],[-67.6,-60.6]]){const n=Math.round((x1-x0)/1.6);let a;for(let i=0;i<=n;i++){const p=tras(x0+(x1-x0)*i/n,.38),y=Y(p[0],p[1]),c=[p[0],y,p[1]];prisma(b,p[0],p[1],[[y-.05,.035],[y+.96,.03],[y+1,.045],[y+1.04,.01]],HIERRO,8);if(a)for(const e of [.5,.92])viga(b,[a[0],a[1]+e,a[2]],[c[0],c[1]+e,c[2]],.035,.035,HIERRO);a=c}}
 for(const [x,z] of [[-73.1,516.2],[-68.3,516.5]]){const y=Y(x,z);prisma(b,x,z,[[y-.05,.2],[y+.7,.16],[y+.78,.19],[y+.86,.13],[y+.92,.03]],F41.granito,10)}
 for(const x of [-128,-84,-28,6,33])papeleraS(b,x)
 for(const [x,z] of [[-52,507.4],[-49.4,508.4],[-20,511.1],[14,511.4],[-88.6,516.9],[-40,521.3],[8,523.4],[-214,522.9],[-150,518.2]])tapa42(b,x,z)
 for(const [x,z] of [[-66.4,507.1],[-56,514.8],[-120,512.6],[-12,514.2],[30,518],[-204,514.2],[-240,526.6],[-282,548.6],[4,482],[44,478],[70,498]])tapa42(b,x,z,true)
 for(const x of [-150,-104,-54,-24,12,44]){const p=tras(x,-.28);rejilla42(b,p[0],p[1],p[2])}
 for(const x of [-222,-262,-298]){const p=tras(x,-.28);rejilla42(b,p[0],p[1],p[2])}
}
const papeleraS=(b,x)=>{const p=tras(x,.6);if(p)papelera42(b,p[0]+1.2,p[1])}
import {registrarFarola} from '../fachadas35'
const registro=registrarFarola
// Señales: x, z, tipo, rumbo de la placa. Prohibida (salida de sentido único) y paso de peatones: Street View. Ceda: marca en la calzada.
const R=(dx,dz)=>Math.atan2(dz,dx)
export const SENALES42=[[-92.2,505.2,'prohibida',R(1,-.1)],[-99.4,505.0,'cebra',R(-1,.1)],[-93.2,515.9,'cebra',R(1,-.1)],[-251.8,525.0,'cebra',R(-.9,.45)],[54.2,527.0,'cebra',R(-1,-.1)],[63.4,516.6,'cebra',R(.95,.35)],[-61.2,494.6,'paso',R(-.2,-1)],[-313.2,575.2,'cebra',R(.9,-.45)]]
export function postes42(b){for(const [x,z] of SENALES42){const y=suelo(x,z);prisma(b,x,z,[[y-.1,.03],[y+2.75,.03]],0x9a9fa2,8)}}
