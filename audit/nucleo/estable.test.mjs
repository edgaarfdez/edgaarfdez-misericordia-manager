import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play} from '../../simulation.mjs'
import {crearCoche41} from '../../conducir/coche41.mjs'
import {vias35} from '../../trafico35.mjs'

const key='mm.v02.career'
function almacen(t){
 const datos=new Map(),antes=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const storage={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)}
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
 t.after(()=>{if(antes)Object.defineProperty(globalThis,'localStorage',antes);else delete globalThis.localStorage})
 return {datos,storage}
}
test('Dos pestañas, conflicto al guardar y recuperación desde el respaldo verificado',async t=>{
 const {datos}=almacen(t)
 const a=await import('../../store.js?primera'),b=await import('../../store.js?segunda')
 a.commit(fresh(),null,true)
 const anterior=datos.get(key),partida=b.recover()
 a.guardarActual(play(a.recover(),{type:'advance'}))
 assert.equal(datos.get(key+'.backup'),anterior)
 assert.throws(()=>b.guardarActual(partida),/conflict/)
 assert.equal(a.recover().week,2)
 datos.set(key,'{roto')
 const recuperada=b.recover()
 assert.equal(recuperada.week,1)
 b.guardarActual(play(recuperada,{type:'advance'}))
 assert.equal(datos.get(key+'.backup'),anterior)
 assert.equal(a.recover().week,2)
})
test('Si se agota la cuota o falla la validación se conserva el último guardado',async t=>{
 const {datos,storage}=almacen(t),a=await import('../../store.js?cuota')
 a.commit(fresh(),null,true)
 const raw=datos.get(key),set=storage.setItem
 storage.setItem=(k,v)=>{if(k===key)throw Error('cuota');set(k,v)}
 assert.throws(()=>a.guardarActual(play(a.recover(),{type:'advance'})),/cuota/)
 assert.equal(datos.get(key),raw)
 storage.setItem=set
 assert.throws(()=>a.guardarActual(null))
 assert.equal(datos.get(key),raw)
 a.guardarActual(play(a.recover(),{type:'advance'}))
 assert.equal(a.recover().week,2)
})
test('Se reutiliza el eje vial sin memorizar los obstáculos ni el suelo',()=>{
 let llamadas=0,cerrado=false
 const vias=vias35.map(v=>({largo:v.largo,en(s){llamadas++;return v.en(s)}}))
 const col={preparar(){},suelo:()=>cerrado?null:0,apartar:(x,z)=>({x,z})}
 const c=crearCoche41({col,vida:()=>({ponerCoche41(){}}),vias})
 const p=vias35[0].en(2)
 assert(c.aparcar(p))
 const n=llamadas
 assert(n>0)
 cerrado=true
 assert(!c.aparcar(p))
 assert.equal(llamadas,n)
 cerrado=false
 assert(c.aparcar(p))
 assert.equal(llamadas,n)
})
