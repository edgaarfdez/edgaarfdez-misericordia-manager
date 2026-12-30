// Corte de geometría por cajas. Sirve para abrir el hueco del cancel, separar una hoja y quitar el terreno bajo la nave.
import * as T from 'three'
// Polígono (lista de vértices con atributos) contra un semiespacio eje·s ≤ d·s → [dentro, fuera]
function partir(pol,eje,s,d){
 const A=[],B=[],f=v=>(v[eje]-d)*s
 for(let i=0;i<pol.length;i++){
  const p=pol[i],q=pol[(i+1)%pol.length],a=f(p),b=f(q)
  if(a<=0)A.push(p);if(a>=0)B.push(p)
  if(a*b<0){const t=a/(a-b),m=p.map((v,k)=>v+(q[k]-v)*t);A.push(m);B.push(m)}
 }
 return [A.length>2?A:null,B.length>2?B:null]
}
/** Separa los triángulos de una malla respecto a una caja [x0,y0,z0,x1,y1,z1] en coordenadas de «marco».
 *  Los triángulos afectados se anulan en la malla original. Devuelve {dentro,fuera} como geometrías sueltas en ese marco (o null). */
export function cortar(malla,caja,{marco=null,filtro=null}={}){
 const g=malla.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count
 const M=marco?new T.Matrix4().copy(marco).invert().multiply(malla.matrixWorld):malla.matrixWorld,N=new T.Matrix3().getNormalMatrix(M)
 const nombres=Object.keys(g.attributes),v=new T.Vector3(),[x0,y0,z0,x1,y1,z1]=caja
 const planos=[[0,1,x1],[0,-1,x0],[1,1,y1],[1,-1,y0],[2,1,z1],[2,-1,z0]].filter(p=>Number.isFinite(p[2]))
 const dentro=[],fuera=[];let toca=0
 const lee=i=>{
  v.fromBufferAttribute(P,i).applyMatrix4(M);const o=[v.x,v.y,v.z]
  for(const k of nombres){if(k==='position')continue;const a=g.attributes[k];if(k==='normal'){v.fromBufferAttribute(a,i).applyMatrix3(N).normalize();o.push(v.x,v.y,v.z)}else for(let c=0;c<a.itemSize;c++)o.push(a.getComponent(i,c))}
  return o}
 const pos=i=>v.fromBufferAttribute(P,i).applyMatrix4(M)
 for(let t=0;t<n;t+=3){
  const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2
  if(a===b&&b===c)continue
  let p=pos(a);const ax=p.x,ay=p.y,az=p.z;p=pos(b);const bx=p.x,by=p.y,bz=p.z;p=pos(c);const cx=p.x,cy=p.y,cz=p.z
  if(Math.max(ax,bx,cx)<=x0||Math.min(ax,bx,cx)>=x1||Math.max(ay,by,cy)<=y0||Math.min(ay,by,cy)>=y1||Math.max(az,bz,cz)<=z0||Math.min(az,bz,cz)>=z1)continue
  if(filtro&&!filtro([ax,ay,az,bx,by,bz,cx,cy,cz]))continue
  let resto=[lee(a),lee(b),lee(c)];const tr=[]
  for(const [e,s,d] of planos){const [d1,f1]=partir(resto,e,s,d);if(f1)tr.push(f1);resto=d1;if(!resto)break}
  if(!resto)continue                                  // solo rozaba la caja
  dentro.push(resto);fuera.push(...tr);toca++
  if(I){I.setX(t+1,a);I.setX(t+2,a)}else{for(const j of [b,c])P.setXYZ(j,P.getX(a),P.getY(a),P.getZ(a))}
 }
 if(toca){if(I)I.needsUpdate=true;else P.needsUpdate=true}
 const arma=pols=>{
  const datos=[];for(const p of pols)for(let i=2;i<p.length;i++)datos.push(p[0],p[i-1],p[i]);if(!datos.length)return null
  const o=new T.BufferGeometry();let k=3;o.setAttribute('position',new T.Float32BufferAttribute(datos.flatMap(d=>d.slice(0,3)),3))
  for(const m of nombres){if(m==='position')continue;const s=g.attributes[m].itemSize;o.setAttribute(m,new T.Float32BufferAttribute(datos.flatMap(d=>d.slice(k,k+s)),s));k+=s}
  return o}
 return {dentro:arma(dentro),fuera:arma(fuera),triangulos:toca}
}
/** Abre un hueco vertical en todo lo que hay de suelo bajo un edificio. Devuelve cuántas mallas se han cortado. */
export function abrirSuelo(scene,[x0,z0,x1,z1],y0,y1,omite=()=>false){
 const caja=new T.Box3(),zona=new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1)),cortadas=[]
 scene.updateMatrixWorld(true)
 const L=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry?.attributes.position&&!omite(o))L.push(o)})
 for(const o of L){
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  if(!caja.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(zona))continue
  const r=cortar(o,[x0,y0,z0,x1,y1,z1]);if(!r.triangulos)continue
  cortadas.push(o)
  if(r.fuera){const m=new T.Mesh(r.fuera,o.material);m.name=(o.name||'suelo')+'_borde45';Object.assign(m,{castShadow:o.castShadow,receiveShadow:o.receiveShadow,renderOrder:o.renderOrder});m.userData={...o.userData,sectores:undefined};m.matrixAutoUpdate=false
   const p=o.parent??scene;m.matrix.copy(p.matrixWorld).invert();p.add(m);m.updateMatrixWorld(true)}
 }
 return cortadas
}
