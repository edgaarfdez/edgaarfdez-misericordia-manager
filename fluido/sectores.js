// Reparto espacial de una malla grande sin reenviar índices a la GPU.
// Antes: cada vez que cambiaba el conjunto de cajas visibles (al girar, al pasar de la cámara al reflejo o a la sombra)
// se recomponía el índice completo y se subían hasta 5 MB. Ahora el índice se ordena una vez por cajas, queda fijo en la GPU
// y cada cámara dibuja solo sus tramos con WEBGL_multi_draw (una sola llamada). Las cajas cercanas van primero: menos
// píxeles tapados que sombrear. La geometría no cambia: ni un triángulo se añade ni se pierde.
import * as T from 'three'
import {compactar} from './compactar.js'
const caja=new T.Box3(),frustum=new T.Frustum(),matriz=new T.Matrix4(),v=new T.Vector3(),rayo=new T.Ray(),inversa=new T.Matrix4()
let pendiente=null                       // tramos que consumirá el próximo drawElements
const instalados=new WeakSet()
export const cuentaSectores={llamadas:0,tramos:0}
// Sustituye drawElements en este contexto: si hay tramos pendientes y coinciden con lo pedido, los dibuja en una orden.
export function instalarTramos(renderer){
 const gl=renderer.getContext();if(instalados.has(gl))return;instalados.add(gl)
 const nativo=gl.drawElements.bind(gl)
 gl.drawElements=(modo,n,tipo,desde)=>{
  const p=pendiente;pendiente=null
  if(!p||p.total!==n||desde!==0)return nativo(modo,n,tipo,desde)
  if(!p.n)return
  cuentaSectores.llamadas++;cuentaSectores.tramos+=p.n
  if(p.n===1)return nativo(modo,p.cuantos[0],tipo,p.inicios[0])
  const ext=gl.getExtension('WEBGL_multi_draw')
  if(ext)ext.multiDrawElementsWEBGL(modo,p.cuantos,0,tipo,p.inicios,0,p.n)
  else for(let i=0;i<p.n;i++)nativo(modo,p.cuantos[i],tipo,p.inicios[i])
 }
}
export function sectorizar(m,size=52){
 const g=m.geometry,p=g.attributes.position,viejo=g.index,N=viejo?viejo.count:p.count,nt=N/3|0,mapa=new Map(),de=new Uint32Array(nt)
 const A=p.array,at=viejo?viejo.array:null,L=[]
 for(let t=0;t<nt;t++){
  const i=3*(at?at[t*3]:t*3),k=Math.floor(A[i]/size)+1024*Math.floor(A[i+2]/size)
  let s=mapa.get(k)
  if(!s){mapa.set(k,s={n:0,x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9,k});L.push(s)}
  de[t]=s.id??=L.length-1;s.n++
  for(let j=0;j<3;j++){const q=3*(at?at[t*3+j]:t*3+j),x=A[q],y=A[q+1],z=A[q+2]
   if(x<s.x0)s.x0=x;if(x>s.x1)s.x1=x;if(y<s.y0)s.y0=y;if(y>s.y1)s.y1=y;if(z<s.z0)s.z0=z;if(z>s.z1)s.z1=z}
 }
 const margen=m.name==='Landro'?1.2:0,orden=[...L].sort((a,b)=>a.k-b.k);let o=0
 for(const s of orden){s.inicio=s.cursor=o;s.cuenta=s.n*3;o+=s.n*3;s.bounds=new T.Box3(new T.Vector3(s.x0-margen,s.y0-margen,s.z0-margen),new T.Vector3(s.x1+margen,s.y1+margen,s.z1+margen))}
 const total=p.count,I=total<65536?new Uint16Array(N):new Uint32Array(N)
 for(let t=0;t<nt;t++){const s=L[de[t]];for(let j=0;j<3;j++)I[s.cursor++]=at?at[t*3+j]:t*3+j}
 const K=orden.length
 for(const s of L)for(const k of ['n','x0','y0','z0','x1','y1','z1','cursor','k','id'])delete s[k]
 g.setIndex(new T.BufferAttribute(I,1));compactar(g)
 const B=g.index.array.BYTES_PER_ELEMENT
 m.userData.sectores=orden             // [{bounds,inicio,cuenta}]: colisión a escala humana y selección por rayo
 const lista={inicios:new Int32Array(K),cuantos:new Int32Array(K),n:0,total:0},dist=new Float32Array(K),turno=new Uint16Array(K)
 function elegir(camara,cerca){
  matriz.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse).multiply(m.matrixWorld);frustum.setFromProjectionMatrix(matriz)
  let n=0
  if(cerca)v.setFromMatrixPosition(camara.matrixWorld)
  for(let i=0;i<K;i++){
   const b=orden[i].bounds;if(!frustum.intersectsBox(b))continue
   if(!cerca){turno[n++]=i;continue}
   const d=b.distanceToPoint(v);let j=n++
   while(j>0&&dist[j-1]>d){dist[j]=dist[j-1];turno[j]=turno[j-1];j--}
   dist[j]=d;turno[j]=i
  }
  let k=-1,fin=-1,suma=0
  for(let i=0;i<n;i++){const s=orden[turno[i]];suma+=s.cuenta
   if(s.inicio===fin)lista.cuantos[k]+=s.cuenta;else{k++;lista.inicios[k]=s.inicio*B;lista.cuantos[k]=s.cuenta}
   fin=s.inicio+s.cuenta}
  lista.n=k+1;lista.total=suma;g.setDrawRange(0,suma);pendiente=lista
 }
 m.onBeforeRender=(r,scene,camara)=>elegir(camara,camara.isPerspectiveCamera)
 m.onBeforeShadow=(r,o,camara,luz)=>elegir(luz,false)
 // Selección: solo las cajas que corta el rayo, dibujadas o no
 m.raycast=(caster,golpes)=>{
  inversa.copy(m.matrixWorld).invert();rayo.copy(caster.ray).applyMatrix4(inversa)
  const {start,count}=g.drawRange
  for(const s of orden)if(rayo.intersectsBox(s.bounds)){g.setDrawRange(s.inicio,s.cuenta);T.Mesh.prototype.raycast.call(m,caster,golpes)}
  g.setDrawRange(start,count)
 }
 return m
}
