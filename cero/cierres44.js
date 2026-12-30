// Muros, vallas y separaciones (0.44). Supermercado: murete de mampostería oscura con albardilla entre la acera de la avenida y el
// aparcamiento, interrumpido en la senda peatonal (Street View, jun 2026, solo consulta; ortofoto PNOA). Certeza A; altura ±10 cm.
import {caja,prisma} from '../real/kit40.js'
import {murete,barrotes,interp,terr,pasos,viga,hojaVerja} from '../mise41/taller41.js'
import {F41} from '../mise41/materiales41.js'
import {bordillo44} from './muelle44.js'
import {cota44} from './ambito44.js'
import {anotarCopa} from '../grafico/copas.mjs'
export const MURO_SUPER=[[[216.3,543.05],[229.1,541.0]],[[232.2,540.5],[258,536.45],[283.4,532.55]]]
const ISLETA=[[200.6,524.4],[201.9,526.6],[202.4,529.6],[203.5,533.6],[202.9,534.3],[201.4,531.6],[200.3,528.2],[200.1,525.6]]
// Centro escolar de Rúa Lodeiro: valla blanca de zócalo bajo, postes de hormigón y tres tubos, con el portalón abierto al oeste
// (Street View, nov 2013, solo consulta; trazado en la ortofoto PNOA, certeza A). Antes cortaba en diagonal el patio y la calle.
export const VALLA_LODEIRO=[[[431.7,527.8],[414.6,531.0],[397,533.9],[371.5,537.6],[370,539.8]],[[369.3,549.3],[369.8,553.3],[371.7,558.3],[375.5,563],[381.6,567],[388.2,570.9],[396.5,575.9],[399.2,577.3]],[[431.7,527.8],[433.4,544.5],[434.4,553.3],[436.3,559.4]]]
const SETO_LODEIRO=[[399.2,577.3],[415.5,588.5],[430,567.5],[436.3,559.4]]
function valla44(b,p,{h=1.12,k=0xdedcd2}={}){
 murete(b,p,{h:.2,t:.15,k,base:0,paso:3.5});const q=pasos(p,3.5)
 q.forEach((c,i)=>{const y=terr(...c),a=i&&q[i-1];caja(b,c[0],y-.25,c[1],.16,h+.3,.16,k,i?Math.atan2(c[1]-a[1],c[0]-a[0]):Math.atan2(q[1][1]-c[1],q[1][0]-c[0]));if(!i)return
  for(const e of [.42,.74,1.06])viga(b,[a[0],terr(...a)+e,a[1]],[c[0],y+e,c[1]],.05,.05,k)
  const m=interp(a,c,.5);caja(b,m[0],terr(...m)+.15,m[1],.045,h-.2,.045,k)
  // malla metálica entre los tubos: varillas verticales, que además frenan al jugador
  const n=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/.24);for(let j=1;j<n;j++){const q=interp(a,c,j/n);caja(b,q[0],terr(...q)+.2,q[1],.014,.84,.014,0xc6c7c0)}})
}
export function setos44(){for(let i=1;i<SETO_LODEIRO.length;i++){const [x,z]=SETO_LODEIRO[i-1],[u,w]=SETO_LODEIRO[i],L=Math.hypot(u-x,w-z),n=Math.round(L/1.25);for(let j=0;j<=n;j++){const X=x+(u-x)*j/n,Z=z+(w-z)*j/n;anotarCopa(X,terr(X,Z)+.75,Z,.95,.85,.8,0x4f6d3a,0,.5)}}}
export function cierres44(b){
 for(const p of VALLA_LODEIRO)valla44(b,p);hojaVerja(b,[370,541.0],[373.2,542.6],{h:1.1,k:0xdedcd2,sep:.16,y:.1})
 for(const p of MURO_SUPER)murete(b,p,{h:.5,t:.34,k:F41.laja??0x6b665d,cop:0x55524c,ct:.08,vuelo:.04,base:.07,paso:2.6})
 // Isleta en media luna que cierra la batería oeste del aparcamiento
 bordillo44(b,ISLETA,{alto:.14});{const c=[201.6,529.4];for(let i=0;i<ISLETA.length;i++){const A=ISLETA[i],B=ISLETA[(i+1)%ISLETA.length],q=(p,t)=>{const m=[p[0]+(c[0]-p[0])*t,p[1]+(c[1]-p[1])*t];return [m[0],cota44(...m)+.135,m[1]]};b.tri(q(A,.05),q(c,0),q(B,.05),0x9c9a96);b.tri(q(A,.05),q(B,.05),q(c,0),0x9c9a96)}}
}
