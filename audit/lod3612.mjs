import {scene,city} from './escena29.mjs'
for(const [x,z] of [[-51,575],[0,0],[128,537]]){
 for(const v of [60,104,106,155,192,218,190,103]){
  const t=performance.now()
  city.update(x,z,v,1,v*1.6)
  let detalle=0,base=0,caras=0
  scene.traverseVisible(o=>{
   if(o.userData.fine===undefined)return
   if(o.userData.fine)detalle++;else base++
   caras+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  })
  console.log({x,z,v,detalle,base,caras,ms:Math.round(performance.now()-t)})
 }
}
