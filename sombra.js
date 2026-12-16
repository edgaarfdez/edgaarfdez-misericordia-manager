import * as T from 'three'
import houses from './manzanas.json'
export function penumbra(group,local,rand){
 const c=document.createElement('canvas'),N=1536,L=330
 c.width=c.height=N
 let g=c.getContext('2d')
 g.translate(N/2,N/2);g.scale(N/L,N/L)
 const plans=houses.map(o=>o.p.map(local))
 plans.push([[-4.45,9.6],[10.45,9.6],[10.45,-8],[24,-8],[24,-28.8],[.4,-28.8],[.4,-15.5],[-4.45,-15.5]])
 for(let p of plans){
  g.beginPath();p.forEach(([x,z])=>g.lineTo(x,z));g.closePath()
  g.fillStyle='#24201a';g.shadowColor='#252119a8'
  for(let blur of [4,16,42]){
   g.shadowBlur=blur;g.fill()
  }
 }
 g.shadowBlur=0
 let map=new T.CanvasTexture(c)
 let ground=new T.Mesh(new T.PlaneGeometry(L,L).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,opacity:.77,depthWrite:false}))
 ground.position.y=.107;ground.name='Oclusión en el perímetro';group.add(ground)
}
