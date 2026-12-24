import {completar} from './precarga3612.js'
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
export function adaptarCapilla(scene,groups,cota,renderer,wake,camera){
 let modulo,fallo=false,activo=false,noche
 const interior=['inside','nave','ribs','grille','ArcoEntrada','ArcoAltar','EcceHomo']
 const suelo=groups.base.children.filter(m=>m.material?.name==='floor')
 if(renderer){const preparar=()=>{if(!modulo)actualizar(false,false,1,true)};if(typeof requestIdleCallback==="function")requestIdleCallback(preparar,{timeout:450});else setTimeout(preparar,250)}
 return actualizar
 function actualizar(abierto,dark,nivel,precarga=false){
  if(!precarga&&!abierto&&!activo||fallo)return
  if(!modulo){
   try{
    const inicio=performance.now()
    modulo=buildCapillaInterior({textures:false,shadows:false})
    const api=modulo.userData.api
    if(!suelo.length||api.stats().triangles>200000)throw Error('Anclaje de capilla')
    ajustarSolera(modulo,suelo[0])
    modulo.position.set(0,cota+ANCHOR.y,0)
    api.setCutaway('seccion');api.setWalls(false)
    // El exterior aporta los muros y la iluminación. Evitar luces globales duplicadas.
    api.collections.Iluminacion.visible=false
    // Las mallas del módulo no se animan. Conservar el transform del
    // grupo raíz y la visibilidad de las colecciones para el corte.
    modulo.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.matrixAutoUpdate){o.updateMatrix();o.matrixAutoUpdate=false}})
    scene.add(modulo)
    performance.measure('Geometría capilla',{start:inicio})
    if(renderer&&nivel>0)completar(api.library,renderer,()=>{if(activo)wake()}).catch(console.warn)
    if(typeof window!=='undefined'&&typeof document!=='undefined'){
     const marca=document.documentElement.dataset
     marca.patrimonio='cargando';const t=performance.now()
     const calentar=async()=>{
      if(!camera||!renderer?.compileAsync||activo||renderer.getContext().isContextLost())return
      const t=performance.now()
      await renderer.compileAsync(modulo,camera,scene)
      performance.measure('Programas capilla',{start:t})
     }
     import('./modules/capilla-interior/src/carga35.js')
      .then(({cargarPiezas})=>cargarPiezas(modulo))
      .then(result=>{
       performance.measure("GLB capilla",{start:t})
       if(activo)wake()
       else calentar().catch(e=>console.warn('Precarga de programas',e))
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
