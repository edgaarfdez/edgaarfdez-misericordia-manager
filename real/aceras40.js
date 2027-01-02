// Aceras de la villa (0.39). Datos: real/fuente/aceras.py y marcas.py. Cada calle lleva su pavimento y su despiece
// girado; el bordillo es una pieza de 15 cm con canto achaflanado, juntas cada metro, rigola y vados reales.
// Fase II (0.42): dentro de su ámbito el suelo lo dibuja fase2/suelo42.js; aquí llega ya recortado
import {amarillo45} from '../viveiro45/amarillo45.mjs'
import datos from '../fase2/aceras42.json'
import marcas from '../fase2/marcas42.json'
import {azul48} from '../cero/marcas44.js'
import {point} from '../viarioP0'
import {CAIDA} from './ambito40'
import {superficie} from '../suelo3612.mjs'
import {QUITAR44} from '../cero/quitar44'
import {marcaVieja44,sinBordillo44,cubierto44} from '../cero/ambito44'
const COLOR={losa_gris:0x9c9a96,bicolor:0xa19c97,losa_vial:0x94938f,hidraulica:0x8d8c89,losa_casco:0xb4b0a7,adoquin:0x85837f}
const RIGOLA=0x898983,BORDILLO=[0x8f8d88,0x868480,0x99968f],MARCA=[0xf3efe0,0xc99a2e,0x3f6da8]
// Cota de un punto con altura h en milímetros (198 = acera, 61 = calzada). Los vados toman valores intermedios.
const cota=(x,z,h,mas=0)=>{const p=point(x,z,198);p[1]-=(198-h)/1000;p[1]+=mas;if(cubierto44(p[0],p[2]))p[1]-=.14;return p}   // 0.44: bajo una calle enrasada, hundido
// Giro del despiece: calle a la que pertenece el triángulo original que contiene el punto
const indice=new Map(),clave=(x,z)=>Math.floor(x/4)+4096*Math.floor(z/4)
for(const [,a,v] of datos.pavimento)for(let i=0;i<v.length;i+=9){
 const t=[v[i]/1000,v[i+1]/1000,v[i+3]/1000,v[i+4]/1000,v[i+6]/1000,v[i+7]/1000,a+Math.PI/2]
 for(let m=Math.floor(Math.min(t[0],t[2],t[4])/4);m<=Math.floor(Math.max(t[0],t[2],t[4])/4);m++)for(let n=Math.floor(Math.min(t[1],t[3],t[5])/4);n<=Math.floor(Math.max(t[1],t[3],t[5])/4);n++){
  const k=m+4096*n;if(!indice.has(k))indice.set(k,[]);indice.get(k).push(t)
 }
}
export function giro40(x,z){
 for(const [a,b,c,d,e,f,g] of indice.get(clave(x,z))??[]){
  const s=(c-a)*(z-b)-(d-b)*(x-a),t=(e-c)*(z-d)-(f-d)*(x-c),u=(a-e)*(z-f)-(b-f)*(x-e)
  if((s>=-1e-6&&t>=-1e-6&&u>=-1e-6)||(s<=1e-6&&t<=1e-6&&u<=1e-6))return g
 }
 return 0
}
function arriba(b,A,B,C,k){((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>0)?b.tri(A,B,C,k):b.tri(A,C,B,k)}
// El pavimento sigue el terreno: cada arista se parte por la mitad mientras se separe más de 4 cm de él. La decisión
// depende solo de la arista, así que los triángulos vecinos parten igual y no se abren grietas.
const medio=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]
// 0.45: también en los cuartos de la arista (ondulaciones en S)
const ondula=(f,p,q,y,Y,tol)=>{for(const t of [.5,.25,.75])if(Math.abs(f(...p.map((v,j)=>v+(q[j]-v)*t))[1]-(y+(Y-y)*t))>tol)return true;return false}
function pega(b,t,k,n=0){
 const C=t.map(p=>cota(...p));let m=-1,L=1
 for(let i=0;i<3;i++){const p=t[i],q=t[(i+1)%3],l=((p[0]-q[0])**2+(p[1]-q[1])**2)/1e6;if(l<=L)continue;if(ondula(cota,p,q,C[i][1],C[(i+1)%3][1],.04)){L=l;m=i}}
 if(m<0||n>12)return arriba(b,...C,k)
 const p=t[m],q=t[(m+1)%3],r=t[(m+2)%3],c=medio(p,q);pega(b,[p,c,r],k,n+1);pega(b,[c,q,r],k,n+1)
}
// 0.44: lo que queda entero bajo una calle de plataforma única lo dibuja cero/pavimentos44.js
const tapado=(v,i,n)=>cubierto44(v[i]/1000,v[i+1]/1000)&&cubierto44(v[i+n]/1000,v[i+n+1]/1000)&&cubierto44(v[i+2*n]/1000,v[i+2*n+1]/1000)
// bor: lote en cotas absolutas para el bordillo (piezas de 1 m: se asientan vértice a vértice, sin recortarlas contra la malla del terreno)
export function aceras40(b,bor=b,asiento=()=>0){
 for(const [m,,v] of datos.pavimento){
  const k=COLOR[datos.materiales[m]]
  for(let i=0;i<v.length;i+=9){
   if(tapado(v,i,3))continue
   pega(b,[[v[i],v[i+1],v[i+2]],[v[i+3],v[i+4],v[i+5]],[v[i+6],v[i+7],v[i+8]]],k)
  }
 }
 datos.calzada.forEach((v,c)=>{for(let i=0;i<v.length;i+=6)if(!tapado(v,i,2))pega(b,[[v[i],v[i+1],61],[v[i+2],v[i+3],61],[v[i+4],v[i+5],61]],c?0x85837f:0x767470)})
 for(const [cerrado,rigola,v] of datos.bordillos){
  const n=v.length/3,q=i=>[v[i*3],v[i*3+1]],N=[]
  // normal interior (hacia la acera) a inglete en cada vértice
  const nor=(i,j)=>{const a=q(i),c=q(j),l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [-(c[1]-a[1])/l,(c[0]-a[0])/l]}
  for(let i=0;i<n;i++){
   const a=i?nor(i-1,i):cerrado?nor(n-2,n-1):nor(0,1),c=i<n-1?nor(i,i+1):cerrado?nor(0,1):nor(n-2,n-1)
   let m=[a[0]+c[0],a[1]+c[1]],l=Math.hypot(...m)||1;m=[m[0]/l,m[1]/l];const f=1/Math.max(.5,m[0]*c[0]+m[1]*c[1]);N.push([m[0]*f,m[1]*f])
  }
  const P=(i,d,h,mas=0)=>{const p=cota(v[i*3]+N[i][0]*d*1000,v[i*3+1]+N[i][1]*d*1000,h,mas);p[1]+=asiento(p[0],p[2]);return p}
  for(let i=0;i<n-1;i++){
   if(sinBordillo44((v[i*3]+v[i*3+3])/2000,(v[i*3+1]+v[i*3+4])/2000))continue   // 0.44: pavimento enrasado
   // 0.44: entre calzada y aparcamiento no hay bordillo
   {const x=(v[i*3]+v[i*3+3])/2000,z=(v[i*3+1]+v[i*3+4])/2000,nx=(N[i][0]+N[i+1][0])/2,nz=(N[i][1]+N[i+1][1])/2,S=[-.6,.6].map(d=>superficie(x+nx*d,z+nz*d))
    if(S.includes('parking')&&S.every(q=>q==='parking'||q==='asfalto')){bor.quad(P(i,-.32,61,.004),P(i,.5,61,.004),P(i+1,.5,61,.004),P(i+1,-.32,61,.004),0x898983);continue}}
   const j=i+1,h=v[i*3+2],g=v[j*3+2],k=amarillo45((v[i*3]+v[j*3])/2000,(v[i*3+1]+v[j*3+1])/2000)??BORDILLO[(v[i*3]*7+v[i*3+1]*13>>9)%3+0]??BORDILLO[0]
   bor.quad(P(i,.02,h),P(i,.152,h),P(j,.152,g),P(j,.02,g),k)
   bor.quad(P(i,0,h-18),P(i,.02,h),P(j,.02,g),P(j,0,g-18),k)
   bor.quad(P(i,0,55),P(i,0,h-18),P(j,0,g-18),P(j,0,55),k)
   if(rigola)bor.quad(P(i,-.3,61,.006),P(i,0,61,.012),P(j,0,61,.012),P(j,-.3,61,.006),RIGOLA)
  }
 }
 marcas.t.forEach((v,c)=>{for(let i=0;i<v.length;i+=6)if(!(c===0&&QUITAR44.villa.has(i/6))&&!marcaVieja44((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))arriba(b,cota(v[i],v[i+1],61,.014),cota(v[i+2],v[i+3],61,.014),cota(v[i+4],v[i+5],61,.014),MARCA[c===0&&azul48((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000)?2:c])})
}
