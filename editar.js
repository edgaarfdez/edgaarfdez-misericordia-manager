import terrain from './terreno12.json'
import {export12} from './tramos'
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
 export12(scene,batch,data)
 for(const [key,y,color] of [['ground',-.16,0x999e76],['roads',.04,0x696b6c],['water',-4.4,0x35727d]]){
  const b=batch()
  for(const tri of terrain[key])b.tri(...tri.map(([x,z])=>[x,y,z]),color)
  const m=b.mesh();m.name='Superficie_'+key;scene.add(m)
 }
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
