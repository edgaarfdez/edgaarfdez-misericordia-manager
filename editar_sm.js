// Exporta solo Santa María do Campo (exterior/02) para edición en Blender.
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {Scene} from 'three'
import {batch,H} from './urban'
import data from './city.json'
import {santaMaria} from './santamaria'
import {temple} from './patrimonio'
import {santaMariaInterior} from './santamaria_interior'
import {sanFrancisco} from './sanfrancisco'
window.exportar=async()=>{
 const scene=new Scene(),row=data.buildings.find(r=>r[0]==='151228821')
 for(const part of ['estructura','cubierta','pavimento','arbolado'])scene.add(santaMaria(batch,row,H,part))
 for(const part of ['muros','techo','mobiliario','imagenes','vanos']){const m=santaMariaInterior(batch,row,H,part);if(part==='imagenes')m.name='Santa_Maria_interior_imagenes_PROVISIONALES';scene.add(m)}
 const sfRow=data.buildings.find(r=>r[0]==='151229065')
 for(const part of ['estructura','cubierta','pavimento'])scene.add(sanFrancisco(batch,sfRow,H,part))
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false})
 window.bytes=new Uint8Array(buffer);return bytes.length
}
