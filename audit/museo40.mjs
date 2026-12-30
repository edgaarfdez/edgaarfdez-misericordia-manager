import {writeFileSync} from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import * as T from 'three'
import {calle} from '../calle34.js'
import {construirCasa} from '../mundo393/casa.js'
import {pieza} from '../mundo393/salas.js'
import {limites} from '../mundo393/lugares.mjs'
import {instalar} from '../mundo393/museo.mjs'
import {fresh} from '../simulation.mjs'
const s=fresh(),scene=new T.Scene()
instalar(s)
const modelo=calle(new T.Group(),{largo:100,en:()=>({x:0,z:0})}).modelo
construirCasa(scene,pieza,modelo,()=>s,{id:0},{hora:12},limites('museo'))
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}}
const b=await new GLTFExporter().parseAsync(scene,{binary:true})
writeFileSync(process.argv[2]||'../Casa-0395.glb',new Uint8Array(b))
