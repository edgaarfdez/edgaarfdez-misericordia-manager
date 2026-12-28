import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play,verify} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
import {balance} from '../engine.mjs'
import {resumen} from '../fluido/medidor.js'
test('48 horas a paso de un minuto, con recuperación horaria y cita',()=>{
 let a=play(fresh(),{type:'gestion',op:'cita',tipo:'flowers'})
 const b=structuredClone(a),inicio=a.ciudad.min
 for(let i=1;i<=2880;i++){
  avanzar(a,1)
  if(i%60===0)a=verify(JSON.parse(JSON.stringify(a)))
 }
 avanzar(b,2880)
 assert.equal(a.ciudad.min,inicio+2880)
 assert.deepEqual(a.ciudad.ejecutadas,b.ciudad.ejecutadas)
 assert.deepEqual(a.ciudad.grupos,b.ciudad.grupos)
 assert.equal(balance(a),balance(b))
 assert.ok(a.hermandad.citas[0].fin)
})
test('Dos pestañas y respaldo inválido conservan los bytes sin sobrescribir',async t=>{
 const key='mm.v02.career',datos=new Map(),antes=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)}})
 t.after(()=>{if(antes)Object.defineProperty(globalThis,'localStorage',antes);else delete globalThis.localStorage})
 const a=await import('../store.js?a'),b=await import('../store.js?b')
 const s=fresh();a.commit(s,null,true)
 const anterior=b.recover()
 a.commit(play(s,{type:'advance'}),s)
 assert.throws(()=>b.commit(anterior,b.copiaGuardada()),/conflict/)
 assert.equal(a.recover().week,2)
 datos.set(key,'{');datos.set(key+'.backup','{}')
 assert.throws(()=>b.recover())
 assert.equal(datos.get(key),'{');assert.equal(datos.get(key+'.backup'),'{}')
})
test('Percentiles de frecuencia calculados a partir de intervalos reales',()=>{
 const r=resumen([10,20,25,50,100])
 assert.equal(r.fpsP50,40);assert.equal(r.fpsP1,10);assert.equal(r.tirones,1)
})
import {posicion391,ruta391} from '../fluido/ruta391.mjs'
test('La ruta mantiene sus extremos y atraviesa el puente a velocidad constante',()=>{
 assert.deepEqual(posicion391(0),[0,0])
 assert.deepEqual(posicion391(1),[-70.76,519.36])
 let minimo=Infinity
 for(let i=1;i<=3000;i++){
  const [x,z]=posicion391(i/3000),[a,b]=posicion391((i-1)/3000)
  minimo=Math.min(minimo,Math.hypot(x+64,z-399))
  assert.ok(Math.hypot(x-a,z-b)<.18&&z>b)
 }
 assert.ok(minimo<.1);assert.equal(ruta391.duracionMs,30000)
})

import {completar} from './huellas391.mjs'
import {readFileSync} from 'node:fs'
const leer391=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)))
test('Intercambio v2 conserva propietarios, contornos y patios en las 64 celdas',()=>{
 const ciudad=leer391('city.json'),extra=leer391('volumes.json'),planta=leer391('planta.json')
 const base=new Map(ciudad.buildings.map(([id,p])=>[String(id),p]))
 const celdas=leer391('Atlas-0390.geojson').features
 assert.equal(new Set(celdas.map(f=>f.properties.id)).size,64)
 const lista=celdas.flatMap(({properties:p})=>
  p.edificios.map(i=>({id:String(i),celda:p.id,huellaXZ_m:base.get(String(i))??null})))
 const salida=completar(lista,extra.models,ciudad.courts,planta)
 assert.equal(new Set(salida.map(e=>e.celda)).size,37)
 assert.equal(new Set(salida.map(e=>e.id)).size,752)
 assert.deepEqual(salida.map(e=>[e.id,e.celda]),lista.map(e=>[e.id,e.celda]))
 assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(salida,e=>e.fuente)).map(([k,v])=>[k,v.length])),
  {'city.buildings':727,'volumes.models':12,'city.courts':8,planta:5})
 assert.equal(salida.flatMap(e=>e.huecosXZ_m).length,8)
 for(const [id,,,,r] of ciudad.courts){
  const e=salida.find(e=>e.id===id)
  assert.deepEqual([e.huellaXZ_m,...e.huecosXZ_m],r)
 }
 for(const e of salida)if(base.has(e.id))assert.deepEqual(e.huellaXZ_m,base.get(e.id))
})
test('Intercambio v2 rechaza ausencias, fuentes dobles, datos inválidos y patios rellenos',()=>{
 const lista=[{id:'a',celda:'A1'}],p=[[0,0],[2,0],[0,2]]
 assert.throws(()=>completar(lista,[],[],{}),/Falta huella/)
 assert.throws(()=>completar(lista,[['a',p]],[],{a:p}),/duplicado/)
 assert.throws(()=>completar(lista,[],[],{a:[...p,[NaN,1]]}),/Coordenada/)
 const patio=[[.1,.1],[.2,.1],[.1,.2]]
 assert.throws(()=>completar(lista,[],[['a','',0,0,[p,patio],[p]]],{}),/Superficie/)
})
