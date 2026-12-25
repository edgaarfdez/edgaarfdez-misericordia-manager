// Carga de los mapas estáticos y rejilla de faroles.
import * as T from 'three'
import {inflateSync} from 'fflate'
import binario from './mapas.bin'
import {U} from './comun.js'
import {farolas38,escaparates38} from '../fachadas35.js'
const N=1024
export let mapas=null
const medio=T.DataUtils.toHalfFloat
export function cargarMapas(){
 if(mapas)return mapas
 const z=inflateSync(binario),n=N*N,vis=new Uint8Array(n*4),sue=new Uint16Array(n*4),h=new Int16Array(n)
 const cero=medio(0),uno=medio(1)
 const u8=Uint16Array.from({length:256},(_,i)=>medio(i/255))
 for(let a=0;a<4;a++){let v=0;for(let k=0;k<n;k++){v=(k%N?v:0)+z[a*n+k]&255;vis[k*4+a]=v}}
 let v=0,w=0
 for(let k=0;k<n;k++){
  if(!(k%N)){v=0;w=0}
  v=v+(z[4*n+k]|z[5*n+k]<<8)&65535;w=w+z[6*n+k]&255
  h[k]=v;sue[k*4]=medio(h[k]/100);sue[k*4+1]=u8[w];sue[k*4+2]=z[7*n+k]?uno:cero;sue[k*4+3]=cero
 }
 const tex=(d,tipo)=>{const t=new T.DataTexture(d,N,N,T.RGBAFormat,tipo);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
 U.vis38.value=tex(vis,T.UnsignedByteType);U.suelo38.value=tex(sue,T.HalfFloatType)
 return mapas={vis,altura:h,cesped:(x,z2)=>{const i=Math.floor((x+640)*.8),j=Math.floor((z2+240)*.8);return i>=0&&j>=0&&i<N&&j<N&&z[7*n+j*N+i]>0},
  // Altura edificada sobre la calle, para que la cámara no entre en los edificios
  edificado:(x,z2)=>{const i=Math.floor((x+640)*.8),j=Math.floor((z2+240)*.8);return i>=0&&j>=0&&i<N&&j<N?z[8*n+j*N+i]/4:0},bytes:n*12}
}
// Focos monumentales: posición, alcance, color y sentido (-1: proyecta hacia arriba). Ver docs-grafico/FUENTES.md
export const focos=[]
const MAX=1024,CEL=160
let version=-1,tl,tc
let vista=-1,desde=0,hecha=-1e9
export function actualizarFaroles(ahora=1e12){
 const v=farolas38.version+focos.length*1e4+escaparates38.version*1e6
 if(v===version)return false
 // Mientras se levantan manzanas llegan luces en cada fotograma: se espera a que paren, y como mucho se rehace la tabla dos veces por segundo
 if(v!==vista){vista=v;desde=ahora}
 if(version!==-1&&version!==undefined&&ahora-desde<160&&ahora-hecha<500)return false
 hecha=ahora
 version=v
 if(!tl){
  tl=new T.DataTexture(new Float32Array(MAX*2*4),MAX,2,T.RGBAFormat,T.FloatType)
  tc=new T.DataTexture(new Float32Array(CEL*CEL*4),CEL,CEL,T.RGBAFormat,T.FloatType)
  U.lamparas38.value=tl;U.celdas38.value=tc
 }
 const a=tl.image.data,c=tc.image.data,lista=[]
 a.fill(0);c.fill(0)
 for(const f of farolas38.values()){
  const k=Math.abs(Math.sin(f.x*12.9898+f.z*78.233)*43758.5453)%1 // tono propio de cada lámpara
  lista.push([f.x,f.y,f.z,17,1*(24+7*k),.60*(24+7*k)*(.94+.16*k),.27*(24+7*k)*(.85+.5*k),1])
 }
 for(const f of focos)lista.push([f.x,f.y,f.z,f.alcance,...f.color,-1])
 for(const f of escaparates38.values()){
  // La luz sale hacia la calle: se elige el lado de la fachada que no está edificado
  const s=mapas.edificado(f.x+f.nx*1.4,f.z+f.nz*1.4)<=mapas.edificado(f.x-f.nx*1.4,f.z-f.nz*1.4)?1:-1,k=Math.abs(Math.sin(f.x*3.1+f.z*5.7)*437.5)%1
  lista.push([f.x+s*f.nx*.45,f.y,f.z+s*f.nz*.45,7.5,4.6,(3.1+.9*k),(1.6+1.7*k),2])
 }
 lista.length=Math.min(lista.length,MAX)
 lista.forEach((l,i)=>{a.set(l.slice(0,4),i*4);a.set(l.slice(4),(MAX+i)*4)})
 const celdas=new Map()
 lista.forEach((l,i)=>{
  const r=l[3],x0=Math.floor((l[0]-r+640)/8),x1=Math.floor((l[0]+r+640)/8),z0=Math.floor((l[2]-r+240)/8),z1=Math.floor((l[2]+r+240)/8)
  for(let z=Math.max(0,z0);z<=Math.min(CEL-1,z1);z++)for(let x=Math.max(0,x0);x<=Math.min(CEL-1,x1);x++){
   const cx=Math.max(x*8-640,Math.min(l[0],x*8-632)),cz=Math.max(z*8-240,Math.min(l[2],z*8-232)),d=Math.hypot(cx-l[0],cz-l[2])
   if(d>=r)continue
   const k=z*CEL+x;(celdas.get(k)??celdas.set(k,[]).get(k)).push([(l[7]<0?-6:l[7]>1?5:0)+Math.hypot(x*8-636-l[0],z*8-236-l[2]),i])
  }
 })
 for(const [k,q] of celdas){q.sort((m,n)=>m[0]-n[0]);q.slice(0,4).forEach(([,i],j)=>{c[k*4+j]=i+1})}
 tl.needsUpdate=tc.needsUpdate=true
 return true
}
export const totalFaroles=()=>farolas38.size
