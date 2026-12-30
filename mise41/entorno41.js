// Cierres, paseo marítimo, mobiliario, arbolado y señales de la orilla de la Misericordia.
// Posiciones: ortofoto PNOA (IGN) y triangulación sobre Street View (jul-ago 2026); certezas en docs-misericordia-real/.
import {suelo} from '../altimetria'
import {registrarFarola} from '../fachadas35'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
import {caja,prisma,mata,albardilla,balaustrada} from '../real/kit40'
import {datos41 as D} from './suelo41'
import PON from './poniente41.json'
import {calzada41} from './ambito41'
import {F41} from './materiales41'
import {murete,malla,barrotes,pilar,hojaVerja,marco41,pasos,tramoDe,longitud,viga,interp,terr,GALV,FORJA} from './taller41'
const ROJO=0x9c3a30,CREMA=0xd8cda6,VERDE=0x2f6a4c
export const A=.078
// --- Alineaciones medidas ---
const fAulas=[[2.7,30.4],[-1.2,35.4],[-3.5,41.2],[-6.2,50],[-7.7,56.2]],fAulas2=[[-10.6,74.4],[-14.0,89.6]]
const fN=[[-14.0,89.6],[-16.4,100.8],[-18.2,110],[-22.1,125],[-26.7,140],[-30.1,151.7],[-33.3,163.3],[-37.7,180]]
const fCruz=[[-37.7,180],[-39.6,190],[-41.3,200],[-43.1,213.3],[-44.1,222],[-43.4,228.5],[-40.6,232]]
const fAv=[[1.2,200],[6.7,197.2],[13.3,190],[23.3,180],[33.3,171.7],[38.3,168.3],[50,159.2],[63.3,148.3],[79.4,137.9]]
const fAv2=[[84.2,135.2],[93.3,130],[110,120.8],[133.3,110],[155,100],[165,96.5]],fAv3=[[171.6,94.2],[189.3,86.4],[203.8,79.1]],fPoli=[[203.8,79.1],[214,74.6],[226.5,69.3],[243.5,63.4],[262,57.2]]
export function cierres41(b,red){
 // Aulas: zócalo de ladrillo a sardinel y barandilla roja de cuadradillo
 for(const p of [fAulas,fAulas2]){const h=murete(b,p,{h:.55,t:.24,k:F41.ladrilloN,cop:F41.ladrilloN,ct:.07,vuelo:0});barrotes(b,p,{y:h+.06,h:.92,sep:.17,paso:2.45,k:ROJO,g:.03,poste:.06})}
 for(const [x,z] of [[-7.7,56.2],[-10.6,74.4]])pilar(b,x,z,.45,1.5,F41.ladrilloN,{cop:F41.hormigonC})
 // Portón de corredera, a medio abrir: deja 4 m de paso
 {const Pt=[[-7.9,56.6],[-8.8,61.4],[-8.9,65.4],[-10.4,74]];hojaVerja(b,Pt[0],Pt[1],{h:1.25,k:ROJO,sep:.16});hojaVerja(b,Pt[2],Pt[3],{h:1.25,k:ROJO,sep:.16})}
 // Colegio hacia la LU-540: murete de hormigón y malla
 {const h=murete(b,fN,{h:.38,t:.22,k:F41.hormigon});malla(b,red,fN,{y:h,h:1.5})}
 // Cruz Roja: mampostería baja, tubo galvanizado y malla de ocultación verde tras los setos
 {pilar(b,-37.7,180.2,.5,.95,F41.ladrilloC);const p=tramoDe(fCruz,.7,longitud(fCruz)),h=murete(b,p,{h:.42,t:.34,k:F41.laja});const q=pasos(p,2.5)
  q.forEach((c,i)=>{const y=terr(...c)+h;caja(b,c[0],y-.05,c[1],.045,.9,.045,GALV);if(!i)return;const a=q[i-1],Y=terr(...a)+h;for(const e of [.42,.84])viga(b,[a[0],Y+e,a[1]],[c[0],y+e,c[1]],.045,.045,GALV)
   if(i<q.length-3){const n=5;for(let j=0;j<n;j++){const [u,v]=[interp(a,c,j/n),interp(a,c,(j+1)/n)],s=.05*Math.sin(j*2.3+i),d=[.16+s,.16-s*.6],yy=(t,e)=>Y+(y-Y)*t+e,nx=(c[1]-a[1])/2.5,nz=-(c[0]-a[0])/2.5;b.quad([u[0]-nx*-d[0],yy(j/n,-.02),u[1]-nz*-d[0]],[v[0]-nx*-d[1],yy((j+1)/n,-.02),v[1]-nz*-d[1]],[v[0]-nx*-d[1],yy((j+1)/n,1.02+s),v[1]-nz*-d[1]],[u[0]-nx*-d[0],yy(j/n,1.0-s*.5),u[1]-nz*-d[0]],j%2?0x2c5f4a:0x32684f)}}})
  for(const [t,w] of [[.12,2.1],[.3,2.6],[.52,2.2],[.7,1.8]]){const [x,z]=tramoDe(p,longitud(p)*t,longitud(p)*t+1)[0];seto(b,x+1.5,z,w,1.55,1.3)}}
 // Hacia el Paseo: zócalo de ladrillo y malla galvanizada sobre postes
 for(const p of [fAv,fAv2,fAv3]){const h=murete(b,p,{h:.45,t:.24,k:F41.ladrillo,cop:F41.ladrillo,ct:.07,vuelo:0});malla(b,red,p,{y:h,h:1.5})}
 {const h=murete(b,fPoli,{h:.62,t:.24,k:F41.hormigon});malla(b,red,fPoli,{y:h,h:1.45})}
 // Puertas del CEIP: machones de ladrillo y dos hojas rojas
 {const M=marco41(b,[79.4,137.9],[84.2,135.2]),y=terr(81.8,136.5);for(const [u,w] of [[.62,1.24],[2.62,1.0],[4.72,1.55]])M.caja(u,y-.3,0,w,2.35,.42,F41.ladrillo)
  // Una hoja queda abierta hacia dentro para entrar a pie
  for(const [u,a] of [[1.24,0],[3.1,1]]){const q=(uu,v)=>M.P(uu,0,v).filter((_,i)=>i!==1),d=M.n[0]*(17-81.8)+M.n[1]*(143-136.5)>0?1:-1;hojaVerja(b,q(u+.02,.05),a?q(u+.08,.05+d*.84):q(u+.86,.05),{h:2,k:0xb3312f,sep:.13})}}
 // Puertas del IES: machones de ladrillo, hoja peatonal y portón crema con tornapuntas
 {const M=marco41(b,[165,96.5],[171.6,94.2]),y=terr(168,95.4);for(const [u,w] of [[.3,.6],[2.35,.9],[6.6,.8]])M.caja(u,y-.3,0,w,2.4,.42,F41.ladrillo);const q=(u)=>M.P(u,0,.05).filter((_,i)=>i!==1)
  hojaVerja(b,q(.62),q(1.88),{h:2,k:CREMA,sep:.13});hojaVerja(b,q(2.82),q(4.5),{h:2,k:CREMA,sep:.14,diag:true});{const d=M.n[0]*(150-168)+M.n[1]*(65-95)>0?1:-1;hojaVerja(b,q(6.18),M.P(6.0,0,.05+d*1.66).filter((_,i)=>i!==1),{h:2,k:CREMA,sep:.14,diag:true})}}
 // Cierre del polideportivo y linderos interiores del colegio
 for(const p of [[[30.5,161.5],[44.9,134.5]],[[203.8,79.1],[196,40]],[[131.5,110.5],[117.5,79.5],[92,66],[85.5,51]]]){malla(b,red,p,{y:A,h:1.7,paso:3})}
 villa(b);conjunto(b);esquina(b)
}
function seto(b,x,z,w,h,d,k=0x4b6a38){const y=terr(x,z),n=Math.max(1,Math.round(w/.95)),m=Math.max(1,Math.round(d/1.1));for(let i=0;i<n;i++)for(let j=0;j<m;j++)anotarCopa(x+((i+.5)/n-.5)*w,y+h*.52+.06*Math.sin(i*3+j),z+((j+.5)/m-.5)*d,.72,h*.52,.72,k)}
// Cierre de la villa: paños blancos con balaustrada, postes de granito con bola y portón negro
function villa(b){
 const base=(x,z)=>terr(x,z),blanco=(p,bal=true)=>{const h=murete(b,p,{h:1.0,t:.22,k:F41.blanco,cop:F41.granitoG,ct:.08,vuelo:.05,paso:3});if(bal)balaustrada(b,p,(x,z)=>base(x,z)+h-.02,{alto:.58,paso:.21,pilastra:3.2,k:0xcdbfa6})}
 const lado=[[-10.6,14.2],[-9.4,1],[-8.2,-12.3],[-17.8,-15]];blanco(lado)
 const frente=[[-10.6,14.2],[-17.4,12.8],[-24.2,11.3]],resto=[[-28.3,10.4],[-30.2,10.0]];blanco(frente);blanco(resto)
 for(const [x,z] of [...lado,frente[1],frente[2],resto[0],resto[1]])pilar(b,x,z,.36,1.78,F41.granitoG,{cop:F41.granitoG,remate:true})
 const [A0,B0]=[frente[2],resto[0]],m=interp(A0,B0,.5)
 for(const [p,q] of [[A0,m],[B0,m]]){const M=marco41(b,p,q),Y=Math.max(terr(...p),terr(...q))+.1,L=M.L,N=0x24262a
  M.caja(L/2+.09,Y,0,L-.2,1.02,.05,N);for(const e of [.08,.58])for(const u of [.3,.72])M.caja(L*u,Y+e,.03,L*.36,.36,.03,0x2f3237)
  for(let i=0;i<=11;i++){const u=.22+(L-.28)*i/11,h=1.78+.3*Math.sin(Math.PI/2*i/11);M.caja(u,Y+1,0,.022,h-1,.022,N);const [x,,z]=M.P(u,0,0);prisma(b,x,z,[[Y+h,.028],[Y+h+.1,.004]],N,4)}
  for(let i=1;i<=11;i++){const g=j=>[M.P(.22+(L-.28)*j/11,0,0)[0],Y+1.62+.3*Math.sin(Math.PI/2*j/11),M.P(.22+(L-.28)*j/11,0,0)[2]];viga(b,g(i-1),g(i),.03,.035,N)}}
}
// Conjunto de la capilla: muro de pizarra de la Travesía, fondo de la finca, entrada al prado
function conjunto(b){
 const lajas=[[28.8,-17.4],[26.6,-24.7],[24.9,-26.6]],largo=[[24.9,-26.6],[23.4,-40],[20.3,-60],[18.4,-70.5]],fondo=[[18.4,-70.5],[8.5,-69],[0,-65],[-9,-61.2],[-16.6,-59.8]],bajo=[[-17.2,-57],[-24,-53.6],[-30,-50]]
 for(const p of [lajas,largo,fondo])murete(b,p,{h:2.35,t:.5,k:F41.laja,cop:0x5d574d,ct:.1,vuelo:.04,paso:3,baja:.8});murete(b,bajo,{h:1.1,t:.45,k:F41.laja,paso:3})
 // Reja del camino entre la capilla y la villa
 {const p=[-10,7.6],q=[-5,8.6],m=interp(p,q,.5);for(const c of [p,q])pilar(b,...c,.34,1.75,F41.blanco,{cop:F41.granitoG});for(const c of [p,q]){const M=marco41(b,c,m),Y=terr(...m)+.1,L=M.L;for(let i=0;i<=13;i++){const u=.2+(L-.23)*i/13,h=1.45+.38*Math.sin(Math.PI/2*i/13);M.caja(u,Y,0,.02,h,.02,FORJA)}for(const e of [.12,.75])M.caja(L/2+.09,Y+e,0,L-.2,.035,.035,FORJA)
  for(let i=1;i<=13;i++){const g=j=>{const s=M.P(.2+(L-.23)*j/13,0,0);return [s[0],Y+1.45+.38*Math.sin(Math.PI/2*j/13),s[2]]};viga(b,g(i-1),g(i),.03,.03,FORJA)}}}
 // Banco de piedra al costado de la portada (Street View)
 {const y=terr(3.4,10.4);caja(b,3.45,y-.1,10.15,2,.52,.55,F41.silleria);caja(b,3.45,y+.4,10.15,2.1,.1,.62,F41.granito)}
}
function esquina(b){                                    // casa de la cuña: murete de hormigón con barandilla blanca
 const p=[[-86.8,22.2],[-75,21.1],[-68.6,20.2],[-65.6,17.4],[-65.3,12],[-67.2,7.8]],h=murete(b,p,{h:.75,t:.2,k:F41.hormigonC,paso:2.4}),q=pasos(p,2.2)
 q.forEach((c,i)=>{const y=terr(...c)+h;caja(b,c[0],y-.02,c[1],.05,.56,.05,0xe8e8e4);if(i)for(const e of [.27,.52]){const a=q[i-1];viga(b,[a[0],terr(...a)+h+e,a[1]],[c[0],y+e,c[1]],.05,.05,0xe8e8e4)}})
 for(const [x,z,w] of [[-70,18.6,2.6],[-67.6,15.8,2.2],[-67.2,12.4,2.0],[-74.5,19.4,2.2]])seto(b,x,z,w,1.35,1.5)
 // Antepatio de la nave: horquillas y bases amarillas con cadena
 for(const [x,z] of [[-61.6,.3],[-64.6,-.5],[-67.5,-2.4]]){const y=terr(x,z);prisma(b,x,z,[[y-.05,.3],[y+.42,.17]],0xb99a4a,4,.8);caja(b,x,y+.4,z,.06,.9,.06,0xd2a233)}
 for(const [x,z] of [[-71.5,-3.6],[-76,-6.4],[-80.5,-9.2],[-84.8,-11.6]]){const y=terr(x,z);prisma(b,x,z,[[y-.05,.06],[y+.85,.06],[y+.92,.03]],0x5d5147,8)}
}
// --- Paseo marítimo ---
// Donde no hay pretil cuelga una cadena: se puede mirar la ría, pero no caminar hacia la escollera
export function barreras41(b){const m=D.muroPaseo,L=longitud(m);for(let s=1;s<L-5;s+=5.5){const [a]=tramoDe(m,s+4.2,s+4.3),c=tramoDe(m,s+5.5,s+5.7)[0];if(!a||!c||a[1]>298||Math.hypot(a[0]-38,a[1]-201)<4)continue;const y=terr(...a);b.quad([a[0],y,a[1]],[c[0],y,c[1]],[c[0],y+1.1,c[1]],[a[0],y+1.1,a[1]],0xffffff)}
 const p=tramoDe(D.muroPaseo,0,1.2);if(p.length){const y=terr(...p[0]);b.quad([p[0][0],y,p[0][1]],[p[1][0],y,p[1][1]],[p[1][0],y+1.1,p[1][1]],[p[0][0],y+1.1,p[0][1]],0xffffff)}}
