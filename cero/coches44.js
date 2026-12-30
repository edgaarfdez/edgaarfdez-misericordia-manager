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
export function coches44(){
 const flota=enlace43.flota,g=new T.Group();g.name='Coches_estacionados'
 const O=new T.Vector3(),q=new T.Quaternion(),Q=new T.Quaternion(),S=new T.Vector3(),M=new T.Matrix4(),R=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
 // Asiento: la inclinación sale de la rasante bajo las cuatro ruedas
 const lista=FIJOS.map(([x,z,a,m,c,e])=>{
  const s=Math.sin(a),k=Math.cos(a),h=(u,v)=>cota44(x+s*u+k*v,z+k*u-s*v),A=h(1.28,0),B=h(-1.33,0),C=h(0,.74),D=h(0,-.74)
  Z.set(s*2.61,A-B,k*2.61).normalize();X.set(k*1.48,C-D,-s*1.48).normalize();Y.crossVectors(Z,X).normalize();X.crossVectors(Y,Z)
  const y=(A+B+C+D)/4,mat=new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,y+.004,z).scale(S.set(e,e,e));return {x,z,m:m?'F01':'T01',c:new T.Color(c),mat}
 })
 // Cuerpos para la colisión del jugador: una malla de cajas que la cámara no dibuja
 {const p=[],i=[];for(const o of lista){const n=p.length/3,w=.88,l=o.m==='F01'?2.45:2.0,t=o.m==='F01'?1.9:1.4;for(const y of [.0,t])for(const [a,b] of [[-w,-l],[w,-l],[w,l],[-w,l]]){O.set(a,y,b).applyMatrix4(o.mat);p.push(O.x,O.y,O.z)}
   for(const [a,b,c,d] of [[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])i.push(n+a,n+b,n+c,n+a,n+c,n+d)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(i);const m=new T.Mesh(G,new T.MeshBasicMaterial());m.name='Coches_estacionados_cuerpo';m.layers.disableAll();m.userData.altimetria=true;m.castShadow=false;g.add(m)}
 if(!flota){g.userData.mover=()=>{};return g}
 const cupo={T01:lista.filter(o=>o.m==='T01').length,F01:lista.filter(o=>o.m==='F01').length},mallas={}
 for(const m of ['T01','F01'])for(const n of ['b','c'])for(const pieza of ['cuerpo','rueda']){
  const k=`v43${m}${n}_${pieza}`,I=new T.InstancedMesh(flota.formas[k](),flota.material(k),cupo[m]*(pieza==='rueda'?4:1));I.name='Estacionados_'+k;I.count=0;I.castShadow=true;I.receiveShadow=true;I.frustumCulled=false;I.userData.altimetria=true
  I.setColorAt(0,lista[0].c);mallas[m+n+pieza]=I;g.add(I)}
 const ruedas={};for(const m of ['T01','F01'])ruedas[m]=Object.values(flota.ruedas[m]).map(([x,y,z])=>new T.Matrix4().compose(O.set(x,flota.radios[m],z),q.setFromAxisAngle(Y.set(0,1,0),x>0?0:Math.PI),S.set(1,1,1)))
 let ux=1e9,uz=1e9,ur=0
 g.userData.mover=(x,z,radio,v)=>{
  g.visible=v<420;if(!g.visible)return
  const r=Math.min(LEJOS+60,Math.max(110,radio*1.15));if(Math.hypot(x-ux,z-uz)<6&&Math.abs(r-ur)<12)return;ux=x;uz=z;ur=r
  const n={};for(const k in mallas)n[k]=0
  for(const o of lista){const d=Math.hypot(o.x-x,o.z-z);if(d>r)continue;const c=o.m+(d<CERCA&&v<60?'b':'c'),A=mallas[c+'cuerpo'],B=mallas[c+'rueda'];A.setMatrixAt(n[c+'cuerpo'],o.mat);A.setColorAt(n[c+'cuerpo']++,o.c);for(const w of ruedas[o.m]){B.setMatrixAt(n[c+'rueda'],R.multiplyMatrices(o.mat,w));B.setColorAt(n[c+'rueda']++,o.c)}}
  for(const k in mallas){const I=mallas[k];I.count=n[k];I.visible=n[k]>0;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}
 }
 return g
}
