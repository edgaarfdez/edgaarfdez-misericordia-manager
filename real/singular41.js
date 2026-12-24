// Cuatro edificios reconocibles rehechos con Street View (jun–ago 2026; consulta, sin guardar imágenes) y PNOA:
//  192763329 pabellón de piedra del Cruceiro · 190079009 Praza de Abastos · 192005996 Oficina de Turismo · 189575313 centro de Benito Galcerán
// Cotas absolutas. Los lados que no se ven desde la calle llevan certeza C (ver docs-misericordia-real/AUDITORIA.md).
import {marco41,centro,viga,tapa,bajo,FORJA,ESC} from '../mise41/taller41'
import {F41} from '../mise41/materiales41'
import {caja,mata} from './kit40'
export const SINGULARES41=new Set(['192763329','190079009','192005996','189575313'])
const BL=0xeceae3,GR=F41.granito,PIZ=F41.pizarra
// Hueco de medio punto: despieza el muro alrededor, dovelas, jambas y abanico de vidrio
function arcos(M,y0,y1,k,H,zoc){
 M.pared(0,M.L,y0,y1,k,H.map(h=>({u:h.u,w:h.w,y:h.y,h:h.h})))
 for(const h of H){
  const r=h.w/2,s=h.y+h.h-r,N=10,A=i=>{const t=Math.PI*i/N;return [h.u-Math.cos(t)*r,s+Math.sin(t)*r]},d=-.24
  for(let i=0;i<N;i++){const a=A(i),c=A(i+1),e=i<N/2?h.u-r:h.u+r;M.tri([a[0],a[1],0],[c[0],c[1],0],[e,s+r,0],k);M.q([a[0],a[1],0],[c[0],c[1],0],[c[0],c[1],d],[a[0],a[1],d],GR)}
  M.tri([h.u-r,s+r,0],[h.u+r,s+r,0],[h.u,s+r,0],k)
  for(const x of [-1,1])M.q([h.u+x*r,h.y,0],[h.u+x*r,s,0],[h.u+x*r,s,d],[h.u+x*r,h.y,d],GR)
  // Dovelas largas y cortas alternas, clave más alta
  const D=9;for(let i=0;i<D;i++){const a=Math.PI*i/D+.012,c=Math.PI*(i+1)/D-.012,R=r+(i===(D-1)/2?.62:i%2?.36:.48),p=(t,q)=>[h.u-Math.cos(t)*q,s+Math.sin(t)*q,.045],k2=[GR,0xa59a84,0xb7ab95][i%3]
   M.q(p(a,r),p(c,r),p(c,R),p(a,R),k2);M.q(p(a,R),p(c,R),[p(c,R)[0],p(c,R)[1],0],[p(a,R)[0],p(a,R)[1],0],k2)}
  for(const x of [-1,1])for(let j=0,y=h.puerta?h.y:h.y-.02;y<s-.05;j++,y+=.36)M.caja(h.u+x*(r+(j%2?.19:.26)),y,.02,j%2?.38:.52,Math.min(.34,s-y),.06,j%3?GR:0xa59a84)
  if(h.puerta){
   M.q([h.u-r,h.y,d+.04],[h.u+r,h.y,d+.04],[h.u+r,s,d+.04],[h.u-r,s,d+.04],h.puerta);for(let i=0;i<N;i++){const a=A(i),c=A(i+1);M.tri([h.u,s,d+.04],[a[0],a[1],d+.04],[c[0],c[1],d+.04],h.puerta)}
   for(const x of [-1,1])for(const [y,e] of [[.15,.75],[1.0,.95]])M.caja(h.u+x*r*.48,h.y+y,d+.06,r*.66,e,.04,h.puerta);M.caja(h.u,h.y,d+.07,.03,s-h.y,.04,0x55534d);continue
  }
  M.caja(h.u,h.y-.1,.06,h.w+.16,.1,.2,GR)
  M.q([h.u-r,h.y,d],[h.u+r,h.y,d],[h.u+r,s,d],[h.u-r,s,d],0x4d5f69);for(let i=0;i<N;i++){const a=A(i),c=A(i+1);M.tri([h.u,s,d],[a[0],a[1],d],[c[0],c[1],d],0x4d5f69);viga(M.b,M.P((a[0]-h.u)*.96+h.u,(a[1]-s)*.96+s,d+.03),M.P((c[0]-h.u)*.96+h.u,(c[1]-s)*.96+s,d+.03),.06,.06,BL)}
  for(const x of [-r+.03,-r/2,0,r/2,r-.03])M.caja(h.u+x,h.y,d+.03,x?.045:.07,s-h.y,.05,BL);for(const y of [h.y,(h.y+s)/2,s-.04])M.caja(h.u,y,d+.03,h.w,.05,.05,BL)
  for(let i=1;i<6;i++){const t=Math.PI*i/6;viga(M.b,M.P(h.u,s,d+.03),M.P(h.u-Math.cos(t)*r*.95,s+Math.sin(t)*r*.95,d+.03),.035,.035,BL)}
 }
}
export function pabellon(b){
 const p=[[-38.07,507.56],[-16.65,508.27],[-16.26,496.67],[-37.45,495.5]],c=centro(p),y=-.42,T=y+4.55,yb=bajo(p),MOR=0x857866
 const V=(u,w=1.3)=>({u,y:y+1.42,w,h:1.62}),D=(u,k=BL)=>({u,y:y+.08,w:1.12,h:2.62,puerta:k})
 const F=[[V(1.93),V(5.27),V(8.33),D(10.74),V(13.15),V(16.46),V(19.3)],[V(1.9),V(5.4),D(9.6,0x4f7a52)],[V(1.93),V(5.27),V(8.33),D(10.6),V(12.9),V(16.2),V(19.2)],[V(2.4),D(6.1),V(9.8)]]
 p.forEach((A,i)=>{
  const M=marco41(b,A,p[(i+1)%4],c);arcos(M,yb,T,MOR,F[i])
  // Zócalo de mampostería vista hasta el alféizar, hilada de imposta y cadenas de esquina
  const cortes=F[i].flatMap(h=>[h.u-h.w/2-.42,h.u+h.w/2+.42]);let u=0
  const banda=(u0,u1)=>{if(u1-u0<.03)return;M.q([u0,yb,.05],[u1,yb,.05],[u1,y+1.62,.05],[u0,y+1.62,.05],F41.lajaC);M.q([u0,y+1.62,.05],[u1,y+1.62,.05],[u1,y+1.62,0],[u0,y+1.62,0],GR);M.caja((u0+u1)/2,y+1.62,.03,u1-u0,.42,.08,GR)}
  for(let j=0;j<cortes.length;j+=2){banda(u,cortes[j]);u=cortes[j+1]}banda(u,M.L)
  for(const h of F[i])if(!h.puerta)M.q([h.u-h.w/2-.42,yb,.05],[h.u+h.w/2+.42,yb,.05],[h.u+h.w/2+.42,y+1.32,.05],[h.u-h.w/2-.42,y+1.32,.05],F41.lajaC)
  for(const x of [0,1])for(let j=0,q=y+.05;q<T-.1;j++,q+=.42){const w=j%2?.5:.78;M.caja(x?M.L-w/2+.05:w/2-.05,q,.03,w,.4,.12,j%3?GR:0xa59a84)}
 })
 // Cubierta a cuatro aguas muy volada con canecillos verdes y remates
 const o=1.45,q=p.map((a,i)=>{const s=p[(i+3)%4],t=p[(i+1)%4],n=v=>{const l=Math.hypot(a[0]-v[0],a[1]-v[1]);return [(a[0]-v[0])/l,(a[1]-v[1])/l]},e=n(s),f=n(t);return [a[0]+(e[0]+f[0])*o,a[1]+(e[1]+f[1])*o]})
 const e=T-.42,H=T+2.75,m=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],w0=m(q[0],q[3],.5),w1=m(q[1],q[2],.5),r=.31,R=m(w0,w1,r),S=m(w1,w0,r),X=(a,h)=>[a[0],h,a[1]]
 b.quad(X(q[0],e),X(q[1],e),X(S,H),X(R,H),PIZ);b.quad(X(q[2],e),X(q[3],e),X(R,H),X(S,H),PIZ);b.tri(X(q[3],e),X(q[0],e),X(R,H),PIZ);b.tri(X(q[1],e),X(q[2],e),X(S,H),PIZ)
 for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4],E=p[i],G=p[(i+1)%4];b.quad(X(A,e-.03),X(B,e-.03),X(G,T-.03),X(E,T-.03),0x6b705f);viga(b,X(A,e),X(B,e),.1,.13,0x5c6264)
  const L=Math.hypot(G[0]-E[0],G[1]-E[1]),n=Math.round(L/.85);for(let j=0;j<=n;j++){const t=j/n;viga(b,X(m(E,G,t),T-.12),X(m(A,B,t),e-.1),.09,.13,0x4f6a4e)}}
 for(const [A,B] of [[R,S]])viga(b,X(A,H+.04),X(B,H+.04),.22,.1,0x575b5e);for(const [i,A] of [[0,R],[3,R],[1,S],[2,S]])viga(b,X(q[i],e+.05),X(A,H+.04),.2,.07,0x575b5e)
 for(const A of [R,S]){caja(b,A[0],H,A[1],.14,.38,.14,0x55595b);caja(b,A[0],H+.38,A[1],.24,.1,.24,0x55595b)}
 const M=marco41(b,p[0],p[1],c);M.caja(11.6,T+1.0,-3.4,.52,3.0,.52,GR);M.caja(11.6,T+4.0,-3.4,.7,.14,.7,0xa59a84);M.caja(11.6,T+4.14,-3.4,.42,.3,.42,0x6f675a)
}
export function mercado(b,fino=true){
 const p=[[70.76,534.73],[92.64,545.9],[85.45,560.13],[66.3,550.6],[63.48,549.2]],c=centro(p),y=-.42,AZ=0x9fbac4,BLA=0xe9e6dc,MAR=0x50392f,E=y+7.55,yb=bajo(p)
 const V=(u,y0,w,h)=>({u,y:y+y0,w,h})
 // Persiana de lamas de madera con montantes y celosía de aspa en el tramo alto
 const celosia=(M,h,n,aspa=1)=>{const l=h.u-h.w/2,d=-.16;M.q([l,h.y,d],[l+h.w,h.y,d],[l+h.w,h.y+h.h,d],[l,h.y+h.h,d],0x3d2a24);for(const x of [0,1])M.q([l+x*h.w,h.y,0],[l+x*h.w,h.y+h.h,0],[l+x*h.w,h.y+h.h,d],[l+x*h.w,h.y,d],BLA)
  for(let i=0;i<=n;i++)M.caja(l+h.w*i/n,h.y,d+.07,.1,h.h,.12,MAR);const alto=h.h-(aspa?.85:0);if(fino)for(let s=.1;s<alto;s+=.17)M.caja(h.u,h.y+s,d+.03,h.w,.085,.05,s%.34<.17?0x5f463a:MAR);if(aspa){M.caja(h.u,h.y+alto,d+.07,h.w,.07,.1,MAR);for(let i=0;i<n;i++){const a=l+h.w*i/n,w=h.w/n;for(const s of [0,1])for(let j=0;j<2;j++)viga(b,M.P(a+w*(j+s)/2,h.y+alto,d+.05),M.P(a+w*(j+1-s)/2,h.y+h.h,d+.05),.035,.035,MAR)}}
  M.caja(h.u,h.y-.16,.1,h.w+.3,.16,.3,BLA)}
 const verja=(M,u,w,h,o)=>{const l=u-w/2,d=-.22;M.q([l,y,d],[l+w,y,d],[l+w,y+h,d],[l,y+h,d],0x2c2422);for(const x of [0,1])M.q([l+x*w,y-.3,0],[l+x*w,y+h,0],[l+x*w,y+h,d],[l+x*w,y-.3,d],BLA);if(o)for(let i=0;i<=8;i++)M.caja(l+w*i/8,y+h-.7,d+.05,.035,.7,.04,MAR)}
 const comun=(M,L)=>{M.q([0,yb,.05],[L,yb,.05],[L,y+1.35,.05],[0,y+1.35,.05],BLA);M.q([0,y+1.35,.05],[L,y+1.35,.05],[L,y+1.35,0],[0,y+1.35,0],BLA)}
 const partido=(M,L,u,w)=>{for(const [a,d] of [[0,u-w/2],[u+w/2,L]]){M.q([a,yb,.05],[d,yb,.05],[d,y+1.35,.05],[a,y+1.35,.05],BLA);M.q([a,y+1.35,.05],[d,y+1.35,.05],[d,y+1.35,0],[a,y+1.35,0],BLA);M.caja((a+d)/2,y+3.0,.05,d-a,.32,.12,BLA)}M.caja(L/2,E-.3,.08,L,.3,.2,BLA);for(const x of [.42,L-.42])M.caja(x,yb,.05,.84,E-yb,.14,BLA)}
 // Avenida de Galicia: portada central con dintel y dos paños de persiana a cada lado
 {const M=marco41(b,p[0],p[1],c),L=M.L,u=L/2,H=[V(6.2,3.75,7.6,3.0),V(18.36,3.75,7.6,3.0),{u,y:y,w:2.0,h:3.45},V(u,4.6,2.0,2.0)];M.pared(0,L,yb,E,AZ,H);partido(M,L,u,2.9);celosia(M,H[0],6);celosia(M,H[1],6);celosia(M,H[3],4,0);verja(M,u,2.0,3.45,1)
  for(const s of [-1,1]){M.caja(u+s*1.22,yb,.12,.44,y+4.2-yb,.3,0xb9b2a4);M.caja(u+s*1.6,y+3.7,.08,.34,3.1,.18,BLA)}M.caja(u,y+3.62,.2,3.3,.42,.5,BLA);M.caja(u,y+4.04,.26,3.6,.12,.62,BLA)}
 // Hastiales: tres cuerpos entre pilastras y tímpano con persianas que siguen la pendiente
 const hastial=(A,B,puerta)=>{
  const M=marco41(b,A,B,c),L=M.L,u=L/2,sube=3.55,te=x=>E+sube*(1-Math.abs(x-u)/u),H=[V(u-4.75,3.75,4.6,3.0),V(u,3.75,2.5,3.0),V(u+4.75,3.75,4.6,3.0)];if(puerta)H.push({u,y,w:1.92,h:3.05});M.pared(0,L,yb,E,AZ,H);partido(M,L,u,puerta?1.92:0)
  celosia(M,H[0],3);celosia(M,H[1],2);celosia(M,H[2],3);if(puerta)verja(M,u,1.92,3.05,1)
  M.tri([0,E,0],[L,E,0],[u,E+sube,0],AZ)
  const lam=(a,d)=>{const f=x=>te(x)-.75;M.q([a,E+.35,.03],[d,E+.35,.03],[d,f(d),.03],[a,f(a),.03],0x3d2a24);const n=Math.round((d-a)/1.5);for(let i=0;i<=n;i++){const x=a+(d-a)*i/n;M.caja(x,E+.35,.07,.09,f(x)-E-.35,.09,MAR)}if(fino)for(let s=.12;s<2.6;s+=.17){const z=E+.35+s;let l=a,r=d;if(f(a)<z)l=Math.max(a,u-(1-(z+.75-E)/sube)*u);if(f(d)<z)r=Math.min(d,u+(1-(z+.75-E)/sube)*u);if(r-l>.2)M.caja((l+r)/2,z,.06,r-l,.085,.05,0x5f463a)}}
  lam(2.4,u-2.3);lam(u-1.2,u+1.2);lam(u+2.3,L-2.4)
  for(const s of [-1,1]){M.caja(u+s*1.75,y+3.3,.05,.95,E-y-3.3,.12,AZ);for(const [h,a] of [[4.0,1.35],[6.0,.12]])M.caja(u+s*1.75,y+h,.1,.62,a,.1,BLA);M.caja(u+s*1.75,E,.05,.95,te(u-1.75)-E-.5,.12,AZ);M.caja(u+s*1.75,E+.45,.1,.6,1.25,.1,BLA);M.caja(u+s*1.75,te(u-1.75)-.66,.12,1.05,.16,.2,BLA)}
  return {M,L,u,sube}
 }
 hastial([63.48,549.2],p[0],true);hastial(p[1],p[2],false)
 {const M=marco41(b,p[2],[63.48,549.2],c);M.pared(0,M.L,yb,E,AZ);comun(M,M.L);M.caja(M.L/2,y+3.0,.05,M.L,.32,.12,BLA)}
 // Cubierta a dos aguas con alero de madera y linternón de ventilación
 const n=[-.4547,.8906],t=[.8906,.4547],G=(a,d,h)=>[a[0]+t[0]*d,h,a[1]+t[1]*d],A=p[0],B=p[1],C=p[2],D=[63.48,549.2],m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2],R0=m(A,D),R1=m(B,C),out=1.05,cae=.46,f=(a,s)=>[a[0]-n[0]*s,a[1]-n[1]*s]
 const S=.12,q1=[G(f(A,out),-out,E-cae+S),G(f(B,out),out,E-cae+S),G(R1,out,E+3.55+S),G(R0,-out,E+3.55+S)],q2=[G(f(C,-out),out,E-cae+S),G(f(D,-out),-out,E-cae+S),G(R0,-out,E+3.55+S),G(R1,out,E+3.55+S)]
 for(const q of [q1,q2]){b.quad(...q,PIZ);b.quad(...q.map(v=>[v[0],v[1]-.14,v[2]]),0x6e5a48);for(let i=0;i<4;i++)if(i!==2){const a=q[i],d=q[(i+1)%4];b.quad([a[0],a[1]-.14,a[2]],[d[0],d[1]-.14,d[2]],d,a,0x4b4038)}}
 viga(b,G(R0,-out,E+3.72),G(R1,out,E+3.72),.3,.12,0x575b5e)
}
export function turismo(b){
 // Pieza de vidrio bajo losa, con muro de piedra y estela al oeste y cuerpo rojo al este. Planta: ortofoto + Catastro
 const y=-.12,yb=-1.1,T=y+2.85,VI=0x3a4549,ROJ=0x6b2226,PI=0xaaa79f,c=[213.2,573]
 const A=[208.6,567.9],B=[210.65,578.4],C=[217.1,577.4],D=[214.9,566.6],Bz=[211.3,581.7],Cz=[217.4,580.6]
 tapa(b,[[207.6,565.6],[215.9,563.9],[218.3,576.0],[217.9,581.6],[210.6,582.6]],y+.005,0xa7a196)
 for(const [a,d] of [[A,B],[C,D],[D,A]]){const M=marco41(b,a,d,c),n=Math.round(M.L/1.45);M.q([0,yb,0],[M.L,yb,0],[M.L,y+.1,0],[0,y+.1,0],PI);M.q([0,y+.1,-.04],[M.L,y+.1,-.04],[M.L,T,-.04],[0,T,-.04],VI);for(let i=0;i<=n;i++)M.caja(M.L*i/n,y+.05,0,.05,T-y-.05,.09,0x585d5f);for(const h of [.05,2.2])M.caja(M.L/2,y+h,0,M.L,.06,.09,0x585d5f)}
 {const Q=[B,Bz,Cz,C];for(let i=0;i<4;i++){const M=marco41(b,Q[i],Q[(i+1)%4],[214,579.5]);M.q([0,yb,.04],[M.L,yb,.04],[M.L,T,.04],[0,T,.04],ROJ);for(let s=.6;s<M.L;s+=.6)M.caja(s,y,.05,.02,T-y,.02,0x55191d)}}
 const losa=[[207.2,565.2],[216.2,563.4],[218.9,581.4],[210.3,583.1]];tapa(b,losa,T+.26,0xb9b5aa);losa.forEach((a,i)=>{const M=marco41(b,a,losa[(i+1)%4],c);M.q([0,T,0],[M.L,T,0],[M.L,T+.26,0],[0,T+.26,0],0xcbc7bb)});tapa(b,losa,T,0xcbc7bb)
 // Muro de sillares y estela
 {const a=[214.2,559.8],d=[215.75,567.4],M=marco41(b,a,d,[220,560]);M.caja(M.L/2,yb,-.15,M.L,y+2.35-yb,.3,0xb3afa6);for(const h of [.45,.95,1.45,1.95])M.caja(M.L/2,y+h,.01,M.L,.015,.02,0x8d8a83);M.caja(-.35,yb,-.15,.75,y+5.2-yb,.34,0xbdb9b0);M.caja(M.L*.55,y+.42,.42,3.2,.1,.5,0x8f8c85);for(const x of [.2,.9])M.caja(M.L*x-.0,y,.42,.3,.42,.4,0x8f8c85)}
 for(let i=0;i<9;i++)mata(b,209.0+i*.42,y,583.6+i*.05,.5,.85,.8,9)
}
export function galceran(b,fino=true){
 const Y=5.5,yb=1.6,GRI=0xcfc6b8,ST=F41.lajaC,E=Y+7.8,A=E+1.85,c=[256,648]
 const tira=(u,y,w,h=.36,n)=>({u,y:Y+y,w,h,n:n??Math.round(w/.6),f:.14,m:0xe6e4dd,jamba:GRI,alf:1}),ele=(u,y,s)=>[tira(u,y,2.9),{u:u+s*1.04,y:Y+y-.95,w:.82,h:.95,n:1,f:.14,m:0xe6e4dd,jamba:GRI}]
 const alto=(u,w)=>[{...tira(u,6.05,w,1.25,4)},{...tira(u,3.05,w,1.3,5)}]
 const cuerpo=(a,d,H,{piedra=2.95,hast=false,extra}={})=>{const M=marco41(b,a,d,c),L=M.L;M.frente(yb,E,GRI,H);if(hast)M.tri([0,E,0],[L,E,0],[L/2,A,0],GRI)
  // Aplacado de mampostería hasta la línea de forjado, abierto en los huecos
  const Z=H.filter(h=>h.y<Y+piedra);M.pared(0,L,yb,Y+piedra,ST,Z.map(h=>({u:h.u,y:h.y-.02,w:h.w+.04,h:h.h+.04})),.055);M.caja(L/2,Y+piedra,.04,L,.07,.1,0x4a4d50)
  if(!hast){viga(b,M.P(0,E+.02,.42),M.P(L,E+.02,.42),.13,.12,0x4f5356);M.q([0,E,.42],[L,E,.42],[L,E,0],[0,E,0],GRI)}else for(const [x,z,p,q] of [[-.35,E-.25,L/2,A+.12],[L+.35,E-.25,L/2,A+.12]]){viga(b,M.P(x,z,.35),M.P(p,q,.35),.75,.13,0x4f5356)}
  for(const x of [.08,L-.08])M.caja(x,yb,.12,.1,E-yb,.1,0x3c3f42);extra?.(M,L);return M}
 const S=[[232.47,618.87],[240.77,623.23],[240.19,623.95],[253.78,630.62],[254.25,629.83],[259.71,632.66],[259.42,633.27],[268.4,637.73],[268.81,637.13],[274.27,639.86],[274.07,640.43],[284.17,645.49],[286.57,652.99]]
 const bas=(u,w)=>tira(u,1.32,w,.38)
 // Testero suroeste hacia el edificio vecino y gablete con portón blanco
 cuerpo(S[0],S[1],[...[2.3,6.6].flatMap(u=>[{...tira(u,6.0,3.0,1.35,3)},{...tira(u,3.35,3.0,1.35,3)}])],{piedra:2.95,hast:true,extra:(M,L)=>{const u=2.7,y=M.piso(u)-.05;M.caja(u,y,.07,3.3,2.75,.1,0xe4e2da);for(let i=0;i<9;i++)M.caja(u-1.5+i*.375,y,.13,.03,2.7,.03,0xc9c7bf)}})
 cuerpo(S[2],S[3],[2.3,5.6,9.4,12.7].flatMap((u,i)=>[...ele(u,6.65,i%2?-1:1),...ele(u,4.05,i%2?-1:1),bas(u,2.8)]))
 cuerpo(S[4],S[5],[...alto(3.07,3.7),bas(3.07,4)],{hast:true})
 cuerpo(S[6],S[7],[[3.1,1],[6.95,-1]].flatMap(([u,s])=>[...ele(u,6.65,s),...ele(u,4.05,s),bas(u,2.8)]))
 cuerpo(S[8],S[9],[...alto(3.05,3.7),bas(3.05,4)],{hast:true})
 cuerpo(S[10],S[11],[3.0,8.0].flatMap(u=>[tira(u,6.65,3.2),tira(u,4.0,3.2)]))
 // Cuerpo de esquina: ventanas de cuatro hojas y faldón corrido de pizarra entre plantas
 cuerpo(S[11],S[12],[{...tira(3.9,6.05,3.4,1.2,4)},{...tira(3.9,3.75,2.6,1.1,3)}],{piedra:2.95,extra:(M,L)=>{M.q([-.6,Y+5.15,.95],[L+.3,Y+5.15,.95],[L+.3,Y+5.75,.02],[-.6,Y+5.75,.02],PIZ);M.caja(L/2,Y+5.05,.5,L+.8,.1,1,0x5a5f62)}})
 // Pequeños quiebros entre cuerpos
 for(const [i,j] of [[1,2],[3,4],[5,6],[7,8],[9,10]]){const M=marco41(b,S[i],S[j]);M.q([0,yb,0],[M.L,yb,0],[M.L,E,0],[0,E,0],GRI)}
 // Lados que no se ven desde la calle: paños lisos con huecos regulares (certeza C)
 const R=[S[12],[278.82,672.18],[272.16,667.97],[271.26,670.14],[255.33,661.87],[259.98,652.34],[271.14,658.14],[273.36,653.48],[226.88,630.35],S[0]]
 for(let i=0;i<R.length-1;i++){const M=marco41(b,R[i],R[i+1],i<4?[269,660]:i<5?[268,659]:i===5?[266,662]:i===6?[276,658]:[250,640]),n=Math.floor(M.L/4.2),H=[];for(let k=0;k<n;k++)for(const y of [4.0,6.3])H.push({...tira(M.L*(k+.5)/n,y,1.8,1.05,3)});M.frente(yb,E,GRI,H)}
 // Cubiertas: cuerpo largo a dos aguas, gabletes transversales y ala trasera
 const X=(p,h)=>[p[0],h,p[1]],m=(u,v,t=.5)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t],F0=S[0],F1=S[11],T0=[226.88,630.35],T1=[279.0,656.3],k0=m(F0,T0),k1=m(F1,T1),K=E+2.55
 const al=(p,q,d)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]-(q[0]-p[0])/l*d,p[1]-(q[1]-p[1])/l*d]}
 b.quad(X(al(F0,T0,.4),E-.12),X(al(F1,T1,.4),E-.12),X(k1,K),X(k0,K),PIZ);b.quad(X(al(T1,F1,.4),E-.12),X(al(T0,F0,.4),E-.12),X(k0,K),X(k1,K),PIZ);b.tri(X(T0,E),X(F0,E),X(k0,K),GRI)
 viga(b,X(k0,K+.03),X(k1,K+.03),.22,.09,0x575b5e)
 for(const [i,j] of [[0,1],[4,5],[8,9]]){const P=S[i],Q=S[j],c0=m(P,Q),v=[(T0[0]-F0[0])/12.77,(T0[1]-F0[1])/12.77],fr=al(c0,[c0[0]+v[0],c0[1]+v[1]],.75),bk=[c0[0]+v[0]*5,c0[1]+v[1]*5],w=al(P,Q,.4),z=al(Q,P,.4),g=(q,d)=>[q[0]+v[0]*d,q[1]+v[1]*d]
  b.quad(X(g(w,-.75),E-.2),X(fr,A+.15),X(bk,A+.15),X(g(w,3.2),E-.2),PIZ);b.quad(X(fr,A+.15),X(g(z,-.75),E-.2),X(g(z,3.2),E-.2),X(bk,A+.15),PIZ);viga(b,X(fr,A+.18),X(bk,A+.18),.2,.08,0x575b5e)}
 {const w=[S[11],S[12],[278.82,672.18],[255.33,661.87],[259.98,652.34],[271.14,658.14]],ce=[270.5,660.5];const q=[S[11],S[12],[278.82,672.18],[271.26,670.14],[255.33,661.87],[259.98,652.34],[271.14,658.14],[273.36,653.48]];for(let i=0;i<q.length;i++)b.tri(X(q[i],E-.02),X(q[(i+1)%q.length],E-.02),X(ce,K-.4),PIZ)}
 // Muro de contención, escalera y portón amarillo del acceso
 {const M=marco41(b,[287.9,645.2],[290.8,651.6],[284,650]);M.caja(M.L/2,Y+.2,-.1,M.L,3.4,.25,F41.hormigon)}
}
export function singular41(b,fino=true){pabellon(b);mercado(b,fino);turismo(b);galceran(b,fino)}
