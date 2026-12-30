// Interior de la Capilla de la Misericordia: solo la reconstrucción de la fase 4 (aprobada provisionalmente por Edgar el
// 25-12-2026). El interior anterior (módulo procedimental y tres GLB) ya no entra en el juego; se recupera desde el
// commit 29cafb3 o con los archivos de modules/capilla-interior, que siguen en el repositorio.
//
// Todo el trabajo caro se hace antes de abrir el tejado: lectura, geometría y texturas en la gráfica, y programas.
// Abrir y cerrar es cambiar visibilidad.
import * as T from 'three'
import {ANCHOR} from './modules/capilla-interior/src/params.js'
import {BAJA} from './capilla45/datos45.mjs'
const VIEJOS=['inside','nave','ribs','grille','ArcoEntrada','ArcoAltar','EcceHomo','ceiling','Clemencia']
// Trabaja en tandas de unos 5 ms y suelta el hilo hasta el siguiente rato libre; con prisa, tandas de 12 ms seguidas
const crearTurno=prisa=>{let t=0;return async()=>{const p=prisa();if(performance.now()-t<(p?12:5))return;await(p?new Promise(r=>setTimeout(r)):libre(200));t=performance.now()}}
const libre=ms=>new Promise(r=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>r(),{timeout:ms}):setTimeout(r,16))

export function adaptarCapilla(scene,groups,cota,renderer,wake,camera,{armar=()=>[],ensayar=()=>{},cargar=()=>import('./modules/capilla-interior/src/fase4.js').then(m=>m.cargarFase4())}={}){
 let fase4=null,tarea=null,activo=false,noche,fallo=false,fisica=null,iso
 const raiz=new T.Group();raiz.name='Capilla_interior';raiz.position.set(0,cota+ANCHOR.y+BAJA,0);raiz.visible=false;scene.add(raiz)
 const suelo=groups.base.children.filter(m=>m.material?.name==='floor')
 const marca=globalThis.document?.documentElement?.dataset??{}
 // El interior dibujado en model.js no se muestra nunca: fuera de la escena y de la gráfica
 for(const k of VIEJOS){const g=groups[k];if(!g?.isObject3D)continue;g.visible=false;g.removeFromParent();g.traverse(o=>o.geometry?.dispose())}
 // Los muros cuelgan de la envolvente exterior: los recorta el mismo corte adaptativo de tejados.js
 function montar(f){
  raiz.add(f.fijo)
  const soporte=groups.shell.children.find(m=>m.isMesh)   // de una malla y no del grupo: world.js espera que todo hijo directo tenga material
  soporte.add(f.muros);soporte.updateWorldMatrix(true,false)
  f.muros.position.set(0,cota+ANCHOR.y+BAJA,0);soporte.worldToLocal(f.muros.position)
  for(const g of [f.fijo,f.muros])g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
  f.muros.visible=false;f.encender(!!noche);fase4=f
 }
 /** Sube texturas y piezas una a una en los ratos libres, con sus programas definitivos. */
 async function subir(prisa){
  if(!renderer)return
  const mallas=[],texturas=new Set()
  for(const g of [fase4.fijo,fase4.muros])g.traverse(o=>{if(!o.isMesh)return;mallas.push(o);for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap'])if(o.material[k])texturas.add(o.material[k])})
  const turno=crearTurno(prisa)
  for(const t of texturas){await turno();renderer.initTexture(t)}
  for(const m of mallas){await turno();ensayar([m])}
 }
 let urgente=false
 /** Deja el interior listo para abrirse al instante. Se puede llamar las veces que haga falta. */
 function precargar(prisa=false){
  urgente||=prisa
  return tarea??=(async()=>{
   marca.patrimonio='cargando';const t=performance.now()
   try{
    montar(await cargar());await fisica?.montar(fase4,raiz,fase4.muros);performance.measure('Lectura capilla',{start:t})
    // Los materiales que se cortan y los de la cubierta (opaca y a medio desvanecer) también se ensayan
    const t1=performance.now(),tandas=armar()
    await subir(()=>urgente)
    const turno=crearTurno(()=>urgente);for(const f of tandas){await turno();f()}
    performance.measure('Subida capilla',{start:t1})
    marca.interior='fase4';marca.patrimonio='completo';wake();return true
   }catch(e){fallo=true;marca.patrimonio='error';console.error('Interior de la capilla:',e);return false}
  })()
 }
 function actualizar(abierto,dark){
  // 0.45: el interior también se dibuja a pie, con su techo y su propia luz; la emisión nocturna es solo para la vista sin tejado
  if(noche!==dark||iso!==abierto){noche=dark;iso=abierto;fase4?.encender(dark&&(abierto||!fisica));if(fisica)fisica.luz.uLuz45.value=abierto?0:1}
  abierto||=!!fisica?.visible
  if(abierto===activo||!fase4)return activo
  activo=raiz.visible=fase4.muros.visible=abierto
  for(const m of suelo)m.visible=!activo
  return activo
 }
 return Object.defineProperties(actualizar,{precargar:{value:precargar},raiz:{value:raiz},listo:{get:()=>marca.patrimonio==='completo'},fallo:{get:()=>fallo},fase4:{get:()=>fase4},fisica:{get:()=>fisica,set:v=>{fisica=v}}})
}
