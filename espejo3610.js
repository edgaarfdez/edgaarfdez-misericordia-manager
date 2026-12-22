import * as T from 'three'
export const reflejo={mapaRia:{value:null},matRia:{value:new T.Matrix4()},pesoRia:{value:0}}
const cam=new T.OrthographicCamera(),dir=new T.Vector3(),clip=new T.Plane(new T.Vector3(0,1,0))
let buffer,last=-Infinity
export function espejo(renderer,scene,camera,altura,level,t,intensidad){
 reflejo.pesoRia.value=0
 if(level<1||!intensidad)return
 const agua=scene.getObjectByName('Landro')
 if(!agua?.visible)return
 camera.getWorldDirection(dir)
 const centro=dir.clone().multiplyScalar((altura-camera.position.y)/dir.y).add(camera.position)
 if(centro.z<60-camera.right||centro.z>520+camera.right||centro.x>120+camera.right)return
 const w=[0,320,512,768][Math.min(3,level)],h=Math.max(96,Math.round(w*camera.top/camera.right))
 if(!buffer)buffer=new T.WebGLRenderTarget(w,h)
 if(buffer.width!==w||buffer.height!==h){buffer.setSize(w,h);last=-Infinity}
 if(t-last> [0,300,150,80][Math.min(3,level)]){
  cam.copy(camera)
  cam.position.y=2*altura-camera.position.y
  dir.y*=-1
  cam.up.set(0,1,0).applyQuaternion(camera.quaternion)
  cam.up.y*=-1
  cam.lookAt(dir.add(cam.position));cam.updateMatrixWorld()
  reflejo.matRia.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const target=renderer.getRenderTarget(),planes=renderer.clippingPlanes,shadow=renderer.shadowMap.needsUpdate
  try{
   agua.visible=false
   clip.constant=-altura
   renderer.clippingPlanes=[clip]
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(buffer)
   renderer.render(scene,cam)
   last=t
  }finally{
   renderer.setRenderTarget(target);renderer.clippingPlanes=planes
   renderer.shadowMap.needsUpdate=shadow;agua.visible=true
  }
 }
 reflejo.mapaRia.value=buffer.texture
 reflejo.pesoRia.value=intensidad
}
