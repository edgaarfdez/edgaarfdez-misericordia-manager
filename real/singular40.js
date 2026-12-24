// Edificios singulares reconstruidos con referencias: Concello, estación de autobuses y supermercado.
// Cotas absolutas del juego. Fuentes y grado de certeza en docs-viveiro-real/FUENTES.md.
import {prisma} from './kit40'
const PIZ=0x505664,PIZ2=0x596171,VID=0x456175,ESC=0x344954,BL=0xe9e6dc,MET=0x9aa0a3,FORJA=0x2c3135
// Marco local: u a lo largo de la fachada, v hacia dentro, y absoluta
function marco(b,O,a){
 const c=Math.cos(a),s=Math.sin(a),P=(u,y,v)=>[O[0]+c*u-s*v,y,O[1]+s*u+c*v]
 const q=(A,B,C,D,k)=>b.quad(P(...A),P(...B),P(...C),P(...D),k)
 return {P,q,tri:(A,B,C,k)=>b.tri(P(...A),P(...B),P(...C),k),
  caja(u,y,v,w,h,d,k){const [x,,z]=P(u,0,v);b.block(x,y,z,w,h,d,k,a)},
  // paño de fachada en v constante (o en u constante si lado=true), con huecos rectangulares [u,y,w,h]
  pano(u0,u1,y0,y1,v,k,H=[],lado=false){
   const p=(u,y)=>lado?[v,y,u]:[u,y,v],us=[...new Set([u0,u1,...Array.from({length:Math.floor((u1-u0)/2.5)},(_,i)=>u0+2.5*(i+1)).filter(t=>!H.some(h=>Math.abs(h[0]-t)<h[2]/2)),...H.flatMap(h=>[h[0]-h[2]/2,h[0]+h[2]/2])])].filter(t=>t>=u0&&t<=u1).sort((m,n)=>m-n)
   for(let i=1;i<us.length;i++){
    const m=(us[i]+us[i-1])/2,hs=H.filter(h=>Math.abs(h[0]-m)<h[2]/2).sort((g,h)=>g[1]-h[1]);let y=y0
    for(const h of [...hs,[0,y1,0,0]]){if(h[1]>y+.001)q(p(us[i-1],y),p(us[i],y),p(us[i],h[1]),p(us[i-1],h[1]),k);y=h[1]+h[3]}
   }
  },
  // hueco rehundido con jambas, vidrio y carpintería. dir=+1 si el interior está en v creciente
  hueco(u,y,w,h,v,{f=.18,cristal=VID,marco:m=BL,n=2,t=0,dir=1,lado=false,jamba=0xcfcabd}={}){
   const p=(a,yy,d)=>lado?[v+dir*d,yy,a]:[a,yy,v+dir*d],l=u-w/2,r=u+w/2
   q(p(l,y,0),p(l,y+h,0),p(l,y+h,f),p(l,y,f),jamba);q(p(r,y,0),p(r,y+h,0),p(r,y+h,f),p(r,y,f),jamba);q(p(l,y,0),p(r,y,0),p(r,y,f),p(l,y,f),jamba);q(p(l,y+h,0),p(r,y+h,0),p(r,y+h,f),p(l,y+h,f),jamba)
   const W=w/n;for(let i=0;i<n;i++)q(p(l+W*i+.04,y+.04,f),p(l+W*(i+1)-.04,y+.04,f),p(l+W*(i+1)-.04,y+h-.04,f),p(l+W*i+.04,y+h-.04,f),cristal)
   const bar=(a,yy,ww,hh)=>q(p(a-ww/2,yy,f-.045),p(a+ww/2,yy,f-.045),p(a+ww/2,yy+hh,f-.045),p(a-ww/2,yy+hh,f-.045),m)
   for(let i=0;i<=n;i++)bar(l+W*i+(i?i===n?-.035:0:.035),y,.07,h);bar(u,y,w,.07);bar(u,y+h-.07,w,.07);for(let i=1;i<=t;i++)bar(u,y+h*i/(t+1)-.025,w,.05)
  }}
}
function concello(b){
 const M=marco(b,[-72.55,598.32],Math.atan2(-1.03,35.38)),{P,q,tri,caja,pano,hueco}=M,y=2.86,muro=0xf1eee4,pie=0xa8997e,horm=0xddd8cb
 // --- Casa antigua: cinco ejes, esquinales y recercos de granito, cubierta a cuatro aguas ---
 const L=18,D=15.4,E=y+8.75,ejes=[2.05,5.5,9,12.5,15.95],H=[]
 for(const [i,u] of ejes.entries()){H.push([u,y+(i===2?0:.32),1.3,i===2?2.5:2.15]);H.push([u,i===2?y+3.42:y+3.75,i===2?1.15:1.0,i===2?2.05:1.25]);H.push([u,i%2?y+6.6:y+6.2,i%2?.95:1.05,i%2?1.2:1.9])}
 pano(0,L,y-1.2,E,0,muro,H)
 for(const [k,[u,h,w,a]] of H.entries()){
  const puerta=k===6;hueco(u,h,w,a,0,{f:.26,n:puerta?2:2,t:a>1.6?2:1,cristal:puerta?0x40525b:VID,marco:puerta?0x5b453a:0xe9e6dc})
  for(const s of [-1,1])caja(u+s*(w/2+.11),h-.02,-.03,.22,a+.04,.08,pie);caja(u,h+a,-.03,w+.46,.24,.09,pie);if(a<2)caja(u,h-.16,-.05,w+.5,.16,.16,pie)
 }
 const balcon=(u,h,w)=>{caja(u,h-.17,-.34,w,.15,.72,pie);for(const d of [-1,1])caja(u+d*w*.36,h-.42,-.2,.14,.26,.36,pie)
  caja(u,h+.92,-.66,w-.06,.045,.045,FORJA);caja(u,h+.06,-.66,w-.06,.035,.035,FORJA);for(const s of [-1,1])caja(u+s*(w/2-.05),h+.92,-.34,.04,.045,.66,FORJA)
  const n=Math.round(w/.12);for(let i=0;i<=n;i++)caja(u-(w-.08)/2+(w-.08)*i/n,h,-.66,.018,.93,.018,FORJA);for(const s of [-1,1])for(let i=1;i<5;i++)caja(u+s*(w/2-.05),h,-.66+i*.13,.018,.93,.018,FORJA)}
 balcon(9,y+3.42,3.3);for(const i of [0,2,4])balcon(ejes[i],y+6.2,1.65)
 for(let i=0;i<Math.floor(8.6/.42);i++)for(const [u,s] of [[0,1],[L,-1]])caja(u+s*(i%2?.2:.31),y+i*.42,-.03,i%2?.4:.62,.4,.08,i%3?pie:0xb3a489)
 caja(L/2,E-.34,-.08,L+.1,.34,.24,pie);caja(L/2,E,-.2,L+.4,.14,.5,0x9c8d73);caja(L/2,y-.6,-.04,L,.78,.1,0x9a8c74)
 for(const [u,v,U,V] of [[0,0,0,D],[L,D,L,0],[L,D,0,D]])q([u,y-1.2,v],[U,y-1.2,V],[U,E,V],[u,E,v],muro)
 const o=.42,A=[-o,E+.12,-o],B=[L+o,E+.12,-o],C=[L+o,E+.12,D+o],F=[-o,E+.12,D+o],R=[7.4,E+3.35,D/2],S=[L-7.4,E+3.35,D/2]
 q(A,B,S,R,PIZ);q(F,C,S,R,PIZ);tri(A,F,R,PIZ2);tri(B,C,S,PIZ2)
 // --- Cuerpo de vidrio de unión ---
 q([L,y-.6,.9],[20.3,y-.6,.9],[20.3,y+9,.9],[L,y+9,.9],0x344954);for(const h of [2.55,3.4,5.6,6.4,8.95])caja((L+20.3)/2,y+h,.84,2.3,.1,.12,FORJA);for(const u of [18.1,19.15,20.2])caja(u,y-.5,.84,.08,9.5,.12,FORJA)
 q([L,y+9.05,.6],[20.3,y+9.05,.6],[20.3,y+9.05,12],[L,y+9.05,12],0x7d8388)
 // --- Anexo de 2008: hormigón claro con tres bandas de ventana corrida ---
 const u0=20.3,u1=35.4,T=y+10.1,V=[[27.95,y+.35,13.1,2.15],[27.95,y+3.72,13.1,1.35],[27.95,y+6.85,13.1,1.35]]
 pano(u0,u1,y-1.2,T,0,horm,V)
 for(const [k,[u,h,w,a]] of V.entries()){
  hueco(u,h,w,a,0,{f:.55,n:k?5:4,cristal:k?0x33404a:0x344954,marco:0x3a3f42,jamba:0xc9c4b6});caja(26.9,h,.3,.7,a,.5,horm)
  for(const s of [0,1])caja(21.95+s*.85,h,.42,.06,a,.1,0xb9bcb9);caja(22.3,h+a*.5,.42,.9,.05,.1,0xb9bcb9)
 }
 for(const h of [3.05,6.2])caja((u0+u1)/2,y+h,-.004,u1-u0,.02,.02,0xb4aea0);for(const u of [25.3,30.4])caja(u,y-.5,-.004,.02,T-y,.02,0xb4aea0)
 for(const [u,v,U,W] of [[u0,0,u0,12.5],[36.37,11.2,u1,0],[36.37,11.2,u0,12.5]])q([u,y-1.2,v],[U,y-1.2,W],[U,T,W],[u,T,v],horm)
 // Costado este sin foto: se deja liso (certeza C)
 q([u0-.1,T+.1,-.25],[u1+.25,T+.1,-.25],[36.6,T+1.15,11.4],[u0-.1,T+1.15,12.7],0x8b9296);caja((u0+u1)/2,T-.05,-.2,u1-u0+.3,.2,.2,0x6c7276)
 for(const u of [u0,u1])tri([u,T,0],[u===u0?u:36.37,T,u===u0?12.5:11.2],[u===u0?u:36.37,T+1.12,u===u0?12.5:11.2],horm)
}
// --- Estación de autobuses. Origen en la esquina interior de las marquesinas; u hacia el oeste (cafetería), v hacia el sur ---
export const EO=[150.3,495],EA=Math.atan2(.43,-.903)      // u=(-.903,.43); v = u girado +90° → (-.43,-.903): se invierte con v negativo
export function estacion40(b,fino){
 const M=marco(b,EO,EA),y=-.55,gris=0xd6d1c4,pila=0xc4bfb2,LAJA=[0x9a6b45,0x7f6a58,0xa88058,0x6f6a66,0x8d7a66]
 const N=v=>-v,{P}=M,q=(A,B,C,D,k)=>M.q([A[0],A[1],-A[2]],[B[0],B[1],-B[2]],[C[0],C[1],-C[2]],[D[0],D[1],-D[2]],k),caja=(u,h,v,w,H,d,k)=>M.caja(u,h,-v,w,H,d,k)
 const R=y+7.15,U=d=>R-.268*Math.abs(d),BAJO=v=>y+3.45+.268*(16.7-v)      // cubierta alta y baja (pendiente medida: 15°)
 // Cubierta alta: dos alas con limahoya y limatesa
 const cub=(A,B,C,D,k)=>{q(A,B,C,D,k)},pz=(u,v,h)=>[u,h,v],g=.16
 const al=(u0,u1,v0,v1)=>[pz(u0,v0,U(v0-8)),pz(u1,v0,U(v0-8)),pz(u1,v1,U(v1-8)),pz(u0,v1,U(v1-8))],bl=(v0,v1,u0,u1)=>[pz(u0,v0,U(u0-8)),pz(u0,v1,U(u0-8)),pz(u1,v1,U(u1-8)),pz(u1,v0,U(u1-8))]
 cub(...al(8,27,0,8),PIZ);cub(...al(27,35.3,-.85,8),PIZ);b.tri(...[pz(0,0,U(8)),pz(8,0,U(8)),pz(8,8,U(0))].map(([a,h,c])=>P(a,h,-c)),PIZ)
 cub(...al(22.8,35.3,8,10.9),PIZ2);{const A=[pz(8,8,R),pz(22.8,8,R),pz(22.8,16.9,U(8.9)),pz(16.9,16.9,U(8.9))];q(...A,PIZ2)}
 cub(...bl(8,23.4,0,8),PIZ);cub(...bl(23.4,36.2,4.6,8),PIZ);b.tri(...[pz(0,0,U(8)),pz(0,8,U(8)),pz(8,8,U(0))].map(([a,h,c])=>P(a,h,-c)),PIZ)
 {const A=[pz(8,8,R),pz(16.9,16.9,U(8.9)),pz(16.9,23.6,U(8.9)),pz(8,23.6,R)];q(...A,PIZ2)}cub(...bl(23.6,36.2,8,12.4),PIZ2)
 // Lucernario corrido: ala de la cafetería y ala sur
 const luces=(f,n,h0,h1)=>{for(let i=0;i<n;i++){const A=f(i/n+.1/n),B=f((i+1)/n-.1/n);q([A[0],h0,A[1]],[B[0],h0,B[1]],[B[0],h1,B[1]],[A[0],h1,A[1]],0x82959a)}}
 const cinta=(A,B,h,H,k)=>q([A[0],h,A[1]],[B[0],h,B[1]],[B[0],H,B[1]],[A[0],H,A[1]],k)
 for(const [A,B,n] of [[[22.8,10.5],[34.9,10.5],14],[[12.0,23.6],[12.0,35.9],13],[[5,23.6],[5,35.9],13]]){const lado=A[0]===B[0],d=lado?(A[0]>8?1:-1):0,h0=lado?BAJO(16.7-(d>0?17-A[0]:A[0]+.2)):BAJO(10.5),h1=U(2.5)+.0
  cinta(A,B,h0-.35,h1,pila);const s=lado?[.02*d,0]:[0,.02];luces(t=>[A[0]+(B[0]-A[0])*t+s[0],A[1]+(B[1]-A[1])*t+s[1]],n,h0+.12,h1-.14)
  const e=lado?[d*.42,0]:[0,.42],he=U(2.9);q([A[0]+e[0],he-.24,A[1]+e[1]],[B[0]+e[0],he-.24,B[1]+e[1]],[B[0]+e[0],he+.02,B[1]+e[1]],[A[0]+e[0],he+.02,A[1]+e[1]],0x6a7075)}
 // Cubiertas bajas
 q(pz(22.8,10.3,BAJO(10.3)),pz(35.3,10.3,BAJO(10.3)),pz(35.3,17,BAJO(17)),pz(22.8,17,BAJO(17)),PIZ)
 q(pz(11.8,23.6,BAJO(11.5)),pz(11.8,40,BAJO(11.5)),pz(17.3,40,BAJO(17)),pz(17.3,23.6,BAJO(17)),PIZ2);q(pz(11.8,35.9,BAJO(11.5)),pz(11.8,40,BAJO(11.5)),pz(8.6,40,BAJO(8.4)),pz(8.6,35.9,BAJO(8.4)),PIZ2)
 q(pz(8.6,35.9,BAJO(8.4)),pz(8.6,40,BAJO(8.4)),pz(-.2,40,BAJO(17.2)),pz(-.2,35.9,BAJO(17.2)),PIZ);q(pz(5.2,23.4,BAJO(11.8)),pz(5.2,36,BAJO(11.8)),pz(-.2,36,BAJO(17.2)),pz(-.2,23.4,BAJO(17.2)),PIZ)
 // Hastiales donde la cubierta alta muere sobre las bajas, a los dos lados del vestíbulo
 q([22.8,10.3,0].map((v,i)=>i===1?BAJO(10.3)-.1:i===2?10.3:v),[22.8,BAJO(17)-.1,17],[22.8,U(8.9),17],[22.8,U(2.3),10.3],gris);q([11.8,BAJO(11.5)-.1,23.6],[17,BAJO(16.7)-.1,23.6],[17,U(8.9),23.6],[11.8,U(3.8),23.6],gris);q([5.2,BAJO(11.8)-.1,23.4],[-.2,BAJO(17.2)-.1,23.4],[-.2,U(8.2),23.4],[5.2,U(2.8),23.4],gris)
 q([23.1,y-.7,15.9],[23.1,y-.7,17.3],[23.1,y+4.3,17.3],[23.1,y+4.3,15.9],gris)
 b.tri(...[[16.9,16.95,U(8.9)],[22.8,16.95,U(8.9)],[23.5,16.95,y+4.33]].map(([u,v,h])=>P(u,h,-v)),gris);q([16.6,y-.7,23.3],[16.6,y-.7,24.7],[16.6,y+4.4,24.7],[16.6,y+4.4,23.3],gris)
 // Piñón alto del ala sur
 for(const [u,U2] of [[4.6,8],[8,12.4]])q([u,BAJO(u<8?17-u:8.4)-.2,35.9],[U2,BAJO(U2<9?8.4:12)-.2,35.9],[U2,U(U2-8)-.05,35.9],[u,U(u-8)-.05,35.9],gris)
 for(const [a,c] of [[4.6,8],[8,12.4]])q([a,U(a-8)-.32,36.25],[c,U(c-8)-.32,36.25],[c,U(c-8)+.03,36.25],[a,U(a-8)+.03,36.25],0xe0dccf)
 for(let i=0;i<4;i++){const u=5.6+i*1.65,h=BAJO(8.4)+.15;q([u,h,35.95],[u+1.45,h,35.95],[u+1.45,Math.min(U(u+1.45-8),U(u-8))-.42,35.95],[u,Math.min(U(u-8),U(u+1.45-8))-.42,35.95],0x82959a)}
 // Utilidad de fachada: paño con huecos a lo largo de una recta de planta
 function fachada(A,B,top,elementos,zoc){
  const a=P(A[0],0,-A[1]),c=P(B[0],0,-B[1]),L=Math.hypot(c[0]-a[0],c[2]-a[2]),F=marco(b,[a[0],a[2]],Math.atan2(c[2]-a[2],c[0]-a[0]))
  const T=typeof top==='number'?()=>top:top;F.pano(0,L,y-.7,Math.min(T(0),T(L)),0,gris,elementos.filter(e=>e.w&&!e.solo).map(e=>[e.u,e.y??y+.85,e.w,e.h??1.85]))
  if(typeof top!=='number'){const n=12;for(let i=0;i<n;i++){const u=L*i/n,v=L*(i+1)/n,m=Math.min(T(0),T(L));F.q([u,m,0],[v,m,0],[v,Math.max(m,T(v)),0],[u,Math.max(m,T(u)),0],gris)}}
  for(const e of elementos)if(e.w&&!e.solo)F.hueco(e.u,e.y??y+.85,e.w,e.h??1.85,0,{f:.16,n:e.n??3,t:e.t??0,cristal:e.c??ESC,marco:e.m??BL})
  if(zoc)for(const [u0,u1,h] of zoc){let k=0;for(let f=0;f<Math.round(h/.2);f++)for(let u=u0;u<u1-.01;){const w=Math.min(u1-u,.35+.4*(((k*37+f*13)%10)/10));F.caja(u+w/2,y-.1+f*.2,-.035,w-.012,.188,.09,LAJA[(k*7+f*3)%5]);u+=w;k++}}
  return {F,L}
 }
 const bajante=(F,u,h)=>{F.caja(u,y,-.09,.1,h-y,.1,0xe4e1d8)}
 // Frente de la cafetería (v=16)
 {const {F,L}=fachada([34.7,16],[23.1,16],y+3.6,[{u:1.95,w:3.1,n:3},{u:5.35,w:1.6,n:2},{u:6.75,w:1.05,y:y+.05,h:2.6,n:1,m:0xf0eee6},{u:9.75,w:3.0,n:3,t:0}])
  for(const u of [.12,3.85,7.75,L-.1])F.caja(u,y-.3,-.1,.32,3.9,.3,pila);for(const [u,w] of [[1.95,3.2],[5.3,1.7],[9.75,3]]){F.caja(u,y-.3,-.34,w,.75,.5,0xa6a29a)}
  F.caja(L/2,y+3.42,-.42,L+.4,.2,.14,0xe6e3da);for(const [u,w] of [[1.98,3.4],[5.8,3.4]])F.caja(u,y+3.02,-.05,w,.34,.12,0x26282b);F.caja(9.75,y+2.95,-.05,3,.42,.1,0xeae6da)
  for(const u of [.12,3.85])bajante(F,u+.25,y+3.4)}
 // Frente interior del ala sur (u=16.5): agencia, jardineras y aplacado de laja
 {const {F,L}=fachada([16.6,24.4],[16.6,39.6],y+3.6,[{u:1.9,w:1.7,n:2,h:2.0},{u:4.4,w:2.2,n:3,h:2.0},{u:7.2,w:2.4,n:3,h:2.0},{u:10.4,w:1.5,y:y+2.2,h:.7,n:3,c:0x9aa0a3},{u:12.1,w:.95,y:y+.05,h:2.15,n:1,c:0xd9d6cc}],[[9.3,11.5,1.6],[13,15.1,1.0]])
  for(const u of [.1,3.1,5.75,8.6,L-.15]){F.caja(u,y-.3,-.1,.3,3.9,.3,pila);bajante(F,u+.22,y+3.4)}F.caja(4.6,y-.05,-.42,8.2,.5,.6,0x9b9891);F.caja(L/2,y+3.42,-.42,L,.2,.14,0xe6e3da)
  for(const u of [1.9,4.4,7.2])F.caja(u,y+3.0,-.05,2.5,.4,.08,0xefece2)}
 // Testero sur (v=39.4)
 {const top=t=>{const u=16.6-t;return BAJO(u>8.5?u:17-u)-.05};const {F,L}=fachada([16.6,39.5],[.2,39.5],top,[{u:3.9,w:.9,y:y+.35,h:2.1,n:1,c:0xe6e3da},{u:8.1,w:3.0,y:y+.75,h:2.05,n:3,c:0x9aa7a8}],[[.2,3.2,1.0],[10.9,16.2,1.05]])
  for(const u of [.1,5.0,10.6])F.caja(u,y-.3,-.09,.34,Math.min(top(u),y+5.4)-y,.28,pila);F.caja(8.1,y-.05,-.4,4.9,.55,.6,0xa6a29a);F.caja(3.9,y-.05,-.35,1.4,.35,.7,0x8a5b48);F.caja(8.1,y+2.95,-.18,2.9,.18,.4,0xe9e4d6)
  for(let i=0;i<14;i++){const a=L*i/14-.3,c=L*(i+1)/14+(i===13?.3:-.3);F.q([a,top(a)-.12,-.5],[c,top(c)-.12,-.5],[c,top(c)+.24,-.5],[a,top(a)+.24,-.5],0xe0dccf)}}
 // Chaflán del vestíbulo con rótulo y escalinata corta
 {const {F,L}=fachada([23.1,17.2],[18.9,24.1],y+4.2,[{u:4.05,w:4.4,y:y+.05,h:3.05,n:4,t:1,c:ESC}],[[6.6,8,1.0]])
  F.caja(4.0,y+3.2,-.1,5.6,1.05,.18,0xf2f3f1);F.caja(1.65,y+3.3,-.2,.72,.86,.03,0x3f86b8);F.caja(L/2,y+4.2,-.3,L+.3,.16,.7,0xe0dccf);for(const u of [1.75,6.35])F.caja(u,y-.2,-.16,.32,3.4,.36,pila)
  F.caja(4,y-.32,-1.2,5,.36,2.4,0xaaa69d);for(const u of [2.2,5.8]){F.caja(u,y+.85,-1.4,.05,.05,2.3,MET);for(const v of [-.4,-1.5,-2.5])F.caja(u,y,v,.045,.9,.045,MET)}
  // cubierta del vestíbulo
  const a=[23.4,16.9],c=[18.7,24.4];b.tri(...[[...a],[16.9,16.9],[16.9,23.6]].map(([u,v],i)=>P(u,i?U(8.9):y+4.35,-v)),PIZ2);b.tri(...[[...a,y+4.35],[16.9,23.6,U(8.9)],[...c,y+4.35]].map(([u,v,h])=>P(u,h,-v)),PIZ2)}
 q([16.6,y-.5,23.9],[16.6,y+4.4,23.9],[18.9,y+4.4,24.1],[18.9,y-.5,24.1],gris)
 // Testero oeste y frentes de andén (sin foto propia: huecos provisionales, certeza C)
 q([34.9,y-.6,-.6],[34.9,y-.6,16],[34.9,BAJO(16),16],[34.9,U(8.6),-.6],gris);b.tri(...[[34.9,U(8.6),-.6],[34.9,R-.05,8],[34.9,BAJO(16),16]].map(([a,h,c])=>P(a,h,-c)),gris)
 fachada([.2,39.5],[.2,.2],y+4.1,[4,9,14,19.5,25,30.5,35.5].map((u,i)=>({u,w:i===3?2.4:3,y:i===3?y+.05:y+.95,h:i===3?2.5:1.6,n:3})));fachada([27,-.4],[34.9,-.4],y+4.1,[{u:4,w:3,y:y+.95,h:1.6,n:3}]);q([27,y-.7,-.4],[27,y-.7,0],[27,y+4.1,0],[27,y+4.1,-.4],gris);fachada([.2,0],[27,0],y+4.1,[4,9.5,15,20.5].map((u,i)=>({u,w:i===1?2.4:3,y:i===1?y+.05:y+.95,h:i===1?2.5:1.6,n:3})))
 // Chimenea forrada de pizarra con dos sombreretes
 {const [x,,z]=P(13.3,0,-35);b.block(x,BAJO(13)-.3,z,1.35,2.9,1.0,0x3f474d,EA);for(const d of [-.33,.33]){const [X,,Z]=P(13.3+d,0,-35);prisma({quad:b.quad,tri:b.tri},X,Z,[[BAJO(13)+2.6,.24],[BAJO(13)+2.95,.24],[BAJO(13)+3.0,.32],[BAJO(13)+3.1,.05]],0xa39a88,8)}}
 for(const [u,v] of [[25.6,8],[20.5,8],[14.8,8],[10,8],[8,12],[8,16.6],[8,21.2],[8,26],[8,30.6]]){const [x,,z]=P(u,0,-v);prisma({quad:b.quad,tri:b.tri},x,z,[[R-.15,.17],[R+.35,.17],[R+.37,.27],[R+.45,.04]],0xb9bdbc,6)}
 // --- Marquesinas de los andenes: chapa roja, canto alto y pilares de hormigón ---
 const ROJO=0x8c3a36,ROJ2=0x7a302d,hi=y+6.2,lo=y+5.0
 const mar=(A,B,C,D)=>{q([A[0],lo,A[1]],[B[0],lo,B[1]],[C[0],hi,C[1]],[D[0],hi,D[1]],0xa24a42);q([A[0],lo-.22,A[1]],[B[0],lo-.22,B[1]],[C[0],hi-1.05,C[1]],[D[0],hi-1.05,D[1]],0xb9b5aa)
  for(const [E,F,a,c] of [[D,C,hi,hi],[A,D,lo,hi],[B,C,lo,hi]]){const L=Math.hypot(F[0]-E[0],F[1]-E[1]),n=fino?Math.round(L/.45):1;for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,m=j=>[E[0]+(F[0]-E[0])*j,E[1]+(F[1]-E[1])*j],h=j=>a+(c-a)*j,H=j=>(a===lo?.22:1.05)+((c===lo?.22:1.05)-(a===lo?.22:1.05))*j,p=m(s),r=m(t);q([p[0],h(s)-H(s),p[1]],[r[0],h(t)-H(t),r[1]],[r[0],h(t),r[1]],[p[0],h(s),p[1]],i%2?ROJO:ROJ2)}}}
 mar([1.5,1.4],[1.5,38.2],[-5.3,38.2],[-5.3,-5.3]);mar([28,.4],[1.4,.4],[-5.3,-5.3],[28,-6.1])
 for(let i=0;i<7;i++)caja(-2.6,y-.6,3+i*5.8,.42,6.0,.42,0xaba79c);for(let i=0;i<4;i++)caja(4+i*7,y-.6,-3,.42,6.0,.42,0xaba79c);caja(-2.6,y-.6,-3,.45,6.1,.45,0xaba79c)
 // Bancos de espera entre pilares (sin foto del andén: provisionales, certeza C)
 for(let i=0;i<6;i++){const v=5.9+i*5.8;caja(-1.1,y+.38,v,.42,.06,2.4,0x9aa0a3);for(const d of [-.9,.9])caja(-1.1,y,v+d,.36,.4,.06,FORJA)}
 for(let i=0;i<3;i++){const u=7.5+i*7;caja(u,y+.38,-1.1,2.4,.06,.42,0x9aa0a3);for(const d of [-.9,.9])caja(u+d,y,-1.1,.06,.4,.36,FORJA)}
 // Carpa blanca de la cafetería (ortofoto)
 {const c=[[115,513.8],[119,512.6],[122.6,521.6],[118.4,523.4]],h=y+2.5,m=[118.8,y+3.7,517.9];for(let i=0;i<4;i++){const A=c[i],B=c[(i+1)%4];b.tri([A[0],h,A[1]],[B[0],h,B[1]],m,0xeceae3);b.quad([A[0],h-.3,A[1]],[B[0],h-.3,B[1]],[B[0],h,B[1]],[A[0],h,A[1]],0xf4f2ec);b.block(A[0],y-.3,A[1],.08,h-y+.3,.08,0xc9ccca);if(i!==3)b.quad([A[0],y-.1,A[1]],[B[0],y-.1,B[1]],[B[0],y+.95,B[1]],[A[0],y+.95,A[1]],0x2f3336)}}
}
// --- Supermercado. Origen en la esquina suroeste del frente; u a lo largo del frente, v hacia dentro (negativa en el marco) ---
export function super40(b,fino){
 const M=marco(b,[199.5,514.7],Math.atan2(-8.2,52.2)),y=.6,AZ=0x2a48b8,AZ2=0x3355c4,BLA=0xe4e2da,MAR=0x4a4038,GR=0x5a6066
 const q=(A,B,C,D,k)=>M.q([A[0],A[1],-A[2]],[B[0],B[1],-B[2]],[C[0],C[1],-C[2]],[D[0],D[1],-D[2]],k),caja=(u,h,v,w,H,d,k)=>M.caja(u,h,-v,w,H,d,k)
 const W=52.8,D=39.2,h1=2.75,T=y+6.1
 // Azul en paneles: dos tonos muy próximos y junta horizontal
 const azul=(A,B,y0,y1)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(L/(fino?2.4:12))),f=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];for(let i=0;i<n;i++)for(let j=0;j<(fino?4:1);j++){const p=f(i/n),r=f((i+1)/n),m=fino?4:1,a=y0+(y1-y0)*j/m,c=y0+(y1-y0)*(j+1)/m;q([p[0],a,p[1]],[r[0],a,r[1]],[r[0],c,r[1]],[p[0],c,p[1]],(i+j)%2?AZ:AZ2)}}
 const pared=(A,B)=>{const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/2.4),f=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];for(let i=0;i<n;i++){const a=f(i/n),c=f((i+1)/n);q([a[0],y-3,a[1]],[c[0],y-3,c[1]],[c[0],y+h1,c[1]],[a[0],y+h1,a[1]],BLA)}azul(A,B,y+h1,T)}
 pared([0,0],[0,D]);pared([W,D],[W,0]);pared([0,D],[13.5,D]);pared([13.5,D],[13.5,D+8.2]);pared([13.5,D+8.2],[31,D+8.2]);pared([31,D+8.2],[31,D]);pared([31,D],[W,D])
 // Ala izquierda: banda azul, cuatro ventanas, tres pilastras blancas y escaparates
 azul([0,0],[13,0],y+h1,T);for(const u of [2.2,4.9,7.6,10.3]){M.hueco(u,y+4.05,.95,.95,0,{f:-.05,dir:-1,n:2,t:1,cristal:VID,marco:0x3a3f42})}
 for(const [u,w] of [[.55,1.1],[6.4,1.4],[12.3,1.5]])caja(u,y-.2,.1,w,h1+.2,.3,BLA);for(const [u,w] of [[3.4,4.6],[9.35,4.5]])M.hueco(u,y+.05,w,h1-.1,0,{f:.02,dir:-1,n:4,t:0,cristal:ESC,marco:0x3a3f42})
 q([0,y-1.5,0],[13,y-1.5,0],[13,y+.06,0],[0,y+.06,0],0x8d8a82)
 // Ala derecha
 azul([41.3,0],[W,0],y+h1-.1,T-.1);q([41.3,y-1.5,0],[W,y-1.5,0],[W,y+h1-.1,0],[41.3,y+h1-.1,0],BLA);for(const u of [43.2,45.3,47.4,49.5]){M.hueco(u,y+4.0,.9,.95,0,{f:-.05,dir:-1,n:2,t:1,cristal:VID,marco:0x3a3f42});M.hueco(u,y+.95,.95,.95,0,{f:-.05,dir:-1,n:2,cristal:VID,marco:0x3a3f42})}
 // Muro cortina curvo del acceso: retícula marrón y banda translúcida
 const fr=t=>[13+28.3*t,-1.9*Math.sin(Math.PI*t)],n=fino?18:9,H=y+6.3,techo=t=>y+6.15+2.5*Math.sin(Math.PI*Math.min(1,.08+t*.92))
 for(let i=0;i<n;i++){
  const A=fr(i/n),B=fr((i+1)/n),puerta=i>n*.38&&i<n*.62,top=Math.min(techo(i/n),techo((i+1)/n))-.55
  for(const [a,c,k] of [[0,2.55,puerta?0x303a3e:ESC],[2.62,3.45,0xc9cdc6],[3.5,5.1,0x40525b],[5.15,Math.max(5.2,top-y),0x40525b]])q([A[0],y+a,A[1]],[B[0],y+a,B[1]],[B[0],y+c,B[1]],[A[0],y+c,A[1]],k)
  caja(A[0],y,A[1]-.04,.09,top-y,.14,MAR);const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];for(const h of [2.58,3.48,5.12])q([A[0],y+h-.05,A[1]-.06],[B[0],y+h-.05,B[1]-.06],[B[0],y+h+.05,B[1]-.06],[A[0],y+h+.05,A[1]-.06],MAR)
 }
 // Gran visera arqueada con canto marrón y columnas finas pareadas
 const vis=t=>[10.2+32.6*t,-4.9*Math.pow(Math.sin(Math.PI*t),.8)-.35],h=t=>y+6.2+2.55*Math.sin(Math.PI*t),K=fino?22:10
 for(let i=0;i<K;i++){const s=i/K,t=(i+1)/K,A=vis(s),B=vis(t),a=h(s),c=h(t),z=(u)=>7
  q([A[0],a,A[1]],[B[0],c,B[1]],[B[0],c+.35,z()],[A[0],a+.35,z()],GR);q([A[0],a-.34,A[1]],[B[0],c-.34,B[1]],[B[0],c-.2,1.2],[A[0],a-.2,1.2],0xd9d3c4);q([A[0],a-.36,A[1]-.03],[B[0],c-.36,B[1]-.03],[B[0],c+.08,B[1]-.03],[A[0],a+.08,A[1]-.03],MAR)}
 for(const t of [.3,.345,.56,.60,.78,.815]){const [u,v]=vis(t),[x,,z]=M.P(u,0,-v-.25);prisma({quad:b.quad,tri:b.tri},x,z,[[y-.5,.09],[h(t)-.3,.09]],0x4f463d,8)}
 // Panel del rótulo, sin marca: el texto lo pone rotulos39.js
 {const A=vis(.37),B=vis(.66),y0=y+8.95;q([A[0],y0,A[1]+.1],[B[0],y0,B[1]+.1],[B[0],y0+2.2,B[1]+.1],[A[0],y0+2.2,A[1]+.1],0xb9b7b0);q([A[0],y0,A[1]+.28],[B[0],y0,B[1]+.28],[B[0],y0+2.2,B[1]+.28],[A[0],y0+2.2,A[1]+.28],0x8f8d87);for(const s of [.02,.34,.66,.98])caja(A[0]+(B[0]-A[0])*s,y0-.9,A[1]+(B[1]-A[1])*s+.3,.1,3,.1,MAR)}
 // Cubierta plana, peto metálico y nave central sobreelevada con bóveda rebajada
 q([0,T-.25,0],[W,T-.25,0],[W,T-.25,D],[0,T-.25,D],GR);q([13.5,T-.25,D],[31,T-.25,D],[31,T-.25,D+8.2],[13.5,T-.25,D+8.2],GR)
 for(const [A,B] of [[[0,0],[13,0]],[[41.3,0],[W,0]],[[W,0],[W,D]],[[W,D],[31,D]],[[31,D],[31,D+8.2]],[[31,D+8.2],[13.5,D+8.2]],[[13.5,D+8.2],[13.5,D]],[[13.5,D],[0,D]],[[0,D],[0,0]]])q([A[0],T-.02,A[1]],[B[0],T-.02,B[1]],[B[0],T+.12,B[1]],[A[0],T+.12,A[1]],0x8fa6c4)
 const u0=3.4,u1=46.6,v0=6.8,v1=36.6,B2=u=>T+1.1+1.35*Math.sin(Math.PI*(u-u0)/(u1-u0)),N=fino?20:10
 for(let i=0;i<N;i++){const a=u0+(u1-u0)*i/N,c=u0+(u1-u0)*(i+1)/N;q([a,B2(a),v0],[c,B2(c),v0],[c,B2(c),v1],[a,B2(a),v1],i%2?0x565c62:GR);for(const v of [v0,v1])q([a,T-.25,v],[c,T-.25,v],[c,B2(c),v],[a,B2(a),v],v===v0?0xb9bdb8:0x7d8388)}
 for(const u of [u0,u1])q([u,T-.25,v0],[u,T-.25,v1],[u,T+1.1,v1],[u,T+1.1,v0],0x7d8388)
 caja(8.3,T-.2,37.6,9.6,1.5,1.7,0xdfe1dd);for(let i=0;i<5;i++)for(const d of [-.5,.5]){const [x,,z]=M.P(4.5+i*1.9,0,-37.6-d);prisma({quad:b.quad,tri:b.tri},x,z,[[T+1.3,.4],[T+1.42,.4]],0x3a3f42,8)}
 // Marquesina del lateral oeste y puertas de carga
 q([-1.6,y+2.95,3],[-1.6,y+2.95,30],[0,y+3.05,30],[0,y+3.05,3],0x9aa0a3);q([-1.6,y+2.8,3],[-1.6,y+2.8,30],[-1.6,y+3,30],[-1.6,y+3,3],0x7d8388)
 // Podio con barandilla en el frente izquierdo
 const RL=[[-1.5,-3.2],[12.8,-3.4]];for(let i=0;i<=9;i++)caja(RL[0][0]+(RL[1][0]-RL[0][0])*i/9,y-.5,-3.3,.05,1.5,.05,MET);for(const a of [.55,1])caja((RL[0][0]+RL[1][0])/2,y+a-.03,-3.3,14.3,.05,.05,MET)
}
export function singular40(b,id,fino){
 if(id!=='104364177'&&id!=='151347026'&&id!=='768383852'&&id!=='129208828')return false
 if(id==='768383852')return true                     // la marquesina se dibuja con la estación
 b.anchor(0);b.exacto(true)
 if(id==='104364177')concello(b);else if(id==='151347026')estacion40(b,fino);else super40(b,fino)
 b.exacto(false);b.anchor();return true
}
// Puntos preparados para Astra: accesos, espera, embarque y puestos de parada (coordenadas del juego, sin lógica).
export function puntos40(){
 const punto=(O,a,u,v,y)=>{const c=Math.cos(a),s=Math.sin(a);return [+(O[0]+c*u-s*v).toFixed(2),y,+(O[1]+s*u+c*v).toFixed(2)]}
 const E=(u,v,y=-.55)=>punto(EO,EA,u,-v,y),SO=[199.5,514.7],SA=Math.atan2(-8.2,52.2),S=(u,v,y=.6)=>punto(SO,SA,u,-v,y)
 return {
  estacion:{osm:'151347026',acceso_viajeros:{punto:E(21.7,22,-.5),certeza:'A (vestíbulo en chaflán, Street View ago 2026)'},cafeteria:{punto:E(28,17.2),certeza:'A'},
   salida_a_andenes:[{punto:E(9.5,-.8),certeza:'C'},{punto:E(-.8,19.5),certeza:'C'}],
   espera:[...Array.from({length:6},(_,i)=>E(-1.1,5.9+i*5.8)),...Array.from({length:3},(_,i)=>E(7.5+i*7,-1.1))],
   embarque:[...Array.from({length:6},(_,i)=>({acera:E(-4.2,5.9+i*5.8),autobus:E(-11.5,5.9+i*5.8,-.95),largo_libre:13})),...Array.from({length:3},(_,i)=>({acera:E(7.5+i*7,-4.2),autobus:E(7.5+i*7,-11.5,-.95),largo_libre:13}))],
   certeza_embarque:'B: la ortofoto muestra autobuses aparcados de punta contra las marquesinas; el número de dársenas es nuestro reparto',patio:'firme continuo de unos 15–25 m de ancho al norte y al este de las marquesinas (real/zonas40.json)'},
  supermercado:{osm:'129208828',acceso:{punto:S(27,3.4),certeza:'B (muro cortina central; la hoja exacta no se distingue)'},carros:{punto:S(18,3.2),certeza:'C'},carga:{punto:S(22,49),certeza:'C (cuerpo norte)'}}}
}
