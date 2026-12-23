// Precalcula, a partir de la cartografía y del MDT ya corregidos, dos mapas estáticos de 1024² (1,25 m):
//  · fracción de cielo libre a 0, 4, 9 y 16 m sobre la calle (luz ambiental en calles estrechas y patios)
//  · cota del terreno, retención de agua (charcos) y presencia de césped
// No modifica ningún dato de entrada. Ejecutar con «npm run mapas» si cambian terreno, huellas o calles.
import fs from 'node:fs'
import {deflateSync} from 'fflate'
import data from '../mapa368.mjs'
import viario from '../viario20.json'
import extra from '../volumes.json'
import {suelo} from '../altimetria'
const N=1024,X0=-640,Z0=-240,E=1280/N
const px=x=>(x-X0)/E-.5,pz=z=>(z-Z0)/E-.5
const t0=Date.now()
const H=new Float32Array(N*N)
for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=suelo(X0+(i+.5)*E,Z0+(j+.5)*E)
const B=new Float32Array(N*N) // altura edificada sobre el terreno
function rellenar(p,f){
 let a=1e9,b=-1e9;for(const [,z] of p){a=Math.min(a,z);b=Math.max(b,z)}
 for(let j=Math.max(0,Math.ceil(pz(a)));j<=Math.min(N-1,pz(b));j++){
  const z=Z0+(j+.5)*E,c=[]
  for(let k=0;k<p.length;k++){const [x,y]=p[k],[u,v]=p[(k+1)%p.length];if(y>z!==v>z)c.push(x+(u-x)*(z-y)/(v-y))}
  c.sort((m,n)=>m-n)
  for(let k=0;k+1<c.length;k+=2)for(let i=Math.max(0,Math.ceil(px(c[k])));i<=Math.min(N-1,px(c[k+1]));i++)f(j*N+i)
 }
}
const niveles=extra.levels||{}
for(const r of [...data.buildings,...(extra.models||[])]){
 const [id,p,,,h]=r;if(!p||p.length<3)continue
 const alto=niveles[id]?niveles[id]*3+.6:h||6
 rellenar(p,k=>{B[k]=Math.max(B[k],alto+.8)})
}
for(const c of data.courts){
 const [ext,...huecos]=c[4];const m=new Set();rellenar(ext,k=>m.add(k));for(const q of huecos)rellenar(q,k=>m.delete(k))
 for(const k of m)B[k]=Math.max(B[k],11.6)
}
const alturas=[.4,4,9,16],DIR=24,vis=new Uint8Array(N*N*4)
const pasos=[1.2,2.4,3.8,5.6,8,11.5,16.5,24,36,54],dirs=Array.from({length:DIR},(_,i)=>[Math.cos((i+.5)*2*Math.PI/DIR),Math.sin((i+.5)*2*Math.PI/DIR)])
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const k=j*N+i,g=H[k],s=[0,0,0,0]
 // Dentro de una huella se evalúa como patio abierto a la calle más próxima: solo se usa junto a la fachada
 for(const [c,d] of dirs){
  const m=[0,0,0,0]
  for(const q of pasos){
   const u=i+c*q/E,v=j+d*q/E;if(u<0||v<0||u>N-1||v>N-1)break
   const n=Math.round(v)*N+Math.round(u);if(!B[n])continue
   if(B[k]&&q<4)continue
   const t=H[n]+B[n]-g
   for(let a=0;a<4;a++){const e=(t-alturas[a])/q;if(e>m[a])m[a]=e}
  }
  for(let a=0;a<4;a++)s[a]+=1-m[a]/Math.sqrt(1+m[a]*m[a])
 }
 for(let a=0;a<4;a++)vis[k*4+a]=Math.round(255*s[a]/DIR)
}
// Cubeta: cuánto queda un punto por debajo de la media de su entorno (2,5 y 7 m), con pendiente suave
function media(a,r){
 const t=new Float32Array(N*N),s=new Float32Array(N*N)
 for(let j=0;j<N;j++){let q=0;for(let i=-r;i<N+r;i++){if(i+r<N)q+=a[j*N+Math.min(N-1,Math.max(0,i+r))];if(i-r-1>=0)q-=a[j*N+i-r-1];if(i>=0&&i<N)t[j*N+i]=q/(Math.min(N-1,i+r)-Math.max(0,i-r)+1)}}
 for(let i=0;i<N;i++){let q=0;for(let j=-r;j<N+r;j++){if(j+r<N)q+=t[Math.min(N-1,Math.max(0,j+r))*N+i];if(j-r-1>=0)q-=t[(j-r-1)*N+i];if(j>=0&&j<N)s[j*N+i]=q/(Math.min(N-1,j+r)-Math.max(0,j-r)+1)}}
 return s
}
const suave=media(H,1),m1=media(H,3),m2=media(H,8)
const calle=new Float32Array(N*N),borde=new Float32Array(N*N),verde=new Uint8Array(N*N)
for(const [nombre,c,,v] of viario.surfaces)for(let i=0;i<v.length;i+=6){
 const p=[0,2,4].map(k=>[v[i+k]/1000,v[i+k+1]/1000]),r=c>>16,g=c>>8&255,b=c&255
 if(nombre==='asfalto'||nombre==='parking')rellenar(p,k=>{calle[k]=1})
 if(nombre==='borde')rellenar(p,k=>{borde[k]=1})
 if(g>r*1.02&&g>b*1.25)rellenar(p,k=>{verde[k]=255})
}
const cuneta=media(borde,1)
const agua=new Uint8Array(N*N)
for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
 const k=j*N+i,gx=(suave[k+1]-suave[k-1])/(2*E),gz=(suave[k+N]-suave[k-N])/(2*E),p=Math.hypot(gx,gz)
 const c=Math.max(0,m1[k]-suave[k])*7+Math.max(0,m2[k]-suave[k])*2.6
 const llano=1-Math.min(1,Math.max(0,(p-.012)/.075))
 agua[k]=Math.round(255*Math.min(1,(.30+Math.min(.55,c)+.55*Math.min(.5,cuneta[k])*calle[k])*llano))
}
const h16=new Int16Array(N*N);for(let k=0;k<N*N;k++)h16[k]=Math.round(H[k]*100)
// Diferencias horizontales y planos separados: comprime a menos de la mitad
const plano=[];for(let a=0;a<4;a++){const p=new Uint8Array(N*N);for(let k=0;k<N*N;k++)p[k]=vis[k*4+a]-(k%N?vis[k*4-4+a]:0);plano.push(p)}
const lo=new Uint8Array(N*N),hi=new Uint8Array(N*N)
for(let k=0;k<N*N;k++){const d=(h16[k]-(k%N?h16[k-1]:0))&65535;lo[k]=d&255;hi[k]=d>>8}
const da=new Uint8Array(N*N);for(let k=0;k<N*N;k++)da[k]=agua[k]-(k%N?agua[k-1]:0)
const alto=new Uint8Array(N*N);for(let k=0;k<N*N;k++)alto[k]=Math.min(255,Math.round(B[k]*4)) // altura edificada, 25 cm
const todo=new Uint8Array(N*N*9);[...plano,lo,hi,da,verde,alto].forEach((p,i)=>todo.set(p,i*N*N))
const z=deflateSync(todo,{level:9});fs.writeFileSync('grafico/mapas.bin',z)
console.log('grafico/mapas.bin',z.length,'bytes ·',((Date.now()-t0)/1000).toFixed(1),'s · edificado',B.filter(v=>v).length,'celdas')
fs.writeFileSync(process.env.VISTA||'/dev/null',Buffer.concat([Buffer.from(vis),Buffer.from(agua),Buffer.from(verde)]))
