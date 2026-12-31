// Escalinatas y muros de contención documentados. Datos: escaleras.json (audit/urbano/escaleras.mjs) y muros_doc.json (audit/urbano/muros.mjs).
// Cotas en coordenadas de mundo: cada peldaño arranca y llega a la rasante real de sus dos calles.
import todos from './escaleras.json'
import {SUSTITUYE47} from './santamaria47/cota47.mjs'
import muros from './muros_doc.json'
import {suelo,registrarPlataforma} from './altimetria'
const huella=[0xbdb3a2,0xb4a998,0xc5bbab],frente=0x9a8f7e,hierro=0x3a3f44
const tramos=todos.filter(t=>!SUSTITUYE47.has(t.id))   // 0.47: las del entorno de Santa María, en santamaria47/
const segmentos=tramos.map(t=>{
 const g=[];let L=0
 for(let i=1;i<t.eje.length;i++){const [a,b]=t.eje[i-1],[c,d]=t.eje[i],l=Math.hypot(c-a,d-b);g.push({a,b,u:(c-a)/l,v:(d-b)/l,l,s:L});L+=l}
 return {t,g,L}
})
// Proyección al eje: estación y separación lateral (+ a la izquierda del sentido de dibujo).
function proyectar({g},x,z){
 let m=null
 for(const q of g){
  const s=Math.max(0,Math.min(q.l,(x-q.a)*q.u+(z-q.b)*q.v)),d=(z-q.b)*q.u-(x-q.a)*q.v,e=Math.hypot(x-q.a-q.u*s,z-q.b-q.v*s)
  if(!m||e<m.e)m={s:q.s+s,d,e}
 }
 return m
}
function peldano(q,x,z){
 const p=proyectar(q,x,z)
 if(p.e>Math.max(q.t.izq,q.t.der)||p.d>q.t.izq||p.d<-q.t.der)return null
 const s=q.t.sube>0?p.s:q.L-p.s,e=q.t.e.find(([a,b])=>s>=a&&s<=b)
 return e&&Math.abs(p.e-Math.abs(p.d))<.02?e[2]:null
}
const zona=segmentos.map(q=>{const xs=q.t.eje.map(p=>p[0]),zs=q.t.eje.map(p=>p[1]),m=q.t.ancho;return [Math.min(...xs)-m,Math.max(...xs)+m,Math.min(...zs)-m,Math.max(...zs)+m]})
const pisa=(x,z)=>{for(let i=0;i<zona.length;i++){const c=zona[i];if(x<c[0]||x>c[1]||z<c[2]||z>c[3])continue;const y=peldano(segmentos[i],x,z);if(y!=null)return y}return null}
registrarPlataforma('escalinata',(x,z)=>pisa(x,z)!=null,(x,z)=>Math.max(pisa(x,z),suelo(x,z)))
export function escalinatas(b){
 b.anchor(0);b.exacto(true)
 for(const q of segmentos){
  const {t,g,L}=q
  const P=s=>{const e=g.findLast(k=>s>=k.s-1e-9)||g[0],l=s-e.s;return [e.a+e.u*l,e.b+e.v*l,e]}
  t.e.forEach(([s0,s1,y],i)=>{
   // Un peldaño que cruza un quiebro del eje se parte en él.
   const cortes=[s0,...g.map(k=>t.sube>0?k.s:L-k.s).filter(s=>s>s0+.02&&s<s1-.02).sort((a,c)=>a-c),s1]
   for(let k=1;k<cortes.length;k++){
    const A=cortes[k-1],C=cortes[k],medio=(A+C)/2,[,,e]=P(t.sube>0?medio:L-medio),pt=(s,d,h)=>{const r=(t.sube>0?s:L-s)-e.s;return [e.a+e.u*r-e.v*d,h,e.b+e.v*r+e.u*d]}
    const izq=t.izq,der=-t.der,base=y-t.contrahuella-.28,m=Math.max(1,Math.round(t.ancho/1.7))
    for(let j=0;j<m;j++){const d0=der+(izq-der)*j/m,d1=der+(izq-der)*(j+1)/m;b.quad(pt(A,d0,y),pt(A,d1,y),pt(C,d1,y),pt(C,d0,y),huella[(i*5+j*3)%3])}
    // Cuña exterior del quiebro: sin ella quedaba un hueco triangular en la mesilla.
    if(k>1){
     const [,,v]=P(t.sube>0?A-.01:L-A+.01),x=e.a+e.u*((t.sube>0?A:L-A)-e.s),z=e.b+e.v*((t.sube>0?A:L-A)-e.s)
     for(const d of [izq,der])b.quad([x,y,z],[x-v.v*d,y,z+v.u*d],[x-(v.v+e.v)/2*d*1.04,y,z+(v.u+e.u)/2*d*1.04],[x-e.v*d,y,z+e.u*d],huella[(i*5)%3])
    }
    if(k===1)b.quad(pt(A,der,base),pt(A,izq,base),pt(A,izq,y),pt(A,der,y),frente)
    for(const d of [izq,der])b.quad(pt(A,d,base),pt(C,d,base),pt(C,d,y),pt(A,d,y),frente)
    if(i===t.e.length-1)b.quad(pt(C,der,base),pt(C,izq,base),pt(C,izq,y),pt(C,der,y),frente)
   }
  })
  // Zanca lateral, barandilla y muro de mampostería, solo donde la foto o la falta de fachada los justifican.
  const alturas=s=>t.e.find(([a,c])=>s>=a-1e-6&&s<=c+1e-6)?.[2]??t.cotas[1]
  if(t.baranda){
   const s00=t.e[0][0],n=Math.max(2,Math.round((L-s00)/1.6)),lados=t.muro?[t.muro>0?t.izq+.03:-t.der-.03]:[t.izq-.1,-t.der+.1]
   for(const d of lados)for(let i=0;i<n;i++){
    const s0=s00+(L-s00)*i/n,s1=s00+(L-s00)*(i+1)/n,p=s=>{const [x,z,e]=P(t.sube>0?s:L-s);return [x-e.v*d,z+e.u*d]},h=s=>t.cotas[0]+(alturas(s)-t.cotas[0])
    const [x,z]=p(s0),[u,v]=p(s1),y=h(s0),w=h(s1)
    if(t.puerta&&Math.hypot((x+u)/2-t.puerta[0],(z+v)/2-t.puerta[1])<1.5)continue   // el pasamanos se interrumpe en la puerta
    for(const e of [.5,.94])b.quad([x,y+e,z],[u,w+e,v],[u,w+e+.05,v],[x,y+e+.05,z],hierro)
    if(t.muro)continue   // pasamanos fijado a la medianera, sin montantes
    b.block(x,y-.02,z,.045,.98,.045,hierro);if(i===n-1)b.block(u,w-.02,v,.045,.98,.045,hierro)
   }
  }
  if(t.muro){
   const n=Math.max(2,Math.round(L/1.2)),d=t.muro>0?-t.der-.16:t.izq+.16
   for(let i=0;i<n;i++){
    const s0=L*i/n,s1=L*(i+1)/n,q=s=>{const [x,z,e]=P(t.sube>0?s:L-s);return [x-e.v*d,z+e.u*d]},[x,z]=q(s0),[u,v]=q(s1),y=alturas((s0+s1)/2)
    b.block((x+u)/2,y-1,(z+v)/2,Math.hypot(u-x,v-z)+.02,2.15,.34,i%2?0x918775:0x958b79,Math.atan2(v-z,u-x))
   }
  }
 }
 b.exacto(false);b.anchor()
}
const MAT={mamposteria:[0x918775,0x958b79,0x8d8371],hormigon:[0xa9a79f,0xa7a49c,0xaba9a1],revoco:[0xc9c2b3,0xc7c0b1,0xcbc4b5]}
export function contencion(b){
 b.anchor(0);b.exacto(true)
 for(const m of muros){
  const k=MAT[m.mat],e=m.mat==='mamposteria'?.45:.3
  for(let i=1;i<m.p.length;i++){
   const A=m.p[i-1],C=m.p[i],cima=q=>q[2]+(m.libre??.1),T=(q,d,y)=>[q[0]+q[4]*d,y,q[1]+q[5]*d]
   const n=Math.max(1,Math.round(Math.hypot(C[0]-A[0],C[1]-A[1])/1.3)),mix=t=>A.map((v,j)=>v+(C[j]-v)*t)
   for(let j=0;j<n;j++){
    const p=mix(j/n),q=mix((j+1)/n),y=cima(p),w=cima(q)
    const hil=Math.max(1,Math.round((Math.max(y,w)-Math.min(p[3],q[3]))/.65))
    for(let h=0;h<hil;h++){const f=(q,t)=>q[3]-.4+(cima(q)-q[3]+.4)*t;b.quad(T(p,0,f(p,h/hil)),T(q,0,f(q,h/hil)),T(q,0,f(q,(h+1)/hil)),T(p,0,f(p,(h+1)/hil)),k[(i*3+j+h*2)%3])}
    b.quad(T(p,e,p[3]-.4),T(q,e,q[3]-.4),T(q,e,w),T(p,e,y),k[0])
    b.quad(T(p,-.05,y),T(q,-.05,w),T(q,e+.05,w),T(p,e+.05,y),0xb8b2a4)
    b.quad(T(p,-.05,y-.12),T(q,-.05,w-.12),T(q,-.05,w),T(p,-.05,y),0xaaa394)
    // Relleno del trasdós: cubre la rampa que deja la red de 3 m hasta la cota alta.
    if(p[6]>e+.2)b.quad(T(p,e,p[2]+.03),T(q,e,q[2]+.03),T(q,q[6],q[2]+.03),T(p,p[6],p[2]+.03),0x86915f)
    if(m.reja){
     const r=[...T(p,e/2,y)],s=[...T(q,e/2,w)]
     for(const a of [.12,.95])b.quad([r[0],y+a,r[2]],[s[0],w+a,s[2]],[s[0],w+a+.04,s[2]],[r[0],y+a+.04,r[2]],hierro)
     for(let c=0;c<8;c++){const f=c/8,x=r[0]+(s[0]-r[0])*f,z=r[2]+(s[2]-r[2])*f,Y=y+(w-y)*f;b.block(x,Y,z,.024,1.08,.024,hierro)}
    }
   }
   if(m.puerta){
    // Puerta del cierre, en el tramo que contiene su posición relativa.
    const [f,w,h]=m.puerta,N=m.p.length-1,k=f*N;if(k>=i-1&&k<i){
     const l=Math.hypot(C[0]-A[0],C[1]-A[1]),c=(k-i+1)*l,U=[(C[0]-A[0])/l,(C[1]-A[1])/l],R=(s,y,d)=>[A[0]+U[0]*s+A[4]*d,y,A[1]+U[1]*s+A[5]*d],y0=A[3]+(C[3]-A[3])*(k-i+1)
     b.quad(R(c-w/2-.12,y0,-.02),R(c+w/2+.12,y0,-.02),R(c+w/2+.12,y0+h+.12,-.02),R(c-w/2-.12,y0+h+.12,-.02),0xb8b2a4)
     b.quad(R(c-w/2,y0+.02,-.04),R(c+w/2,y0+.02,-.04),R(c+w/2,y0+h,-.04),R(c-w/2,y0+h,-.04),0x5b4a3a)
    }
   }
   for(const [q,si] of [[A,i===1],[C,i===m.p.length-1]])if(si)b.quad(T(q,0,q[3]-.4),T(q,e,q[3]-.4),T(q,e,cima(q)),T(q,0,cima(q)),k[1])
  }
 }
 b.exacto(false);b.anchor()
}