export function paseo41(b){
 const m=D.muroPaseo,L=longitud(m),G=[0xa7a093,0xb3ac9f,0x9d968a];let s=1,i=0
 // Pretil bajo de granito: tramos de 4,3 m unidos por cadena
 while(s<L-5){const p=tramoDe(m,s,s+4.3).map(q=>q);if(p[0][1]<297){const h=murete(b,p,{h:.42,t:.4,k:G[i%3],cop:G[(i+1)%3],ct:.09,vuelo:.03,paso:2.2});const a=p.at(-1),c=tramoDe(m,s+5.5,s+5.7)[0]
   if(c&&c[1]<298){const y=terr(...a)+h-.12,Y=terr(...c)+h-.12;for(let j=0;j<9;j++){const f=j/9,g=(j+1)/9,q=t=>[a[0]+(c[0]-a[0])*t,y+(Y-y)*t-.16*Math.sin(Math.PI*t),a[1]+(c[1]-a[1])*t];viga(b,q(f),q(g),j%2?.045:.02,j%2?.02:.045,0x4a4c4d)}}}
  s+=5.5;i++}
 // Escollera: del pie del pretil a la lámina de agua, con bloques irregulares
 const r=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
 const q=D.pie,n=q.length,F=6,P=(i,j)=>{const [x,z,u,v,a]=q[i],f=j/F,o=.22+(a-.22)*f+(j&&j<F?.35*(r(i*7+j*13)-.5):0),y0=terr(x,z)-.02;return [x+u*o,y0+(-4.75-y0)*f**.85+(j&&j<F?.42*(r(i*3+j*29)-.5):0),z+v*o]}
 const K=[0x8f8b82,0x7d7a73,0xa09b90,0x6d6a64,0x86827a]
 for(let i=1;i<n;i++)for(let j=0;j<F;j++){const h=1-.35*(j/F);const c=K[Math.floor(r(i*17+j*5)*5)],o=j>3?0x55564f:c;b.tri(P(i-1,j),P(i,j),P(i,j+1),o);b.tri(P(i-1,j),P(i,j+1),P(i-1,j+1),j>3?0x4d5048:K[Math.floor(r(i*19+j*7)*5)])}
 for(let i=0;i<n;i+=2)for(let j=1;j<4;j++){const p=P(i,j),t=.35+.35*r(i+j*3);prisma(b,p[0],p[2],[[p[1]-.25,t],[p[1]+.12,t*.92],[p[1]+.3*r(i*5+j)+.14,t*.45]],K[(i+j)%5],5,r(i)*6)}
 // Bancos de granito de los entrantes: losa sobre dos dados
 for(const [x,z,t] of D.bancos){const y=terr(x,z)+A;caja(b,x,y+.36,z,1.75,.13,.48,0x8f887c,t,false);for(const d of [-.55,.55])caja(b,x+Math.cos(t)*d,y-.05,z+Math.sin(t)*d,.24,.43,.4,0x857e73,t)}
 // Pérgola: fustes de hormigón y vigas onduladas
 {const a=[112.5,136.2],c=[95.6,149.8],M=marco41(b,a,c,[90,120]),yb=terr(104,143)+A,HC=0xb5aea2;const nn=5
  for(let i=0;i<nn;i++)for(const v of [-2.2,2.2]){const [x,,z]=M.P(M.L*(i+.12)/(nn-.76),0,v);prisma(b,x,z,[[yb-.3,.24],[yb+2.95,.24]],HC,14)}
  for(const v of [-2.2,2.2])M.caja(M.L/2,yb+2.92,v,M.L+.8,.34,.3,HC)
  const k=Math.round(M.L/.95);for(let i=0;i<=k;i++){const u=M.L*i/k;for(let j=0;j<8;j++){const w=t=>3.26+.17*Math.sin(t*Math.PI*2),x0=-3.1+6.2*j/8,x1=-3.1+6.2*(j+1)/8;viga(b,M.P(u,yb+w(j/8)+.12,x0),M.P(u,yb+w((j+1)/8)+.12,x1),.14,.24,0xa9a296)}}}
 // Muelle de rampa junto a la Cruz Roja
 {const M=marco41(b,[40.5,199.5],[36,205.5]),y=terr(38,202);M.q([0,y,.3],[M.L,y,.3],[M.L,-3.6,13],[0,-3.6,13],0x9a958a);for(const u of [0,M.L])M.q([u,y,.3],[u,-3.6,13],[u,-4.8,13],[u,-4.8,.3],0x857f74)}
}
// --- Farolas, papeleras, contenedores, tapas ---
// El motor atenúa la luz a 17 m: el foco se registra a 4,6 m para que el charco de luz llegue al suelo
function baculo(b,x,z,a,h=9){const y=terr(x,z)+A,c=Math.cos(a),s=Math.sin(a);prisma(b,x,z,[[y-.1,.14],[y+.25,.13],[y+.3,.09],[y+h*.7,.06]],GALV,10)
 let p=[x,y+h*.7,z];for(let i=1;i<=8;i++){const t=i/8*Math.PI*.46,q=[x+c*2.1*(1-Math.cos(t))*1.15,y+h*.7+h*.3*Math.sin(t)/Math.sin(Math.PI*.46),z+s*2.1*(1-Math.cos(t))*1.15];viga(b,p,q,.09,.09,GALV);p=q}
 caja(b,p[0]+c*.35,p[1]-.09,p[2]+s*.35,.78,.14,.26,0x6b7073,a,false);caja(b,p[0]+c*.42,p[1]-.105,p[2]+s*.42,.52,.018,.18,0xffe6bc,a,false);registrarFarola(p[0]+c*.42,y+4.6,p[2]+s*.42)}
