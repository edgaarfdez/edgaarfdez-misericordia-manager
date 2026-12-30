// Movimientos 0.46 (bloque diferido): se suman a los clips que ya tiene una talla. Un clip que ya exista no se toca.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as paquete from './clips46.bin.js'
let abierto;const hecho=new WeakMap()
const abrir=()=>abierto??=(async()=>{await MeshoptDecoder.ready;const b=await paquete.leer(),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true);return {b,n,...JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),l:new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)}})().catch(e=>{abierto=null;throw e})
/** R: talla de la biblioteca (clips, fichas). Devuelve R con los movimientos nuevos. */
export function suma46(R,talla=R.talla){
 if(!hecho.has(R))hecho.set(R,(async()=>{const P=await abrir()
  for(const k in P.ind){if(!k.startsWith('anim/'+talla+'/'))continue;const [o,t]=P.ind[k],g=await P.l.parseAsync(P.b.slice(4+P.n+o,4+P.n+o+t).buffer,'')
   for(const a of g.animations){if(R.clips[a.name])continue;a.tracks=a.tracks.filter(q=>!/^Root\./.test(q.name));const {tallas,...f}=P.fichas[a.name];R.fichas[a.name]={...f,...tallas[talla]};R.clips[a.name]=a}}
  return R})().catch(e=>{hecho.delete(R);throw e}))
 return hecho.get(R)
}
