// Las tres piezas ya forman parte del HTML. La carga dinámica difiere el
// análisis del GLB hasta abrir la capilla, sin peticiones a servidores.
import {DataTexture, EquirectangularReflectionMapping, LinearFilter} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {attachPatrimonio, PATRIMONIO} from './patrimonio.js'

// El oro y la plata del GLB tienen metalicidad 1 y, por tanto, no
// reciben luz difusa. Proporcionarles un entorno de iluminación interior
// evita que reflejen negro entre los reflejos directos. Sin alterar albedo,
// policromía ni el entorno de la ciudad. Una textura común para los tres GLB.
let reflejo
export function entorno(){
  if(reflejo)return reflejo
  const w=128,h=64,datos=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const lat=Math.PI*((j+.5)/h-.5),lon=2*Math.PI*(i+.5)/w
    const altura=Math.sin(lat)
    const lateral=Math.abs(Math.cos(lon)*Math.cos(lat))
    const rebote=.26+.12*altura+.6*Math.pow(lateral,22)
    const offset=(j*w+i)*4
    datos.set([255*rebote,227*rebote,194*rebote,255],offset)
  }
  reflejo=new DataTexture(datos,w,h)
  reflejo.mapping=EquirectangularReflectionMapping
  reflejo.magFilter=reflejo.minFilter=LinearFilter
  reflejo.needsUpdate=true
  return reflejo
}

const ficheros = {
  retablo: () => import('../modelos/retablo.bin.js'),
  eccehomo: () => import('../modelos/ecce-homo.bin.js'),
  clemencia: () => import('../modelos/clemencia.bin.js')
}

const enCurso=new WeakMap()
export function cargarPiezas(root,archivos=ficheros,loader=new GLTFLoader()){
  if(enCurso.has(root))return enCurso.get(root)
  const tarea=cargar(root,archivos,loader).finally(()=>enCurso.delete(root))
  enCurso.set(root,tarea)
  return tarea
}
async function cargar(root, archivos=ficheros, loader=new GLTFLoader()){
  const estado = root.userData.resultadoPiezas ??= {}
  // Solapar la lectura, pero analizar un solo GLB cada vez. Al apagar
  // el tejado evitar una segunda subida en el mismo fotograma.
  const lecturas=Object.entries(archivos).filter(([id])=>!root.userData.patrimonio?.[id]).map(([id,leer])=>{
    const inicio=performance.now()
    const bytes=Promise.resolve().then(leer).then(m=>({m,fin:performance.now()}),error=>({error}))
    return {id,inicio,bytes}
  })
  for(const [i,tarea] of lecturas.entries()){
    const {id,inicio}=tarea
    if(root.userData.patrimonio?.[id])continue
    try {
      // Una sola espera de precarga en el adaptador. No esperar un fotograma
      // completo entre piezas cuando el hilo de render ya está saturado.
      const lectura=await tarea.bytes
      if(lectura.error)throw lectura.error
      if(i&&typeof requestIdleCallback==='function')await new Promise(r=>requestIdleCallback(()=>r(),{timeout:100}))
      const bytes=lectura.m.default
      const glb = bytes.byteOffset || bytes.byteLength !== bytes.buffer.byteLength
        ? bytes.slice().buffer : bytes.buffer
      const decodificado=performance.now()
      const {scene} = await loader.parseAsync(glb,'')
      if(typeof window!=='undefined'){
        performance.measure('Binario '+id,{start:inicio,end:lectura.fin})
        performance.measure('GLTF '+id,{start:decodificado})
      }
      let caras=0
      scene.traverse(m=>{
        if(!m.isMesh)return
        const g=m.geometry
        if(!g.boundingSphere)g.computeBoundingSphere()
        if(!Number.isFinite(g.boundingSphere.radius))throw Error('Geometría no finita')
        caras+=(g.index?.count??g.attributes.position.count)/3
      })
      if(!(caras>0 && caras<=140000))throw Error('Presupuesto de la pieza')
      const spec=PATRIMONIO[id]
      if(!spec.replaces.every(name=>root.getObjectByName(name)))throw Error('Interior incompatible')
      const pieza=attachPatrimonio(root,id,scene)
      // Los componentes del interior carecen de sombras propias en esta vista.
      pieza.traverse(m=>{
        if(!m.isMesh)return
        m.castShadow=m.receiveShadow=false
        if(m.material.metalness>.5)m.material.envMap=entorno()
      })
      estado[id]={caras}
    } catch(e) {
      estado[id]={error:String(e)}
      console.warn('Se conserva el volumen anterior de '+id,e)
    }
  }
  return estado
}
