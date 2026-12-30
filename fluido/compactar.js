// Compacta una malla del territorio ya vestida: une los vértices que comparten posición, normal, color, material y UV
// (los dos triángulos de cada paño repetían dos de sus seis vértices) y guarda normales y colores en 16 bits.
// Misma forma y mismo color: error máximo 1/32767 en color y 0,002° en normal. Las posiciones y las UV no se tocan.
import * as T from 'three'
const VENTANA=12
export const ahorro={antes:0,despues:0}
// Generador: cede el turno cada TROZO índices para poder repartirse entre fotogramas. Los bucles calientes son funciones normales.
const TROZO=24000
export function* compactarPorPasos(g){
 const {position:p,normal:n,color:c,capa38:k,uv38:u,acabado35:a}=g.attributes,ix=g.index
 if(typeof WebGL2RenderingContext==='undefined'||!ix||!n||!c||!k||!u||!a||Object.keys(g.attributes).length!==6||p.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute)return
 const o={P:p.array,N:n.array,C:c.array,K:new Uint32Array(k.array.buffer,k.array.byteOffset,k.count),V:u.array,A:new Uint16Array(a.array.buffer,a.array.byteOffset,a.count),R:a.array,I:ix.array,m:0,z:0,anillo:new Uint32Array(VENTANA).fill(0xffffffff)}
 const t=o.I.length;o.de=new Uint32Array(t);o.J=t<65536?new Uint16Array(t):new Uint32Array(t)
 for(let i=0;i<t;i+=TROZO){unir(o,i,Math.min(t,i+TROZO));yield}
 const m=o.m;o.X=new Float32Array(m*3);o.Q=new Int16Array(m*8);o.W=new Uint8Array(m*4);o.B=new Uint32Array(m);o.U=new Float32Array(m*2)
 for(let i=0;i<m;i+=TROZO){copiar(o,i,Math.min(m,i+TROZO));yield}
 ahorro.antes+=p.count*50+t*4;ahorro.despues+=m*44+t*(m<65536?2:4)
 const nc=new T.InterleavedBuffer(o.Q,8),ac=new T.InterleavedBuffer(o.W,4)
 g.setAttribute('position',new T.BufferAttribute(o.X,3))
 g.setAttribute('normal',new T.InterleavedBufferAttribute(nc,3,0,true));g.setAttribute('color',new T.InterleavedBufferAttribute(nc,3,4,true))
 g.setAttribute('acabado35',new T.InterleavedBufferAttribute(ac,2,0));g.setAttribute('capa38',new T.BufferAttribute(new Uint8Array(o.B.buffer),4));g.setAttribute('uv38',new T.BufferAttribute(o.U,2))
 g.setIndex(new T.BufferAttribute(m<65536&&o.J.BYTES_PER_ELEMENT===4?Uint16Array.from(o.J):o.J,1))
}
function unir(o,desde,hasta){
 const {P,N,C,K,V,A,I,de,J,anillo}=o;let {m,z}=o
 for(let i=desde;i<hasta;i++){
  const q=I[i],q3=q*3;let e=-1
  for(let w=0;w<VENTANA;w++){
   const r=anillo[w];if(r>=m)continue;const s=de[r],s3=s*3
   if(P[s3]!==P[q3]||P[s3+2]!==P[q3+2]||P[s3+1]!==P[q3+1]||K[s]!==K[q]||A[s]!==A[q]||C[s3]!==C[q3]||C[s3+1]!==C[q3+1]||C[s3+2]!==C[q3+2]||V[s*2]!==V[q*2]||V[s*2+1]!==V[q*2+1])continue
   if(Math.abs(N[s3]-N[q3])+Math.abs(N[s3+1]-N[q3+1])+Math.abs(N[s3+2]-N[q3+2])>6e-5)continue
   e=r;break
  }
  if(e<0){e=m;de[m]=q;anillo[z]=m++;z=(z+1)%VENTANA}
  J[i]=e
 }
 o.m=m;o.z=z
}
const s16=v=>{v=v>1?32767:v<-1?-32767:v*32767;return v<0?v-.5|0:v+.5|0}
function copiar({P,N,C,K,V,R,de,X,Q,W,B,U},desde,hasta){
 for(let i=desde;i<hasta;i++){const q=de[i],q3=q*3,o=i*8
  X[i*3]=P[q3];X[i*3+1]=P[q3+1];X[i*3+2]=P[q3+2];Q[o]=s16(N[q3]);Q[o+1]=s16(N[q3+1]);Q[o+2]=s16(N[q3+2]);Q[o+4]=s16(C[q3]);Q[o+5]=s16(C[q3+1]);Q[o+6]=s16(C[q3+2])
  W[i*4]=R[q*2];W[i*4+1]=R[q*2+1];B[i]=K[q];U[i*2]=V[q*2];U[i*2+1]=V[q*2+1]}
}
export function compactar(g){for(const _ of compactarPorPasos(g));return g}
