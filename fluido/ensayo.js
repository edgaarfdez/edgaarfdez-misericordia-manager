// Ensayo de dibujo: pinta una malla en un destino de 4×4 con las luces y el entorno de verdad. Deja subida su geometría y
// compilado el programa EXACTO que se usará (con planos de corte incluidos, que renderer.compile no tiene en cuenta).
// Así el primer fotograma en que la pieza se ve no espera a nada.
import * as T from 'three'
import {equiparEscena} from '../grafico/global.js'
const CAPA=31
export function crearEnsayo(renderer,scene){
 const destino=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),cam=new T.OrthographicCamera(-60,60,60,-60,-400,400)
 cam.layers.set(CAPA);cam.position.set(0,8,0);cam.updateMatrixWorld()
 return function ensayar(mallas){
  for(const m of mallas)equiparEscena(m)   // la luz de la villa se añade al material antes de compilarlo, no medio segundo después de verlo
  const luces=[],previas=[],bg=scene.background,som=renderer.shadowMap.needsUpdate,d=renderer.getRenderTarget(),auto=scene.matrixWorldAutoUpdate
  scene.traverse(o=>{if(o.isLight&&!o.layers.isEnabled(CAPA)){o.layers.enable(CAPA);luces.push(o)}})
  for(const m of mallas){
   // El renderizador no baja por grupos ocultos: se enciende la cadena de padres mientras dura
   const cadena=[];for(let o=m;o&&o!==scene;o=o.parent)if(!o.visible){o.visible=true;cadena.push(o)}
   previas.push([m,m.frustumCulled,cadena]);m.layers.enable(CAPA);m.frustumCulled=false;m.updateWorldMatrix(true,false)
  }
  scene.background=null;scene.matrixWorldAutoUpdate=false;renderer.shadowMap.needsUpdate=false
  try{renderer.setRenderTarget(destino);renderer.render(scene,cam)}finally{
   renderer.setRenderTarget(d);scene.background=bg;scene.matrixWorldAutoUpdate=auto;renderer.shadowMap.needsUpdate=som
   for(const [m,f,c] of previas){m.layers.disable(CAPA);m.frustumCulled=f;for(const o of c)o.visible=false}
   for(const l of luces)l.layers.disable(CAPA)
  }
 }
}
