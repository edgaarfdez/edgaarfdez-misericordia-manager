// Comprueba pesos de piel de un GLB: suma 1, índices válidos y pesos no negativos.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
let fallo=0
for(const f of process.argv.slice(2)){
 const root=(await io.read(f)).getRoot();let vert=0,mal=0
 for(const node of root.listNodes()){const sk=node.getSkin(),mesh=node.getMesh();if(!sk||!mesh)continue;const nj=sk.listJoints().length
  for(const p of mesh.listPrimitives()){const w=p.getAttribute('WEIGHTS_0'),j=p.getAttribute('JOINTS_0');if(!w||!j){mal++;continue}
   for(let i=0;i<w.getCount();i++){vert++;const a=w.getElement(i,[]),b=j.getElement(i,[]),s=a.reduce((x,y)=>x+y,0)
    if(Math.abs(s-1)>.02||a.some(x=>x<0)||b.some(x=>x>=nj))mal++}}}
 console.log(JSON.stringify({archivo:f.split('/').pop(),verticesConPiel:vert,incorrectos:mal}));if(mal||!vert)fallo=1
}
process.exit(fallo)
