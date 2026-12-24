// Cámara de perspectiva para la vista de ciudad y para la vista a pie de calle.
// La isométrica aprobada sigue siendo la de partida; estas dos son opciones del jugador.
import * as T from 'three'
import {mapas} from './mapas.js'
export const MODOS=['iso','persp','calle']
export function crearLente({suelo,limite}){
 const c=new T.PerspectiveCamera(34,1,.25,2600);c.userData.mitad=9
 const objetivo=new T.Vector3(),d=new T.Vector3();let libre=1e9
 // Distancia despejada desde el objetivo hacia la cámara: no atraviesa fachadas ni se mete bajo el terreno
 function despejar(o,dir,max){
  let r=max
  for(let s=.6;s<=max;s+=Math.max(.35,s*.04)){
   const x=o.x+dir.x*s,y=o.y+dir.y*s,z=o.z+dir.z*s,g=suelo(x,z)
   if(y<g+.35||y<g+mapas.edificado(x,z)+.25&&mapas.edificado(o.x,o.z)<1){r=Math.max(.9,s-.7);break}
  }
  return r
 }
 return {camara:c,
  colocar(modo,{x,y,z,v,a,e,aspect,dt}){
   const calle=modo==='calle',fov=calle?58:34
   c.fov=aspect<1?Math.min(74,fov*1.25):fov;c.aspect=aspect
   e=T.MathUtils.clamp(e,calle?-.12:.10,1.5)
   const dist=calle?T.MathUtils.clamp(v*.42,1.6,16):v*.5/Math.tan(c.fov*Math.PI/360)
   objetivo.set(x,calle?suelo(x,z)+1.55:y,z)
   d.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))
   const r=despejar(objetivo,d,dist)
   libre=r<libre?r:Math.min(r,libre+(r-libre)*(1-Math.exp(-(dt||.05)*5))) // entra de golpe, se aleja suave
   if(!calle)libre=r
   c.position.copy(objetivo).addScaledVector(d,libre);c.position.y=Math.max(c.position.y,suelo(c.position.x,c.position.z)+.4)
   c.lookAt(objetivo);c.near=T.MathUtils.clamp(libre*.05,.12,8);c.far=14000;c.updateProjectionMatrix();c.updateMatrixWorld()
   return {objetivo,distancia:libre}
  }}
}
