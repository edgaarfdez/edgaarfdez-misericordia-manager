// Brazo de cámara: se acerca de inmediato ante un obstáculo y se aleja con suavidad.
import * as T from 'three'
export function springArm({largo=3.2,radio=.2,recupera=6}={}){
 let d=largo;const ray=new T.Raycaster(),dir=new T.Vector3()
 return (cam,pivote,deseada,obstaculos,dt)=>{
  dir.subVectors(deseada,pivote).normalize();ray.set(pivote,dir);ray.far=largo+radio
  const hit=ray.intersectObjects(obstaculos,false)[0],lim=hit?Math.max(.3,hit.distance-radio):largo
  d=lim<d?lim:d+(lim-d)*(1-Math.exp(-recupera*dt))
  cam.position.copy(pivote).addScaledVector(dir,d);cam.lookAt(pivote);return d}
}
if(process.argv[1]===import.meta.filename){
 const arm=springArm(),cam=new T.PerspectiveCamera(),muro=new T.Mesh(new T.BoxGeometry(4,4,.2),new T.MeshBasicMaterial());muro.position.z=1.5;muro.updateMatrixWorld()
 const p=new T.Vector3(),q=new T.Vector3(0,0,3.2),a=arm(cam,p,q,[muro],1/60);if(Math.abs(a-1.2)>.01)throw Error(a)
 const b=arm(cam,p,q,[],1/60);if(!(b>a&&b<1.6))throw Error(b);console.log('OK choque',a.toFixed(2),'recuperación',b.toFixed(2))
}
