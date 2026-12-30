// Carrocería con habitáculo del coche del presidente: solo mientras va dentro. Las ruedas y las luces siguen saliendo de la flota.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {equipar} from '../grafico/global.js'
import {enlace46} from './enlace46.js'
import * as paquete from './coche46.bin.js'
export function crearCabina(grupo){
 let g=null,pide=false,activo=false,sello=0,pintura=[];const v=new T.Vector3()
 async function carga(){if(pide)return;pide=true;try{await MeshoptDecoder.ready;const b=await paquete.leer(),m=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.slice().buffer,'')).scene
  m.traverse(o=>{if(!o.isMesh)return;o.userData.noColision=true;o.castShadow=o.receiveShadow=true;const q=o.material;if(/^VIDRIO/.test(q.name)&&q.name!=='VIDRIO_FARO'){q.transparent=true;q.opacity=.24;q.color.setHex(0x0d1418);q.depthWrite=false;q.roughness=.06;q.metalness=0;o.castShadow=false}else if(/SALPICADERO|TAPICERIA|INTERIOR/.test(q.name)){q.emissive.copy(q.color).multiplyScalar(.10);q.side=T.DoubleSide}if(q.name==='PINTURA')pintura.push(q);equipar(q)})
  g=new T.Group();g.name='Cabina46';g.matrixAutoUpdate=false;g.visible=false;g.add(m);grupo.add(g)}catch(e){console.warn('Habitáculo:',e)}}
 enlace46.coche=(base,x,y,z,c)=>{if(!activo)return false;if(!g){carga();return false}g.matrix.copy(base).scale(v.set(x,y,z));g.matrixWorldNeedsUpdate=true;g.visible=true;sello=3;for(const p of pintura)p.color.setHex(c);return true}
 return {carga,cuadro(si){activo=si;if(g&&(!si||--sello<0))g.visible=false},get listo(){return !!g},destruir(){enlace46.coche=null;g?.removeFromParent()}}
}
