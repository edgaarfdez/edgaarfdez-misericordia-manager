import {Biblioteca,Humano} from '../mise41/avatar/mm-humano.js'
import {gestos} from './acciones.mjs'
import {inflateRawSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const z=inflateRawSync(readFileSync('vida391/humanos.bin')),n=z.readUInt32LE(),map=new Map()
let k=n+4
for(const [r,l] of JSON.parse(z.subarray(4,k))){map.set(r,z.buffer.slice(z.byteOffset+k,z.byteOffset+k+l));k+=l}
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const B=await new Biblioteca(async r=>map.get(r)).abre()
const R=await B.talla('hombre',{lods:[],familias:['gestos','social','vida','desplazamiento']})
const modelo=(await B.gltf.parseAsync(map.get('modelos/MM-PRO-01.glb'),'')).scene
const p=new Humano(R,{modelo,semilla:41})
p.pon('espera',{fundido:0})
for(const [,,c] of gestos){
 const g=p.gesto(c,{veces:1})
 assert(g.P.length>0&&g.dur>0,c)
 for(let i=0;i<60*(g.dur+1);i++){
 p.avanza(1/60,false)
 for(const h of Object.values(p.huesos))assert(Number.isFinite(h.quaternion.length()),c)
 }
 assert(!p.gesticula,c)
 console.log(c,g.P.length)
}