function moderna(b,x,z,a,h=8.5){const y=terr(x,z)+A;prisma(b,x,z,[[y-.05,.1],[y+h,.055]],0xdadcdb,10);caja(b,x+Math.cos(a)*.3,y+h-.02,z+Math.sin(a)*.3,.75,.1,.3,0x8b9092,a,false);caja(b,x+Math.cos(a)*.34,y+h-.035,z+Math.sin(a)*.34,.52,.018,.2,0xffe6bc,a,false);registrarFarola(x+Math.cos(a)*.34,y+4.6,z+Math.sin(a)*.34)}
function celosia(b,x,z,a){const y=terr(x,z)+A;for(const [i,d] of [[0,0],[1,.34],[2,.68]]){const g=a+i*2.1,u=x+Math.cos(g)*.16,v=z+Math.sin(g)*.16,U=x+Math.cos(g)*.34,W=z+Math.sin(g)*.34;viga(b,[u,y,v],[U,y+7.2-d,W],.075,.075,0xa8adb0)}
 for(let i=1;i<10;i++){const r=.16+.18*i/10;for(let j=0;j<3;j++){const g=a+j*2.1,h=a+(j+1)*2.1;viga(b,[x+Math.cos(g)*r,y+i*.68,z+Math.sin(g)*r],[x+Math.cos(h)*r,y+i*.68,z+Math.sin(h)*r],.03,.03,0xa8adb0)}}
 const c=Math.cos(a),s=Math.sin(a);prisma(b,x+c*.7,z+s*.7,[[y+7.0,.08],[y+7.12,.24],[y+7.35,.2],[y+7.5,.05]],0xe3e4e2,10);caja(b,x+c*.7,y+7.08,z+s*.7,.3,.03,.3,0xffe6bc,0,false);registrarFarola(x+c*.7,y+4.6,z+s*.7)}
