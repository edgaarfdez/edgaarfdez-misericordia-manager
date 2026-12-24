// Praza Maior: plataformas, gradas, tarima arbolada, bancos y terrazas. Cotas del MDT del IGN sin suavizar; planta de la
// ortofoto PNOA; aspecto de la panorámica pública de octubre de 2018. Sustituye al plano inclinado único.
import {plano,muro,caja,prisma,mata} from './kit40'
import {altitud} from '../altimetria'
const LOSA=0xb4b0a7,CANTO=0x99968f,GRIS=0x9a9994
const raso=(x,z)=>altitud(x,z)-4.37
const tabla=(xs,ys,x)=>{if(x<=xs[0])return ys[0];for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys.at(-1)}
const Z=[562.2,566.5,571,575.5,580,582.4],O=[.70,.92,1.13,1.38,1.62,1.74],E=[.80,1.06,1.30,1.56,1.84,1.93]
const XG=-39.6                                               // la última grada muere aquí contra la calle, que sube hacia el este
export const W=-70.6,X1=-36.5,TX=-44.3                       // borde oeste, borde este y frente de la tarima
export const centro40=(x,z)=>{const t=(x+68)/22;return tabla(Z,O,z)*(1-t)+tabla(Z,E,z)*t}
const grada=(x,k,z)=>centro40(x,582.4)+.17*k+(z-582.4)*.05*(k<4?1:0)+(k===4?.225+(z-586.9)*.02:0)
export const tarima40=z=>tabla([575.4,577,581,584,586.9],[2.04,2.12,2.36,2.55,2.76],z)
// Cota pisable en cualquier punto de la plaza
export function cota40(x,z){
 if(x<W||x>X1&&z<586.9||z>=586.9&&x>XG||z<559.2)return raso(x,z)
 if(z<562.2)return Math.max(raso(x,558.8)+.02,centro40(x,562.2)-.18*Math.ceil((562.2-z)))
 if(x>TX&&z>575.4&&z<586.9)return tarima40(z)
 if(z<582.4)return centro40(x,z)
 return grada(x,Math.min(4,1+Math.floor((z-582.4)/1.5)),z)
}
export const PLAZA=[-76.4,-30.9,556.1,598.6]
export const enPlaza=(x,z)=>x>PLAZA[0]&&x<PLAZA[1]&&z>PLAZA[2]&&z<PLAZA[3]
function losas(b,x0,z0,x1,z1,h,k=LOSA,paso=1.6){
 const n=Math.max(1,Math.round((x1-x0)/paso)),m=Math.max(1,Math.round((z1-z0)/paso))
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,u=z0+(z1-z0)*j/m,v=z0+(z1-z0)*(j+1)/m;plano(b,[[a,u],[c,u],[c,v],[a,v]],h,k)}
}
// Peldaño: tabica y canto de granito a lo largo de una recta; ab(x,z) da la cota de arriba y al la de abajo
function tabica(b,p,q,ab,al,n=8){
 for(let i=0;i<n;i++){const f=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],A=f(i/n),C=f((i+1)/n),a=ab(...A),c=ab(...C)
  b.quad([A[0],al(...A)-.3,A[1]],[A[0],a-.035,A[1]],[C[0],c-.035,C[1]],[C[0],al(...C)-.3,C[1]],0x8b887f);b.quad([A[0],a-.035,A[1]],[A[0],a+.002,A[1]],[C[0],c+.002,C[1]],[C[0],c-.035,C[1]],CANTO)
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/l*.28,nz=-(q[0]-p[0])/l*.28,s=ab(A[0]+nx,A[1]+nz)>=a-.05&&ab.lado!==-1?1:-1
  b.quad([A[0],a+.003,A[1]],[C[0],c+.003,C[1]],[C[0]+nx*s,ab(C[0],C[1])+.003,C[1]+nz*s],[A[0]+nx*s,a+.003,A[1]+nz*s],0xa5a29a)}
}
const silla=(b,x,y,z,a,k,fino)=>{
 const c=Math.cos(a),s=Math.sin(a),q=(u,v)=>[x+c*u-s*v,z+s*u+c*v],P=(u,h,v,w,H,d,K)=>{const [X,Y]=q(u,v);caja(b,X,y+h,Y,w,H,d,K,a,false)}
 P(0,.43,0,.44,.035,.42,k);P(0,.62,-.2,.44,.24,.03,k)
 if(fino)for(const i of [-1,1]){P(.2*i,0,.18,.028,.62,.028,0x9da1a3);P(.2*i,0,-.2,.028,.86,.028,0x9da1a3);P(.21*i,.62,0,.03,.025,.4,0x9da1a3)}
 else P(0,0,0,.36,.43,.34,0x7d8183)
}
export function mesa40(b,x,y,z,a,k,fino,lugares){
 prisma(b,x,z,[[y,.24],[y+.03,.22],[y+.05,.035],[y+.7,.035],[y+.71,.36],[y+.735,.37]],[0x4b4f52,0x4b4f52,0x8f9496,0x8f9496,0xc9ccca,0xd6d8d5],fino?12:6)
 for(let i=0;i<4;i++){const t=a+i*Math.PI/2,u=x+Math.cos(t)*.72,v=z+Math.sin(t)*.72;silla(b,u,y,v,t+Math.PI/2,k,fino);lugares?.push([+u.toFixed(2),+y.toFixed(2),+v.toFixed(2),+(Math.atan2(x-u,z-v)).toFixed(3)])}
}
export function parasol40(b,x,y,z,l,k=0xf1efe8){
 prisma(b,x,z,[[y,.3],[y+.1,.28],[y+.11,.032],[y+2.95,.028]],[0x5a5d60,0x5a5d60,0x8d9294],8)
 const h=l/2,C=[[-h,-h],[h,-h],[h,h],[-h,h]].map(([u,v])=>[x+u,y+2.35,z+v]),T=[x,y+3.02,z]
 for(let i=0;i<4;i++){const A=C[i],B=C[(i+1)%4];b.tri(A,T,B,i%2?k:0xe9e6dd);b.quad([A[0],A[1]-.22,A[2]],A,B,[B[0],B[1]-.22,B[2]],k)}
}
export const TERRAZAS=[
 {id:'a-resaca',local:'A Resaca',acceso:[-29.5,565.6],x0:-45.6,x1:-36.4,z0:566.9,z1:573,cols:3,filas:2,l:3.0,silla:0x7a6a55,evidencia:'ortofoto PNOA (toldos blancos) y panorámica 2018 (sillas apiladas, toldo del local)'},
 {id:'praza-alta',local:'café del edificio 196484010, a la izquierda del anexo del Concello (certeza B)',edificio:'196484010',acceso:[-31,592.6],x0:-46.1,x1:-38.4,z0:589.1,z1:594.6,cols:2,filas:2,l:2.75,silla:0x5b6066,evidencia:'ortofoto PNOA (toldos blancos) y panorámicas de octubre de 2018: bajo de café iluminado y sillas apiladas en la esquina del anexo'}]
