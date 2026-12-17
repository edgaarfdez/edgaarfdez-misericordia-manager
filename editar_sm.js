// Exporta solo Santa María do Campo (exterior/02) para edición en Blender.
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {Scene} from 'three'
import {batch,H} from './urban'
import data from './city.json'
import {santaMaria} from './santamaria'
import {temple} from './patrimonio'
window.exportar=async()=>{
 const scene=new Scene(),row=data.buildings.find(r=>r[0]==='151228821')
 for(const part of ['estructura','cubierta','pavimento','arbolado'])scene.add(santaMaria(batch,row,H,part))
 const inner=temple(batch,row,H,'interior');inner.name='Santa_Maria_interior_anterior';inner.visible=false;scene.add(inner)
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false})
 window.bytes=new Uint8Array(buffer);return bytes.length
}
