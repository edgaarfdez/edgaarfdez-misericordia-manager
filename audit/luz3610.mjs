import {scene,T,json} from './escena29.mjs'
import {celda} from '../atlas31.mjs'
import {writeFileSync} from 'node:fs'
const atlas=json('Atlas-0369-H1.geojson'),sitios=[],pt=new T.Vector3()
scene.updateMatrixWorld(true)
scene.traverse(o=>{
 const a=o.geometry?.attributes,d=a?.acabado35
 if(!d)return
 const p=a.position
 for(let i=0;i<d.count;i+=3){
  if(Math.floor(d.getX(i)/4)!==3)continue
  pt.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
  const {x,y,z}=pt
  if(!sitios.some(q=>Math.hypot(x-q.x,z-q.z)<1.2&&Math.abs(y-q.y)<1.5))
   sitios.push({x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),id:celda(x,z)})
 }
})
for(const {properties:p} of atlas.features)p.emisores3610=sitios.filter(q=>q.id===p.id)
atlas.nota3610='Candidatos por material de luminaria en escena cargada. Sin verificación de campo. Vacío no acredita ausencia.'
writeFileSync('Atlas-03610.geojson',JSON.stringify(atlas))
console.log(atlas.features.length,sitios.length,atlas.features.filter(f=>f.properties.emisores3610.length).map(f=>f.properties.id))
