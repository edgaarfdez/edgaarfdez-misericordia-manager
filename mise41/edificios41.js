// Edificios de la orilla de la Misericordia, uno a uno. Huellas: Catastro/OSM ya presentes en city.json.
// Alzados: Street View (jul-ago 2026) y ortofoto PNOA. Lados sin foto: lisos y marcados como C en AUDITORIA.md.
import {caja,prisma} from '../real/kit40'
import {F41} from './materiales41'
import {marco41,asiento,bajo,lados,faldones,tapa,desplaza,viga,centro,interp,terr,VID,ESC,FORJA} from './taller41'
const W=F41.blanco,GR=F41.granito,CREMA=0xe9e4d3,ROJO=0x9b322c,TAN=0xb49c7d,HB=F41.hormigonC,HO=F41.hormigon
export const ROTULOS=[]
const rot=(M,texto,u,y,v,w,h,o)=>{const p=M.P(u,y,v);ROTULOS.push([texto,p,Math.atan2(M.n[1],M.n[0]),w,h,o])}
const cierra=(b,p,y,k)=>{const y0=bajo(p);for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y,c[1]],[a[0],y,a[1]],k)}}
const zocalo=(M,y0,y,h,k,v=.05,u0=0,u1=M.L)=>M.caja((u0+u1)/2,y0,v/2,u1-u0,y+h-y0,v,k)
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const PIEZAS41={villa,naveBlanca,talleres,naveTrasera,casona,esquina,cine,canteria,galeria,garaje,aulas,pabellon,colegio,escuela,cruzRoja,ies,poli}
export function edificios41(b){ROTULOS.length=0;for(const f of Object.values(PIEZAS41))f(b)}
// Villa: dos plantas blancas, alero marrón claro, ventanales de cuarterones y cubierta de pizarra a cuatro aguas
function villa(b){
 const p=[[-25.05,-.61],[-14.35,3.66],[-10.31,-6.02],[-20.09,-10.33]],y=asiento(p,.35),y0=bajo(p),c=centro(p),T=y+6.3
 const win=(u,yy,w,h,n)=>({u,y:yy,w,h,n,t:2,m:0xf3f1ea,f:.16,rec:.1,reck:0xe2dccb})
 let M=marco41(b,p[0],p[1],c);M.frente(y0,T,W,[win(2.4,y+.95,2.9,1.45,4),{u:5.8,y:y,w:1.25,h:2.25,n:1,hoja:0x6a4a34,rec:.12,reck:TAN,alf:0},win(9,y+.95,2.9,1.45,4),win(2.4,y+4.0,2.9,1.45,4),win(5.8,y+4,1.4,1.45,2),win(9,y+4,2.9,1.45,4)])
 for(const [i,H] of [[1,[win(3,y+.95,2.4,1.4,3),win(7.6,y+.95,2.4,1.4,3),win(3,y+4,2.4,1.45,3),win(7.6,y+4,2.4,1.45,3)]],[2,[win(3.4,y+1,1.3,1.3,2),win(7.4,y+1,1.3,1.3,2),win(3.4,y+4,1.3,1.4,2),win(7.4,y+4,1.3,1.4,2)]],[3,[win(3,y+.95,2.2,1.4,3),win(7.6,y+4,2.2,1.45,3),win(3,y+4,2.2,1.45,3)]]])marco41(b,p[i],p[(i+1)%4],c).frente(y0,T,W,H)
 for(let i=0;i<4;i++){const N=marco41(b,p[i],p[(i+1)%4],c);zocalo(N,y0,y,.35,F41.granitoG);N.caja(N.L/2,y+3.12,.03,N.L,.14,.06,0xe2dccb);N.caja(N.L/2,T-.14,.22,N.L+.8,.14,.5,0x9c7a5a)}
 faldones(b,p,T+.02,2.7,{o:.62,sof:0x9c7a5a,can:0x7a6250});{const q=marco41(b,p[0],p[1],c),P=q.P(8.6,T+.7,-5);caja(b,P[0],P[1],P[2],.7,2.2,.7,W,q.a);caja(b,P[0],P[1]+2.2,P[2],.9,.1,.9,F41.hormigonC,q.a)}
}
// Nave baja con losa volada, dos portones blancos acanalados y tira de celosía al costado
function naveBlanca(b){
 const p=[[-39.07,6.77],[-30.45,9.84],[-20.9,-15.61],[-29.5,-18.63]],y=asiento(p.slice(0,2),.06),y0=bajo(p),c=centro(p),T=y+4.9,S=F41.blancoS
 const M=marco41(b,p[0],p[1],c),L=M.L
 M.frente(y0,T,S,[{u:2.55,y,w:3.5,h:3.25,n:2,hoja:F41.chapaP,acanala:.17,acank:0xbdbbb3,f:.3,alf:0},{u:6.5,y,w:3.1,h:3.25,n:2,hoja:F41.chapaP,acanala:.17,acank:0xbdbbb3,f:.3,alf:0}])
 // Losa volada con canto grueso: arranca bajo el peto y vuela 1,1 m
 M.caja(L/2-.1,y+3.62,.55,L+.3,.2,1.1,HB);M.caja(L/2-.1,y+3.8,1.05,L+.3,.62,.14,S);M.caja(L/2,T-.02,-.1,L+.1,.12,.34,HO);M.caja(6.5,y+3.32,.02,3.1,.28,.05,0x9ab0b8)
 lados(b,p,[2],y0,T-.5,S);{const N=marco41(b,p[1],p[2],c);N.frente(y0,T-.35,S,[[4,4.6],[9.2,1.8],[12.2,1.8],[15.2,1.8],[18.4,1.8],[21.6,1.8]].map(([u,w])=>({u,y:y+3.0,w,h:.82,n:Math.round(w/.42),t:1,m:0xc9c6bc,f:.14,cristal:0x3a464c})));N.caja(N.L/2,T-.36,.06,N.L,.1,.2,HO)}
 lados(b,p,[3],y0,T-.35,S);tapa(b,desplaza(p,-.12),y+4.45,F41.chapaA)
}
// Talleres: frente alto de dos cuerpos, celosías de hormigón, portón azul y dos naves de pizarra
function talleres(b){
 const p=[[-57.19,.25],[-39.07,6.77],[-29.5,-18.63],[-48.47,-25.29],[-53.97,-9.19]],y=asiento(p.slice(0,2),.08),y0=bajo(p),c=centro(p),T=y+8.3,S=F41.blancoS,M=marco41(b,p[0],p[1],c),L=M.L
 const cel=(u,yy,w,h,f=.22)=>({u,y:yy,w,h,n:Math.round(w/.42),t:Math.round(h/.42)-1,m:0xbab6aa,f,cristal:0x333f45,alf:0})
 M.frente(y0,T,S,[{u:15.9,y,w:5.2,h:4.2,n:4,hoja:0x4f86b8,acanala:.19,acank:0x3f74a6,f:.4,alf:0},{u:2.4,y:y+.55,w:2.6,h:2.15,n:2,cristal:ESC,m:0x2f3438,f:.12},{u:5.9,y:y+.55,w:3,h:2.15,n:2,cristal:ESC,m:0x2f3438,f:.12},{u:9.4,y,w:1.1,h:2.3,n:1,hoja:0x8f9698,alf:0},
  cel(1.9,y+5.3,1.3,1.7),cel(3.7,y+5.3,1.3,1.7),cel(12.4,y+5.3,2.9,1.9),cel(16.6,y+5.3,2.9,1.9)])
 for(const [e,h,k] of [[1.35,.22,0xa8483f],[1.6,.36,0x5c7fa6]])for(const [u0,u1] of [[7.5,8.8],[10,13.2],[18.55,L]])M.caja((u0+u1)/2,y+e,.012,u1-u0,h,.02,k)
 M.caja(4.3,y+2.95,.16,7.6,.75,.3,0x3b5f93);M.caja(L/2,y+4.6,.05,L,.12,.12,HO);M.caja(L/2,T,-.05,L+.1,.14,.36,HO)
 rot(M,'TALLERES',7.9,y+5.75,.03,4.4,.85,{tinta:'#a35b4e',fuente:'700 100px Georgia'});rot(M,'SERVICIO',4.3,y+3.02,.33,3.6,.6,{tinta:'#e9ece9'})
 // Costados: muro tiznado con ventanales de celosía
 const N=marco41(b,p[4],p[0],c),G=0xb1ada1;N.frente(y0,y+6.3,G,[cel(5.6,y+1.75,3.6,2.6),{...cel(1.6,y+1.9,1.3,1.8)}]);N.caja(N.L/2,y0,.02,N.L,y+1.7-y0,.04,0xc9c6bb);for(const u of [.35,3.6,8.4])N.caja(u,y,.09,.11,6.2,.11,0x8b8e8e)
 marco41(b,p[3],p[4],c).frente(y0,y+6.3,G,[cel(4,y+1.9,1.4,1.8),cel(8,y+1.9,1.4,1.8),cel(12,y+1.9,1.4,1.8)]);lados(b,p,[1,2],y0,y+6.3,G)
 // Dos cubiertas a dos aguas perpendiculares a la calle, con lucernarios
 const q0=p[0],q1=p[1],r1=p[2],r0=p[3],m0=interp(q0,q1,.5),m1=interp(r0,r1,.5);for(const [A,B,C,D] of [[q0,m0,m1,r0],[m0,q1,r1,m1]]){const u=(X,Y,t)=>interp(X,Y,t);faldones(b,[u(A,D,.018),u(D,A,.004),u(C,B,.004),u(B,C,.018)],y+6.3,1.75,{o:0,hastial:G,k:F41.pizarra,k2:0x74787b})}
 for(const [f,g] of [[.25,.35],[.25,.7],[.75,.5]]){const P=interp(interp(q0,q1,f),interp(r0,r1,f),g);caja(b,P[0],y+7.2,P[1],2.2,1.15,1.7,0xc7c3b6,M.a);b.quad(...[[-1.25,-1],[1.25,-1],[1.25,1],[-1.25,1]].map(([u,v])=>[P[0]+Math.cos(M.a)*u-Math.sin(M.a)*v,y+8.4,P[1]+Math.sin(M.a)*u+Math.cos(M.a)*v]),F41.pizarra)}
}
function naveTrasera(b){
 const p=[[-48.47,-25.29],[-65.56,-29.36],[-66.18,-24.47],[-64.52,-24.29],[-64.75,-18.29],[-63.05,-18.01],[-63.33,-13.01],[-53.97,-9.19]],y=asiento([p[6],p[7]],.08),y0=bajo(p),c=[-57,-19],T=y+4.7
 const M=marco41(b,p[6],p[7],c);M.frente(y0,T+.25,W,[{u:2.6,y,w:3.3,h:3.1,n:2,hoja:F41.chapaG,acanala:.21,acank:0x92948f,f:.18,alf:0},{u:7.3,y:y+1.25,w:1.15,h:1.15,n:4,t:3,m:0xd8d6cc,f:.14,cristal:0x333f45}])
 rot(M,'NAVE 3',2.4,y+3.5,.03,1.9,.42,{tinta:'#6f746f'});lados(b,p,[0,1,2,3,4,5,7],y0,T,F41.blancoS);tapa(b,desplaza(p,.12),T+.02,F41.pizarra)
}
// Casona: blanca con recercos, zócalo, puertas y alero rojos; buhardillas y escalera exterior
function casona(b){
 const p=[[-83.99,-9.31],[-66.95,-3.31],[-63.91,-13.04],[-81,-21.7]],y=asiento([p[0],p[1]],.1),y0=bajo(p),c=centro(p),T=y+6.5,M=marco41(b,p[0],p[1],c),L=M.L
 const v=(u,yy,w,h,n=2)=>({u,y:yy,w,h,n,t:2,m:0xeeece6,f:.18,rec:.11,reck:ROJO}),pt=(u,w,h,n=1,Q=M)=>({u,y:Q.piso(u),w,h:y+h-Q.piso(u),n,hoja:0xa5362f,acanala:.14,acank:0x8a2a25,f:.2,alf:0})
 M.frente(y0,T,W,[{u:2.4,y:M.piso(2.4)+.12,w:2.7,h:y+2.55-M.piso(2.4)-.12,n:2,t:3,m:0xa5362f,f:.3,cristal:0x2d383c,piso:1},pt(6.6,1.35,2.35),v(9.6,y+.95,1.05,1.5),pt(12,1.2,2.35),v(15.4,y+.95,1.05,1.5),v(2.2,y+4,1,1.5),v(5.2,y+4,1,1.5),v(7,y+4,1,1.5),v(10.4,y+4,.95,1.5),v(13.2,y+4,.95,1.5),v(16,y+4,.95,1.5)])
 M.zocalo(y0,.55,ROJO,[{u:2.4,w:2.7,piso:1},{u:6.6,w:1.35,piso:1},{u:12,w:1.2,piso:1}]);M.caja(L/2,y+3.25,.04,L,.16,.08,ROJO);M.caja(L/2,T-.12,.25,L+.9,.12,.55,ROJO);M.balcon(16,y+3.95,1.5,{vuelo:.5,k:0x2a2a2c})
 const F=marco41(b,p[1],p[2],c);F.frente(y0,T,W,[{...pt(5,2.5,2.5,2,F)},v(1.8,y+1,.9,1.3),v(8.2,y+1,.9,1.3),v(5,y+4,1.2,1.7),v(2,y+4,.9,1.4),v(8,y+4,.9,1.4)]);F.balcon(5,y+3.9,1.9,{vuelo:.6});F.zocalo(y0,.55,ROJO,[{u:5,w:2.5,piso:1}]);F.caja(F.L/2,T-.12,.25,F.L+.9,.12,.55,ROJO)
 lados(b,p,[2,3],y0,T,W,{2:[v(3,y+4,1,1.5),v(8,y+4,1,1.5),v(13,y+4,1,1.5)],3:[v(3,y+4,1,1.5),v(9,y+4,1,1.5)]})
 // Escalera exterior al patio
 for(let i=0;i<16;i++){const u=F.L+.4+4.2*(1-i/16),yy=y+i*.21;F.caja(u,y0,-1.0,.27,yy+.2-y0,1.1,i%2?0xcfcabd:0xc6c1b4)}F.q([F.L+4.7,y+.2,-.4],[F.L+.3,y+3.6,-.4],[F.L+.3,y+4.5,-.4],[F.L+4.7,y+1.1,-.4],W);viga(b,F.P(F.L+4.7,y+1.12,-.4),F.P(F.L+.3,y+4.52,-.4),.2,.09,ROJO)
 const r=faldones(b,p,T,2.9,{o:.5,k:F41.pizarra,can:ROJO,sof:ROJO,hastial:W})
 for(const u of [4.4,8.6,12.8]){const D=(uu,yy,vv,w,h,d,k)=>M.caja(uu,yy,vv,w,h,d,k);D(u,T+.35,-1.5,1.5,1.25,1.6,W);M.hueco({u,y:T+.55,w:.85,h:.95,v:-.69,n:2,t:1,m:0xeeece6,f:.05,rec:.09,reck:ROJO,alf:0});M.q([u-.95,T+1.55,-.45],[u,T+2.15,-.45],[u,T+2.15,-3.3],[u-.95,T+1.55,-2.7],F41.pizarra);M.q([u+.95,T+1.55,-.45],[u,T+2.15,-.45],[u,T+2.15,-3.3],[u+.95,T+1.55,-2.7],F41.pizarra);M.tri([u-.8,T+1.58,-.69],[u+.8,T+1.58,-.69],[u,T+2.1,-.69],W)}
}
// Casa de la cuña: cuerpo acristalado de dos plantas con terraza balaustrada y casa de tres plantas detrás
function esquina(b){
 const p=[[-83.98,-.17],[-88.06,10.57],[-77.76,14.71],[-73.55,3.92]],y=asiento(p,.45),y0=bajo(p),c=centro(p),t=.31,A=interp(p[1],p[0],t),B=interp(p[2],p[3],t),alta=[p[0],A,B,p[3]],T2=y+6.35,T3=y+9.1,F=F41.tan,GW=0xf2f1ec
 const gal=(M,u0,u1,n)=>{const w=(u1-u0)/n,H=[];for(let k=0;k<2;k++)for(let i=0;i<n;i++)for(let j=0;j<3;j++)H.push({u:u0+w*i+.21+(w-.42)*(j+.5)/3,y:y+(k?4.05:.85),w:(w-.42)/3-.1,h:k?1.55:1.6,n:2,t:2,m:GW,f:.14,cristal:0x5b6b70,alf:0});M.pared(u0,u1,y0,T2,W,H);for(const h of H)M.hueco({...h,jamba:GW})
  for(let i=0;i<n;i++)M.caja(u0+w*(i+.5),y+3.32,.02,w-.42,.7,.05,0xf4f3ee);for(const e of [-.15,2.9,6.05])M.caja((u0+u1)/2,y+e,.06,u1-u0+.1,.3,.14,F);for(let i=0;i<=n;i++)M.caja(u0+w*i,y0,.05,.34,T2-y0,.12,F)}
 let M=marco41(b,p[1],p[2],c);gal(M,0,M.L,3);M=marco41(b,A,p[1],c);gal(M,0,M.L,1);M=marco41(b,p[2],B,c);gal(M,0,M.L,1)
 tapa(b,[A,p[1],p[2],B],T2+.02,0xb07a62);for(const [a,d] of [[A,p[1]],[p[1],p[2]],[p[2],B]]){const N=marco41(b,a,d,c),n=Math.round(N.L/.24);N.caja(N.L/2,T2,-.08,N.L,.12,.2,0xb59d80);N.caja(N.L/2,T2+.72,-.08,N.L+.1,.1,.24,0xb59d80);for(let i=0;i<=n;i++){const [x,,z]=N.P(N.L*i/n,0,-.08);i%9?prisma(b,x,z,[[T2+.12,.05],[T2+.3,.075],[T2+.5,.04],[T2+.72,.055]],0xb59d80,6):caja(b,x,T2+.1,z,.2,.75,.2,0xb59d80,N.a)}}
 // 0.44: contraventanas blancas abiertas, zócalo, cadenas de esquina, bajantes, umbral y marquesina (Street View, jul 2026)
 const contra=(M,l)=>{for(const [u,yy,w,h] of l)for(const s of [-1,1]){M.caja(u+s*(w/2+.34),yy+.02,.055,.46,h-.04,.04,GW);for(let i=1;i<6;i++)M.caja(u+s*(w/2+.34),yy+h*i/6,.08,.38,.02,.012,0xd9d8d2)}},bajante=(M,u)=>{const [x,,z]=M.P(u,0,.09);prisma(b,x,z,[[M.piso(u,.2)-.1,.045],[T3-.1,.045]],0x8f8f8a,8);for(const e of [1.2,3.6,6,8.2])M.caja(u,y+e,.07,.13,.035,.1,0x75756f)}
 const v=(u,yy,w=1.05,h=1.3)=>({u,y:yy,w,h,n:2,t:2,m:GW,f:.14,rec:.1,reck:F})
 marco41(b,B,p[3],c).frente(y0,T3,W,[v(1.7,y+.9),v(6,y+.9),v(1.7,y+6.7,.95,1.2),v(6,y+6.7,.95,1.2),v(6,y+3.9)]);{const N=marco41(b,B,p[3],c);contra(N,[[6,y+6.7,.95,1.2],[1.7,y+.9,1.05,1.3]]);N.zocalo(y0,.5,F);N.caja(N.L-.2,y0,.03,.4,T3-y0,.08,F);bajante(N,N.L-.55);N.caja(2,y+3.5,.45,2.5,.2,.95,F);N.caja(2,y+5.75,.45,2.5,.2,.95,F);N.caja(2,y+3.7,.42,2.2,.75,.8,GW);for(const h of [{u:2,y:y+4.45,w:2.15,h:1.3,n:4,t:2,m:GW,f:.02,v:.84,alf:0}])N.hueco(h);for(const s of [-1,1])N.q([2+s*1.1,y+4.45,.02],[2+s*1.1,y+4.45,.84],[2+s*1.1,y+5.75,.84],[2+s*1.1,y+5.75,.02],VID)}
 const K=marco41(b,p[3],p[0],c);K.frente(y0,T3,W,[{u:5.6,y,w:1.1,h:2.2,n:1,hoja:0x6d5138,rec:.1,reck:F,alf:0},...[2,5.6,9.2].flatMap(u=>[v(u,y+3.8),v(u,y+6.7,.95,1.2)]),v(2,y+.9),v(9.2,y+.9)]);K.zocalo(y0,.5,F,[{u:5.6,w:1.4,hoja:1}]);for(const u of [.2,K.L-.2])K.caja(u,y0,.03,.4,T3-y0,.08,F);for(const e of [6.42,8.06])K.caja(K.L/2,y+e,.03,K.L-.8,.16,.07,F)
 contra(K,[[2,y+3.8,1.05,1.3],[9.2,y+3.8,1.05,1.3]]);bajante(K,.55);bajante(K,K.L-.55)
 {const g=K.piso(5.6,.5);K.caja(5.6,g-.25,.42,1.7,Math.max(.1,y-g)+.25,.84,F41.granito);if(y-g>.22)K.caja(5.6,g-.25,.98,1.9,(y-g)/2+.25,.4,F41.granito);K.caja(5.6,y+2.5,.42,1.8,.09,.9,0x6b5a47);for(const s of [-1,1])K.caja(5.6+s*.8,y+2.2,.2,.05,.32,.4,0x2f3133);K.caja(4.72,y+1.75,.09,.16,.26,.16,0x2b2d30);K.caja(4.72,y+1.8,.1,.1,.16,.12,0xffe6bc);K.caja(6.45,y+1.25,.05,.34,.26,.1,0x7d8488);K.caja(6.45,y+1.7,.03,.22,.16,.03,0x22496e)}
 marco41(b,p[0],A,c).frente(y0,T3,W,[v(2,y+.9),v(5.6,y+3.8),v(2,y+3.8),v(2,y+6.7),v(5.6,y+6.7)])
 marco41(b,A,B,c).frente(T2-.2,T3,W,[v(3,y+6.6,1,1.5),v(8,y+6.6,1,1.5)]);faldones(b,alta,T3,2.0,{o:.4,can:0x6a5b4a,sof:F});{const x=(c[0]+p[0][0])/2,z=(c[1]+p[0][1])/2;caja(b,x,T3+.6,z,.7,1.75,.55,W,M.a,false);caja(b,x,T3+2.35,z,.86,.1,.7,F,M.a,false);prisma(b,x,z,[[T3+2.45,.13],[T3+2.8,.13]],0x8a4a34,8)}
}
// Cine: bloque crema, coronación de chapa gris con estrellas, banda blanca rotulada y marquesina de cinta
function cine(b){
 const p=[[-91.34,-11.95],[-83.56,-32.92],[-79.63,-43.51],[-97.52,-43.76],[-106.4,-41.74],[-118.12,-33.46],[-119.48,-30.19],[-122.64,-31.32],[-127.99,-25.11]],c=[-103,-30],y0=bajo(p)
 const M=marco41(b,p[8],p[0],c),L=M.L,ye=terr(...M.P(10.6,0,.4).filter((_,i)=>i!==1))+.1,y=ye,BL=F41.bloque,NE=0x33373a,GC=0x4a4f52,T=y+7.6,P0=marco41
 const cart=(u,yy,w,h)=>({u,y:yy,w,h}),H=[{u:10.6,y,w:3.3,h:2.75,n:1,hoja:F41.chapaG,acanala:.11,acank:0x8f9394,f:.35,alf:0,sinPomo:1},{u:35.2,y:terr(...M.P(35.2,0,.4).filter((_,i)=>i!==1))+.1,w:1.9,h:2.6,n:2,hoja:0x222527,f:.25,alf:0}]
 M.frente(y0,y+4.2,BL,H);M.pared(0,L,y+4.2,T,GC);
 // Despiece del bloque de hormigón: hiladas de 40 cm con juntas a matajunta
 for(let e=-6;e<11;e++){const yy=y+e*.4;if(yy>y+3.2)break;M.q([0,yy,.004],[L,yy,.004],[L,yy+.012,.004],[0,yy+.012,.004],0xbfae8c);for(let u=(e&1)*.45;u<L;u+=.9)if(!H.some(h=>Math.abs(u-h.u)<h.w/2&&yy+.4>h.y&&yy<h.y+h.h))M.q([u,yy,.004],[u+.012,yy,.004],[u+.012,yy+.4,.004],[u,yy+.4,.004],0xbfae8c)}
 // Cajón de la persiana y carteleras (láminas genéricas, sin carteles reales)
 M.caja(10.6,y+2.72,.14,3.5,.42,.36,NE);M.caja(4.7,y+.95,.1,6,1.75,.18,NE);for(const [i,u] of [2.75,4.7,6.65].entries()){M.q([u-.8,y+1.08,.2],[u+.8,y+1.08,.2],[u+.8,y+2.58,.2],[u-.8,y+2.58,.2],[0x3f6f8f,0x6b3f3a,0x3b4a78][i]);M.q([u-.5,y+1.3,.205],[u+.5,y+1.3,.205],[u,y+2.2,.205],[u,y+2.2,.205],[0xd8c27a,0xd9d2c0,0xc9674f][i])}
 for(let i=0;i<5;i++){const u=15.2+i*3.55,yy=y+1.0-(.045*(u-10));M.caja(u,yy,.09,1.25,1.95,.17,NE);M.q([u-.5,yy+.12,.18],[u+.5,yy+.12,.18],[u+.5,yy+1.83,.18],[u-.5,yy+1.83,.18],[0xd9b84a,0x4f7f8c,0xb8574a,0x6a7f4c,0x8a6a93][i])}
 // Banda blanca con letras azules y banda gris
 M.caja((13.2+34)/2,y+3.35,.05,34-13.2,1.75,.1,F41.blanco);M.caja((13.2+34)/2,y+3.2,.07,34-13.2,.16,.14,NE)
 rot(M,'CINES',23.6,y+3.46,.115,19.6,1.5,{dibujo:(x,A,B)=>{x.fillStyle='#5b86d6';x.font='900 '+Math.round(B*1.05)+'px "Arial Black",Arial';[...'CINES'].forEach((c,i)=>{x.save();x.translate(-A*.4+A*.2*i,B*.05);x.scale(2.3,1);x.fillText(c,0,0);x.restore()})}})
 // Marquesina: cinta de película en volumen
 M.caja(5.6,y+3.02,.75,11.2,.14,1.5,0xc9c4b6);M.caja(5.6,y+3.16,1.45,11.2,.92,.1,0x1c1e20);for(let i=0;i<7;i++)M.caja(.95+i*1.32,y+3.38,1.505,1.18,.5,.02,0xe9e8e2);for(let i=0;i<34;i++)for(const e of [3.22,3.95])M.caja(.2+i*.33,y+e,1.505,.17,.08,.02,0xe9e8e2)
 M.caja(11.9,y+3.1,1.4,2.6,.8,.12,0x35393c);rot(M,'ENTRADA',11.9,y+3.18,1.475,2.45,.62,{tinta:'#e0976f',fuente:'900 100px "Arial Black",Arial'})
 for(const [u,w] of [[2.4,1.6],[5,1.6],[8,1.4],[11,1.2]])M.hueco({u,y:y+4.75,w,h:1.1,n:2,m:0x24282a,f:.02,v:.03,alf:0,cristal:0x33414a})
 // Estrellas de chapa
 const est=(u,yy,r,k)=>{for(let i=0;i<5;i++){const g=j=>-Math.PI/2+j*Math.PI/5,q=(j,R)=>[u+R*Math.cos(g(j)),yy-R*Math.sin(g(j)),.03];M.tri(q(i*2,r),q(i*2+1,r*.4),[u,yy,.03],k);M.tri([u,yy,.03],q(i*2-1,r*.4),q(i*2,r),k)}};for(const [u,e,r] of [[13.4,6.5,.42],[14.6,5.7,.3],[16.2,6.8,.34],[12.6,5.6,.22],[18.4,6.2,.24],[20.2,6.9,.3]])est(u,y+e,r,0xe4e5e1)
 // Focos sobre la banda
 for(let u=15;u<34;u+=3.1){viga(b,M.P(u,y+5.35,0),M.P(u,y+5.5,.85),.04,.04,NE);M.caja(u,y+5.35,.9,.28,.16,.2,0xc9cbc9)}
 M.caja(L/2,T-.02,-.02,L,.14,.26,NE);lados(b,p,[0,1,2,3,4,5,6,7],y0,T-.4,F41.crudo,{1:[{u:3,y:y+.1,w:1.2,h:2.2,n:1,hoja:0x55595b,alf:0}]});tapa(b,desplaza(p,-.05),T-.35,F41.chapaA)
}
// Casa de esquinales de granito, frente al Pazo
function canteria(b){
 const p=[[23.7,16.6],[26.9,26.3],[12.6,31.2],[11.2,26.8],[13.2,20.1]],y=asiento([p[0],p[4]],.12),y0=bajo(p),c=centro(p),T=y+6.6,K=[GR,0xa39680,0xbcae96],M=marco41(b,p[4],p[0],c),L=M.L
 const sill=(N,u,yy,w,h)=>{for(let i=0;i<Math.ceil(h/.42);i++)for(const s of [-1,1]){const a=.24+.22*((i+(s>0?1:0))%2)+.05*Math.sin(i*5+u);N.caja(u+s*(w/2+a/2),yy+i*.42,.03,a,.405,.06,K[(i+(s>0?1:0))%3])}N.caja(u,yy+h,.03,w+.7,.3,.06,K[1])}
 const cal={m:0xf0efe9,f:.22,jamba:0xb0a48e,alf:0}
 const esc=[{u:8.3,y,w:1.35,h:2.35,n:1,hoja:0xf0f0ec,f:.2,alf:0,plaf:[[.05,.9]]},{u:4,y:y+.95,w:1.05,h:1.25,n:1,t:0,...cal},{u:4,y:y+3.35,w:1.05,h:2.05,n:2,...cal},{u:8.3,y:y+3.35,w:1.05,h:2.05,n:2,...cal},{u:4,y:y+5.78,w:.62,h:.38,n:1,...cal},{u:8.3,y:y+5.78,w:.62,h:.38,n:1,...cal}]
 M.frente(y0,T,W,esc);for(const h of esc)sill(M,h.u,h.y,h.w,h.h);for(const u of [4,8.3])M.balcon(u,y+3.33,1.9,{vuelo:.48,k:0x26282b,flores:1})
 const N=marco41(b,p[3],p[4],c),nv=(u,yy,h=1.4)=>({u,y:yy,w:1,h,n:2,t:1,...cal}),H2=[nv(3.4,y+.95),nv(3.4,y+3.6,1.7)];N.frente(y0,T,W,H2);for(const h of H2)sill(N,h.u,h.y,h.w,h.h)
 for(const [Q,u] of [[M,.25],[M,L-.25],[N,.25],[N,N.L-.25]])for(let i=0;i<16;i++)Q.caja(u+(i%2?.08:-.0)*(u<1?1:-1),y+i*.42,.03,i%2?.66:.5,.405,.07,K[i%3])
 const Q=marco41(b,p[2],p[3],c);Q.frente(y0,T,W,[nv(2.4,y+3.6,1.5)]);const O=marco41(b,p[1],p[2],c);O.frente(y0,T,W,[nv(3.5,y+.95),nv(8,y+.95),nv(12,y+.95),nv(3.5,y+3.6,1.6),nv(8,y+3.6,1.6),nv(12,y+3.6,1.6)]);lados(b,p,[0],y0,T,W)
 for(const S of [M,N,Q,O]){S.caja(S.L/2,y0,.03,S.L,y+.5-y0,.06,0x4c5551);S.caja(S.L/2,T-.24,.05,S.L+.1,.24,.14,GR);S.caja(S.L/2,T-.05,.32,S.L+.5,.06,.12,0x8a3530)}
 // Pizarra a cuatro aguas con lucernarios
 faldones(b,[[12.2,20.4],[23.7,16.6],[26.9,26.3],[12.6,31.2]],T,2.5,{o:.34,can:0x6b6f72});for(const [x,z] of [[17,22.6],[21,21.4],[18.5,27.2],[23,25.6]])caja(b,x,T+1.05,z,.75,.12,.95,0x3d4c55,M.a);for(const [x,z] of [[22.6,19.6],[15.5,28.4]]){caja(b,x,T+.4,z,.9,1.9,.6,W,M.a);caja(b,x,T+2.3,z,1.05,.1,.75,0x55595b,M.a)}
 for(const u of [L-.12]){const [x,,z]=M.P(u,0,.14);prisma(b,x,z,[[y+2.4,.045],[T-.1,.045]],0x8a3530,8);prisma(b,x,z,[[y0,.055],[y+2.4,.055]],0x5f6668,8)}
}
// Casa ocre con mirador blanco acristalado
function galeria(b){
 const p=[[26.9,26.3],[36.4,22.6],[32.6,12.2],[23.2,15.3]],y=asiento([p[2],p[3]],.12),y0=bajo(p),c=centro(p),T=y+6.3,O=0xc2a56b,M=marco41(b,p[3],p[2],c),L=M.L,m=0xf1efe8,r={rec:.17,reck:0xa99570,f:.2,m}
 const H=[{u:1.8,y:y+.9,w:1,h:1.6,n:2,t:1,...r},{u:L/2,y,w:1.4,h:2.7,n:2,hoja:0x5a4433,rec:.2,reck:0xa99570,alf:0},{u:L-1.8,y:y+.9,w:1,h:1.6,n:2,t:1,...r},{u:1.8,y:y+3.7,w:1,h:1.8,n:2,t:1,...r},{u:L-1.8,y:y+3.7,w:1,h:1.8,n:2,t:1,...r}];M.frente(y0,T,O,H)
 M.caja(L/2,y+3.05,.42,2.9,.2,.95,0xa99570);M.caja(L/2,y+3.25,.4,2.6,.62,.75,m);M.hueco({u:L/2,y:y+3.87,w:2.6,h:1.75,n:5,t:2,m,f:.02,v:.8,alf:0});for(const s of [-1,1])M.q([L/2+s*1.3,y+3.87,.02],[L/2+s*1.3,y+3.87,.8],[L/2+s*1.3,y+5.62,.8],[L/2+s*1.3,y+5.62,.02],VID);M.caja(L/2,y+5.62,.42,2.8,.16,.95,m)
 lados(b,p,[1,3],y0,T,O);marco41(b,p[0],p[1],c).frente(y0,T,O,[2,5,8].flatMap(u=>[{u,y:y+.9,w:1,h:1.3,n:2,...r},{u,y:y+3.8,w:1,h:1.5,n:2,...r}]));for(const i of [0,2]){const N=marco41(b,p[i],p[(i+1)%4],c);zocalo(N,y0,y,.55,GR);N.caja(N.L/2,T-.18,.08,N.L,.18,.18,0xa99570)}
 faldones(b,[p[3],p[2],p[1],p[0]],T,2.2,{o:.32})
}
function garaje(b){const p=[[33.84,16.13],[39.26,14.03],[37.79,10.23],[32.54,11.96]],y=asiento([p[2],p[3]],.08),y0=bajo(p),c=centro(p),T=y+3.4;marco41(b,p[3],p[2],c).frente(y0,T,F41.crudo,[{u:2.8,y,w:3.4,h:2.6,n:3,hoja:0x7b5e46,f:.2,alf:0}]);lados(b,p,[0,1,3],y0,T,F41.crudo);tapa(b,desplaza(p,.15),T+.03,HO)}
// Centro de aulas de ladrillo: cuerpo bajo de pizarra con aleros y ala de cubierta roja
function aulas(b){
 const N0=[[27.73,60.39],[24.45,51.11],[1.96,59.04],[4.94,67.48],[6.35,66.98],[7.53,70.34],[4.47,71.43],[6.72,77.78]],p=[[84.83,50.24],[79.23,34.36],[68.19,38.26],[67.55,36.43],[33.59,48.4],[36.71,57.23],...N0],y=asiento(p,.12),y0=bajo(p),T=y+3.15,LD=F41.ladrilloO,dentro=[[76,44],[74,41],[72,42],[66,42],[50,47],[36,55],[34,59],[26,57],[14,60],[4,64],[6,68],[8,70],[7,74],[30,62]]
 const win=(L,k=3.2)=>{const n=Math.max(1,Math.floor(L/k));return rep(n,i=>({u:L*(i+.5)/n,y:y+.95,w:Math.min(2.2,L/n-.8),h:1.35,n:3,t:1,m:0x2f3335,f:.16,alfk:0xb9b3a4,cristal:0x3b474c}))}
 p.forEach((a,i)=>{const e=p[(i+1)%p.length],M=marco41(b,a,e,dentro[i]);if(M.L<1)return M.frente(y0,T,LD);const H=M.L>4?win(M.L):[];if(i===8){H.splice(1,1);H.push({u:M.L*.3,y,w:2,h:2.3,n:2,m:0x2f3335,cristal:ESC,f:.3,alf:0})}M.frente(y0,T,LD,H);M.caja(M.L/2,y0,.02,M.L,y+.2-y0,.04,HO);M.caja(M.L/2,T-.35,.03,M.L,.35,.06,0x3f4244)})
 // Cubiertas: pizarra con alero ancho al oeste, teja metálica roja en el ala norte
 const al={o:.75,can:0x3b3f42,sof:0x8b7f6d,canto:.24}
 faldones(b,[[1.96,59.04],[6.72,77.78],[27.7,70.4],[24.45,51.11]].map((q,i)=>i===2?[31.2,69.1]:q),T+.1,2.4,{...al});faldones(b,[[24.45,51.11],[31.2,69.1],[36.71,57.23],[33.59,48.4]],T+.09,1.6,{...al,o:.3})
 faldones(b,[[33.59,48.4],[67.55,36.43],[70.7,45.2],[36.71,57.23]],T+.12,1.5,{...al,k:F41.tejaR,k2:0x9c564a,o:.55});faldones(b,[[68.19,38.26],[79.23,34.36],[84.83,50.24],[73.6,54.2]],T+.1,1.9,{...al});faldones(b,[[36.71,57.23],[70.69,45.17],[73.6,54.2],[31.2,69.1]],T+.08,1.7,{...al,o:.35})
 for(const [x,z] of [[45,47],[58,42.5]])caja(b,x,T+1.1,z,2.2,.5,1.2,0xc9ccca,-.34)
}
// Pabellón: pórticos de hormigón, chapa verde superior y cubierta clara
function pabellon(b){
 const p=[[41,73.77],[-6.34,90.19],[.66,110.34],[3.57,109.33],[5.27,114.23],[49.69,98.82]],y=asiento(p,.1),y0=bajo(p),c=centro(p),T=y+7.4
 p.forEach((a,i)=>{const M=marco41(b,a,p[(i+1)%6],c),L=M.L,largo=L>40,n=Math.max(1,Math.round(L/4.7)),H=[];if(L>15&&!largo)H.push({u:L*.35,y,w:3,h:3,n:2,hoja:0x6a7f86,acanala:.2,alf:0})
  M.frente(y0,y+4.1,HO,H);M.pared(0,L,y+4.1,T,F41.chapaV);for(let j=0;j<L/.42;j++)M.caja(.2+j*.42,y+4.12,.02,.07,T-y-4.2,.04,0x5f7f74);M.caja(L/2,y+4.0,.05,L,.2,.16,HB);M.caja(L/2,T-.05,.12,L+.3,.3,.3,0x8fa49a);for(let j=0;j<=n;j++)M.caja(L*j/n,y0,.12,.4,y+4.1-y0,.3,HB)
  if(largo)for(let j=0;j<n;j++)M.hueco({u:L*(j+.5)/n,y:y+3.05,w:3.3,h:.75,n:4,m:0x8d918f,f:.02,v:.03,alf:0})})
 faldones(b,[p[0],p[1],p[4],p[5]].map((q,i)=>i===1?[-6.34,90.19]:i===2?[1.8,113.6]:q),T+.12,1.6,{o:.3,k:F41.chapaB,k2:0xd3d7d5,can:0xa8ada9,hastial:F41.chapaV})
}
// CEIP: tres plantas, costillas de hormigón, paños de ladrillo y persianas blancas corridas
function colegio(b){
 const p=[[33.96,126.66],[29.23,120.19],[-8.14,147.62],[-3.7,153.69],[-.43,151.28],[2.95,155.9],[-.71,158.58],[4.42,165.6],[42.14,137.93],[37.3,131.31],[33.51,134.09],[30.14,129.46]],y=asiento(p,.2),y0=bajo(p),dentro=[17,143],LD=F41.ladrillo,PH=3.45,T=y+3*PH+.55
 const fino=(a,e,portada)=>{const M=marco41(b,a,e,dentro),L=M.L,n=Math.round(L/4.65),w=L/n;M.pared(0,L,y0,y+.35,HO);
  for(let f=0;f<3;f++){const yb=y+.35+f*PH,H=rep(n,i=>({u:w*(i+.5),y:yb+1.25,w:w-.5,h:1.6,n:3,t:1,m:0xe4e3dd,f:.12,per:[1,.78,1,1,.55,1,.9,1][(i*3+f*5)%8],perk:F41.persiana,alfk:HB}));if(portada&&f===0)H.splice(n-3,2);M.frente(yb,yb+PH,LD,H,{});M.caja(L/2,yb+PH-.36,.1,L,.36,.24,HB)}
  for(let i=0;i<=n;i++)M.caja(w*i,y0,.26,.24,T-.35-y0,.62,HB);M.pared(0,L,y+.35+3*PH,T,HB);M.caja(L/2,T-.12,.3,L+.4,.3,.75,HB)
  if(portada){const u=w*(n-2);M.frente(y+.35,y+.35+3,HB,[{u,y:y+.35,w:3.2,h:2.3,n:4,m:0xdcdcd6,cristal:ESC,f:.3,alf:0}],{u0:u-w+.1,u1:u+w-.1,v:.02});M.caja(u,y+3.1,1.2,9.6,.85,2.6,0xf0efea);rot(M,'CENTRO ESCOLAR',u,y+3.24,2.53,4.4,.55,{fondo:'#2b7ec2',tinta:'#fff'});for(const s of [-1,1])M.caja(u+s*4.4,y0,2.2,.24,y+3.1-y0,.24,HB)}}
 fino(p[7],p[8],true);fino(p[1],p[2],false)
 const cie=(i,H)=>marco41(b,p[i],p[(i+1)%12],dentro).frente(y0,T,LD,H??[]),vt=(u,w=.95)=>rep(3,f=>({u,y:y+1.3+f*PH,w,h:1.25,n:2,m:0xe4e3dd,f:.14,alfk:HB}))
 cie(0,vt(4));cie(2,vt(2.2).concat(vt(5.4)));cie(3,vt(2,2.2));cie(4,vt(2.8,1.6));cie(5,vt(2,2.2));cie(6,vt(4.2));cie(8,vt(2.4).concat(vt(5.8)));cie(9,vt(2.3,2.2));cie(10,vt(2.8,1.6));cie(11,vt(2.2,2))
 for(const i of [0,2,3,4,5,6,8,9,10,11]){const M=marco41(b,p[i],p[(i+1)%12],dentro);M.caja(M.L/2,T-.18,.2,M.L+.4,.3,.55,HB)}
 // Cubierta: placa clara con lucernario corrido y remates de pizarra a cuatro aguas en los testeros
 const al={o:.45,can:0x7d8180,sof:HB};faldones(b,[p[1],p[2],p[7],p[8]],T+.12,1.0,{...al,k:0x8e9296,k2:0x9a9ea1});faldones(b,[[29.23,120.19],[20.4,126.7],[33.4,144.3],[42.14,137.93]],T+.16,2.1,al);faldones(b,[[-8.14,147.62],[.2,141.5],[13,159.3],[4.42,165.6]],T+.16,2.1,al)
 {const a=interp(interp(p[1],p[2],.32),interp(p[8],p[7],.32),.5),e=interp(interp(p[1],p[2],.68),interp(p[8],p[7],.68),.5),m=interp(a,e,.5);caja(b,m[0],T+1.0,m[1],Math.hypot(e[0]-a[0],e[1]-a[1]),.35,2.4,0xdfe3e2,Math.atan2(e[1]-a[1],e[0]-a[0]),false)}
}
// Escuela infantil: una planta blanca, cubierta metálica rosada con cuerpo central elevado
function escuela(b){
 const p=[[73.48,73.47],[65.18,76.48],[65.59,77.6],[60.68,79.38],[60.19,78.03],[51.47,81.2],[54.34,89.09],[54.91,88.89],[56.28,92.61],[55.5,92.89],[58.62,101.44],[80.53,93.46],[77.62,85.46],[76.21,85.97],[74.93,82.47],[76.54,81.88]],y=asiento(p,.15),y0=bajo(p),c=centro(p),T=y+3.3
 p.forEach((a,i)=>{const M=marco41(b,a,p[(i+1)%p.length],c),L=M.L,n=Math.floor(L/2.9);M.frente(y0,T,W,L>5?rep(n,k=>(i===10&&k===3)?{u:L*(k+.5)/n,y,w:1.9,h:2.35,n:2,m:0xb3473d,cristal:ESC,f:.25,alf:0}:{u:L*(k+.5)/n,y:y+.95,w:1.9,h:1.35,n:3,t:1,m:0xf1efe8,f:.15}):[]);M.caja(L/2,y0,.03,L,y+.5-y0,.06,0xa8574c);M.caja(L/2,T-.12,.3,L+.8,.16,.7,0xb8695c)})
 const q=[[51.47,81.2],[73.48,73.47],[80.53,93.46],[58.62,101.44]];faldones(b,q,T+.05,1.5,{o:.75,k:0xb76b60,k2:0xad6358,can:0x99534a,sof:0xe6e2d8});const m=desplaza(q,-6);for(let i=0;i<4;i++)marco41(b,m[i],m[(i+1)%4],centro(m)).frente(T+.6,T+2.3,W,[{u:4,y:T+1.45,w:2.6,h:.55,n:4,m:0xf1efe8,f:.08,alf:0}]);faldones(b,m,T+2.3,1.7,{o:.6,k:0xb76b60,k2:0xad6358,can:0x99534a})
}
// Cruz Roja: ladrillo y mampostería, petos de hormigón, teja, chimenea y portón rojo
function cruzRoja(b){
 const p=[[-18.27,215.84],[-25.5,198.66],[-37.87,203.87],[-35.54,209.43],[-40.9,211.68],[-36,223.31]],y=asiento(p,.12),y0=bajo(p),c=centro(p),T=y+3.3,LD=F41.ladrilloC,PI=F41.laja,vn=(u,w=1.8)=>({u,y:y+1.0,w,h:1.35,n:2,t:0,m:0xe6e3d8,f:.22,alfk:HB})
 let M=marco41(b,p[5],p[0],c),L=M.L                                                       // testero hacia la entrada del aparcamiento (portón)
 M.frente(y0,T,LD,[{u:L-4.2,y,w:4,h:2.9,n:4,hoja:0xc2272c,acanala:.5,acank:0xa81f24,f:.25,alf:0,sinPomo:1},vn(4),vn(8)]);rot(M,'CRUZ ROJA',L-4.2,y+2.2,.02,1.9,.42,{fondo:'#c2272c',tinta:'#ffffff'})
 M=marco41(b,p[0],p[1],c);M.frente(y0,T,LD,[vn(3),{u:7,y,w:1.8,h:2.3,n:2,m:0x5d4636,cristal:ESC,f:.3,alf:0},vn(11),vn(15)]);M.caja(M.L/2,y0,.05,M.L,y+.8-y0,.1,PI)
 M=marco41(b,p[4],p[5],c);M.frente(y0,T,LD,[vn(3),vn(6.4),vn(10)]);M.caja(M.L/2,y0,.05,M.L,y+.8-y0,.1,PI);
 M=marco41(b,p[1],p[2],c);M.frente(y0,T,LD,[vn(3.4),vn(7),vn(10.6)]);{const l=M.L,z=[[-.9,T+.3],[-.9,T+.7],[l*.55,T+2.55],[l+.9,T+1.9],[l+.9,T+.3]];for(const v of [.72,.9])for(let i=2;i<z.length;i++)M.tri([z[0][0],z[0][1],v],[z[i-1][0],z[i-1][1],v],[z[i][0],z[i][1],v],HB);for(let i=0;i<5;i++){const a=z[i],e=z[(i+1)%5];M.q([a[0],a[1],.72],[e[0],e[1],.72],[e[0],e[1],.9],[a[0],a[1],.9],HB)}rot(M,'CRUZ ROJA',l*.66,T+.85,.93,2.9,.62,{fondo:'#f1efe9',tinta:'#c2272c'})}lados(b,p,[2,3],y0,T,LD,{3:[vn(2.9)]})
 for(let i=0;i<6;i++){const N=marco41(b,p[i],p[(i+1)%6],c);N.caja(N.L/2,T-.05,.35,N.L+(N.L>8?1.3:0),.85,.6,HB);N.caja(N.L/2,T-.28,.3,N.L+(N.L>8?1.2:0),.24,.62,0x7a5f49)}
 faldones(b,[p[0],p[1],p[2],p[5]].map((q,i)=>i===2?[-42.0,211.2]:q).map((q,i)=>i===2?[-42.6,205.9]:q).length?[p[0],p[1],[-37.87,203.87],p[5]]:p,T+.72,2.1,{o:.55,k:F41.teja,k2:0xa85a3c,can:0x9a5236,sof:HB});faldones(b,[[-35.6,209.5],[-40.9,211.68],[-36,223.31],[-30.8,221.1]],T+.74,1.0,{o:.5,k:F41.teja,k2:0xa85a3c,can:0x9a5236,sof:HB})
 caja(b,-29.6,T+.8,212.4,1.6,3.1,1.1,PI,-.4);caja(b,-29.6,T+3.9,212.4,1.8,.18,1.3,HB,-.4,false)
}
// Instituto: tres plantas de ladrillo con bandas blancas de persiana y cubierta plana clara
function ies(b){
 const LD=F41.ladrillo,PH=3.35
 const bloque=(p,plantas,ciegos=[])=>{const y=asiento(p,.2),y0=bajo(p),c=centro(p),T=y+plantas*PH+.75;p.forEach((a,i)=>{const M=marco41(b,a,p[(i+1)%p.length],c),L=M.L,H=[];if(ciegos.includes(i)||L<6)return M.frente(y0,T,LD),M.caja(L/2,T-.3,.06,L+.12,.32,.18,HB)
   const n=Math.max(1,Math.round(L/9.5)),w=L/n;for(let f=0;f<plantas;f++)for(let k=0;k<n;k++)H.push({u:w*(k+.5),y:y+1.1+f*PH,w:w-1.7,h:1.35,n:Math.round((w-1.7)/1.25),m:0xeceae4,f:.12,per:[1,.7,1,.4,1][(k+f*2)%5],perk:F41.persiana,alfk:HB})
   M.frente(y0,T,LD,H);M.caja(L/2,y0,.03,L,y+.4-y0,.06,HO);M.caja(L/2,T-.3,.06,L+.12,.32,.18,HB)});tapa(b,desplaza(p,-.1),T-.12,0xe3e4e0);return {y,y0,T,c}}
 const a=[[153.58,74.3],[163.59,71.01],[160.99,63.16],[178.34,57.39],[173.26,41.49],[145.82,50.39],[148.49,58.52]],r=bloque(a,3)
 const d=[[148.49,58.52],[126.61,65.69],[131.76,81.32],[153.58,74.3]],s=bloque(d,3,[0,3])
 bloque([[142.98,49.86],[123.57,56.37],[126.55,65.08],[145.77,58.71]],2,[2])
 // Torre de escalera blanca y porche de entrada hacia el paseo
 const M=marco41(b,d[2],d[3],s.c);for(let f=0;f<3;f++)M.hueco({u:M.L-1.3,y:s.y+.9+f*PH,w:1.3,h:1.9,n:2,t:2,m:0xf0efea,f:.02,v:.04,alf:0});M.caja(M.L-1.3,s.y0,.02,2,s.T-s.y0-.4,.03,0xeceae4)
 const N=marco41(b,a[2],a[3],r.c);N.hueco({u:9,y:r.y,w:2.6,h:2.5,n:4,m:0xe6e4dc,cristal:ESC,f:.02,v:.04,alf:0});N.caja(9,r.y+2.75,.9,5,.22,1.8,HB)
}
// Polideportivo: pórticos de hormigón, lamas blancas verticales y zócalo blanco
function poli(b){
 const p=[[255.44,52.91],[250.59,40.49],[252.95,40.16],[247.9,21.16],[242.7,22.99],[243.28,25.13],[201.98,42.4],[195.94,44.98],[197.29,48.67],[204.09,45.89],[213.76,70.42]],y=asiento(p,.15),y0=bajo(p),c=centro(p),T=y+8.2
 p.forEach((a,i)=>{const M=marco41(b,a,p[(i+1)%p.length],c),L=M.L;if(i===10){M.frente(y0,y+3.6,W,[{u:4,y,w:2.6,h:2.6,n:2,hoja:0x7d8a90,alf:0}]);M.pared(0,L,y+3.6,T-.5,0xa9a69c,[],-.35);const n=Math.round(L/5);for(let k=0;k<=n;k++)M.caja(L*k/n,y0,.18,.36,T-.3-y0,.75,HB);for(let k=0;k<L/.72;k++)if(((k*.72+.36)%(L/n))>.35)M.caja(k*.72+.36,y+3.8,.06,.13,T-y-4.4,.62,0xe9e8e2);M.caja(L/2,y+3.5,.1,L,.28,.5,HB);M.caja(L/2,T-.55,.15,L+.4,.6,.85,HB)}
  else{const H=L>20?rep(Math.round(L/6),k=>({u:L*(k+.5)/Math.round(L/6),y:y+4.4,w:3.6,h:1.1,n:4,m:0xd8d7d0,f:.12})):[];M.frente(y0,T,HO,H);M.caja(L/2,T-.3,.08,L+.2,.32,.2,HB)}})
 faldones(b,[p[10],p[0],[247.9,21.2],[202,42.4]],T+.05,1.5,{o:.2,k:F41.chapaB,k2:0xd2d6d4,can:0xa9adab,hastial:HO});tapa(b,[p[6],p[7],p[8],p[9]],y+3.4,HO)
}
