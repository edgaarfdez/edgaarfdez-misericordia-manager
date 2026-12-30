// Herramientas de fachada y cierre a escala humana para la orilla de la Misericordia. Cotas absolutas (batch modelo).
import {suelo} from '../altimetria'
import {caja,prisma} from '../real/kit40'
import {F41} from './materiales41'
export const VID=0x456175,ESC=0x344954,FORJA=0x2b2d30,GALV=0x9a9fa2
export const terr=(x,z)=>suelo(x,z)
// Cota de asiento de una huella: suelo medio en el perímetro (el zócalo baja a buscar el terreno)
export const asiento=(p,mas=.12)=>{const y=p.map(q=>suelo(...q)).sort((a,b)=>a-b);return y[Math.floor(y.length*.6)]+mas}
export const bajo=p=>Math.min(...p.map(q=>suelo(...q)))-.5
// Marco de una fachada de A a B: u avanza de A a B; v sale hacia la calle; y es absoluta.
export function marco41(b,A,B,dentro){
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L];let n=[-t[1],t[0]]
 if(dentro&&n[0]*(dentro[0]-A[0])+n[1]*(dentro[1]-A[1])>0)n=[-n[0],-n[1]]
 const a=Math.atan2(t[1],t[0]),P=(u,y,v=0)=>[A[0]+t[0]*u+n[0]*v,y,A[1]+t[1]*u+n[1]*v],q=(E,F,G,H,k)=>b.quad(P(...E),P(...F),P(...G),P(...H),k)
 const M={L,a,n,t,P,q,b,tri:(E,F,G,k)=>b.tri(P(...E),P(...F),P(...G),k),
  caja(u,y,v,w,h,d,k){const [x,,z]=P(u,0,v);caja(b,x,y,z,w,h,d,k,a,false)},
  // Paño con huecos rectangulares {u,y,w,h}: se parte en franjas para que cada hueco sea un vacío real
  pared(u0,u1,y0,y1,k,H=[],v=0){
   const us=[...new Set([u0,u1,...H.flatMap(h=>[h.u-h.w/2,h.u+h.w/2])])].filter(s=>s>=u0-1e-6&&s<=u1+1e-6).sort((m,n)=>m-n)
   for(let i=1;i<us.length;i++){if(us[i]-us[i-1]<1e-4)continue
    const m=(us[i]+us[i-1])/2;let y=y0
    for(const h of [...H.filter(h=>Math.abs(h.u-m)<h.w/2).sort((g,h)=>g.y-h.y),{y:y1,h:0}]){if(h.y>y+.001)q([us[i-1],y,v],[us[i],y,v],[us[i],h.y,v],[us[i-1],h.y,v],k);y=Math.max(y,h.y+h.h)}
   }
  },
  // Hueco rehundido con jambas, carpintería con grueso, vidrio, persiana, vierteaguas y recerco
  hueco(h){
   const {u,y,w,h:H,v=0,f=.2,m=0xeceae3,n=2,t=0,jamba=0xd6d1c5,cristal=VID,per=0,perk=0xe9e8e3,alf=1,rec,reck,hoja,plaf}=h,l=u-w/2,r=u+w/2,d=v-f
   q([l,y,v],[l,y+H,v],[l,y+H,d],[l,y,d],jamba);q([r,y,v],[r,y+H,v],[r,y+H,d],[r,y,d],jamba);q([l,y+H,v],[r,y+H,v],[r,y+H,d],[l,y+H,d],jamba);q([l,y,v],[r,y,v],[r,y,d],[l,y,d],jamba)
   if(rec){const e=.035;for(const s of [-1,1])M.caja(u+s*(w/2+rec/2),y-(alf?0:0),v+e/2,rec,H,e+.02,reck);M.caja(u,y+H,v+e/2,w+2*rec,rec,e+.02,reck);if(alf)M.caja(u,y-rec*.8,v+e/2,w+2*rec,rec*.8,e+.02,reck)}
   if(alf&&!hoja)M.caja(u,y-.05,v+.03,w+.08,.05,.14,h.alfk??jamba)
   if(hoja!==undefined){                                                       // puerta ciega
    q([l,y,d],[r,y,d],[r,y+H,d],[l,y+H,d],hoja);const c=h.acanala
    if(c)for(let s=l+c;s<r-.01;s+=c)M.caja(s,y,d+.012,.035,H,.03,h.acank??hoja)
    else for(let i=0;i<n;i++){const W=w/n,c0=l+W*(i+.5);for(const [e,g] of plaf??[[.08,.42],[.55,.38]])M.caja(c0,y+H*e,d+.012,W*.72,H*g,.028,h.plafk??hoja)}
    for(let i=1;i<n&&!c;i++)M.caja(l+w/n*i,y,d+.015,.02,H,.035,0x2e2f30)
    if(!h.sinPomo)M.caja(u+(n>1?.07:w*.38),y+1.0,d+.04,.03,.16,.06,0x8d8f90)
    return
   }
   const g=d+.02;q([l,y,g],[r,y,g],[r,y+H,g],[l,y+H,g],cristal)
   const T=.055,bar=(c,yy,ww,hh)=>M.caja(c,yy,g+.03,ww,hh,.06,m)
   for(let i=0;i<=n;i++)bar(l+w/n*i+(i===0?T/2:i===n?-T/2:0),y,i&&i<n?T*1.5:T,H)
   bar(u,y,w,T*1.3);bar(u,y+H-T,w,T);for(let i=1;i<=t;i++)bar(u,y+H*i/(t+1)-.018,w,.036)
   if(per>0){const p=H*per;q([l+.03,y+H-p,d+.1],[r-.03,y+H-p,d+.1],[r-.03,y+H-.02,d+.1],[l+.03,y+H-.02,d+.1],perk);M.caja(u,y+H-p-.03,d+.1,w-.06,.05,.03,perk);if(h.lamas!==0)for(let s=.12;s<p-.03;s+=.12)M.caja(u,y+H-s,d+.103,w-.08,.012,.012,0xc4c3bd)}
  },
  frente(y0,y1,k,H=[],{u0=0,u1=L,v=0}={}){M.pared(u0,u1,y0,y1,k,H,v);for(const h of H)M.hueco({v,...h})},
  piso(u,d=.5){const p=P(u,0,d);return terr(p[0],p[2])+.1},
  // Zócalo que acompaña la pendiente de la calle y se interrumpe en las puertas
  zocalo(y0,alto,k,H=[],u0=0,u1=L,g=.05){const c=H.filter(h=>h.hoja!==undefined||h.piso).map(h=>[h.u-h.w/2-.02,h.u+h.w/2+.02]),us=[...new Set([u0,u1,...c.flat(),...Array.from({length:Math.floor((u1-u0)/2)},(_,i)=>u0+2*(i+1))])].filter(u=>u>=u0&&u<=u1).sort((a,d)=>a-d)
   for(let i=1;i<us.length;i++){const a=us[i-1],d=us[i],m=(a+d)/2;if(d-a<.02||c.some(([p,q])=>m>p&&m<q))continue;const A=M.piso(a)+alto,D=M.piso(d)+alto;q([a,y0,g],[d,y0,g],[d,D,g],[a,A,g],k);q([a,A,g],[d,D,g],[d,D,0],[a,A,0],k)}},
  balcon(u,y,w,{vuelo=.7,losa=0x9b9184,k=FORJA,paso=.12,alto=.98,flores}={}){
   M.caja(u,y-.16,vuelo/2,w,.16,vuelo,losa);M.caja(u,y-.24,vuelo*.38,w-.3,.08,vuelo*.76,losa)
   const v=vuelo-.05,c=(uu,yy,vv,ww,hh,dd)=>M.caja(uu,yy,vv,ww,hh,dd,k)
   c(u,y+alto-.04,v,w-.06,.04,.045);c(u,y+.07,v,w-.06,.025,.03);for(const s of [-1,1]){c(u+s*(w/2-.05),y+alto-.04,v/2,.045,.04,v);c(u+s*(w/2-.05),y,v,.035,alto,.035)}
   const N=Math.round((w-.1)/paso);for(let i=1;i<N;i++)c(u-(w-.1)/2+(w-.1)*i/N,y,v,.014,alto-.03,.014);for(const s of [-1,1])for(let i=1;i<vuelo/paso;i++)c(u+s*(w/2-.05),y,i*paso,.014,alto-.03,.014)
   if(flores)for(let i=0;i<3;i++){const uu=u+(i-1)*w*.28;M.caja(uu,y+.55,v+.12,w*.17,.1,.13,0x6a5648);for(let j=0;j<5;j++){const [x,yy,z]=P(uu+(j-2)*w*.04,y+.66,v+.12);b.tri([x-.04,yy-.04,z],[x+.04,yy-.04,z+.03],[x,yy+.08,z],j%2?0x5c7a40:0xb8485a)}}
  }}
 return M
}
export const centro=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0])
// Muros lisos de los lados que no tienen fachada propia
export function lados(b,p,lista,y0,y1,k,H={}){const c=centro(p);for(const i of lista)marco41(b,p[i],p[(i+1)%p.length],c).frente(y0,y1,k,H[i]??[])}
export const interp=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t)
// Cubierta a cuatro aguas sobre cuadrilátero (p[0]-p[1] y p[2]-p[3] lados largos). h = altura de cumbrera, o = alero
export function faldones(b,p,y,h,{o=.45,k=F41.pizarra,k2=k,can=0x6b6f72,canto=.12,hastial=false,sof=0xcfc9bb}={}){
 const c=centro(p),q=p.map((a,i)=>{const s=p[(i+3)%4],t=p[(i+1)%4],u=(v)=>{const l=Math.hypot(a[0]-v[0],a[1]-v[1]);return [(a[0]-v[0])/l,(a[1]-v[1])/l]},e=u(s),f=u(t),D=Math.abs(e[0]*f[1]-e[1]*f[0]);return [a[0]+(e[0]+f[0])*o/D,a[1]+(e[1]+f[1])*o/D]})
 const V=(a,yy)=>[a[0],yy,a[1]],m1=interp(q[0],q[3],.5),m2=interp(q[1],q[2],.5),W=Math.hypot(q[0][0]-q[3][0],q[0][1]-q[3][1]),L=Math.hypot(m1[0]-m2[0],m1[1]-m2[1]),r=hastial?0:Math.min(.499,W/2/L)
 const R=V(interp(m1,m2,r),y+h),S=V(interp(m2,m1,r),y+h),Q=q.map(a=>V(a,y))
 b.quad(Q[0],Q[1],S,R,k);b.quad(Q[2],Q[3],R,S,k2)
 if(!hastial){b.tri(Q[3],Q[0],R,k);b.tri(Q[1],Q[2],S,k2)}else{const e=[p[0],p[3],p[1],p[2]].map(a=>V(a,y));b.tri(e[0],e[1],V(interp(p[0],p[3],.5),y+h*.97),hastial);b.tri(e[2],e[3],V(interp(p[1],p[2],.5),y+h*.97),hastial)}
 for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4],E=p[i],F=p[(i+1)%4];if(hastial&&i%2){continue}b.quad(V(A,y-canto),V(B,y-canto),V(B,y),V(A,y),can);b.quad(V(A,y-canto),V(B,y-canto),V(F,y-canto),V(E,y-canto),sof);viga(b,V(A,y-.05),V(B,y-.05),.11,.1,can)}
 // Limas y cumbrera
 const l=(A,B)=>viga(b,A.map((v,i)=>v+(i===1?.02:0)),B.map((v,i)=>v+(i===1?.02:0)),.16,.05,can);l(R,S);if(!hastial){l(Q[0],R);l(Q[3],R);l(Q[1],S);l(Q[2],S)}
 return {R,S,Q}
}
// 0.44: una viga vertical no tiene dirección en planta; antes quedaba aplastada (barandillas sin balaustres)
export function viga(b,A,B,w,h,k){const d=B.map((v,i)=>v-A[i]);if(Math.hypot(d[0],d[2])<1e-4)return caja(b,A[0],Math.min(A[1],B[1]),A[2],w,Math.abs(d[1]),h,k);const l=Math.hypot(d[0],d[2])||1e-6,n=[-d[2]/l*w/2,0,d[0]/l*w/2],p=(X,s,y)=>[X[0]+n[0]*s,X[1]+y,X[2]+n[2]*s],a=[p(A,-1,-h/2),p(A,1,-h/2),p(A,1,h/2),p(A,-1,h/2)],c=[p(B,-1,-h/2),p(B,1,-h/2),p(B,1,h/2),p(B,-1,h/2)];for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(a[i],c[i],c[j],a[j],k)}b.quad(...a,k);b.quad(...c,k)}
export function tapa(b,p,y,k){let a=p.map((q,i)=>i);const cr=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);let s=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];s+=q[0]*r[1]-r[0]*q[1]});if(s<0)a.reverse()
 let g=0;while(a.length>2&&g++<200)for(let i=0;i<a.length;i++){const [A,B,C]=[a[(i+a.length-1)%a.length],a[i],a[(i+1)%a.length]].map(j=>p[j]);if(cr(A,B,C)<=1e-9){continue}
  if(a.some(j=>{const Q=p[j];return Q!==A&&Q!==B&&Q!==C&&cr(A,B,Q)>=-1e-9&&cr(B,C,Q)>=-1e-9&&cr(C,A,Q)>=-1e-9}))continue
  const Y=typeof y==='function'?y:()=>y;b.tri([A[0],Y(...A),A[1]],[C[0],Y(...C),C[1]],[B[0],Y(...B),B[1]],k);a.splice(i,1);break}
}
export const desplaza=(p,o)=>{let s=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];s+=q[0]*r[1]-r[0]*q[1]});const g=s>0?1:-1;return p.map((a,i)=>{const e=p[(i+p.length-1)%p.length],f=p[(i+1)%p.length],n=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]);return [g*(v[1]-u[1])/l,-g*(v[0]-u[0])/l]},A=n(e,a),B=n(a,f),D=1+A[0]*B[0]+A[1]*B[1];return [a[0]+(A[0]+B[0])*o/Math.max(.3,D),a[1]+(A[1]+B[1])*o/Math.max(.3,D)]})}
// --- Cierres que siguen el terreno ---
export function pasos(p,paso){const o=[];for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/paso));for(let j=0;j<n;j++)o.push(interp(a,c,j/n));}o.push(p.at(-1));return o}
export const longitud=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
export function tramoDe(p,s0,s1){const o=[];let s=0;for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(s+L>s0&&s<s1){const t0=Math.max(0,(s0-s)/L),t1=Math.min(1,(s1-s)/L);if(!o.length)o.push(interp(a,c,t0));o.push(interp(a,c,t1))}s+=L}return o}
export function murete(b,p,{h=.5,t=.25,k,cop,ct=.06,vuelo=.03,base=.07,paso=2.2,baja=.45}){
 const q=pasos(p,paso),n=q.length,N=q.map((c,i)=>{const a=q[Math.max(0,i-1)],d=q[Math.min(n-1,i+1)],l=Math.hypot(d[0]-a[0],d[1]-a[1])||1;return [-(d[1]-a[1])/l,(d[0]-a[0])/l]})
 const cinta=(w,y0,y1,k)=>{const R=(i,s,y)=>[q[i][0]+N[i][0]*s*w/2,terr(...q[i])+y,q[i][1]+N[i][1]*s*w/2];for(let i=1;i<n;i++){for(const s of [-1,1])b.quad(R(i-1,s,y0),R(i,s,y0),R(i,s,y1),R(i-1,s,y1),k);b.quad(R(i-1,-1,y1),R(i,-1,y1),R(i,1,y1),R(i-1,1,y1),k)}
  for(const i of [0,n-1])b.quad(R(i,-1,y0),R(i,1,y0),R(i,1,y1),R(i,-1,y1),k)}
 cinta(t,-baja,base+h,k);if(cop!=null)cinta(t+2*vuelo,base+h,base+h+ct,cop)
 return base+h+(cop!=null?ct:0)
}
// Malla electrosoldada galvanizada: postes y bastidores en volumen; el entramado va a la malla con textura (red)
export function malla(b,red,p,{y=.07,h=1.55,paso=2.6,k=GALV,marco=true}={}){
 const q=pasos(p,paso);q.forEach((c,i)=>{const Y=terr(...c)+y;caja(b,c[0],Y-.05,c[1],.055,h+.1,.055,k)
  if(!i)return;const a=q[i-1],Ya=terr(...a)+y;red.push([[a[0],Ya,a[1]],[c[0],Y,c[1]],h,Math.hypot(c[0]-a[0],c[1]-a[1])])
  if(marco)for(const e of [.04,h])viga(b,[a[0],Ya+e,a[1]],[c[0],Y+e,c[1]],.035,.04,k)})
}
export function barrotes(b,p,{y=.07,h=1.05,sep=.14,paso=2.4,k=FORJA,g=.02,poste=.06,tr=[.1,1]}={}){
 const q=pasos(p,paso);q.forEach((c,i)=>{const Y=terr(...c)+y;caja(b,c[0],Y-.03,c[1],poste,h+.06,poste,k);if(!i)return
  const a=q[i-1],Ya=terr(...a)+y,L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.round(L/sep),an=Math.atan2(c[1]-a[1],c[0]-a[0])
  for(const e of tr)viga(b,[a[0],Ya+h*e-.02,a[1]],[c[0],Y+h*e-.02,c[1]],poste*.7,.045,k)
  for(let j=1;j<n;j++){const f=j/n,m=interp(a,c,f);caja(b,m[0],Ya+(Y-Ya)*f+h*tr[0]-.02,m[1],g,h*(tr.at(-1)-tr[0]),g,k,an)}})
}
export function pilar(b,x,z,w,h,k,{a=0,cop,remate}={}){const y=terr(x,z)-.3;caja(b,x,y,z,w,h+.3,w,k,a);if(cop!=null){caja(b,x,y+h+.3,z,w+.12,.1,w+.12,cop,a,false);if(remate)prisma(b,x,z,[[y+h+.4,.1],[y+h+.46,.07],[y+h+.54,.13],[y+h+.66,.15],[y+h+.78,.09],[y+h+.84,.02]],cop,8)}}
// Hoja de puerta metálica de barrotes con bastidor
export function hojaVerja(b,A,B,{y=.12,h=2,k,sep=.12,pie=0,diag=false}={}){
 const M=marco41(b,A,B),Y=Math.max(terr(...A),terr(...B))+y,L=M.L,c=(u,yy,w,hh)=>M.caja(u,yy,0,w,hh,.05,k)
 c(.04,Y,.07,h);c(L-.04,Y,.07,h);for(const e of [0,h-.06,...(pie?[pie]:[])])c(L/2,Y+e,L,.06);if(pie)M.caja(L/2,Y,0,L-.1,pie,.025,k)
 const n=Math.round(L/sep);for(let i=1;i<n;i++)M.caja(L*i/n,Y+pie,0,.025,h-pie,.025,k)
 if(diag)viga(b,M.P(.06,Y+.05),M.P(L-.06,Y+h-.05),.03,.05,k)
}
