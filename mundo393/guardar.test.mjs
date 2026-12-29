import {test} from 'node:test'
import assert from 'node:assert/strict'
import {commit,recover} from '../store.js'
import {fresh} from '../simulation.mjs'
import {iniciar,empezar} from './vida.mjs'
import {iniciales} from '../necesidades3611.mjs'
test('Partida antigua, guardado real, copia de seguridad y saldo independiente',()=>{
 const db=new Map();globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 const s=fresh();commit(s,null,true)
 const previo=recover(),u=s.ciudad.personal={nombre:'Sol',id:0,necesidades:iniciales(),historial:[],relaciones:{},habilidades:{},bolsa:1,provisiones:3}
 u.mundo={};commit(s,previo);assert.equal(recover().ciudad.personal.mundo.dinero,8500)
 const m=iniciar(u);m.interior='local1';m.pos={x:0,z:1,yaw:0,giro:3};m.bolsa.Agua--;m.dinero-=120
 empezar(u,'turno');commit(s,previo)
 assert.deepEqual(recover().ciudad.personal.mundo,m);assert.deepEqual(s.budget,previo.budget)
 m.dinero=-1;assert.throws(()=>commit(s,null));assert.equal(recover().ciudad.personal.mundo.dinero,8380)
})
