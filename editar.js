import {exportSeven} from './siete';import {H} from './urban';import data from './city.json'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {Scene} from 'three'
import {batch} from './urban'
import {build} from './model'
import {barrio} from './barrio'
window.exportar=async()=>{
 const scene=new Scene()
 build(scene)
 barrio(scene,batch)
 exportSeven(scene,batch,H,data)
 patrimonio7(scene)
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false})
 window.bytes=new Uint8Array(buffer)
 return bytes.length
}
import {patios} from './urban'
import {temple} from './patrimonio'
import roofs from './cubiertas.json'
function patrimonio7(scene){
 const row=data.buildings.find(r=>r[0]==='151229065')
 for(let part of ['estructura','cubierta'])scene.add(temple(batch,row,H,part))
 for(let court of data.courts.filter(r=>['r3394133','r2623080','r2625132'].includes(r[0]))){
  let b=batch();patios(b,[court])
  for(let tri of roofs[court[0]]||[])b.tri(...tri.map(([x,y,z])=>[x,H(court[3])+11+y,z]),0x505664)
  let m=b.mesh();m.name=court[1]||court[0];scene.add(m)
 }
}
