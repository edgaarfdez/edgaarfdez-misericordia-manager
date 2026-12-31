// Suelo de la orilla de la Misericordia: calzadas, aceras, bordillos con vados, marcas, césped y paseo.
// Datos: mise41/fuente/suelo.py (ortofoto PNOA y Street View). Cotas absolutas asentadas en el MDT del juego.
import D from './suelo41.json'
import {QUITAR44} from '../cero/quitar44'
import PON from './poniente41.json'
import {suelo} from '../altimetria'
import {S41} from './materiales41'
import {calzada41,ACERA41} from './ambito41'
import {PARCELA47,fuera47,GIRO47} from './plano47.mjs'
import {suelo47,enParcela47} from './casa47'
const MARCA=[0xe9e6da,0xc99a2e,0x3f6da8,0xa5402f],BORDILLO=[0x9b9891,0x918e87,0xa5a29a],RIGOLA=0x85827c
const alto=(z,h)=>h>=78?ACERA41:h/1000+(calzada41(z)+.059)*Math.max(0,Math.min(1,(78-h)/137))
const V=(x,z,h)=>[x/1000,suelo(x/1000,z/1000)+alto(z/1000,h),z/1000]
const cal=(x,z,mas=0)=>[x/1000,suelo(x/1000,z/1000)+calzada41(z/1000)+mas,z/1000]
function arriba(b,A,B,C,k){((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>0)?b.tri(A,B,C,k):b.tri(A,C,B,k)}
// Sigue el terreno: parte cada arista mientras se separe más de 3 cm. La decisión depende solo de la arista.
// 0.45: se mide en los cuartos además del centro; una ondulación en S dejaba escalones de 4 cm que se veían como grietas en la calzada.
const ondula=(f,p,q,y,Y,tol)=>{for(const t of [.5,.25,.75])if(Math.abs(f(...p.map((v,j)=>v+(q[j]-v)*t))[1]-(y+(Y-y)*t))>tol)return true;return false}
function pega(b,t,f,k,n=0,tol=.03){
 const C=t.map(p=>f(...p));let m=-1,L=tol<.02?.35:.7
 for(let i=0;i<3;i++){const p=t[i],q=t[(i+1)%3],l=((p[0]-q[0])**2+(p[1]-q[1])**2)/1e6;if(l<=L)continue;if(ondula(f,p,q,C[i][1],C[(i+1)%3][1],tol)){L=l;m=i}}
 if(m<0||n>11)return arriba(b,...C,k)
 const p=t[m],q=t[(m+1)%3],r=t[(m+2)%3],c=p.map((v,j)=>(v+q[j])/2);pega(b,[p,c,r],f,k,n+1,tol);pega(b,[c,q,r],f,k,n+1,tol)
}
const seg=(x,z,u,v)=>Math.atan2(v-z,u-x)
// Giro del despiece: dirección del tramo de bordillo más próximo
const rumbos=[];for(const c of D.bordillos)for(let i=1;i+5<c.length;i+=9){const j=Math.min(c.length-3,i+9);rumbos.push([(c[i]+c[j])/2000,(c[i+1]+c[j+1])/2000,seg(c[i],c[i+1],c[j],c[j+1])])}
const casillas=new Map();for(const r of rumbos){const k=Math.floor(r[0]/12)+4096*Math.floor(r[1]/12);if(!casillas.has(k))casillas.set(k,[]);casillas.get(k).push(r)}
export function giro41(x,z){
 if(enParcela47(x,z))return GIRO47   // el patio de la casa va despiezado a escuadra con su fachada
 x=Math.floor(x/8)*8+4;z=Math.floor(z/8)*8+4   // un solo giro por losa de 8 m: el despiece no se rompe entre triángulos
 let m=1e9,g=0;const i=Math.floor(x/12),j=Math.floor(z/12)
 for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)for(const r of casillas.get(a+4096*c)??[]){const d=(r[0]-x)**2+(r[1]-z)**2;if(d<m){m=d;g=r[2]}}
 return g
}
// 0.47: dentro de la parcela de la casa del presidente el suelo es el de casa47.js; el triángulo que cruza la tapia se recorta por ella
const MM47=PARCELA47.map(q=>q.map(v=>v*1000)),X47=MM47.map(q=>q[0]),Z47=MM47.map(q=>q[1]),B47=[Math.min(...X47),Math.max(...X47),Math.min(...Z47),Math.max(...Z47)]
function sinCasa(t){
 if(Math.max(t[0][0],t[1][0],t[2][0])<B47[0]||Math.min(t[0][0],t[1][0],t[2][0])>B47[1]||Math.max(t[0][1],t[1][1],t[2][1])<B47[2]||Math.min(t[0][1],t[1][1],t[2][1])>B47[3])return [t]
 const {fuera,dentro}=fuera47(t,MM47);if(!dentro)return [t]
 return fuera.flatMap(p=>p.slice(2).map((q,i)=>[p[0],p[i+1],q]))
}
export function pavimento41(b){
 suelo47(b,pega,V)
 for(const L of [D,PON]){for(const [m,v] of Object.entries(L.suelos))for(let i=0;i<v.length;i+=9)for(const t of sinCasa([[v[i],v[i+1],v[i+2]],[v[i+3],v[i+4],v[i+5]],[v[i+6],v[i+7],v[i+8]]]))pega(b,t,V,S41[m])
 const c=L.calzada;for(let i=0;i<c.length;i+=6)pega(b,[[c[i],c[i+1]],[c[i+2],c[i+3]],[c[i+4],c[i+5]]],(x,z)=>cal(x,z),S41.asfalto,0,.014)}
}
export function bordillos41(b){
 for(const c of [...D.bordillos,...PON.bordillos]){
  const cerrado=c[0],v=c.slice(1),n=v.length/3,q=i=>[v[i*3],v[i*3+1]],N=[]
  const nor=(i,j)=>{const a=q(i),d=q(j),l=Math.hypot(d[0]-a[0],d[1]-a[1])||1;return [-(d[1]-a[1])/l,(d[0]-a[0])/l]}
  for(let i=0;i<n;i++){const a=i?nor(i-1,i):cerrado?nor(n-2,n-1):nor(0,1),d=i<n-1?nor(i,i+1):cerrado?nor(0,1):nor(n-2,n-1);let m=[a[0]+d[0],a[1]+d[1]],l=Math.hypot(...m)||1;m=[m[0]/l,m[1]/l];const f=1/Math.max(.5,m[0]*d[0]+m[1]*d[1]);N.push([m[0]*f,m[1]*f])}
  const P=(i,d,f,h=0)=>f(v[i*3]+N[i][0]*d*1000,v[i*3+1]+N[i][1]*d*1000,h)
  for(let i=0;i<n-1;i++){
   const j=i+1,h=v[i*3+2],g=v[j*3+2],k=BORDILLO[(v[i*3]*7+v[i*3+1]*13>>9)%3+0]??BORDILLO[0]
   b.quad(P(i,.02,V,h),P(i,.152,V,h),P(j,.152,V,g),P(j,.02,V,g),k)
   b.quad(P(i,0,V,h-16),P(i,.02,V,h),P(j,.02,V,g),P(j,0,V,g-16),k)
   b.quad(P(i,0,cal,-.01),P(i,0,V,h-16),P(j,0,V,g-16),P(j,0,cal,-.01),k)
   b.quad(P(i,-.2,cal,.005),P(i,0,cal,.01),P(j,0,cal,.01),P(j,-.2,cal,.005),RIGOLA)
  }
 }
 for(const L of [D,PON])L.marcas.forEach((v,c)=>{for(let i=0;i<v.length;i+=6)if(!(L===D&&c===0&&QUITAR44.mise.has(i/6)))pega(b,[[v[i],v[i+1]],[v[i+2],v[i+3]],[v[i+4],v[i+5]]],(x,z)=>cal(x,z,.017),MARCA[c],0,.008)})
}
// Encintado de los parterres del paseo
export function parterres41(b){for(const p of D.parterres)for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.02)continue;const n=Math.max(1,Math.round(L/1.2));for(let j=0;j<n;j++){const q=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],[x,z]=q(j/n),[u,w]=q((j+1)/n),nx=-(w-z)/(L/n)*.055,nz=(u-x)/(L/n)*.055,y=suelo(x,z)+ACERA41,Y=suelo(u,w)+ACERA41,k=BORDILLO[(j+i)%3],h=.075
 b.quad([x-nx,y+h,z-nz],[x+nx,y+h,z+nz],[u+nx,Y+h,w+nz],[u-nx,Y+h,w-nz],k);for(const s of [-1,1])b.quad([x+s*nx,y-.02,z+s*nz],[x+s*nx,y+h,z+s*nz],[u+s*nx,Y+h,w+s*nz],[u+s*nx,Y-.02,w+s*nz],k)}}}
export {D as datos41}
