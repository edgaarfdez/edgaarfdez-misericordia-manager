import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {buildCapillaInterior,PATRIMONIO} from '../modules/capilla-interior/src/index.js'
import {cargarPiezas} from '../modules/capilla-interior/src/carga35.js'

// Mismos blobs de los tres GLB optimizados en 05d3bcf869c9105c5f63aa4dbc900f1944baa72b.
const hashes={
 retablo:'27934278eeb530414975c300682c189f06e6388d',
 eccehomo:'3a4183c4fcd8d9216dbba3b161cf55a9bd21f81e',
 clemencia:'3fcbcac6ebf7193181480f759f6ca7327b943fb9'
}
const archivos=Object.fromEntries(Object.entries(PATRIMONIO).map(([id,p])=>[id,async()=>({
 default:new Uint8Array(await readFile(new URL('../modules/capilla-interior/modelos/'+p.file+'.bin',import.meta.url)))
})]))

test('Los tres GLB corresponden a los originales y no requieren texturas externas',async()=>{
 for(const [id,leer] of Object.entries(archivos)){
  const b=Buffer.from((await leer()).default)
  assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),hashes[id])
  assert.equal(b.toString('utf8',0,4),'glTF')
  assert.equal(b.readUInt32LE(8),b.length)
  const n=b.readUInt32LE(12)
  const doc=JSON.parse(b.toString('utf8',20,20+n))
  assert.ok(doc.images.length>0&&doc.buffers.every(a=>!a.uri))
  for(const im of doc.images){
   assert.equal(im.uri,undefined)
   const pos=28+n+(doc.bufferViews[im.bufferView].byteOffset||0)
   assert.equal(b.toString('hex',pos,pos+8),'89504e470d0a1a0a')
  }
 }
})

test('GLTFLoader en Node valida mallas, cotas y sustitución sin duplicar tallas al reabrir',async()=>{
 // Sin decodificador de imagen del navegador. La prueba WebGL lee los PNG.
 const loader=new GLTFLoader().register(()=>({name:'soloGeometria',loadTexture:async()=>new T.Texture()}))
 const root=buildCapillaInterior({textures:false})
 root.userData.api.setCutaway('seccion')
 root.userData.api.setWalls(false)
 const r=await cargarPiezas(root,archivos,loader)
 await cargarPiezas(root,archivos,loader)
 for(const [id,spec] of Object.entries(PATRIMONIO)){
  assert.ok(r[id].caras>=50000,JSON.stringify(r))
  const nodos=root.userData.api.selectables().filter(o=>o.userData.id===spec.id)
  assert.equal(nodos.length,1)
  const m=nodos[0],box=new T.Box3().setFromObject(m,true)
  console.log(id,r[id].caras,box.min.toArray(),box.max.toArray())
  assert.ok(m.visible&&m.parent.visible&&box.min.x>-4.35&&box.max.x<4.35&&box.min.z>-9.57&&box.max.z<-.3)
  assert.ok(Math.abs(box.min.y-spec.pos[1])<.08)
  for(const nombre of spec.replaces){
   const anterior=root.getObjectByName(nombre)
   assert.ok(!anterior.visible&&!anterior.userData.selectable)
  }
 }
})

test('Si falta una pieza el volumen previo se mantiene visible',async t=>{
 const root=buildCapillaInterior({textures:false})
 const aviso=t.mock.method(console,'warn',()=>{})
 const r=await cargarPiezas(root,{retablo:async()=>{throw Error('GLB ausente')}})
 assert.match(r.retablo.error,/GLB ausente/)
 assert.equal(aviso.mock.callCount(),1)
 assert.ok(root.getObjectByName('Retablo_estructura').visible)
})