function contenedor(b,x,z,a,k=0x2d7a45){const y=terr(x,z)+calzada41(z);const c=Math.cos(a),s=Math.sin(a);caja(b,x,y+.18,z,1.35,.95,.95,k,a,false);caja(b,x,y+1.13,z,1.42,.1,1.02,0x246239,a,false);caja(b,x-s*.12,y+1.22,z+c*.12,1.3,.08,.7,0x246239,a,false);for(const i of [-1,1])for(const j of [-1,1])prisma(b,x+c*i*.55-s*j*.38,z+s*i*.55+c*j*.38,[[y,.09],[y+.18,.09]],0x26282a,6);for(let i=-2;i<=2;i++)caja(b,x+c*i*.27-s*.485,y+.25,z+s*i*.27+c*.485,.05,.8,.03,0x276d3d,a)}
function papelera(b,x,z){const y=terr(x,z)+A;prisma(b,x,z,[[y,.17],[y+.08,.17],[y+.1,.2],[y+.78,.22],[y+.82,.24],[y+.86,.2]],0x3a4a42,10);prisma(b,x,z,[[y+.861,.17],[y+.862,.02]],0x14181a,10)}
function bancoListones(b,x,z,a){const y=terr(x,z)+A,c=Math.cos(a),s=Math.sin(a);for(const d of [-.75,.75]){caja(b,x+c*d,y,z+s*d,.06,.44,.5,0x26292a,a);caja(b,x+c*d+s*.24,y+.42,z+s*d-c*.24,.05,.45,.05,0x26292a,a)}for(let i=0;i<5;i++)caja(b,x-s*(i-2)*.1,y+.43,z+c*(i-2)*.1,1.85,.035,.085,0x7c5234,a,false);for(let i=0;i<4;i++)caja(b,x+s*(.25+i*.012),y+.54+i*.1,z-c*(.25+i*.012),1.85,.08,.03,0x7c5234,a,false)}
function tapaR(b,x,z,h){const y=terr(x,z)+h+.004;for(const [r,k,e] of [[.36,0x6d6a64,0],[.31,0x55524d,.004]])for(let i=0;i<14;i++){const p=j=>[x+r*Math.cos(j*Math.PI/7),y+e,z+r*Math.sin(j*Math.PI/7)];b.tri([x,y+e,z],p(i+1),p(i),k)}}
function rejilla(b,x,z,a,h){const y=terr(x,z)+h+.004;caja(b,x,y-.03,z,.74,.034,.42,0x5e5b55,a);for(let i=-4;i<=4;i++)caja(b,x+Math.cos(a)*i*.075,y+.003,z+Math.sin(a)*i*.075,.035,.004,.34,0x1f2021,a)}
function hito(b,x,z){const y=terr(x,z)+calzada41(z);prisma(b,x,z,[[y,.17],[y+.05,.17],[y+.06,.1],[y+.3,.1]],VERDE,12);for(const [e,k] of [[.3,0xe8ebe6],[.42,VERDE],[.54,0xe8ebe6]])prisma(b,x,z,[[y+e,.105],[y+e+.12,.105]],k,12);prisma(b,x,z,[[y+.66,.1],[y+.78,.09],[y+.82,.03]],VERDE,12)}
export function bolardo(b,x,z){const y=terr(x,z)+A;prisma(b,x,z,[[y-.05,.1],[y+.12,.1],[y+.16,.065],[y+.62,.055],[y+.66,.085],[y+.7,.055],[y+.74,.05],[y+.8,.1],[y+.88,.105],[y+.95,.07],[y+.98,.01]],0x33363a,10)}
const LISTONES=[[71.7,-16.2,2.82],[75.2,-17.4,2.82],[80,-19.6,2.82],[60.5,-12.2,2.82]]
/** Dónde se puede sentar uno: centro del banco, eje y, si tiene respaldo, hacia dónde mira. */
export const asientos41=[...D.bancos.map(([x,z,a])=>({x,z,a})),...LISTONES.map(([x,z,a])=>({x,z,a,frente:[-Math.sin(a),Math.cos(a)]}))]
export function mobiliario41(b){
 for(const [i,[x,z]] of D.farolas.entries()){const q=D.kerbO.reduce((m,c)=>Math.hypot(c[0]-x,c[1]-z)<Math.hypot(m[0]-x,m[1]-z)?c:m),t=D.farolas[Math.min(i+1,D.farolas.length-1)],s=D.farolas[Math.max(0,i-1)],a=Math.atan2(t[1]-s[1],t[0]-s[0]),n=[-Math.sin(a),Math.cos(a)],lado=x+z*.0+n[0]*4,f=(n[0]+n[1])>0?1:-1;baculo(b,x,z,a+f*Math.PI/2)}
 for(const [x,z,a] of [[-17.5,103,Math.PI],[-26.3,137,Math.PI],[-36.2,170,Math.PI],[-42.6,204,Math.PI],[-24.6,232.5,1.2],[-58.4,259.6,0],[-60.9,282.2,0]])baculo(b,x,z,a)
 for(const [x,z,a] of [[-65.8,18.6,.8],[2.2,31.4,2.4],[-96.4,28.8,-1.57],[-122,29,-1.57]])moderna(b,x,z,a)
 celosia(b,14.6,19.9,-2);for(const [x,z] of [[38,10.4],[69.5,-14.2],[96,-10.5],[125,-19.8],[156,-29.9],[188,-40.2],[222,-52.6]])moderna(b,x,z,x<60||x>90?-1.9:1.3,8)
 for(const [x,z,a] of [[-9.0,11.4,1.35],[69.9,-3.1,-.32],[72,-3.8,-.32],[-14.9,216.6,1.0]])contenedor(b,x,z,a,x>70?0x6e5a3c:undefined)
 for(const [x,z,a] of LISTONES)bancoListones(b,x,z,a)
 // Papeleras del paseo cada dos bancos
 D.bancos.forEach(([x,z,t],i)=>{if(i%3===1)papelera(b,x+Math.cos(t)*1.6-Math.sin(t)*1.9,z+Math.sin(t)*1.6+Math.cos(t)*1.9)})
 for(const [x,z] of [[4.8,13.0],[1.2,14.2],[-3.4,14.5],[34.8,.8]])tapaR(b,x,z,A)
 for(const [x,z] of [[33.1,3.4],[-22,17],[-46,38.6],[20,14.6],[78.6,-11.6],[-48,226],[96,136.5],[41,175]])tapaR(b,x,z,calzada41(z))
 for(const [x,z,a] of [[32.1,2.6,-.42],[-5.2,16.9,-.1],[8.6,17.8,-.43],[-26.4,15.0,.02],[60.4,3.8,-.32]])rejilla(b,x,z,a,calzada41(z));rejilla(b,-1.2,12.2,0,A)
 for(const [x,z] of [[-18.5,25.9],[-17.2,28.4],[-13.4,21.2],[-14.2,23.6],[-9.8,20.4],[-12.4,39.2],[-14.4,41.4],[-56.8,22.6],[-55.4,24.4]])hito(b,x,z)
 // Isleta ajardinada: setos bajos amarillos y verdes con cantos de granito
 for(const [x,z,w,d,am_] of [[-28,28.5,3.6,3.4,1],[-31.5,26.5,3,3,0],[-34.5,25.5,3.4,3,0],[-38.4,24.6,4,3.4,1],[-41.2,23.4,2.4,2.2,1],[-25.6,27.4,2,2,0]])seto(b,x,z,w,.55,d,am_?0xb79f2c:0x4f7038)
 // Alcorque del cedro y cantos rodados
 for(const [x,z] of [[-16.6,55],[-19.5,61.5],[-21.5,69.5]]){const y=terr(x,z)+A;prisma(b,x,z,[[y-.1,.34],[y+.2,.3],[y+.34,.12]],0x7f7a70,6,x)}
 // Postes y tendido aéreo
 const poste=(x,z,h,k,r=.15)=>{const y=terr(x,z);prisma(b,x,z,[[y-.2,r],[y+h,r*.62]],k,8);return [x,y+h-.25,z]}
 const c1=[-9.7,13.2],y1=terr(...c1);for(const s of [-1,1])viga(b,[c1[0]+s*.2,y1-.1,c1[1]],[c1[0]+s*.1,y1+8.4,c1[1]],.09,.16,0xa9a498);for(let i=0;i<13;i++)caja(b,c1[0],y1+.4+i*.62,c1[1],.36-.013*i,.12,.09,0xa9a498)
 const t=[[c1[0],y1+8.1,c1[1]],poste(-38.6,8.1,8.6,0x6a5b49),poste(-58.4,1.4,8.4,0x6a5b49),poste(-84.2,-12.6,8.2,0x6a5b49)]
 const u=[poste(3.4,29.2,8.2,0x6a5b49),poste(-9.9,60,8.2,0x6a5b49),poste(-15.2,88.8,8.2,0x6a5b49),poste(-23.7,127.6,8.2,0x6a5b49),poste(-36.4,176,8.2,0x6a5b49)]
 for(const L of [t,u])for(let i=1;i<L.length;i++)for(const [o,f] of [[0,.55],[.28,.7]])for(let j=0;j<10;j++){const q=s=>[L[i-1][0]+(L[i][0]-L[i-1][0])*s,L[i-1][1]-o+(L[i][1]-L[i-1][1])*s-f*4*s*(1-s),L[i-1][2]+(L[i][2]-L[i-1][2])*s];viga(b,q(j/10),q((j+1)/10),.022,.022,0x202224)}
}
// --- Señales verticales: poste en volumen y placa del atlas (orilla41.js). dir = rumbo hacia el que mira la placa ---
const R=(dx,dz)=>Math.atan2(dz,dx)
export const SENALES=[[-12.3,75.6,'40',R(-.3,1)],[30.4,2.1,'40',R(.93,.36)],[34.3,-2.4,'stop',R(0,-1)],[-3.9,16.3,'prohibida',R(.95,.35)],[-67.4,27.9,'50',R(1,.1)],[-63.6,16.9,'prohibida',R(1,.5)],[-69,20.4,'ceda',R(-1,.2)],[-57.7,24.2,'rotonda',R(-1,.1)],
 [-16.4,24.2,'paso',R(.9,-.4)],[-23.4,27.2,'giro',R(1,-.2)],[-43.4,23.4,'giro',R(-1,.05)],[-31,32.0,'giro',R(.1,1)],[45.6,167.4,'30',R(.8,.6)],[98,139.6,'cebra',R(.86,-.5)],[92.4,130.8,'cebra',R(-.86,.5)],[4.8,199.9,'cebra',R(.6,-.7)],[-20.5,18.9,'ceda',R(.6,-.7)],[-19.6,62,'ceda',R(0,1)],[-46.6,246,'giro',R(.2,-1)]]
