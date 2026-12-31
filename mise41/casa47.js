// Exterior de la vivienda del presidente (0.47): patio, césped, escalones de la puerta y detalles de la fachada.
// La casa, su cubierta, los huecos, la tapia y el portón siguen siendo los medidos sobre Street View (0.41). Aquí solo se arregla lo que estaba
// roto (despiece en astillas, puerta a 70 cm del suelo sin escalón) y se añaden remates corrientes. Los escalones son PROVISIONALES: no hay foto que los documente.
import {suelo} from '../altimetria'
import {ACERA41} from './ambito41'
import {prisma} from '../real/kit40'
import {anotarCopa} from '../grafico/copas.mjs'
import {S41,F41} from './materiales41'
import {marco41,asiento,centro,viga} from './taller41'
import {P47,PARCELA47,GRADAS47,GIRO47,COTA_PUERTA47,uv47,xz47,zonas47} from './plano47.mjs'
const GR=0xa9a59a,GR2=0xa7a196,ZINC=0x83888b,NEGRO=0x26282b,LATON=0xa98b4e,BARRO=0xa5623f
export const COTA47=asiento(P47,.35),piso47=(x,z)=>suelo(x,z)+ACERA41
if(Math.abs(COTA47-COTA_PUERTA47)>.003)console.warn('La casa del presidente ha cambiado de cota:',COTA47)
export const enParcela47=(x,z)=>{let ok=false;const P=PARCELA47;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
const triangulos=p=>p.slice(2).map((q,i)=>[p[0],p[i+1],q])
/** Pavimento y césped de la parcela, con juntas rectas. pega y V son los del suelo de la orilla. */
export function suelo47(b,pega,V){
 const Z=zonas47(),pon=(L,k)=>{for(const p of L)for(const t of triangulos(p))pega(b,t.map(([x,z])=>[x*1000,z*1000,78]),V,k)}
 pon(Z.pavimento,S41.losaclara);pon(Z.cesped,S41.cesped)
}
/** Encintado de granito: cinta de 12 cm, 5 cm por encima del pavimento. */
function encintado(b,p,cerrado=true){
 const w=.06,h=.05;for(let i=0;i<p.length-(cerrado?0:1);i++){const a=p[i],c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),N=Math.max(1,Math.round(L/.98)),d=[(c[0]-a[0])/L,(c[1]-a[1])/L],n=[-d[1]*w,d[0]*w]
  for(let j=0;j<N;j++){const e=.004,q=(s,k,y)=>{const f=k?Math.min(L+(j===N-1?w:-e),(j+1)*L/N-e):j?j*L/N+e:-w,x=a[0]+d[0]*f+n[0]*s,z=a[1]+d[1]*f+n[1]*s;return [x,piso47(a[0]+d[0]*f,a[1]+d[1]*f)+y,z]},k=j%3?GR:GR2
   b.quad(q(-1,0,h),q(1,0,h),q(1,1,h),q(-1,1,h),k);for(const s of [-1,1])b.quad(q(s,0,-.05),q(s,1,-.05),q(s,1,h),q(s,0,h),k);for(const m of [0,1])b.quad(q(-1,m,-.05),q(1,m,-.05),q(1,m,h),q(-1,m,h),k)}}
}
export function exterior47(b){
 const y=COTA47,M=marco41(b,P47[0],P47[1],centro(P47)),G=GRADAS47,Z=zonas47(),u=G.u,L=M.L
 encintado(b,Z.frontal);{const q=Z.trasero.map(p=>[p,uv47(...p)]).filter(([,v])=>v[1]>-12.12).sort((a,c)=>a[1][0]-c[1][0]).map(([p])=>p);encintado(b,q,false)}
 // --- Escalones de granito con vuelo: la meseta enrasa con el umbral y los peldaños la rodean por tres lados
 const base=Math.min(...[-1,0,1].map(s=>piso47(...xz47(u+s*1.6,2)))),c=y-.02,h=(c-piso47(...xz47(u,2)))/G.n
 for(let i=G.n-1;i>=0;i--){const e=i*G.huella,top=c-h*i,w=G.w+2*e,f=G.fondo+e,pie=i===G.n-1?base-.25:top-h-.03
  M.caja(u,pie,f/2,w-.05,top-.045-pie,f-.025,GR2);M.caja(u,top-.045,f/2,w,.045,f,GR)}
 // Umbral, felpudo y puerta de cuarterones con su herraje
 M.caja(u,y-.03,-.04,1.25,.045,.20,GR);M.caja(u,c+.001,.62,.78,.014,.46,0x4a4036)
 const d=-.12+.012,K=0x5a3d2a,K2=0x70503a;for(const s of [-1,1]){M.caja(u+s*.555,y+.015,d,.12,2.22,.045,K);for(const [yy,hh] of [[.22,.62],[1.02,.98]])M.caja(u+s*.255,y+yy,d-.004,.36,hh,.028,K2)}
 M.caja(u,y+.015,d,1.0,.17,.044,K);M.caja(u,y+.87,d,1.0,.13,.044,K);M.caja(u,y+2.03,d,1.0,.20,.044,K);M.caja(u,y+.1,d,.13,2.0,.043,K)
 M.caja(u+.52,y+.98,d+.03,.045,.20,.014,LATON);M.caja(u+.485,y+1.06,d+.055,.13,.020,.020,LATON);M.caja(u,y+1.42,d+.032,.07,.10,.035,LATON);M.caja(u,y+.925,d+.028,.26,.045,.012,LATON)
 // Timbre, buzón y aplique (se enciende con el alumbrado)
 M.caja(u-1.02,y+1.22,.012,.075,.13,.024,0xb9bcbd);M.caja(u-1.02,y+1.27,.026,.022,.022,.010,0x2c2e30)
 M.caja(u+1.12,y+1.12,.055,.30,.36,.11,NEGRO);M.caja(u+1.12,y+1.42,.115,.22,.022,.008,0x8d9294)
 for(const s of [1]){const a=u-1.02,Y=y+2.02;M.caja(a,Y+.02,.02,.11,.20,.03,NEGRO);M.caja(a,Y+.19,.075,.03,.03,.12,NEGRO);M.caja(a,Y+.17,.14,.15,.03,.15,NEGRO);M.caja(a,Y-.05,.14,.115,.22,.115,0xe9e2cf);M.caja(a,Y-.075,.14,.14,.028,.14,NEGRO)}
 // Zócalo rematado con una albardilla y vierteaguas de granito en las ventanas de la calle
 for(let i=0;i<4;i++){const N=marco41(b,P47[i],P47[(i+1)%4],centro(P47)),T=i?[[0,N.L]]:[[0,u-G.w/2],[u+G.w/2,N.L]];for(const [a,e] of T)N.caja((a+e)/2,y-.05,.035,e-a+(i?.07:.0),.05,.07,GR)}
 for(const w of [2.4,9])M.caja(w,y+.95-.13,.06,3.16,.05,.17,GR);for(const [w,a] of [[2.4,3.16],[5.8,1.66],[9,3.16]])M.caja(w,y+4-.13,.06,a,.05,.17,GR)
 // Bajantes de cinc en las cuatro esquinas, con codo, abrazaderas y arqueta
 for(const [i,a] of [[0,.22],[0,L-.22],[2,.25],[2,-.25]]){const N=marco41(b,P47[i],P47[(i+1)%4],centro(P47)),w=a<0?N.L+a:a,[x,,z]=N.P(w,0,.075),g=piso47(x,z);prisma(b,x,z,[[g+.02,.042],[y+5.94,.042]],ZINC,8);viga(b,N.P(w,y+5.92,.075),N.P(w,y+6.17,.52),.075,.075,ZINC)
  for(const e of [.5,2.6,4.9])N.caja(w,y+e,.05,.13,.035,.11,ZINC);N.caja(w,g-.03,.17,.30,.045,.30,0x7b7a75)}
 // Dos macetas de barro con boj junto a los escalones
 for(const s of [-1,1]){const [x,z]=xz47(u+s*2.25,.42),g=piso47(x,z);prisma(b,x,z,[[g-.02,.15],[g+.30,.21],[g+.30,.235],[g+.36,.235]],BARRO,12);prisma(b,x,z,[[g+.33,.20],[g+.36,.19]],0x3f3226,10)
  anotarCopa(x,g+.60,z,.27,.27,.27,0x4b6a38)}
 // Franja de granito en el hueco del portón: remata el patio contra la acera
 {const a=[-24.42,11.25],e=[-28.12,10.44],k=8;for(let i=0;i<k;i++){const q=(f,s)=>{const x=a[0]+(e[0]-a[0])*f,z=a[1]+(e[1]-a[1])*f;return [x+.05*s*.9,piso47(x,z)+.012,z+.17*s]};b.quad(q((i+.012)/k,-1),q((i+.988)/k,-1),q((i+.988)/k,1),q((i+.012)/k,1),i%2?GR:GR2)}}
}
export {GIRO47}
