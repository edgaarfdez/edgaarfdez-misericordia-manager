import {portalon} from '../capilla45/estado45.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {escena35} from '../escena35.js'
import {accesos} from '../vecinos35.mjs'

const tipos='turismo utilitario familiar suv furgoneta reparto taxi moto ciclomotor bicicleta mantenimiento policía ambulancia bomberos'.split(' ')
const via={en:s=>({x:0,y:.025*s,z:s})}
const coches=tipos.map((tipo,i)=>({id:i+1,s:10*i,p:via.en(10*i),via,tipo,v:4,urgente:true,freno:true,intermitente:1}))
const gente=Array.from({length:150},(_,i)=>({id:i+1,edad:6+i%76,a:{punto:{x:10+2*i,y:0,z:0}},v:1.5,giro:.2,social:!(i%4),sentado:!(i%7),corre:i%5===1}))
const asientos=Array.from({length:4},(_,i)=>({x:i*2,y:0,z:4,giro:1,ocupante:i+1,mesa:i>>1,tipo:i<2?'banco':'terraza'}))
function caso(){
 const g=new T.Group(),e=escena35(g)
 function render(t,v=9,visible=()=>true){
  e.dibujar({luz:.25,lluvia:.77,temp:7},{puertas:accesos.map(()=>t)},{gente,asientos},coches,.05,visible,{x:5,z:0,v},t,1)
  g.updateMatrixWorld(true)
 }
 const porTipo=k=>g.children.find(m=>m.name==='Cidade · '+k)
 return {g,e,render,porTipo}
}
test('Lotes, LOD, selección por instancia, cámara y liberación de recursos',()=>{
 const {g,e,render,porTipo}=caso()
 render(0)
 const conteo=()=>g.children.filter(m=>m.visible).reduce((a,m)=>a+m.count,0)
 const cerca=conteo()
 assert.equal(e.activos.size,164)
 assert.ok(g.children.length<=18)
 for(const m of g.children){
  assert.ok(m.instanceMatrix.array.every(Number.isFinite),m.name)
  assert.ok(!m.instanceColor||m.instanceColor.array.every(Number.isFinite),m.name)
 }
 const hit=x=>new T.Raycaster(new T.Vector3(x,10,0),new T.Vector3(0,-1,0)).intersectObjects(g.children,false)[0]
 assert.equal(e.entidad(hit(0)),coches[0])
 assert.equal(e.entidad(hit(12)),gente[1])
 render(.2,120)
 assert.ok(conteo()<cerca)
 render(.5,460)
 assert.ok(conteo()<cerca/2)
 assert.equal(e.activos.size,164)
 render(.8,8,p=>p.x>175)
 assert.equal(e.activos.size,gente.filter(n=>n.a.punto.x>175).length)
 assert.equal(e.entidad(hit(244)),gente[117])
 assert.ok(porTipo('caja').count>0||porTipo('torso').count>0)
 e.destruir()
 assert.equal(g.children.length,0)
})
test('Seis accesos con giro reversible de las hojas y estados independientes del reloj',()=>{
 const {e,render,porTipo}=caso()
 function hojas(t){
  render(t)
  const m=porTipo('caja'),p=[]
  for(let i=0;i<m.count;i++)if(m.userData.ids35[i]?.puerta35)p.push(m.instanceMatrix.array.slice(i*16,i*16+16))
  return p
 }
 // 0.45 (Operación Viveiro Real, D2): las dos puertas de la capilla ya no son hojas superpuestas; mueven los postigos reales de capilla45
 const cap=[],a=hojas(0);cap.push([...portalon.vecinos]);const b=hojas(.3);cap.push([...portalon.vecinos]);const c=hojas(1);cap.push([...portalon.vecinos])
 assert.equal(new Set(porTipo('caja').userData.ids35.filter(o=>o?.puerta35)).size,4)
 assert.notDeepEqual(cap[0],cap[1]);assert.notDeepEqual(cap[1],cap[2])
 assert.notDeepEqual(a,b);assert.notDeepEqual(b,c);assert.deepEqual(a,hojas(0))
 e.destruir()
})
