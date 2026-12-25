import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cargarFase4,MAX_CARAS} from '../modules/capilla-interior/src/fase4.js'

const archivo=async()=>({default:new Uint8Array(await readFile(new URL('../modules/capilla-interior/modelos/capilla-fase4.bin',import.meta.url)))})
// Sin decodificador de imagen en Node; las texturas se prueban en el navegador.
const loader=()=>new GLTFLoader().register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new T.Texture()}))

test('El interior de la fase 4 cabe en la planta OSM y separa los materiales que se cortan',async()=>{
 const f=await cargarFase4(archivo,loader())
 assert.ok(f.caras>300000&&f.caras<=MAX_CARAS)
 const mats=g=>{const s=new Set();g.traverse(m=>{if(m.isMesh)s.add(m.material)});return s}
 const fijos=mats(f.fijo)
 for(const m of mats(f.muros))assert.ok(!fijos.has(m),m.name)
 for(const g of [f.fijo,f.muros]){
  g.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(g,true)
  console.log(b.min.toArray(),b.max.toArray())
  assert.ok(b.min.x>-4.35&&b.max.x<4.35&&b.min.z>-9.58&&b.max.z<9.58&&b.min.y>-.4)
 }
 for(const n of ['Suelo','Altar','Clemencia','EcceHomo','Mobiliario'])assert.ok(f.fijo.getObjectByName('C4_'+n),n)
 f.encender(true);assert.ok([...fijos].some(m=>m.emissiveIntensity>0))
 f.encender(false)
})
test('Un binario ausente se comunica para conservar el interior anterior',async()=>{
 await assert.rejects(cargarFase4(async()=>{throw Error('ausente')},loader()),/ausente/)
})
