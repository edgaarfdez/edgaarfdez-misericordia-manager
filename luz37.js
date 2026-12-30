import * as T from 'three'
import {pasos} from './pasos37.mjs'
import {superficie} from './suelo3612.mjs'
// Señalización propuesta de la simulación sobre la superficie de rodadura existente.
export const PASOS_PINTADOS=false   // 0.44: la ortofoto no muestra pasos dentro del aparcamiento del muelle. La red a pie los sigue usando.
export function pintarPasos(scene,suelo){
 if(!PASOS_PINTADOS)return
 const marcas=new T.InstancedMesh(new T.PlaneGeometry(1.95,.36),new T.MeshStandardMaterial({color:0xeee9d7,roughness:.83,polygonOffset:true,polygonOffsetFactor:-2}),pasos.length*11)
 const m=new T.Object3D()
 let n=0
 for(const [x,z] of pasos)for(let k=-5;k<=5;k++){
  const y=z+k*.72
  if(superficie(x,y)!=='asfalto')continue
  m.position.set(x,suelo(x,y)+.078,y);m.rotation.x=-Math.PI/2;m.updateMatrix();marcas.setMatrixAt(n++,m.matrix)
 }
 marcas.count=n;marcas.name='Pasos interiores · simulación';marcas.receiveShadow=true;scene.add(marcas)
}
