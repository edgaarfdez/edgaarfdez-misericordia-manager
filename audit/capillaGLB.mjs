import {buildCapillaInterior,ANCHOR} from '../modules/capilla-interior/src/index.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {groups} from './escena29.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
globalThis.FileReader=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
}
const cap=buildCapillaInterior({textures:false,shadows:false})
const api=cap.userData.api
cap.position.y=groups.base.userData.rigido+ANCHOR.y
assert(Number.isFinite(cap.position.y))
api.setCutaway('seccion');api.setWalls(false);api.collections.Iluminacion.visible=false
delete cap.userData.api
console.log(cap.position.y,api.stats())
const data=Buffer.from(await new GLTFExporter().parseAsync(cap,{binary:true,onlyVisible:true}))
assert(data.toString('utf8',0,4)==='glTF'&&data.readUInt32LE(8)===data.length)
const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
assert(doc.meshes.length&&doc.nodes.find(o=>o.name==='Capilla_Interior'))
writeFileSync(process.argv[2]||'Capilla-Interior-0330.glb',data)
console.log(data.length,doc.meshes.length,doc.materials.length)
