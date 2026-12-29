import {test} from 'node:test'
import assert from 'node:assert/strict'
import {iniciar,pasoVida} from './vida.mjs'
import {comprar,trabajar,oferta,precios} from './negocios.mjs'
import {iniciales} from '../necesidades3611.mjs'
test('Todos los tipos, cobro, acceso, horario, existencias y saldo',()=>{
 for(const uso in oferta){
  const u={habilidades:{Organización:0},historial:[],necesidades:iniciales()},m=iniciar(u),l={id:uso,uso},j={hora:13,min:780,fecha:new Date()}
  m.permiso=true;const id=oferta[uso][0]
  assert.ok(comprar(u,l,j,id));m.interior=l.id
  assert.ok(comprar(u,l,{...j,hora:3},id));assert.equal(m.dinero,8500)
  assert.equal(trabajar(u,l,j),'');assert.ok(comprar(u,l,j,id));pasoVida(u,30,1)
  assert.equal(comprar(u,l,j,id),'');assert.equal(m.dinero,9950-precios[id])
  m.locales[uso].stock[id]=0;assert.ok(comprar(u,l,j,id))
  m.dinero=0;assert.ok(comprar(u,l,j,id))
 }
})
