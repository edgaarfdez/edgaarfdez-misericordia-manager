import {buildCapillaInterior,ANCHOR} from './modules/capilla-interior/src/index.js'
// La cubierta y el corte adaptativo siempre pertenecen a la ciudad.
// La cota 0.30 del módulo es local, no la altura absoluta del terreno.
export function adaptarCapilla(scene,groups,cota){
 let modulo,fallo=false,activo=false,noche
 const interior=['inside','nave','ribs','grille','ArcoEntrada','ArcoAltar','EcceHomo']
 const suelo=groups.base.children.filter(m=>m.material?.name==='floor')
 return function actualizar(abierto,dark,nivel){
  if(!abierto&&!activo||fallo)return
  if(!modulo){
   try{
    modulo=buildCapillaInterior({textures:nivel>0,shadows:false})
    const api=modulo.userData.api
    if(!suelo.length||api.stats().triangles>200000)throw Error('Anclaje de capilla')
    modulo.position.set(0,cota+ANCHOR.y,0)
    api.setCutaway('seccion');api.setWalls(false)
    // El exterior aporta los muros y la iluminación. Evitar luces globales duplicadas.
    api.collections.Iluminacion.visible=false
    scene.add(modulo)
   }catch(e){fallo=true;console.warn('Se conserva el interior anterior',e);return}
  }
  activo=modulo.visible=abierto
  if(noche!==dark){modulo.userData.api.setLighting(dark?'noche':'dia');noche=dark}
  for(const m of suelo)m.visible=!activo
  if(activo)for(const k of interior)groups[k].visible=false
  return activo
 }
}
