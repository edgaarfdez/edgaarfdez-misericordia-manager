import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),f=process.argv[2],d=await io.read(f);
for(const m of d.getRoot().listMaterials()) if(m.getName().includes('Cabeza')&&m.getMetallicRoughnessTexture()){m.setOcclusionTexture(m.getMetallicRoughnessTexture()).setMetallicFactor(0)}
await io.write(f,d);
