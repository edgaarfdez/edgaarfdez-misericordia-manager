import {Scene} from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {export28} from './lodeiro28'
import {batch,H} from './urban'
window.exportar=async()=>{
 const scene=new Scene()
 export28(scene,batch,H)
 window.bytes=new Uint8Array(await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false}))
 return bytes.length
}
