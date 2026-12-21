import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scene,city,groups,roofs,T} from './escena29.mjs'
import {adaptarCapilla} from '../interior33.js'
import {ANCHOR,P} from '../modules/capilla-interior/src/index.js'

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
const sincronizar=adaptarCapilla(scene,groups,cota)
const solera=groups.base.children.find(m=>m.material?.name==='floor')
function vista(abierta,noche=false,elev=.8,azimut=0){
 city.update(0,0,27,2,80)
 roofs.toggle('capilla',abierta)
 roofs.update(.6,{a:azimut,elev})
 assert.equal(sincronizar(roofs.activo('capilla'),noche,0),abierta)
 scene.updateMatrixWorld(true)
 return scene.getObjectByName('Capilla_Interior')
}

test('Losas continuas hasta los zócalos y umbrales, con el terreno bajo la piedra',()=>{
 const cap=vista(true)
 const losa=cap.getObjectByName('Pavimento_nave').children.find(m=>m.material.name==='floor')
 assert.ok(losa.visible&&cap.visible&&!solera.visible)
 const {position,uv,normal}=losa.geometry.attributes
 for(let i=0;i<position.count;i++)if(normal.getY(i)>.99){
  assert.ok(Math.abs(uv.getX(i)*6-position.getX(i))<1e-5)
  assert.ok(Math.abs(uv.getY(i)*6+position.getZ(i))<1e-5)
 }
 const y=cota+ANCHOR.y
 const limites=new T.Box3(new T.Vector3(-4.3,y-.85,-9.5),new T.Vector3(4.3,y+.5,9.5))
 // Recortar la lista de triángulos candidatos antes de lanzar los rayos.
 // Algunas mallas urbanas comparten geometría con toda una franja de ciudad.
 const vertices=[],v=new T.Vector3(),tri=[v,v.clone(),v.clone()],caja=new T.Box3()
 scene.traverseVisible(m=>{
  if(!m.isMesh||(!m.userData.suelo&&m.material?.name!=='grass')||
     !limites.intersectsBox(new T.Box3().setFromObject(m)))return
  const p=m.geometry.attributes.position,idx=m.geometry.index
  for(let i=0;i<(idx?.count??p.count);i+=3){
   for(let j=0;j<3;j++)tri[j].fromBufferAttribute(p,idx?idx.getX(i+j):i+j).applyMatrix4(m.matrixWorld)
   if(limites.intersectsBox(caja.setFromPoints(tri)))for(const punto of tri)vertices.push(punto.x,punto.y,punto.z)
  }
 })
 assert.ok(vertices.length>0)
 const sector=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const candidatos=[losa,new T.Mesh(sector,new T.MeshBasicMaterial({side:T.DoubleSide}))]
 const r=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.3)
 let n=0,min=Infinity
 for(let i=-21;i<=21;i++)for(let j=-47;j<=47;j++){
  const x=i*.2+.007,z=j*.2+.003
  r.ray.origin.set(x,y+.35,z)
  const hits=r.intersectObjects(candidatos,false)
  assert.ok(hits[0]?.object===losa,'Pavimento descubierto en '+x+', '+z)
  assert.ok(Math.abs(hits[0].point.y-y)<.00001)
  const terreno=hits.find(h=>h.object!==losa)
  assert.ok(terreno)
  min=Math.min(min,y-terreno.point.y)
  n++
 }
 assert.ok(min>.01)
 console.log('Rayos en la planta de la capilla',n,'· separación mínima del terreno (m)',min)
})

test('Sin doble suelo al abrir y cerrar, con el peldaño y la altura del altar originales',()=>{
 const r=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.3)
 for(const [abierta,noche,elev,a] of [[true,false,.5,1.1],[false,false,1,0],[true,true,1.2,-.8],[false,true,.9,.2]]){
  const cap=vista(abierta,noche,elev,a)
  const visibles=[]
  scene.traverseVisible(o=>{if(o.isMesh&&['floor','floorPresb'].includes(o.material?.name))visibles.push(o)})
  assert.equal(cap.visible,abierta)
  assert.equal(solera.visible,!abierta)
  assert.equal(visibles.filter(o=>o.material.name==='floor').length,1)
  for(const [x,z,dy] of [[.05,3,0],[3.72,4,0],[1.49,9,0],[.1,-1.7,P.presb.floor],[.1,-4,P.presb.floor+P.presb.altarStep]]){
   r.ray.origin.set(x,cota+1,z)
   const hit=r.intersectObjects(visibles,false)[0]
   assert.ok(Math.abs(hit.point.y-(cota+ANCHOR.y+(abierta?dy:0)))<.00001)
  }
 }
})
