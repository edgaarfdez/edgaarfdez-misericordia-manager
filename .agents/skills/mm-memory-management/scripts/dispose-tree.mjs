// Libera geometrías, materiales y texturas de un subárbol, respetando recursos compartidos.
import * as T from 'three'
export function disposeTree(root,conservar=new Set()){
 const hechos=new Set(),d=x=>{if(x&&!hechos.has(x)&&!conservar.has(x)){hechos.add(x);x.dispose()}}
 root.traverse(o=>{d(o.geometry);for(const m of [o.material].flat().filter(Boolean)){if(conservar.has(m))continue
   for(const v of Object.values(m))if(v?.isTexture)d(v);d(m)}
  if(o.isInstancedMesh)o.dispose();d(o.skeleton)})
 root.removeFromParent();return hechos.size
}
if(process.argv[1]===import.meta.filename){
 const s=new T.Scene(),g=new T.Group(),tex=new T.Texture(),shared=new T.BoxGeometry(),m=new T.MeshStandardMaterial({map:tex})
 let n=0;for(const x of [tex,m,shared])x.addEventListener('dispose',()=>n++)
 g.add(new T.Mesh(shared,m),new T.Mesh(shared,m));s.add(g)
 const k=disposeTree(g,new Set([shared]));if(k!==2||n!==2||s.children.length)throw Error(`${k} ${n}`);console.log('OK liberados',k,'conservada la geometría compartida')
}
