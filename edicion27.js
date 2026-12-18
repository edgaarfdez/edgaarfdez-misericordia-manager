import {Scene} from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {export27} from './este27'
import {batch,H} from './urban'
window.exportar=async()=>{
 const scene=new Scene()
 export27(scene,batch,H)
 window.bytes=new Uint8Array(await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false}))
 return bytes.length
}