export function praza40(b,fino=true,lugares){
 // Calles perimetrales, a la cota del MDT
 losas(b,PLAZA[0],PLAZA[2],W,PLAZA[3],raso);losas(b,W,PLAZA[2],X1,559.2,raso);losas(b,X1,PLAZA[2],PLAZA[1],PLAZA[3],raso)
 // Tres peldaños del lado norte
 for(let k=2;k>=0;k--){const z=559.2+(2-k)+(k===2?0:0),y=(x)=>cota40(x,z+.5);losas(b,W,z,X1,z+1.001,x=>y(x));tabica(b,[W,z],[X1,z],x=>y(x),x=>k===2?raso(x,559.1):cota40(x,z-.5),10)}
 tabica(b,[W,562.2],[X1,562.2],x=>centro40(x,562.2),x=>cota40(x,561.7),10)
 // Plataforma central, en rampa suave hacia el Concello
 losas(b,W,562.2,TX,582.4,centro40);losas(b,TX,562.2,X1,575.4,centro40)
 // Borde oeste: dos peldaños que se pierden cuesta arriba
 const m=(x,z)=>(cota40(W+.01,z)+raso(W-.35,z))/2;losas(b,W-.34,559.2,W,598.6,(x,z)=>m(x,z),LOSA,1.5)
 tabica(b,[W,559.2],[W,598.6],(x,z)=>cota40(W+.01,Math.min(z,598.5)),(x,z)=>raso(x,z),24);tabica(b,[W-.34,559.2],[W-.34,598.6],m,raso,24)
 muro(b,[[X1,559.2],[X1,563],[X1,567],[X1,571],[X1,575.4]],0,i=>cota40(X1-.01,[559.5,563,567,571,575.4][i]),0x8b887f)
 // Cuatro gradas delante del Concello
 for(let k=1;k<=4;k++){const z=582.4+(k-1)*1.5,x1=k<4?TX:XG,h=(x,v)=>grada(x,k,v);losas(b,W,z,x1,k<4?z+1.5:598.6,h);tabica(b,[W,z],[x1===XG?TX:x1,z],h,(x,v)=>k>1?grada(x,k-1,v):centro40(x,v),10)}
 losas(b,XG,586.9,X1,598.6,raso);for(let i=0;i<8;i++){const z=586.9+11.7*i/8,v=z+11.7/8,f=t=>grada(XG-.01,4,t);b.quad([XG,f(z)-.05,z],[XG,raso(XG,z),z],[XG,raso(XG,v),v],[XG,f(v)-.05,v],0x99968f)}
 b.quad([TX,2.3,586.9],[XG,2.3,586.9],[XG,grada(XG,4,586.9),586.9],[TX,grada(TX,4,586.9),586.9],0x99968f)
 b.quad([XG,2.5,586.9],[X1,2.5,586.9],[X1,raso(X1,587),586.9],[XG,raso(XG,587),586.9],0x99968f)
 // Tarima arbolada con tres peldaños al oeste y testero de granito al norte
 losas(b,TX,575.4,X1,586.9,(x,z)=>tarima40(z))
 for(let k=0;k<3;k++){
  const x=TX-.36*k,h=z=>{const c=centro40(TX-1,Math.min(z,582.4));return tarima40(z)-(tarima40(z)-c)*k/3},top=(_,z)=>h(z)
  if(k)losas(b,x,576.3,x+.37,582.4,top);tabica(b,[x,576.3],[x,582.4],top,(u,z)=>centro40(u,z),6)
 }
 muro(b,[[TX,575.4],[-40.5,575.4],[X1,575.4],[X1,581],[X1,586.9]],1,i=>[2.04,2.04,2.04,2.36,2.76][i]+.02,0x9d9a92);muro(b,[[TX,582.4],[TX,586.9]],1.6,i=>[2.46,2.77][i],0x9d9a92)
 for(const [x,z,h] of [[-43.9,575.1,.42],[-42.3,575.1,.42],[-43.9,575.75,.86]])caja(b,x,1.5,z,1.55,(h+.15),.62,0xaaa69d)
 caja(b,-39.6,tarima40(577.6),575.95,5.2,.42,.55,0xaaa69d)
 // Bancos corridos de granito del lado oeste (nodos OSM 8010915613-15)
 for(const z of [564.79,569.92,574.95]){const x=-69.75,y=centro40(x,z);caja(b,x,y-.02,z,.62,.09,2.75,0x8f8c84);caja(b,x,y+.07,z,.5,.33,2.6,0xa7a39a);caja(b,x,y+.4,z,.58,.07,2.75,0xb7b3aa)}
 caja(b,-41.3,tarima40(579)+.02,578.7,1.7,.4,.5,0x5b4435)
 // Alcorques
 for(const [x,z] of [[-38.2,584.83],[-41.5,584.43],[-37.58,580.38],[-41.36,580.52],[-37.64,576.79],[-40.89,576.82]]){const y=tarima40(z);plano(b,[[x-.5,z-.5],[x+.5,z-.5],[x+.5,z+.5],[x-.5,z+.5]],y+.012,0x5d4e3b)}
 // Terrazas de hostelería en su huella real
 for(const t of TERRAZAS){
  const cx=i=>t.x0+(t.x1-t.x0)*(i+.5)/t.cols,cz=j=>t.z0+(t.z1-t.z0)*(j+.5)/t.filas
  for(let i=0;i<t.cols;i++)for(let j=0;j<t.filas;j++){
   const x=cx(i),z=cz(j);parasol40(b,x,cota40(x,z),z,t.l)
   for(const [u,v] of [[-.78,-.62],[.78,.62]]){const X=x+u,Zz=z+v,L=[];mesa40(b,X,cota40(X,Zz),Zz,.3+i*.7+j,t.silla,fino,L);if(lugares)lugares.push({terraza:t.id,mesa:[+X.toFixed(2),+cota40(X,Zz).toFixed(2),+Zz.toFixed(2)],asientos:L})}
  }
 }
 // Toldo y repisas del bar A Resaca (panorámica de 2018)
 {const x=-29.75,y0=raso(-30.6,566),a=562.7,c=569.3
  b.quad([x,y0+3.05,a],[x-1.55,y0+2.5,a],[x-1.55,y0+2.5,c],[x,y0+3.05,c],0xe7dfc8);b.quad([x-1.55,y0+2.5,a],[x-1.55,y0+2.26,a],[x-1.55,y0+2.26,c],[x-1.55,y0+2.5,c],0xd9cfb3)
  for(const z of [a,c])b.tri([x,y0+3.05,z],[x-1.55,y0+2.5,z],[x,y0+2.5,z],0xe0d7bd)
  for(const z of [564.8,566.9]){const y=raso(-30.6,z);caja(b,-30.55,y+1.02,z,.42,.05,1.5,0x6b4a30);for(const d of [-.6,.6])caja(b,-30.55,y-.05,z+d,.07,1.07,.07,0x4a3524)}}
}
