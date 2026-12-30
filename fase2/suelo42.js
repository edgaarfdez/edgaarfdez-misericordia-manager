// Suelo de la fase II: calzada, aceras, enlosado del jardín, parterres, bordillos con vados y marcas viales.
// Datos: fase2/fuente/suelo.py (ortofoto PNOA y Street View). Cotas absolutas asentadas en el MDT del juego.
import {QUITAR44} from '../cero/quitar44'
import D from './suelo42.json'
import {suelo42,rampa42,cota42,CALZADA42} from './ambito42'
import {S41} from '../mise41/materiales41'
import {enMuelle44,marcaVieja44,franja44} from '../cero/ambito44'
const MARCA=[0xe9e6da,0xc99a2e,0x3f6da8],BORDILLO=[0x9b9891,0x918e87,0xa5a29a],RIGOLA=0x85827c
export const COL42={jardin:0x9a9994,laja:0x94938f,gris:0x9c9a96}
const V=(x,z,h)=>[x/1000,cota42(x/1000,z/1000,h),z/1000],cal=(x,z,mas=0)=>[x/1000,suelo42(x/1000,z/1000)+rampa42(x/1000,z/1000)+CALZADA42+mas,z/1000]
export function arriba(b,A,B,C,k){((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>0)?b.tri(A,B,C,k):b.tri(A,C,B,k)}
// Sigue el terreno partiendo cada arista mientras se separe de él; la decisión depende solo de la arista, así no se abren grietas.
// 0.45: también en los cuartos de la arista (ondulaciones en S)
const ondula=(f,p,q,y,Y,tol)=>{for(const t of [.5,.25,.75])if(Math.abs(f(...p.map((v,j)=>v+(q[j]-v)*t))[1]-(y+(Y-y)*t))>tol)return true;return false}
export function pega(b,t,f,k,n=0,tol=.03){
 const C=t.map(p=>f(...p));let m=-1,L=tol<.02?.35:.7
 for(let i=0;i<3;i++){const p=t[i],q=t[(i+1)%3],l=((p[0]-q[0])**2+(p[1]-q[1])**2)/1e6;if(l<=L)continue;if(ondula(f,p,q,C[i][1],C[(i+1)%3][1],tol)){L=l;m=i}}
 if(m<0||n>11)return arriba(b,...C,k)
 const p=t[m],q=t[(m+1)%3],r=t[(m+2)%3],c=p.map((v,j)=>(v+q[j])/2);pega(b,[p,c,r],f,k,n+1,tol);pega(b,[c,q,r],f,k,n+1,tol)
}
const seg=[];for(const c of D.bordillos)for(let i=1;i+3<c.length;i+=3)seg.push([(c[i]+c[i+3])/2000,(c[i+1]+c[i+4])/2000,Math.atan2(c[i+4]-c[i+1],c[i+3]-c[i])])
export function giro42(x,z){                 // despiece paralelo al bordillo; el jardín conserva el suyo
 if(x<-145.4&&z<cotaJardin(x))return 0
 x=Math.floor(x/8)*8+4;z=Math.floor(z/8)*8+4;let m=1e9,g=0
 for(const s of seg){const d=(s[0]-x)**2+(s[1]-z)**2;if(d<m){m=d;g=s[2]}}
 return g
}
const cotaJardin=x=>x>-190?512:x>-246?512+(-190-x)*.36:532+(-246-x)*.55
const nueve=(v,f)=>{for(let i=0;i<v.length;i+=9)f([[v[i],v[i+1],v[i+2]],[v[i+3],v[i+4],v[i+5]],[v[i+6],v[i+7],v[i+8]]])}
export function enlosado42(b){for(const m of ['jardin','laja','gris'])nueve(D.suelos[m],t=>pega(b,t,V,COL42[m]))}
// Boca oeste del paso inferior: el enlosado de la explanada acababa 1,4 m antes del estribo y dejaba un foso. Se prolonga su perfil.
export function boca42(b){
 const Z=[[481.0,-1.072],[484.95,-1.07],[485.4,-1.55],[490.02,-1.55],[490.4,-.925],[492.76,-.895]],X=[-71.79,-71.4,-70.1],y=(p,i)=>p[1]-(p[1]<-1.5?[0,.03,.09][i]:.004*i)
 for(let j=1;j<Z.length;j++)for(let i=1;i<X.length;i++)b.quad([X[i-1],y(Z[j-1],i-1),Z[j-1][0]],[X[i-1],y(Z[j],i-1),Z[j][0]],[X[i],y(Z[j],i),Z[j][0]],[X[i],y(Z[j-1],i),Z[j-1][0]],COL42.jardin)
}
export function firme42(b){
 for(const [m,k] of [['cesped',S41.cesped],['seco',S41.jabre],['cinta',S41.losaclara],['pieza',S41.bicolor],['hormigon',S41.hormigon]])nueve(D.suelos[m],t=>{if(m==='seco'&&franja44((t[0][0]+t[1][0]+t[2][0])/3000,(t[0][1]+t[1][1]+t[2][1])/3000))return;pega(b,t,(x,z,h)=>V(x,z,h+(m==='cinta'?42:m==='cesped'||m==='seco'&&x<-140000?18:0)),k)})   // 0.44: la franja del muelle la dibuja cero/muelle44.js
 const c=D.calzada;for(let i=0;i<c.length;i+=6)pega(b,[[c[i],c[i+1]],[c[i+2],c[i+3]],[c[i+4],c[i+5]]],(x,z)=>cal(x,z),enMuelle44((c[i]+c[i+2]+c[i+4])/3000,(c[i+1]+c[i+3]+c[i+5])/3000)?0x898983:S41.asfalto,0,.014)
}
export function bordillos42(b){
 for(const c of D.bordillos){
  const v=c.slice(1),n=v.length/3,q=i=>[v[i*3],v[i*3+1]],nor=(i,j)=>{const a=q(i),d=q(j),l=Math.hypot(d[0]-a[0],d[1]-a[1])||1;return [-(d[1]-a[1])/l,(d[0]-a[0])/l]},N=[]
  for(let i=0;i<n;i++){const a=i?nor(i-1,i):nor(0,1),d=i<n-1?nor(i,i+1):nor(n-2,n-1);let m=[a[0]+d[0],a[1]+d[1]],l=Math.hypot(...m)||1;m=[m[0]/l,m[1]/l];const f=1/Math.max(.5,m[0]*d[0]+m[1]*d[1]);N.push([m[0]*f,m[1]*f])}
  const P=(i,d,f,h=0)=>f(v[i*3]+N[i][0]*d*1000,v[i*3+1]+N[i][1]*d*1000,h)
  for(let i=0;i<n-1;i++){
   const j=i+1,h=v[i*3+2],g=v[j*3+2],k=BORDILLO[Math.abs(v[i*3]*7+v[i*3+1]*13>>9)%3]
   b.quad(P(i,.02,V,h),P(i,.155,V,h),P(j,.155,V,g),P(j,.02,V,g),k);b.quad(P(i,0,V,h-16),P(i,.02,V,h),P(j,.02,V,g),P(j,0,V,g-16),k)
   b.quad(P(i,0,cal,-.01),P(i,0,V,h-16),P(j,0,V,g-16),P(j,0,cal,-.01),k);b.quad(P(i,-.2,cal,.005),P(i,0,cal,.01),P(j,0,cal,.01),P(j,-.2,cal,.005),RIGOLA)
  }
 }
 D.marcas.forEach((v,c)=>{for(let i=0;i<v.length;i+=6)if(!(c===0&&QUITAR44.fase2.has(i/6))&&!marcaVieja44((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))pega(b,[[v[i],v[i+1]],[v[i+2],v[i+3]],[v[i+4],v[i+5]]],(x,z)=>cal(x,z,.016),MARCA[c],0,.008)})
}
export {D as datos42}
