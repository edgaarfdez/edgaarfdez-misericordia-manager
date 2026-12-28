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
