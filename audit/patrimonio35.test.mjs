import {BAJA,dentro as dentro45} from '../capilla45/datos45.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scene,city,groups,roofs,T,suelo} from './escena29.mjs'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {adaptarCapilla} from '../interior33.js'
import {cargarFase4} from '../modules/capilla-interior/src/fase4.js'
import {ANCHOR} from '../modules/capilla-interior/src/params.js'

test('Los claustros conservan fachada, cubierta y selección sin aceptar el desmontaje',()=>{
 city.update(116,628,42,2,100)
 const cubierta=city.part('r3394133','cubierta'),estructura=city.part('r3394133','estructura')
 scene.updateMatrixWorld(true)
 const seleccion=new T.Raycaster(new T.Vector3(116.76,55,628),new T.Vector3(0,-1,0))
 assert.equal(city.select(seleccion),11)
 const y=cubierta.position.y
 assert.ok(estructura?.isMesh&&cubierta?.isMesh&&cubierta.visible)
 assert.deepEqual(roofs.lista().map(e=>[e.id,e.landmark]),[['capilla',0],['santa-maria',4],['san-francisco',5]])
 for(const on of [true,false,undefined]){
  assert.equal(roofs.toggle('claustros-sf',on),false)
  roofs.update(.7,{a:.3,elev:1})
  assert.equal(roofs.abierto('claustros-sf'),false)
  assert.equal(roofs.progreso('claustros-sf'),0)
  assert.ok(cubierta.visible&&estructura.visible)
  assert.equal(city.select(seleccion),11)
  assert.equal(cubierta.position.y,y)
 }
})

const cota=groups.base.userData.rigido
// 0.39: el único interior del juego es la fase 4. Se lee el mismo binario, sin imágenes (Node no las decodifica)
const cargar=()=>cargarFase4(async()=>({default:new Uint8Array(await readFile(new URL('../modules/capilla-interior/modelos/capilla-fase4.bin',import.meta.url)))}),new GLTFLoader().register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new T.Texture()})))
const viejos=['inside','nave','ribs','grille','EcceHomo'].map(k=>groups[k])
const sincronizar=adaptarCapilla(scene,groups,cota,null,()=>{},null,{cargar})
await sincronizar.precargar(true)
const solera=groups.base.children.find(m=>m.material?.name==='floor')
function vista(abierta,noche=false,elev=.8,azimut=0){
 city.update(0,0,27,2,80)
 roofs.toggle('capilla',abierta)
 roofs.update(.6,{a:azimut,elev})
 assert.equal(sincronizar(roofs.activo('capilla'),noche,0),abierta)
 scene.updateMatrixWorld(true)
 return scene.getObjectByName('Capilla_interior')
}

test('El interior antiguo no está en la escena y el nuevo se abre y se cierra solo con visibilidad',()=>{
 for(const g of viejos)assert.equal(g.parent,null)
 vista(false);const cuenta=()=>{let k=0;sincronizar.raiz.traverse(()=>k++);groups.shell.traverse(()=>k++);return k},n=cuenta()
 for(const [abierta,noche,elev,a] of [[true,false,.5,1.1],[false,false,1,0],[true,true,1.2,-.8],[false,true,.9,.2]]){
  const cap=vista(abierta,noche,elev,a);assert.equal(cap.visible,abierta);assert.equal(solera.visible,!abierta);assert.equal(sincronizar.fase4.muros.visible,abierta)
 }
 assert.equal(cuenta(),n,'abrir y cerrar no crea ni quita objetos')
})

// 0.45 (Operación Viveiro Real, D3): la nave está a su cota real, por debajo de la calle, y el terreno se abre bajo ella (abrirSuelo)
test('El pavimento cubre la planta de la nave a su cota y el terreno se abre bajo él',()=>{
 const cap=vista(true),y=cota+ANCHOR.y+BAJA,suelos=[];cap.traverse(o=>{if(o.isMesh&&/C4_Suelo/.test(o.name+o.parent?.name)){o.material.side=T.DoubleSide;suelos.push(o)}});assert.ok(suelos.length)
 const r=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.6);let n=0,min=9,fuera=0
 for(let i=-7;i<=7;i++)for(let j=0;j<=15;j++){
  const x=i*.4+.007,z=j*.5+.003;r.ray.origin.set(x,y+.6,z);const h=r.intersectObjects(suelos,false)[0];if(!h){fuera++;continue}
  assert.ok(Math.abs(h.point.y-y)<.06,'cota del suelo en '+x+', '+z+': '+(h.point.y-y));assert.ok(dentro45(x,z),'fuera del hueco del terreno en '+x+', '+z);min=Math.min(min,suelo(x,z)-h.point.y);n++
 }
 console.log('Pavimento de la fase 4:',n,'puntos,',fuera,'sin losa, bajo la calle',min.toFixed(3),'m');assert.ok(n>200&&fuera<n*.1);assert.ok(min>.3)
})
