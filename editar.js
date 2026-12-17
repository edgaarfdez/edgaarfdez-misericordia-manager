import {export15} from './centro15'
import {viario} from './viarioP0'
import {casa14,paseo14} from './marina14'
import {gate} from './urban'
import gis from './ribeira14.json'
import floors from './terreo14.json'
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
 export15(scene,batch,H)
 for(const name of ['Calzadas','Sendas']){
  const q=batch();viario(q,name);const m=q.mesh();m.name='Marina_'+name;scene.add(m)
 }
 for(const [key,y,color] of [['ground',-.16,0x999e76],['water',-4.4,0x35727d]]){
  const b=batch()
  for(const tri of terrain[key])b.tri(...tri.map(([x,z])=>[x,y,z]),color)
  const m=b.mesh();m.name='Superficie_'+key;scene.add(m)
 }
 exportSeven(scene,batch,H,data)
 patrimonio7(scene)
 const monument=gate(batch());monument.name='Porta_Carlos_V';scene.add(monument)
 for(const id of Object.keys(gis.build)){
  const b=batch();casa14(b,id,true);const m=b.mesh();m.name='Marina_'+id;scene.add(m)
 }
 const light=batch()
 light.block(-53.46,-.17,300.72,.105,2.7,.105,0x35444a)
 light.block(-53.46,2.48,300.72,.34,.74,.32,0x35444a)
 light.block(-53.46,3,300.89,.14,.14,.04,0xc45b41)
 const signal=light.mesh();signal.name='Semaforo_1227767482';scene.add(signal)
 const bank=batch();paseo14(bank,true);const quay=bank.mesh();quay.name='Marina_Orillas';scene.add(quay)
 for(const [k,h,c] of [['Auga',-4.4,0x366866],['Terra',-.16,0xa9a38b]]){
  const q=batch()
  for(const tri of floors[k])q.tri(...tri.map(([x,z])=>[x,h,z]),c)
  const m=q.mesh();m.name='Marina_'+k;scene.add(m)
 }
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false})
 window.bytes=new Uint8Array(buffer)
 return bytes.length
}
import {patios} from './urban'
import {temple} from './patrimonio'
import {santaMaria} from './santamaria'
import roofs from './cubiertas.json'
function patrimonio7(scene)
{
 for(const row of data.buildings.filter(r=>['151229065','151228821'].includes(r[0])))
 for(let part of row[0]==='151228821'?['estructura','cubierta','pavimento','arbolado']:['estructura','cubierta'])scene.add((row[0]==='151228821'?santaMaria:temple)(batch,row,H,part))
 for(let court of data.courts.filter(r=>['r2531121','r3394133','r2623080','r2625132'].includes(r[0]))){
  let b=batch();patios(b,[court])
  for(let tri of roofs[court[0]]||[])b.tri(...tri.map(([x,y,z])=>[x,H(court[3])+11+y,z]),0x505664)
  let m=b.mesh();m.name=court[1]||court[0];scene.add(m)
 }
}
