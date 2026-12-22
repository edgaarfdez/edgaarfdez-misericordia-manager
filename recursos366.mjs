// Adaptador opcional. Se importa únicamente al integrar el primer recurso aprobado.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,LOD,Vector3} from 'three'

export async function leerGLB(bytes){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<20)throw Error('GLB incompleto')
 const v=new DataView(bytes),u=i=>v.getUint32(i,true)
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==bytes.byteLength||u(16)!==0x4e4f534a)throw Error('Cabecera GLB')
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,u(12))))
 if([...(json.buffers||[]),...(json.images||[])].some(r=>r.uri!=null))throw Error('Se requieren recursos internos')
 return (await new GLTFLoader().parseAsync(bytes,'')).scene
}

export function sustituir(ancla,id,niveles){
 if(!ancla?.isObject3D||!id||ancla.userData.recurso!==id||!niveles.length)throw Error('Ancla sin validar')
 const lod=new LOD()
 lod.name=id
 for(const [i,{modelo,metros}] of niveles.entries()){
  if(!modelo?.isObject3D||modelo.parent||!Number.isFinite(metros)||(i?metros<=niveles[i-1].metros:metros!==0))
   throw Error('Nivel incorrecto')
  const caja=new Box3().setFromObject(modelo),dim=caja.getSize(new Vector3())
  if(caja.isEmpty()||!Number.isFinite(dim.length())||Math.abs(caja.min.y)>.03)throw Error('Revisar apoyo')
 }
 if(new Set(niveles.map(n=>n.modelo)).size!==niveles.length)throw Error('Nivel duplicado')
 for(const n of niveles)lod.addLevel(n.modelo,n.metros,.08)
 const originales=ancla.children.filter(c=>c.userData.visual===true)
 if(!originales.length)throw Error('Sin visual sustituible')
 const estado=originales.map(c=>c.visible)
 ancla.add(lod)
 for(const c of originales)c.visible=false
 return ()=>{ancla.remove(lod);originales.forEach((c,i)=>c.visible=estado[i])}
}
