import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {compactar} from '../compactar.mjs'
// Los binarios van en bloques aparte del HTML (build.mjs): aquí basta con su forma
const bloques={name:'bloques',setup(b){b.onLoad({filter:/\.bin$/},()=>({loader:'js',contents:'export default 0;export const leer=0'}))}}

test('ningún dato entra dos veces en el juego',async()=>{
 const r=await build({entryPoints:['mundo39.js'],bundle:true,write:false,metafile:true,plugins:[compactar,bloques],target:'es2021',define:{TEXTURAS_3612:'""'},logLevel:'silent'})
 const veces=new Map()
 for(const k of Object.keys(r.metafile.inputs)){const f=k.replace(/ with \{.*\}$/,'');veces.set(f,(veces.get(f)??0)+1)}
 assert.deepEqual([...veces].filter(([,n])=>n>1).map(([f])=>f),[])
})

// Un import() directo de un binario copia en el juego cada byte a un objeto nuevo: con la capilla
// de la fase 4 eran unos 22 s más de arranque en el equipo de pruebas.
test('ningún binario se carga con import() directo',async()=>{
 const r=await build({entryPoints:['mundo39.js'],bundle:true,write:false,metafile:true,plugins:[compactar,bloques],target:'es2021',define:{TEXTURAS_3612:'""'},logLevel:'silent'})
 const malos=Object.entries(r.metafile.inputs).flatMap(([de,v])=>v.imports.filter(i=>i.kind==='dynamic-import'&&i.path.endsWith('.bin')).map(i=>de+' → '+i.path))
 assert.deepEqual(malos,[])
})
