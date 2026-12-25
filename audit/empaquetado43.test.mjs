import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {compactar} from '../compactar.mjs'

test('ningún dato entra dos veces en el juego',async()=>{
 const r=await build({entryPoints:['start.js'],bundle:true,write:false,metafile:true,plugins:[compactar],target:'es2021',define:{TEXTURAS_3612:'""'},loader:{'.bin':'binary'},logLevel:'silent'})
 const veces=new Map()
 for(const k of Object.keys(r.metafile.inputs)){const f=k.replace(/ with \{.*\}$/,'');veces.set(f,(veces.get(f)??0)+1)}
 assert.deepEqual([...veces].filter(([,n])=>n>1).map(([f])=>f),[])
})
