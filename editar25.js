import {usarModelo} from './urban';usarModelo(true)   // 0.28.0: el maestro se conserva en espacio de modelo
// Exporta el patrimonio reconstruido (0.25.0): Santa María, San Francisco y su convento con los claustros,
// Concepcionistas y Gruta de Lourdes, y las correcciones urbanas de la 0.25.0, para edición en Blender.
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {Scene} from 'three'
import {batch,H} from './urban'
import data from './city.json'
import {santaMaria} from './santamaria'
import {temple} from './patrimonio'
import {santaMariaInterior} from './santamaria_interior'
import {sanFrancisco} from './sanfrancisco'
import {convento} from './convento'
import {conventoConcepcion} from './concepcionistas'
import {colegio,pasoInferior,parque,muroValado,noriega,quiosco,huerta} from './urbano25'
export function patrimonio25(scene){
 const row=data.buildings.find(r=>r[0]==='151228821')
 for(const part of ['estructura','cubierta','pavimento','arbolado'])scene.add(santaMaria(batch,row,H,part))
 for(const part of ['muros','techo','mobiliario','imagenes','vanos']){const m=santaMariaInterior(batch,row,H,part);if(part==='imagenes')m.name='Santa_Maria_interior_imagenes_PROVISIONALES';scene.add(m)}
 const sfRow=data.buildings.find(r=>r[0]==='151229065')
 for(const part of ['estructura','cubierta','pavimento'])scene.add(sanFrancisco(batch,sfRow,H,part))
 for(const part of ['estructura','cubierta','patios'])scene.add(convento(batch,sfRow,H,part))
 for(const part of ['estructura','cubierta','gruta','entorno'])scene.add(conventoConcepcion(batch,H,part))
 for(const [name,f] of [['Urbano_Cierre_CEIP_Lois_Tobio',b=>colegio(b,H)],['Urbano_Paso_inferior_Ponte',b=>pasoInferior(b)],['Urbano_Parque_infantil_Misericordia',b=>parque(b)],['Urbano_Muro_Porta_do_Valado',b=>muroValado(b,H,true)],['Urbano_Xardins_Noriega_Varela',b=>noriega(b,H)],['Urbano_Quiosco_de_musica',b=>quiosco(b)],['Urbano_Huerta_Concepcionistas',b=>huerta(b,H)]]){const b=batch();f(b);const m=b.mesh();m.name=name;scene.add(m)}
}
window.exportar=async()=>{
 const scene=new Scene();patrimonio25(scene)
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false})
 window.bytes=new Uint8Array(buffer);return bytes.length
}
