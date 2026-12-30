import test from 'node:test'
import assert from 'node:assert/strict'
import {conectar,caminante} from '../rutas32.mjs'
import {peatonal,superficie} from '../suelo3612.mjs'
import {circulacion35,vias35} from '../trafico35.mjs'
import {regular} from '../trafico34.mjs'
import {crearCoche41} from '../conducir/coche41.mjs'
import {acceso,destinos,mover,limites} from '../mundo393/lugares.mjs'

test('Cierre durante el paseo y reapertura en la red de vecinos',()=>{
 const nodos=new Map()
 for(const [id,x,z] of [['a',0,0],['b',1,0],['c',2,0],['d',1,1]])
  nodos.set(id,{id,x,y:0,z,nivel:'acceso',salidas:[]})
 for(const [a,b,d] of [['a','b',1],['b','c',1],['a','d',1.42],['d','c',1.42]]){
  nodos.get(a).salidas.push([b,d,'steps']);nodos.get(b).salidas.push([a,d,'steps'])
 }
 const red=conectar(nodos),npc=peatonal(red),actor=caminante(red,{},'a')
 assert(actor.ir('c'));actor.avanzar(.5);red.cerrar('b')
 assert.deepEqual(npc.ruta('a','c').camino,['a','d','c'])
 actor.avanzar(.5);assert.equal(actor.punto.x,0)
 actor.avanzar(4);assert.equal(actor.nodo.id,'c')
 red.cerrar('b',false);assert.equal(npc.ruta('a','c').metros,2)
 assert.equal(npc.ruta('a','c',true),null)
})
test('Corte de la procesión sin retirar vehículos en circulación',()=>{
 const t=circulacion35(null,60),antes=new Map(t.autos.map(a=>[a.id,a.p]))
 t.paso(.1,12,[],null,true,{rutaViva:'completo'})
 for(const [id,p] of antes){
  const a=t.autos.find(a=>a.id===id)
  assert(a);assert(Math.hypot(a.p.x-p.x,a.p.z-p.z)<2)
 }
})
test('Señales y continuidad de carriles',()=>{
 for(const tipo of ['glorieta','ceda','stop']){
  assert(regular(tipo,1,1,true,'verde',true))
  assert(!regular(tipo,0,0,false,'verde',true))
 }
 assert(regular('stop',0,0,false,'verde',false))
 assert(regular('semáforo',6,1,false,'rojo'))
 for(const via of vias35)for(let s=0;s<via.largo;s+=.05){
  const p=via.en(s),q=via.en(s+.05)
  assert(Math.hypot(p.x-q.x,p.z-q.z)<.051)
  assert(!['acera','borde'].includes(superficie(p.x,p.z)))
 }
})
test('No bajar del coche cruzando una valla',()=>{
 const col={suelo:()=>0,apartar:(x,z)=>({x,z}),preparar(){},rayo:()=>1}
 const c=crearCoche41({col,vida:()=>({coche41:()=>({x:0,y:0,z:0,rumbo:0})}),vias:[]})
 assert(c.recuperar());assert.equal(c.salida(),null)
 col.rayo=()=>Infinity;assert(c.salida())
})
test('Propiedad, invitación, matrícula, horarios y límites interiores',()=>{
 const u={hogar:1,mundo:{},relaciones:{}},j={hora:12}
 const [casa,otra]=destinos([], [1,2].map(id=>({id,capacidad:2,a:0,signo:1,residentes:[3]})),u)
 assert.equal(acceso(casa,j,u),'');assert(acceso(otra,j,u))
 u.relaciones[3]={valor:32};assert.equal(acceso(otra,j,u),'Sin invitación')
 assert(acceso({uso:'colegio'},j,u))
 for(const uso of ['estación','capilla','súper']){
  assert(acceso({uso},{hora:2},u));assert.equal(acceso({uso},j,u),'')
 }
 const l=limites('casa'),p={x:l.x,z:l.inicio}
 mover(p,l,20,20);assert(p.x<=l.ancho&&p.z<=l.fondo)
})

import {enlazarAccesos,umbralSupermercado} from '../accesosAstra2.mjs'
test('Gadis y estación enlazan con su acera sin perforar cierres',()=>{
 for(const [id,x,z,p] of [
  ['estacion-acceso',139.163,529.575,{x:140.17,z:524.19}],
  ['estacion-cafeteria',130.89,527.5,{x:132.41,z:522.57}],
  ['supermercado-acceso',226.52,515.83,umbralSupermercado([225.65,.6,507.15])]
 ]){
  const red=conectar(new Map([['a',{id:'a',x,z,y:0,nivel:'calle',salidas:[]}]]))
  const enlazar=b=>enlazarAccesos(red,[{...p,id}],()=>-.078,b)
  enlazar(()=>true);assert.equal(red.nodos.size,1)
  enlazar(()=>false);enlazar(()=>false)
  assert.equal(red.aristas.length,1)
  const q=red.cerca(p.x,p.z,.7)
  assert.equal(q.id,'umbral:'+id)
  assert(peatonal(red).ruta('a',q.id))
 }
})
