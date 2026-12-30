// Atrio y escalinatas de San Francisco (0.44): tres tramos de peldaños, rellano, muro de mampostería y balaustradas hacia la
// Avenida de Cervantes, arriate con hiedra, pretil del atrio y tapia del convento. Geometría compartida con la red a pie
// en accesoSF.mjs. Fuentes: ortofoto PNOA, MDT del IGN y Street View (oct 2018 y ago 2026, solo consultado).
import {suelo} from '../altimetria.js'
import {TRAMOS,RELLANO,ATRIO44,borde,perfilSF,medianaSF,mundoSF,hundidoSF} from '../accesoSF.mjs'
import {F41,S41} from '../mise41/materiales41.js'
import {viga,pasos,interp} from '../mise41/taller41.js'
import {prisma,caja} from '../real/kit40.js'
import {recorta44,enCervantes44,enPlataforma44} from './ambito44.js'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
const GR=F41.granitoG,GR2=0xb0a48e,MAMP=F41.lajaC,PISO=S41.atrio
let P=null,H=null
export const perfil44=()=>P??=perfilSF(medianaSF(suelo),(u,v)=>suelo(...mundoSF(u,v)))
/** Baja las capas de suelo que el MDT deja por encima de la obra. Se aplica a las mallas ya asentadas. */
const obra=(x,z)=>enCervantes44(x,z)||enPlataforma44(x,z)
export function hundirSF(malla){
 H??=hundidoSF(suelo,perfil44());const baja=o=>{const p=o.geometry?.attributes.position;if(p){const a=p.array;let n=0
  // Triángulos enteros bajo la obra o el enlosado nuevo: se retiran a 40 cm de profundidad
  if(!o.geometry.index)for(let i=0;i<a.length;i+=9){const cx=(a[i]+a[i+3]+a[i+6])/3,cz=(a[i+2]+a[i+5]+a[i+8])/3;if(a[i+1]>0&&obra(cx,cz)&&obra(a[i],a[i+2])&&obra(a[i+3],a[i+5])&&obra(a[i+6],a[i+8])){a[i+1]-=.4;a[i+4]-=.4;a[i+7]-=.4;n++}}
  for(let i=0;i<a.length;i+=3)if(a[i]>59.3&&a[i]<84&&a[i+2]>596&&a[i+2]<622){const d=H(a[i],a[i+2]);if(d&&a[i+1]>0){a[i+1]-=d;n++}}if(n){p.needsUpdate=true;o.geometry.computeVertexNormals()}}for(const h of o.children)baja(h)}
 baja(malla);return malla
}
const cara=(b,p,y,k)=>{let s=0;p.forEach((a,i)=>{const c=p[(i+1)%p.length];s+=a[0]*c[1]-c[0]*a[1]});const q=s>0?[...p].reverse():p;for(let i=2;i<q.length;i++)b.tri(...[q[0],q[i-1],q[i]].map(([x,z])=>[x,y,z]),k)}
function tramo(b,t){
 for(let i=0;i<t.n;i++){
  const [a,c]=borde(t,i/t.n),[d,e]=borde(t,(i+1)/t.n),y=t.y0+t.rise*(i+1),y1=i?y-t.rise-.01:y-t.rise-.55,k=i%3===1?GR2:GR
  b.quad([a[0],y1,a[1]],[c[0],y1,c[1]],[c[0],y,c[1]],[a[0],y,a[1]],k)
  b.quad([a[0],y,a[1]],[c[0],y,c[1]],[e[0],y,e[1]],[d[0],y,d[1]],k)
 }
}
// Balaustre torneado de granito, seis caras
const balaustre=(b,x,y,z,h)=>prisma(b,x,z,[[y,.085],[y+h*.1,.085],[y+h*.16,.05],[y+h*.42,.1],[y+h*.72,.052],[y+h*.86,.08],[y+h,.08]],GR,6)
function pilar(b,x,z,y0,y1,{w=.42,punta=true}={}){
 caja(b,x,y0,z,w,y1-y0,w,GR);caja(b,x,y1,z,w+.12,.1,w+.12,GR2)
 if(punta){prisma(b,x,z,[[y1+.1,w*.62],[y1+.2,w*.62],[y1+.5,.1],[y1+.56,.07]],GR,4,Math.PI/4);prisma(b,x,z,[[y1+.54,.05],[y1+.6,.12],[y1+.7,.12],[y1+.78,.04]],GR2,8)}
}
// Tramo de balaustrada entre dos puntos con cota de apoyo; el muro de debajo baja hasta el terreno
function balaustrada(b,A,B,{muro=true,alto=.92}={}){
 const L=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(1,Math.round(L/.31)),q=t=>interp(A,B,t)
 viga(b,[A[0],A[1]+.02,A[2]],[B[0],B[1]+.02,B[2]],.36,.2,GR);viga(b,[A[0],A[1]+alto-.02,A[2]],[B[0],B[1]+alto-.02,B[2]],.34,.17,GR2)
 for(let i=0;i<n;i++){const [x,y,z]=q((i+.5)/n);balaustre(b,x,y+.12,z,alto-.22)}
 if(muro)pano(b,A,B,-.08,.34)
}
// Paño de mampostería de grueso g, de la coronación (cota de A y B más d) al terreno más bajo de los dos lados
function pano(b,A,B,d,g,k=MAMP){
 const L=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(1,Math.ceil(L/1.5)),nx=-(B[2]-A[2])/L*g/2,nz=(B[0]-A[0])/L*g/2,p=perfil44()
 const pie=(x,z)=>Math.min(suelo(x,z)-hundimientoSF(x,z),suelo(x+nx*4,z+nz*4)-hundimientoSF(x+nx*4,z+nz*4),suelo(x-nx*4,z-nz*4)-hundimientoSF(x-nx*4,z-nz*4))-.45
 for(let i=0;i<n;i++){const a=interp(A,B,i/n),c=interp(A,B,(i+1)/n),ya=Math.min(a[1]+d-.05,pie(a[0],a[2])),yc=Math.min(c[1]+d-.05,pie(c[0],c[2]))
  for(const s of [-1,1])b.quad([a[0]+nx*s,ya,a[2]+nz*s],[c[0]+nx*s,yc,c[2]+nz*s],[c[0]+nx*s,c[1]+d,c[2]+nz*s],[a[0]+nx*s,a[1]+d,a[2]+nz*s],k)
  b.quad([a[0]-nx,a[1]+d,a[2]-nz],[c[0]-nx,c[1]+d,c[2]-nz],[c[0]+nx,c[1]+d,c[2]+nz],[a[0]+nx,a[1]+d,a[2]+nz],k)}
 for(const e of [A,B]){const y=Math.min(e[1]+d-.05,pie(e[0],e[2]));b.quad([e[0]-nx,y,e[2]-nz],[e[0]+nx,y,e[2]+nz],[e[0]+nx,e[1]+d,e[2]+nz],[e[0]-nx,e[1]+d,e[2]-nz],k)}
}
export const hundimientoSF=(x,z)=>(H??=hundidoSF(suelo,perfil44()))(x,z)
export function sanFrancisco44(b){
 const p=perfil44(),[t1,t2,t3]=p.tramos,yA=p.y,yR=p.rellano,fin=t3.y0
 for(const t of p.tramos)tramo(b,t)
 cara(b,RELLANO,yR,PISO)
 // Atrio: piso y frente hacia el rellano
 for(let x=68;x<83.4;x+=3)for(let z=597;z<618.5;z+=3){const q=recorta44(ATRIO44,x,x+3,z,z+3);if(q.length>2)cara(b,q,yA,PISO)}
 // Avenida: pilar de arranque, balaustrada del primer tramo, frente del rellano y bajada de calle arriba
 const n0=[60.5,t1.y0+.04,604.2],n1=[61.15,yR+.03,608.25],n2=[61.35,yR+.03,613.5],n3=[61.5,fin+.05,615.6]
 balaustrada(b,n0,n1);balaustrada(b,n1,n2);balaustrada(b,n2,n3)
 pilar(b,n0[0],n0[2],t1.y0-.5,t1.y0+1.12);pilar(b,n1[0],n1[2],suelo(59.4,608.2)-.4,yR+1.12);pilar(b,n2[0],n2[2],suelo(59.4,613.5)-.4,yR+1.12);pilar(b,n3[0],n3[2],fin-.6,fin+1.1)
 // Arriate de la hiedra: tapia de mampostería a la avenida y al primer tramo, y remate contra el atrio
 const a=[[61.9,3.05,598.2],[62.85,3.6,603],[64.7,yR+.55,607],[68,yA+.25,608.3]]
 for(let i=1;i<a.length;i++)pano(b,a[i-1],a[i],0,.42)
 const tierra=[[62.05,2.85,598.2],[63.0,3.4,603],[64.85,yR+.35,606.9],[67.75,yA-.1,608.1]],alto=[[67.75,yA-.35,598.2],[67.75,yA-.3,603],[67.75,yA-.2,606.9]]
 b.quad(tierra[0],alto[0],alto[1],tierra[1],0x6d7a48);b.quad(tierra[1],alto[1],alto[2],tierra[2],0x6d7a48);b.tri(tierra[2],alto[2],tierra[3],0x6d7a48)
 // Pretil del atrio con albardilla, rematado en pilar con pirámide junto a la subida
 pano(b,[68,yA+.78,597.4],[68,yA+.78,608.0],0,.46);viga(b,[68,yA+.86,597.4],[68,yA+.86,607.9],.58,.16,GR);pilar(b,68,608.22,yA-1.5,yA+1.05,{w:.56})
 // Subida al atrio, lado de la iglesia: balaustrada en curva y arranque hacia la fachada
 const c0=[65.72,yR+.03,613.85],c1=[66.95,yR+(yA-yR)*.52,612.8],c2=[68,yA+.03,612.5],c3=[68.9,yA+.03,615.9],c4=[68.45,yA+1.03,618.1]
 balaustrada(b,c0,c1);balaustrada(b,c1,c2);balaustrada(b,c2,c3);balaustrada(b,c3,c4);pilar(b,c0[0],c0[2],yR-.3,yR+1.1,{w:.36});pilar(b,c2[0],c2[2],yA-1.2,yA+1.1,{w:.4});pilar(b,c3[0],c3[2],yA-1.2,yA+1.1,{w:.38})
 // Jardincillo entre la torre y el rellano
 pano(b,[65.25,fin+.75,614.0],[65.35,fin+.7,619.8],0,.36)
 b.quad([65.4,fin+.62,614.1],[68.6,yA-.75,614.6],[68.3,yA-.95,619.4],[65.5,fin+.55,619.6],0x7d8a52);b.tri([65.7,yR-.02,613.95],[67.9,yA-.55,612.75],[68.6,yA-.75,614.6],0x7d8a52);b.tri([65.7,yR-.02,613.95],[68.6,yA-.75,614.6],[65.4,fin+.62,614.1],0x7d8a52)
 // Tapia del convento, al norte, y su paso con tres peldaños bajos
 pano(b,[82.25,yA+1.75,602.3],[82.4,yA+1.75,613.9],0,.5);viga(b,[82.25,yA+1.8,602.3],[82.4,yA+1.8,613.9],.6,.12,GR)
 for(let i=0;i<3;i++)caja(b,82.6+i*.38,yA-.3,600.5,.4,.3+.1*(i+1),3.3,GR)
 // Paño que une el atrio con el paso del este: quedaba una cuña de césped entre los dos enlosados
 {const P=[[80.7,597.0],[82.5,596.9],[83.0,597.6],[82.7,598.9],[82.35,599.6],[80.7,599.6]].map(([x,z])=>[x,x<81.3?5.603:5.545,z]);for(let i=1;i<P.length-1;i++)b.tri(P[0],P[i+1],P[i],0xb4b0a7);P.forEach((a,i)=>{const c=P[(i+1)%P.length];b.quad(a,c,[c[0],c[1]-.45,c[2]],[a[0],a[1]-.45,a[2]],0xa9a69c)})}
}
export function verdeSF44(){
 const p=perfil44()
 // Hiedra que desborda la tapia y magnolio del arriate
 for(let i=0;i<15;i++){const t=i/14,x=t<.55?62.0+t/.55*.95:62.95+(t-.55)/.45*1.9,z=t<.55?598.4+t/.55*4.8:603.2+(t-.55)/.45*3.9,y=3.1+t*(p.rellano-2.35);anotarCopa(x+.25,y+.15,z,.72+.1*Math.sin(i*2.3),.46+.08*Math.sin(i*1.7),.72,i%3?0x55742f:0x6b8a3c)}
 for(const [x,z] of [[64.6,600.2],[65.6,603.4],[66.6,605.8]])anotarCopa(x,p.y-.5,z,1.15,.7,1.1,0x5d7a3a)
 anotarCopa(66.0,p.y+3.4,601.6,2.3,2.0,2.4,0x486632);anotarTronco(66.0,p.y-1.4,601.6,p.y+2.4,.16,2.3)
}
