// Coches estacionados fijos (0.44). Se dibujan con la flota modelada, instanciados y solo alrededor del punto de vista:
// ocho llamadas de dibujo para toda la villa. No forman parte de la simulación; las plazas E1–E75 siguen siendo suyas.
// Datos: cero/fuente/fijos.mjs y fijos_villa.py, sobre plazas medidas en la ortofoto. Sin matrículas.
import * as T from 'three'
import datos from './fijos44.json'
import {enlace43} from '../vehiculos43/enlace.js'
import {suelo} from '../altimetria.js'
import {cota44} from './ambito44.js'
export const FIJOS=[...datos.muelle,...datos.villa]
const CERCA=34,LEJOS=230
// 0.45 · Los turismos estacionados se reparten entre compacto, berlina, familiar y todocamino; el tamaño de la plaza manda
const MODELOS=['T01','T02','T03','T04','F01'],TURNO=['T01','T02','T04','T03','T01','T03','T02'],AJUSTE={T02:.925,T03:.925,T04:.965}
export function coches44(){
 const flota=enlace43.flota,g=new T.Group();g.name='Coches_estacionados'
 const O=new T.Vector3(),q=new T.Quaternion(),Q=new T.Quaternion(),S=new T.Vector3(),M=new T.Matrix4(),R=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
 // Asiento: la inclinación sale de la rasante bajo las cuatro ruedas
 const lista=FIJOS.map(([x,z,a,m,c,e0],i)=>{const mod=m?'F01':TURNO[(i*5+(i>>3))%7],e=e0*(AJUSTE[mod]??1)
  const s=Math.sin(a),k=Math.cos(a),h=(u,v)=>cota44(x+s*u+k*v,z+k*u-s*v),A=h(1.28,0),B=h(-1.33,0),C=h(0,.74),D=h(0,-.74)
  Z.set(s*2.61,A-B,k*2.61).normalize();X.set(k*1.48,C-D,-s*1.48).normalize();Y.crossVectors(Z,X).normalize();X.crossVectors(Y,Z)
  const y=(A+B+C+D)/4,mat=new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,y+.004,z).scale(S.set(e,e,e));return {x,z,m:mod,c:new T.Color(c),mat,caja:e===e0?mat:mat.clone().scale(new T.Vector3(e0/e,e0/e,e0/e))}
 })
 // Cuerpos para la colisión del jugador: una malla de cajas que la cámara no dibuja
 {const p=[],i=[];for(const o of lista){const n=p.length/3,w=.88,l=o.m==='F01'?2.45:2.0,t=o.m==='F01'?1.9:1.4;for(const y of [.0,t])for(const [a,b] of [[-w,-l],[w,-l],[w,l],[-w,l]]){O.set(a,y,b).applyMatrix4(o.caja);p.push(O.x,O.y,O.z)}
   for(const [a,b,c,d] of [[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])i.push(n+a,n+b,n+c,n+a,n+c,n+d)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(i);const m=new T.Mesh(G,new T.MeshBasicMaterial());m.name='Coches_estacionados_cuerpo';m.layers.disableAll();m.userData.altimetria=true;m.castShadow=false;g.add(m)}
 if(!flota){g.userData.mover=g.userData.encuadre=()=>{};return g}
 const cupo=Object.fromEntries(MODELOS.map(m=>[m,Math.max(1,lista.filter(o=>o.m===m).length)])),mallas={}
 for(const m of MODELOS)for(const n of ['a','b','c'])for(const pieza of ['cuerpo','rueda']){
  const k=`v43${m}${n}_${pieza}`,I=new T.InstancedMesh(flota.formas[k](),flota.material(k),cupo[m]*(pieza==='rueda'?4:1));I.name='Estacionados_'+k;I.count=0;I.castShadow=true;I.receiveShadow=true;I.frustumCulled=false;I.userData.altimetria=true
  I.setColorAt(0,lista[0].c);mallas[m+n+pieza]=I;g.add(I)}
 const ruedas={};for(const m of MODELOS)ruedas[m]=Object.values(flota.ruedas[m]).map(([x,y,z])=>new T.Matrix4().compose(O.set(x,flota.radios[m],z),q.setFromAxisAngle(Y.set(0,1,0),x>0?0:Math.PI),S.set(1,1,1)))
 let ux=1e9,uz=1e9,ur=0,uv=0,cerca=lista,vieja=true
 g.userData.mover=(x,z,radio,v)=>{
  g.visible=v<420;if(!g.visible)return
  const r=Math.min(LEJOS+60,Math.max(110,radio*1.15));if(Math.hypot(x-ux,z-uz)<6&&Math.abs(r-ur)<12)return;ux=x;uz=z;ur=r;uv=v
  cerca=lista.filter(o=>(o.d=Math.hypot(o.x-x,o.z-z))<=r);vieja=true
 }
 // Solo se dibujan los coches del encuadre (con holgura para el giro y las sombras). Se rehace al girar 4° o avanzar 1,5 m.
 const F=new T.Frustum(),V=new T.Matrix4(),D=new T.Vector3(),pd=new T.Vector3(),pp=new T.Vector3(1e9),B=new T.Sphere()
 g.userData.encuadre=cam=>{
  if(!g.visible)return
  cam.getWorldDirection(D);if(!vieja&&D.dot(pd)>.9976&&cam.position.distanceTo(pp)<1.5&&cam.zoom===g.userData.zoom)return
  vieja=false;pd.copy(D);pp.copy(cam.position);g.userData.zoom=cam.zoom;cam.updateMatrixWorld();F.setFromProjectionMatrix(V.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const n={},persp=cam.isPerspectiveCamera;for(const k in mallas)n[k]=0
  for(const o of cerca){
   const d=persp?Math.hypot(o.x-cam.position.x,o.z-cam.position.z):o.d;B.center.setFromMatrixPosition(o.mat);B.radius=persp?7+d*.09:16;if(!F.intersectsSphere(B))continue
   const c=o.m+(persp&&d<11?'a':d<CERCA&&(persp||uv<60)?'b':'c'),A=mallas[c+'cuerpo'],W=mallas[c+'rueda'];A.setMatrixAt(n[c+'cuerpo'],o.mat);A.setColorAt(n[c+'cuerpo']++,o.c)
   if(d<85)for(const w of ruedas[o.m]){W.setMatrixAt(n[c+'rueda'],R.multiplyMatrices(o.mat,w));W.setColorAt(n[c+'rueda']++,o.c)}
  }
  for(const k in mallas){const I=mallas[k];I.count=n[k];I.visible=n[k]>0;if(!n[k])continue;for(const [a,m] of [[I.instanceMatrix,16],[I.instanceColor,3]])if(a){a.clearUpdateRanges();a.addUpdateRange(0,n[k]*m);a.needsUpdate=true}}
 }
 return g
}
