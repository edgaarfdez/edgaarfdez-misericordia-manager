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
 let modulo,fase4,fallo=false,activo=false,noche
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
     const anterior=()=>import('./modules/capilla-interior/src/carga35.js').then(({cargarPiezas})=>cargarPiezas(modulo))
     import('./modules/capilla-interior/src/fase4.js')
      .then(({cargarFase4})=>cargarFase4())
      .then(f=>{montarFase4(f);return {fase4:f,a:f,b:f}},e=>{console.warn('Se conserva el interior anterior a la fase 4',e);return anterior()})
      .then(result=>{
       performance.measure("GLB capilla",{start:t})
       if(activo)wake()
       else calentar().catch(e=>console.warn('Precarga de programas',e))
       marca.interior=fase4?'fase4':'anterior'
       marca.patrimonio=Object.values(result).filter(a=>a.caras>0).length===3?'completo':'parcial'
      }).catch(e=>{marca.patrimonio='base';console.warn('Se conserva la capilla base',e)})
    }
   }catch(e){fallo=true;console.warn('Se conserva el interior anterior',e);return}
  }
  activo=modulo.visible=abierto
  if(fase4)fase4.muros.visible=activo
  if(noche!==dark){modulo.userData.api.setLighting(dark?'noche':'dia');fase4?.encender(dark);noche=dark}
  for(const m of suelo)m.visible=!activo
  if(activo)for(const k of interior)groups[k].visible=false
  return activo
 }
 // Los muros cuelgan de la envolvente exterior: así los recorta el mismo
 // corte adaptativo de tejados.js sin cambiar world.js.
 function montarFase4(f){
  const {collections}=modulo.userData.api
  for(const c of Object.values(collections))c.visible=false
  modulo.add(f.fijo)
  // Dentro de una malla, no del grupo: world.js recorre los hijos directos
  // de cada grupo y espera que todos tengan material (alumbrado nocturno).
  const soporte=groups.shell.children.find(m=>m.isMesh)
  soporte.add(f.muros)
  soporte.updateWorldMatrix(true,false)
  f.muros.position.set(0,cota+ANCHOR.y,0)
  soporte.worldToLocal(f.muros.position)
  for(const g of [f.fijo,f.muros])g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
  f.muros.visible=activo
  f.encender(!!noche)
  fase4=f
 }
}
