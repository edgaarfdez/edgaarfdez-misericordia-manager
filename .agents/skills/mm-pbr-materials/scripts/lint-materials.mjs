// Revisa materiales de GLB: metalicidad intermedia, factores sin mapa y texturas no potencia de 2.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
for(const f of process.argv.slice(2)){
 const root=(await io.read(f)).getRoot(),avisos=[]
 for(const m of root.listMaterials()){const k=m.getMetallicFactor(),mr=m.getMetallicRoughnessTexture(),n=m.getName()
  if(!mr&&k>.1&&k<.9)avisos.push(`${n}: metalicidad ${k.toFixed(2)} intermedia sin mapa`)
  const vc=root.listMeshes().some(x=>x.listPrimitives().some(p=>p.getMaterial()===m&&p.getAttribute('COLOR_0')));const c=m.getBaseColorFactor();if(!vc&&!m.getBaseColorTexture()&&Math.max(...c.slice(0,3))>.9&&k<.1)avisos.push(`${n}: albedo dieléctrico casi blanco`)}
 for(const t of root.listTextures()){const s=t.getSize();if(s&&s.some(v=>v&(v-1)))avisos.push(`${t.getName()||'textura'}: ${s.join('x')} no es potencia de 2`)}
 console.log(JSON.stringify({archivo:f.split('/').pop(),materiales:root.listMaterials().length,texturas:root.listTextures().length,avisos:avisos.length,ejemplos:avisos.slice(0,4)}))
}