// --- Paseo de poniente: balaustrada de hormigón calado, escollera, setos y farolas (PNOA y Street View, julio de 2026) ---
export function poniente41(b){
 const HC=0xa9a59b,HO=0x9b978d,p=PON.balaustrada,n=p.length
 for(let i=0;i<n;i++){
  const [x,z]=p[i],y=terr(x,z)+A,q=p[Math.min(i+1,n-1)],o=p[Math.max(0,i-1)],a=Math.atan2(q[1]-o[1],q[0]-o[0]);caja(b,x,y-.3,z,.24,1.12,.24,i%6?HC:HO,a);if(i%6===0)caja(b,x,y+.82,z,.32,.08,.32,HO,a)
  if(i===n-1||Math.hypot(q[0]-x,q[1]-z)>3.2)continue
  const Y=terr(...q)+A,P=(t,h)=>[x+(q[0]-x)*t,y+(Y-y)*t+h,z+(q[1]-z)*t];viga(b,P(0,.1),P(1,.1),.18,.16,HO);viga(b,P(0,.74),P(1,.74),.2,.12,HC)
  // Aros enlazados entre los dos largueros
  const L=Math.hypot(q[0]-x,q[1]-z)||1,N=Math.max(2,Math.round(L/.52)),nx=-(q[1]-z)/L*.045,nz=(q[0]-x)/L*.045
  for(let k=0;k<N;k++)for(let j=0;j<8;j++){const c=(g,r,s)=>{const [u,v,w]=P((k+.5+Math.cos(g)*.5*r)/N,.43+Math.sin(g)*.26*r);return [u+nx*s,v,w+nz*s]},g=j*Math.PI/4,h=g+Math.PI/4
   for(const s of [-1,1])b.quad(c(g,.76,s),c(h,.76,s),c(h,1.06,s),c(g,1.06,s),HC);b.quad(c(g,.76,-1),c(g,.76,1),c(h,.76,1),c(h,.76,-1),HO)}
 }
 // Escollera al pie: bloques que siguen el talud del terreno
 const r=v=>{const s=Math.sin(v*127.1+311.7)*43758.5453;return s-Math.floor(s)},K=[0x8f8b82,0x7d7a73,0xa09b90,0x6d6a64,0x86827a],F=5,W=i=>{const q=p[Math.min(i+1,n-1)],o=p[Math.max(0,i-1)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1;return [(q[1]-o[1])/l,-(q[0]-o[0])/l]}
 const s=W(n>>1),sg=s[1]>0?1:-1,LARGO=p.map(([x,z],i)=>{const w=W(i);let d=4;while(d<13&&terr(x+w[0]*d*sg,z+w[1]*d*sg)>-3.9)d+=.5;return d}),Q=(i,j)=>{const [x,z]=p[i],w=W(i),d=.25+j*LARGO[i]/F+(j&&j<F?.4*(r(i*7+j*13)-.5):0),u=x+w[0]*d*sg,v=z+w[1]*d*sg;return [u,terr(u,v)+(j&&j<F?.05+.38*r(i*3+j*29):j?-.12:.02),v]}
 for(let i=1;i<n;i++){if(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])>3.2)continue;for(let j=0;j<F;j++){b.tri(Q(i-1,j),Q(i,j),Q(i,j+1),K[Math.floor(r(i*17+j*5)*5)]);b.tri(Q(i-1,j),Q(i,j+1),Q(i-1,j+1),K[Math.floor(r(i*19+j*7)*5)])}}
 for(let i=0;i<n;i++)for(let j=1;j<5;j+=2){const g=Q(i,j),t=.3+.32*r(i+j*3);prisma(b,g[0],g[2],[[g[1]-.25,t],[g[1]+.12,t*.92],[g[1]+.3*r(i*5+j)+.14,t*.45]],K[(i+j)%5],5,r(i)*6)}
 for(const [x,z,a] of PON.farolas)baculo(b,x,z,a,9.5)
}
export function arbolesPoniente41(){
 for(const h of PON.setos)for(let i=0;i<h.length;i++){const [x,z]=h[i],y=terr(x,z)+A;for(const d of [-.42,.42])anotarCopa(x+d*.35,y+.5+.07*Math.sin(i*2.1+d),z+d,.78,.58,.66,i%5===2?0x5d7a3a:0x4b6b34)}
 for(const [i,[x,z]] of PON.arboles.entries()){const R=3.6+1.5*Math.abs(Math.sin(i*2.7));arbol(x,z,R,6+R*1.05,{k:[0x4a6b36,0x557a3d,0x3f6032][i%3],alto:.72})}
}
export function postes41(b){for(const [x,z,t] of SENALES){const y=terr(x,z);prisma(b,x,z,[[y-.1,.03],[y+(t==='giro'?1.35:2.75),.03]],GALV,8)}}
// --- Arbolado: copa y porte de cada pie medido en la ortofoto ---
const arbol=(x,z,R,H,{k=0x55733c,alto=.62,tr}={})=>{const y=suelo(x,z);anotarCopa(x,y+H-R*alto,z,R,R*alto,R,k);anotarTronco(x,y-.1,z,y+H-R*alto*.9,tr??(.1+R*.05),R)}
const conifera=(x,z,R,H,k=0x34503a)=>{const y=suelo(x,z);for(let i=0;i<4;i++){const f=i/3;anotarCopa(x,y+1.6+(H-2.4)*(.12+f*.8),z,R*(1-.72*f),(H-2)*.19,R*(1-.72*f),k)}anotarTronco(x,y-.1,z,y+H*.8,.16+R*.05,R*.5)}
const cedro=(x,z,R,H)=>{const y=suelo(x,z);for(const [f,r,dx,dz] of [[.42,1,0,0],[.6,.82,.6,-.3],[.76,.58,-.4,.4],[.9,.34,.1,0]])anotarCopa(x+dx,y+H*f,z+dz,R*r,H*.1,R*r,0x3b5746);anotarTronco(x,y-.1,z,y+H*.85,.42,R*.7)}
export function arboles41(){
 for(const [i,[x,z]] of D.platanos.entries()){const s=Math.sin(i*2.4),R=2.35+s*.25,y=suelo(x,z);anotarCopa(x,y+4.25+s*.2,z,R,1.25,R,i%3?0x5f8640:0x6c9148);anotarTronco(x,y-.05,z,y+3.7,.17+.02*s,R)}
 arbol(24.6,-.4,8,12,{k:0x3f5c34,alto:.72,tr:.5});arbol(-7,11.3,4.5,8.2,{k:0x64843f,alto:.66,tr:.24});arbol(-24.2,-22.3,6.5,10,{k:0x4d6d3b});arbol(-34,-34,4.6,8,{k:0x55733f})
 for(const [x,z,r,h] of [[-.4,75.4,5,15],[-7.3,77.3,3.4,17],[3.3,182.5,5,10],[36.2,262-262+0,0,0]])if(r)conifera(x,z,r,h)
 for(const [x,z,r] of [[35.8,34.6,3.4],[42.7,23.8,3],[-95,0,5.5],[-94.2,13.1,3]])arbol(x,z,r,3+r*1.3)
 for(const [x,z,r] of [[-93.5,54.2,4.5],[-100.4,38,3.5],[-35,111.2,2.5]])arbol(x,z,r,2.6+r*1.35,{k:0x57773d})
 for(const [x,z,r] of [[80,62.5,5],[57.1,66.3,3.5],[47.5,69.6,4],[40,70.8,5],[121.7,59.2,3]])arbol(x,z,r,3+r*1.3)
 for(const [x,z,r] of [[175.6,.9,3],[181.1,13.6,4],[184.7,22.7,4],[187.9,30,4.5],[191.5,40,5],[194.3,48.2,4],[199.3,58.2,6.5]])conifera(x,z,r,r*2.3,0x3d5638)
 for(const [x,z,r] of [[204.7,70.9,2.6],[197.5,72.7,2.6],[211.1,75.9,2.4],[206.5,78.2,2.4]])arbol(x,z,r,5.5)
 for(const [x,z] of [[179.7,65],[169.7,67.7]]){const y=suelo(x,z);anotarCopa(x,y+3.4,z,2.9,1.0,2.9,0x5c7a3c);anotarTronco(x,y-.1,z,y+3,.34,2)}
 for(const [x,z] of [[257.9,57.3],[252.5,59.1],[246.1,61.8],[240.2,64.2],[234.3,65.9],[228.4,68.6],[222.5,70.9],[216.5,72.7]])arbol(x,z,1.9,5.2,{k:0x5d7f45,alto:.8})
 cedro(-35.8,250.2,5.8,9.5)
 for(const [x,z,r] of [[-23.8,130.4,2.2],[-24.6,134.2,2],[-27.1,145.4,2]])arbol(x,z,r,4.4,{k:0x5a7440})
 for(const [x,z] of [[-21.3,117.9],[-16.7,120.4],[-12.1,113.3],[-30.6,156],[-31.4,161],[-32,166],[-22.5,227],[-40.9,228.3]])arbol(x,z,1.6,2.6,{k:0x4f6c39,alto:.9,tr:.06})
 for(const [x,z,r] of [[97,-22,3.4],[106.5,-29.5,2.6],[77,-15.5,4.4],[66.8,-12.4,6.2],[56,-9.4,5.2],[49,-8.2,4.2],[88.6,-26,3],[118,-34.6,2.4],[142,-41.5,2.2]])arbol(x,z,r,3+r*1.5,{k:0x3f5c34,alto:.8})
}
