// Visibilidad y nivel por celda: frustum + distancia con histéresis.
import * as T from 'three'
const f=new T.Frustum(),m=new T.Matrix4()
export function clasificar(celdas,cam,{cerca=80,medio=250,margen=10}={}){
 cam.updateMatrixWorld();f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const c of celdas){
  const d=c.box.distanceToPoint(cam.position),h=n=>c.nivel!=null&&c.nivel<=n?margen:0
  c.visible=f.intersectsBox(c.box);c.nivel=d<cerca+h(0)?0:d<medio+h(1)?1:2
 }
 return celdas
}
if(process.argv[1]===import.meta.filename){
 const cam=new T.PerspectiveCamera(60,1,1,1000);cam.position.set(0,10,0);cam.lookAt(0,10,-1)
 const caja=z=>({box:new T.Box3(new T.Vector3(-5,0,z-5),new T.Vector3(5,20,z+5))}),c=[caja(-30),caja(-150),caja(-600),caja(100)]
 clasificar(c,cam);const r=c.map(x=>`${+x.visible}${x.nivel}`).join();if(r!=='10,11,12,01')throw Error(r)
 cam.position.z=58;clasificar(c,cam);if(c[0].nivel!==0)throw Error('sin histéresis');console.log('OK',r)
}
