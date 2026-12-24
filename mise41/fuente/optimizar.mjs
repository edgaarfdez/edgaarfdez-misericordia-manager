// GLB optimizados: suelda, cuantiza y comprime con Meshopt sin reducir geometría. Lectura: GLTFLoader.setMeshoptDecoder(MeshoptDecoder)
// npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dedup,weld,palette,join,prune,meshopt} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import {readdirSync,statSync,writeFileSync,mkdirSync} from 'node:fs'
await MeshoptEncoder.ready;await MeshoptDecoder.ready
const D='mise41/entrega/',io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),R=[];mkdirSync(D+'optimizados',{recursive:true})
const cuenta=d=>{let t=0,p=0;for(const m of d.getRoot().listMeshes())for(const q of m.listPrimitives()){t+=(q.getIndices()??q.getAttribute('POSITION')).getCount()/3;p++}return [t,p]}
for(const f of readdirSync(D+'modelos').filter(f=>f.endsWith('.glb'))){
 const d=await io.read(D+'modelos/'+f),a=cuenta(d)
 await d.transform(dedup(),palette({min:2,keepAttributes:false}),weld(),join(),prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}))
 await io.write(D+'optimizados/'+f,d);const c=cuenta(await io.read(D+'optimizados/'+f)),k=p=>Math.round(statSync(D+p+f).size/1024)
 R.push({modelo:f,triangulos:[a[0],c[0]],llamadas:[a[1],c[1]],kB:[k('modelos/'),k('optimizados/')]});console.log(JSON.stringify(R.at(-1)))
}
writeFileSync(D+'datos/optimizacion.json',JSON.stringify(R,null,1))
