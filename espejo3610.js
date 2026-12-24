import * as T from 'three'
// 0.38: reflejo plano de la ría. Vale para la cámara isométrica y para la de perspectiva, en rango dinámico alto.
// El recorte bajo el agua usa un plano cercano oblicuo, sin planos de recorte globales: no recompila materiales.
export const reflejo={mapaRia:{value:null},matRia:{value:new T.Matrix4()},pesoRia:{value:0}}
const orto=new T.OrthographicCamera(),persp=new T.PerspectiveCamera(),dir=new T.Vector3(),ojo=new T.Vector3(),plano=new T.Plane(),q=new T.Vector4(),pc=new T.Vector4()
const LADO=[0,384,640,1024],PAUSA=[0,260,110,40]
let buffer,last=-Infinity
const fijos=new Map()   // nombre → objeto: recorrer la escena entera en cada fotograma no aporta nada
function busca(scene,k){let o=fijos.get(k);if(!o||!enEscena(o,scene)){o=scene.getObjectByName(k);if(o)fijos.set(k,o)}return o}
const enEscena=(o,s)=>{while(o&&o!==s)o=o.parent;return !!o}
// ¿Hay ría en pantalla? Se proyecta una muestra de vértices de la lámina: fuera de ella no se paga el reflejo.
const muestra=new WeakMap(),pv=new T.Matrix4(),pt=new T.Vector4()
function enPantalla(agua,camera,altura){
 let m=muestra.get(agua)
 if(!m){
  const v=[];agua.updateWorldMatrix(true,true)
  agua.traverse(o=>{const p=o.geometry?.attributes.position;if(!p||!o.isMesh)return;const paso=Math.max(1,Math.floor(p.count/900)),a=new T.Vector3();for(let i=0;i<p.count;i+=paso){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);v.push(a.x,a.z)}})
  muestra.set(agua,m=v)
 }
 pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 for(let i=0;i<m.length;i+=2){pt.set(m[i],altura,m[i+1],1).applyMatrix4(pv);if(pt.w>0&&Math.abs(pt.x)<pt.w*1.25&&Math.abs(pt.y)<pt.w*1.25&&pt.z<pt.w)return true}
 return false
}
export function espejo(renderer,scene,camera,altura,level,t,intensidad){
 reflejo.pesoRia.value=0
 if(level<1||!intensidad)return
 const agua=busca(scene,'Landro')
 if(!agua?.visible)return
 camera.getWorldDirection(dir)
 if(dir.y<-.02){
  const centro=dir.clone().multiplyScalar((altura-camera.position.y)/dir.y).add(camera.position),r=camera.isOrthographicCamera?camera.right:260
  if(centro.z<60-r||centro.z>520+r||centro.x>120+r)return
 }else if(camera.position.z<-160||camera.position.z>640)return
 if(!enPantalla(agua,camera,altura))return
 const n=Math.min(3,level),w=LADO[n],asp=camera.isOrthographicCamera?camera.top/camera.right:1/camera.aspect,h=Math.max(96,Math.round(w*asp))
 if(!buffer)buffer=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:0})
 if(buffer.width!==w||buffer.height!==h){buffer.setSize(w,h);last=-Infinity}
 if(t-last>=PAUSA[n]||t<last){
  const cam=camera.isOrthographicCamera?orto:persp
  cam.copy(camera,false)
  cam.position.y=2*altura-camera.position.y
  dir.y*=-1
  cam.up.set(0,1,0).applyQuaternion(camera.quaternion);cam.up.y*=-1
  cam.lookAt(ojo.copy(dir).add(cam.position));cam.updateMatrixWorld()
  cam.projectionMatrix.copy(camera.projectionMatrix)
  reflejo.matRia.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  // Plano cercano oblicuo sobre la lámina de agua
  plano.setComponents(0,1,0,-(altura+.02)).applyMatrix4(cam.matrixWorldInverse)
  const e=cam.projectionMatrix.elements
  pc.set(plano.normal.x,plano.normal.y,plano.normal.z,plano.constant)
  q.set(Math.sign(pc.x),Math.sign(pc.y),1,1).applyMatrix4(cam.projectionMatrix.clone().invert())
  pc.multiplyScalar(2/pc.dot(q))
  e[2]=pc.x-e[3];e[6]=pc.y-e[7];e[10]=pc.z-e[11];e[14]=pc.w-e[15]
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  const target=renderer.getRenderTarget(),fondo=scene.background,sombra=renderer.shadowMap.needsUpdate,alfa=renderer.getClearAlpha(),color=renderer.getClearColor(new T.Color())
  const ocultos=['Landro','Lluvia','Cielo'].map(k=>busca(scene,k)).filter(o=>o?.visible)
  try{
   for(const o of ocultos)o.visible=false
   scene.background=null;renderer.setClearColor(0,0)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(buffer);renderer.clear()
   renderer.render(scene,cam)
   last=t
  }finally{
   renderer.setRenderTarget(target);scene.background=fondo;renderer.setClearColor(color,alfa)
   renderer.shadowMap.needsUpdate=sombra;for(const o of ocultos)o.visible=true
  }
 }
 reflejo.mapaRia.value=buffer.texture
 reflejo.pesoRia.value=intensidad
}
