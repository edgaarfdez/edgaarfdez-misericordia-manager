import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import draco from 'draco3dgltf';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
for(const n of process.argv.slice(2)){const d=await io.read(`/home/claude/out/modelos/${n}.glb`);d.getRoot().listExtensionsUsed().filter(e=>e.extensionName.includes('draco')).forEach(e=>e.dispose());await io.write(`/tmp/${n}.glb`,d);console.log(n,'ok')}
