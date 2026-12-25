// Interior de la fase 4 (materiales PBR medidos en las fotos de la Cofradía).
// Aprobada provisionalmente por Edgar el 25-12-2026. Es el único interior de la capilla en el juego.
//
// El GLB está ya en coordenadas de la capilla (planta.json, y=0 en el suelo de la nave).
//   C4_Muros  muros, pilares, arcos, reja, coro y puertas: se seccionan con el corte adaptativo
//   el resto  suelo, bancos, altar, retablo e imágenes: siempre enteros
// La bóveda y la cúpula no van en el binario: esta vista se abre con la cubierta retirada.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {Color,Group} from 'three'
import {entorno} from './reflejo.js'

const CALIDO=new Color(1,.8,.58)
export const MAX_CARAS=560000
const leer=()=>import('../modelos/capilla-fase4.bin.js')
if(typeof Worker!=='undefined')MeshoptDecoder.useWorkers?.(1)   // la descompresión de las mallas, fuera del hilo principal

export async function cargarFase4(archivo=leer,loader=new GLTFLoader()){
  const m=await archivo(),bytes=m.leer?await m.leer():m.default
  loader.setMeshoptDecoder(MeshoptDecoder)
  const {scene}=await loader.parseAsync(bytes.byteLength===bytes.buffer.byteLength?bytes.buffer:bytes.slice().buffer,'')
  const muros=scene.getObjectByName('C4_Muros')
  if(!muros||!scene.getObjectByName('C4_Suelo')||!scene.getObjectByName('C4_Altar'))throw Error('Interior de fase 4 incompleto')
  let caras=0
  const propios=new Map(),luz=[]
  scene.traverse(m=>{
    if(!m.isMesh)return
    caras+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
    m.castShadow=m.receiveShadow=false
  })
  if(!(caras>0&&caras<=MAX_CARAS))throw Error('Presupuesto de la fase 4: '+caras)
  // El corte modifica el material: los muros no pueden compartirlo con las piezas enteras.
  muros.traverse(m=>{
    if(!m.isMesh)return
    if(!propios.has(m.material))propios.set(m.material,m.material.clone())
    m.material=propios.get(m.material)
  })
  const vistos=new Set()
  scene.traverse(m=>{
    const mat=m.material
    if(!m.isMesh||vistos.has(mat))return
    vistos.add(mat)
    if(mat.metalness>.5)mat.envMap=entorno()
    if(mat.emissiveIntensity&&mat.emissive.getHex())return
    // three no aplica el color por vértice a la luz propia; aquí lleva el tono de cada sillar y la policromía.
    if(mat.vertexColors){
      mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n#if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)\n\ttotalEmissiveRadiance*=vColor.rgb;\n#endif')}
      mat.customProgramCacheKey=()=>'capilla-fase4'
    }
    luz.push(mat)
  })
  // El nodo lleva la escala y el desplazamiento de la cuantización: se envuelve, no se sustituye.
  const envoltura=new Group()
  envoltura.name='C4_Muros_corte'
  envoltura.add(muros)
  // De noche el interior se ve encendido sin añadir luces a la escena
  // (cada luz nueva obligaría a recompilar los materiales de toda la villa).
  const encender=noche=>{
    for(const mat of luz){
      if(noche){mat.emissive.copy(mat.color).multiply(CALIDO);if(mat.map&&!mat.emissiveMap){mat.emissiveMap=mat.map;mat.needsUpdate=true}}
      else mat.emissive.setHex(0)
      mat.emissiveIntensity=noche?.42:0
    }
  }
  return {fijo:scene,muros:envoltura,caras,encender}
}
