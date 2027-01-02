// Arranque en dos tiempos (0.39). El menú es un guion pequeño que se ejecuta nada más abrir el HTML; el mundo y los
// recursos van detrás, en bloques de texto comprimidos que el navegador no analiza como código hasta que hacen falta.
//   mundo      código y datos del mundo: se descomprime fuera del hilo principal y se compila aparte
//   inmediatos binarios que el mundo pide al ejecutarse
//   diferidos  capilla y cuerpos con esqueleto: se piden cuando se van a usar
import {ambiente} from './ambiente_estado.mjs'
import * as medidor from './fluido/medidor.js'
import {gunzipSync} from 'fflate'
export const INMEDIATOS=['mapas','terreno','flota43','piezas44','piezas48','verde48']
const raiz=typeof document==='undefined'?null:document.documentElement
export const marcas={inicio:typeof performance==='undefined'?0:performance.now()}
medidor.M.carga=marcas
medidor.M.errores=[]
medidor.M.largas=[]
if(raiz){
 const anotar=(lista,dato)=>{if(lista.length>=64)lista.shift();lista.push(dato)}
 for(const tipo of ['error','unhandledrejection'])window.addEventListener(tipo,e=>{
  // Sin volcar mensajes, rutas, estado de juego ni datos personales.
  const nombre=e.error?.name??e.reason?.name
  anotar(medidor.M.errores,{tipo,t:performance.now(),clase:['TypeError','RangeError','SyntaxError','ReferenceError'].includes(nombre)?nombre:'Error',linea:e.lineno??null})
 })
 if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){
  new PerformanceObserver(l=>{for(const e of l.getEntries())anotar(medidor.M.largas,{t:e.startTime,ms:e.duration})}).observe({type:'longtask',buffered:true})
 }
}
const espera=ms=>new Promise(r=>setTimeout(r,ms))
const listos=new Map(),tareas=new Map()
// Un bloque está completo cuando el analizador ya ha pasado al siguiente nodo o el documento ha terminado
async function nodo(id){
 for(;;){
  const n=document.getElementById('b39-'+id);if(n&&(n.nextSibling||document.readyState!=='loading'))return n
  if(document.readyState!=='loading'&&!n)throw Error('Falta el bloque '+id)
  await espera(12)
 }
}
async function deBase64(t){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t)
 return new Uint8Array(await (await fetch('data:application/octet-stream;base64,'+t)).arrayBuffer())
}
async function descomprime(b){
 if(typeof DecompressionStream==='undefined')return gunzipSync(b)
 return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
// Devuelve los bytes de un bloque. El texto se suelta en cuanto se ha leído: no queda una segunda copia en memoria.
export function leer(id){
 if(!tareas.has(id))tareas.set(id,(async()=>{
  const n=await nodo(id),gz=n.dataset.gz==='1',b=await deBase64(n.textContent);n.remove()
  return gz?await descomprime(b):b
 })().catch(e=>{tareas.delete(id);throw e}))
 return tareas.get(id)
}
export function soltar(id){tareas.delete(id)}
const nucleo={ambiente:{ambiente},medidor,leer,soltar,bin:id=>{const b=listos.get(id);if(!b)throw Error('Binario sin preparar: '+id);return b}}
globalThis.__nucleo=nucleo
let mundo
/** Carga el código del mundo una sola vez. avisa(0..1) informa del avance de esta parte. */
export function cargarMundo(avisa=()=>{}){
 return mundo??=(async()=>{
  const codigo=leer('mundo')
  await Promise.all(INMEDIATOS.map(async id=>{listos.set(id,await leer(id));soltar(id)}));avisa(.4)
  const url=URL.createObjectURL(new Blob([await codigo],{type:'text/javascript'}));soltar('mundo');marcas.leido=performance.now();avisa(.7)
  const s=document.createElement('script')
  try{
   await new Promise((ok,mal)=>{s.src=url;s.async=true;s.onload=ok;s.onerror=()=>mal(Error('No se pudo ejecutar el mundo'));document.head.append(s)})
  }finally{
   s.remove();URL.revokeObjectURL(url);listos.clear()
  }
  marcas.ejecutado=performance.now();avisa(1)
  if(!nucleo.mundo)throw Error('El mundo no se ha registrado')
  return nucleo.mundo
 })()
}
if(raiz)raiz.dataset.mundo='cargando'
