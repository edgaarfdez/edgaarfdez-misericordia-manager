// Reparto espacial de una malla grande sin reenviar índices a la GPU.
// Antes: cada vez que cambiaba el conjunto de cajas visibles (al girar, al pasar de la cámara al reflejo o a la sombra)
// se recomponía el índice completo y se subían hasta 5 MB. Ahora el índice se ordena una vez por cajas, queda fijo en la GPU
// y cada cámara dibuja solo sus tramos con WEBGL_multi_draw (una sola llamada). Las cajas cercanas van primero: menos
// píxeles tapados que sombrear. La geometría no cambia: ni un triángulo se añade ni se pierde.
import * as T from 'three'
import {compactarPorPasos} from './compactar.js'
const caja=new T.Box3(),frustum=new T.Frustum(),matriz=new T.Matrix4(),v=new T.Vector3(),rayo=new T.Ray(),inversa=new T.Matrix4()
const offsets=new Uint8Array(24),PL=new Float64Array(24),CUBO=new Uint32Array(34)
let pendiente=null                       // tramos que consumirá el próximo drawElements
const instalados=new WeakSet()
export const cuentaSectores={llamadas:0,tramos:0}
// Sustituye drawElements en este contexto: si hay tramos pendientes y coinciden con lo pedido, los dibuja en una orden.
export function instalarTramos(renderer){
 const gl=renderer.getContext();if(instalados.has(gl))return;instalados.add(gl)
 let ext=gl.getExtension('WEBGL_multi_draw')
 gl.canvas?.addEventListener?.('webglcontextrestored',()=>{ext=gl.getExtension('WEBGL_multi_draw')})
 const nativo=gl.drawElements.bind(gl)
 gl.drawElements=(modo,n,tipo,desde)=>{
  const p=pendiente;pendiente=null
  if(!p||p.total!==n||desde!==0)return nativo(modo,n,tipo,desde)
  if(!p.n)return
  cuentaSectores.llamadas++;cuentaSectores.tramos+=p.n
  if(p.n===1)return nativo(modo,p.cuantos[0],tipo,p.inicios[0])

  if(ext)ext.multiDrawElementsWEBGL(modo,p.cuantos,0,tipo,p.inicios,0,p.n)
  else for(let i=0;i<p.n;i++)nativo(modo,p.cuantos[i],tipo,p.inicios[i])
 }
}
export function sectorizar(m,size=52){for(const _ of sectorizarPorPasos(m,size));return m}
const TROZO=16000
export function* sectorizarPorPasos(m,size=52){
 const g=m.geometry,p=g.attributes.position,viejo=g.index,N=viejo?viejo.count:p.count,nt=N/3|0,L=[]
 const o={A:p.array,at:viejo?viejo.array:null,mapa:new Map(),de:new Uint32Array(nt),L,size}
 for(let t=0;t<nt;t+=TROZO){repartir(o,t,Math.min(nt,t+TROZO));yield}
 const margen=m.name==='Landro'?1.2:0,orden=[...L].sort((a,b)=>a.k-b.k);let c=0
 for(const s of orden){s.inicio=s.cursor=c;s.cuenta=s.n*3;c+=s.n*3;s.bounds=new T.Box3(new T.Vector3(s.x0-margen,s.y0-margen,s.z0-margen),new T.Vector3(s.x1+margen,s.y1+margen,s.z1+margen))}
 o.I=p.count<65536?new Uint16Array(N):new Uint32Array(N)
 for(let t=0;t<nt;t+=TROZO){ordenar(o,t,Math.min(nt,t+TROZO));yield}
 // Objetos compactos de forma estable. No conservar los cursores de construcción.
 for(let i=0;i<orden.length;i++){
  const {bounds,inicio,cuenta}=orden[i]
  orden[i]={bounds,inicio,cuenta}
 }
 g.setIndex(new T.BufferAttribute(o.I,1));yield* compactarPorPasos(g)
 // Las cajas ya contienen los extremos de todos los vértices compactados.
 // Reutilizarlas evita dos barridos de posiciones (esfera y primer censo).
 if(!viejo&&nt&&N===3*nt&&!margen&&!p.normalized&&p.itemSize===3&&!p.isInterleavedBufferAttribute&&!g.morphAttributes.position){
  const box=new T.Box3()
  for(const s of orden)box.union(s.bounds)
  g.boundingBox=box
  if(!g.boundingSphere){
   const centro=box.getCenter(new T.Vector3()),a=g.attributes.position.array
   let r2=0
   for(let i=0;i<a.length;i+=3*TROZO){
    r2=radio2(a,i,Math.min(i+3*TROZO,a.length),centro,r2);yield
   }
   g.boundingSphere=new T.Sphere(centro,Math.sqrt(r2))
  }
 }else if(!g.boundingSphere){g.computeBoundingSphere();yield}
 preparar(m,g,p,orden)
}
function radio2(a,desde,hasta,c,r){
 for(let i=desde;i<hasta;i+=3){
  const x=a[i]-c.x,y=a[i+1]-c.y,z=a[i+2]-c.z
  r=Math.max(r,x*x+y*y+z*z)
 }
 return r
}
function repartir({A,at,mapa,de,L,size},desde,hasta){
 for(let t=desde;t<hasta;t++){
  const i=3*(at?at[t*3]:t*3),k=Math.floor(A[i]/size)+1024*Math.floor(A[i+2]/size)
  let s=mapa.get(k)
  if(!s){s={n:0,x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9,k,id:L.length,cursor:0};mapa.set(k,s);L.push(s)}
  de[t]=s.id;s.n++
  for(let j=0;j<3;j++){const q=3*(at?at[t*3+j]:t*3+j),x=A[q],y=A[q+1],z=A[q+2]
   if(x<s.x0)s.x0=x;if(x>s.x1)s.x1=x;if(y<s.y0)s.y0=y;if(y>s.y1)s.y1=y;if(z<s.z0)s.z0=z;if(z>s.z1)s.z1=z}
 }
}
function ordenar({at,de,L,I},desde,hasta){for(let t=desde;t<hasta;t++){const s=L[de[t]];for(let j=0;j<3;j++)I[s.cursor++]=at?at[t*3+j]:t*3+j}}
function preparar(m,g,p,orden){
 const K=orden.length
 const B=g.index.array.BYTES_PER_ELEMENT
 m.userData.sectores=orden             // [{bounds,inicio,cuenta}]: colisión a escala humana y selección por rayo
 const F=new Float32Array(K*6);orden.forEach(({bounds:{min:a,max:b}},i)=>F.set([a.x,a.y,a.z,b.x,b.y,b.z],i*6))
 const lista={inicios:new Int32Array(K),cuantos:new Int32Array(K),n:0,total:0},dist=new Uint8Array(K),prof=new Float32Array(K),crudo=new Uint16Array(K),turno=new Uint16Array(K)
 // Por malla, la selección depende solo de la matriz combinada y del orden de dibujo.
 const anterior=new T.Matrix4()
 let ultimoOrden=null
 function elegir(camara,cerca){
  matriz.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse).multiply(m.matrixWorld)
  if(cerca===ultimoOrden&&matriz.equals(anterior)){
   g.setDrawRange(0,lista.total);pendiente=lista;return
  }
  anterior.copy(matriz);ultimoOrden=cerca
  frustum.setFromProjectionMatrix(matriz)
  let n=0
  // De cerca a lejos: por distancia en perspectiva y por profundidad en isométrica, en 32 tandas
  let ux=0,uy=0,uz=0,base=0,paso=.125
  if(cerca){v.setFromMatrixPosition(camara.matrixWorld)
   if(!camara.isPerspectiveCamera){const e=camara.matrixWorld.elements;ux=-e[8];uy=-e[9];uz=-e[10];base=1e9;let tope=-1e9
    for(let i=0,o=0;i<K;i++,o+=6){const d=(ux>0?F[o]:F[o+3])*ux+(uy>0?F[o+1]:F[o+4])*uy+(uz>0?F[o+2]:F[o+5])*uz;prof[i]=d;if(d<base)base=d;if(d>tope)tope=d}
    paso=31.9/Math.max(1,tope-base)}}
  for(let q=0;q<6;q++){const {normal:u,constant:c}=frustum.planes[q];PL[q*4]=u.x;PL[q*4+1]=u.y;PL[q*4+2]=u.z;PL[q*4+3]=c
   offsets[q*4]=u.x>0?3:0;offsets[q*4+1]=u.y>0?4:1;offsets[q*4+2]=u.z>0?5:2
  }
  if(cerca)CUBO.fill(0)
  fuera:for(let i=0,o=0;i<K;i++,o+=6){
   for(let q=0;q<24;q+=4)if(PL[q]*F[o+offsets[q]]+PL[q+1]*F[o+offsets[q+1]]+PL[q+2]*F[o+offsets[q+2]]+PL[q+3]<0)continue fuera
   if(!cerca){turno[n++]=i;continue}
   let d
   if(ux||uy||uz)d=(prof[i]-base)*paso|0
   else{const x=Math.max(F[o]-v.x,0,v.x-F[o+3]),z=Math.max(F[o+2]-v.z,0,v.z-F[o+5]);d=Math.min(31,Math.sqrt(x*x+z*z)*.125|0)}   // anillos de 8 m
   dist[n]=d;crudo[n++]=i;CUBO[d+1]++
  }
  if(cerca){for(let i=1;i<33;i++)CUBO[i]+=CUBO[i-1];for(let i=0;i<n;i++)turno[CUBO[dist[i]]++]=crudo[i]}
  let k=-1,fin=-1,suma=0
  for(let i=0;i<n;i++){const s=orden[turno[i]];suma+=s.cuenta
   if(s.inicio===fin)lista.cuantos[k]+=s.cuenta;else{k++;lista.inicios[k]=s.inicio*B;lista.cuantos[k]=s.cuenta}
   fin=s.inicio+s.cuenta}
  lista.n=k+1;lista.total=suma;g.setDrawRange(0,suma);pendiente=lista
 }
 m.onBeforeRender=(r,scene,camara)=>elegir(camara,true)
 m.onBeforeShadow=(r,o,camara,luz)=>elegir(luz,false)
 // Selección: solo las cajas que corta el rayo, dibujadas o no
 m.raycast=(caster,golpes)=>{
  inversa.copy(m.matrixWorld).invert();rayo.copy(caster.ray).applyMatrix4(inversa)
  const {start,count}=g.drawRange
  for(const s of orden)if(rayo.intersectsBox(s.bounds)){g.setDrawRange(s.inicio,s.cuenta);T.Mesh.prototype.raycast.call(m,caster,golpes)}
  g.setDrawRange(start,count)
 }
}
