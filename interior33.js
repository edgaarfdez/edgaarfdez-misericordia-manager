import {buildCapillaInterior,ANCHOR} from './modules/capilla-interior/src/index.js'
import {projectUV} from './modules/capilla-interior/src/kit.js'
import {slabs} from './modules/capilla-interior/src/textures.js'

// En el módulo independiente los muros ocupan la diferencia entre la nave y
// la planta. En la ciudad se usan los muros exteriores, más finos. Al retirar
// la solera original quedaban franjas sin pavimentar sobre el césped urbano.
// Conservar su huella y cota, con las losas de las fotoesferas del módulo.
function ajustarSolera(modulo,base){
 const {library}=modulo.userData.api
 const nave=modulo.getObjectByName('Pavimento_nave').children.find(m=>m.material?.name==='floor')
 const geometria=base.geometry.clone().translate(0,-ANCHOR.y,0)
 projectUV(geometria,library.def('floor').uvScale,'top')
 nave.geometry.dispose()
 nave.geometry=geometria
 // También en calidad reducida se distinguen juntas y despiece. Reutiliza
 // las semillas y la escala de los materiales PBR del módulo a 192 px.
 if(!library.textures&&typeof CanvasRenderingContext2D!=='undefined'){
  for(const [key,seed] of [['floor',31],['floorPresb',37]]){
   const mat=library.get(key),def=library.def(key)
   Object.assign(mat,slabs(192,seed,def.uvScale))
   mat.color.set(def.color)
  }
 }
}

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
    ajustarSolera(modulo,suelo[0])
    modulo.position.set(0,cota+ANCHOR.y,0)
    api.setCutaway('seccion');api.setWalls(false)
    // El exterior aporta los muros y la iluminación. Evitar luces globales duplicadas.
    api.collections.Iluminacion.visible=false
    scene.add(modulo)
    if(typeof window!=='undefined'&&typeof document!=='undefined'){
     const marca=document.documentElement.dataset
     marca.patrimonio='cargando'
     import('./modules/capilla-interior/src/carga35.js')
      .then(({cargarPiezas})=>cargarPiezas(modulo))
      .then(result=>{
       marca.patrimonio=Object.values(result).filter(a=>a.caras>0).length===3?'completo':'parcial'
      }).catch(e=>{marca.patrimonio='base';console.warn('Se conserva la capilla base',e)})
    }
   }catch(e){fallo=true;console.warn('Se conserva el interior anterior',e);return}
  }
  activo=modulo.visible=abierto
  if(noche!==dark){modulo.userData.api.setLighting(dark?'noche':'dia');noche=dark}
  for(const m of suelo)m.visible=!activo
  if(activo)for(const k of interior)groups[k].visible=false
  return activo
 }
}
