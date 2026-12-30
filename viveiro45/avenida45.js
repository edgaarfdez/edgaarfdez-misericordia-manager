// Avenida de Ramón Canosa y frente de la estación (0.45). Situado por rumbo y ángulo desde Street View (jun y ago 2026, solo consulta): posición ±0,8 m.
// Certeza A: qué hay y dónde. Certeza B: alturas. Sin rótulos ni emblemas.
import {caja} from '../real/kit40.js'
import {murete,barrotes,viga,terr,pasos} from '../mise41/taller41.js'
import {F41} from '../mise41/materiales41.js'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
const ARCOS=[[167.4,534.0],[164.6,534.9],[161.9,535.8],[159.4,536.7],[156.7,537.7],[153.9,538.8]]
const VERJA=[[237.6,560.0],[236.4,556.3],[229.6,556.4],[222.4,558.4],[215.0,561.4],[209.6,565.6],[205.0,572.0]]
export function avenida45(b){
 // Arcos bajos blancos del bordillo de la estación
 for(const [x,z] of ARCOS){const u=[.94,-.34],w=.42,h=.4,n=6;let a;for(let i=0;i<=n;i++){const t=Math.PI*i/n,s=-Math.cos(t)*w,p=[x+u[0]*s,terr(x,z)+.1+Math.sin(t)*h,z+u[1]*s-.35];if(a)viga(b,a,p,.05,.05,0xe9e8e2);a=p}}
 // Verja del edificio institucional: zócalo de hormigón y rejilla gris entre postes
 const y=murete(b,VERJA,{h:.72,t:.22,k:F41.hormigon,cop:F41.hormigonC,ct:.05});barrotes(b,VERJA,{y,h:1.25,sep:.12,paso:2.6,k:0x55595a,g:.016,poste:.08,tr:[.05,.35,.65,.96]})
 // Vallas de obra rojiblancas a los lados de la entrada a la dársena
 for(const p of [[[188.9,534.6],[187.9,527.1]],[[179.7,531.4],[180.8,527.3]]]){const q=pasos(p,.34);q.forEach((c,i)=>{const t=terr(...c),k=i%2?0xb23a2e:0xe6e4dc;caja(b,c[0],t-.05,c[1],.09,1.0,.05,k,Math.PI/2);if(!i)return;const a=q[i-1];for(const e of [.3,.86])viga(b,[a[0],terr(...a)+e,a[1]],[c[0],t+e,c[1]],.05,.14,k)})}
}
// Dos cipreses recortados en columna en la esquina de la dársena (7,1 y 6,8 m, copa hasta el suelo)
export function cipreses45(){
 for(const [x,z,H] of [[174.3,539.1,7.1],[178.3,530.8,6.8]]){const y=terr(x,z),N=7
  for(let i=0;i<N;i++){const t=i/(N-1),r=1.28*(1-.80*t**1.25)+.12;anotarCopa(x+.1*Math.sin(i*2.4+x),y+.75+t*(H-1.35),z+.1*Math.cos(i*3.1+z),r,.86,r,i%2?0x46572f:0x3f5230,1,1)}
  anotarTronco(x,y,z,y+1.2,.16,1.2)}
}
