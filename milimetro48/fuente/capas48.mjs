// Plano de la superficie que se pisa: qué material queda arriba en cada casilla de 0,5 m.
//   node milimetro48/fuente/capas48.mjs juego.html /tmp/capas48.bin   → 1920 × 2080 bytes, origen (-480, -130)
import fs from 'node:fs'
import {abrir} from '../../audit/fluido/arnes.mjs'
const {b,p}=await abrir(process.argv[2],{hash:'captura',q:'medium'});await p.evaluate('__gl.mudo=true;__gl.mip=true');await p.evaluate('__estado().week=1');await p.aPie()
const r=await p.evaluate(()=>{const c=__cap,T=c.T,X0=-480,Z0=-130,N=1920,M=2080,R=.5
 let n=0;do{c.wake();pintar(1);n++}while((c.city.pendiente||n<60)&&n<900)
 const A=new Float32Array(N*M).fill(-99),K=new Uint8Array(N*M).fill(255),lim=new Float32Array(N*M);for(let v=0;v<M;v++)for(let u=0;u<N;u++)lim[v*N+u]=c.suelo(X0+(u+.5)*R,Z0+(v+.5)*R)+1.6
 const a=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3(),mallas=[]
 c.scene.traverse(o=>{const g=o.geometry,q=g?.attributes.capa38;if(!o.isMesh||!q||o.isInstancedMesh)return
  const P=g.attributes.position,I=g.index,n=I?I.count:P.count;mallas.push(o.name+':'+n/3)
  for(let k=0;k<n;k+=3){const i0=I?I.getX(k):k,i1=I?I.getX(k+1):k+1,i2=I?I.getX(k+2):k+2;a.fromBufferAttribute(P,i0).applyMatrix4(o.matrixWorld);d.fromBufferAttribute(P,i1).applyMatrix4(o.matrixWorld);e.fromBufferAttribute(P,i2).applyMatrix4(o.matrixWorld)
   const D=(d.x-a.x)*(e.z-a.z)-(d.z-a.z)*(e.x-a.x);if(Math.abs(D)<1e-5)continue
   const xa=Math.min(a.x,d.x,e.x),xb=Math.max(a.x,d.x,e.x),za=Math.min(a.z,d.z,e.z),zb=Math.max(a.z,d.z,e.z)
   for(let v=Math.max(0,Math.ceil((za-Z0)/R-.5));v<M&&Z0+(v+.5)*R<=zb;v++)for(let u=Math.max(0,Math.ceil((xa-X0)/R-.5));u<N&&X0+(u+.5)*R<=xb;u++){const x=X0+(u+.5)*R,z=Z0+(v+.5)*R,s=((x-a.x)*(e.z-a.z)-(z-a.z)*(e.x-a.x))/D,t=((d.x-a.x)*(z-a.z)-(d.z-a.z)*(x-a.x))/D;if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;const y=a.y+(d.y-a.y)*s+(e.y-a.y)*t,w=v*N+u;if(y>A[w]&&y<lim[w]){A[w]=y;K[w]=q.getX(i0)}}}})
 let s='';for(let i=0;i<K.length;i+=8192)s+=String.fromCharCode(...K.subarray(i,i+8192));return [btoa(s),mallas.length]})
fs.writeFileSync(process.argv[3],Buffer.from(r[0],'base64'));console.log('mallas',r[1]);await b.close()
