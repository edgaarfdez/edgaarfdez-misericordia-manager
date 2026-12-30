import {test} from 'node:test'
import assert from 'node:assert/strict'
import {destinos,limites,acceso,mover,locales} from './lugares.mjs'
const u={hogar:'a',relaciones:{},mundo:{}}
test('Horario, propiedad, permiso y amistad',()=>{
 const [mi,otro]=destinos([],[{id:'a',capacidad:1},{id:'b',capacidad:2,residentes:[3]}],u)
 const j={hora:12},a=l=>acceso(l,j,u)
 assert.equal(a(mi),'');assert.ok(a(otro));u.relaciones[3]={valor:33};assert.equal(a(otro),'Sin invitación')
 assert.ok(a({uso:'colegio'}));u.mundo.permiso=true;assert.equal(a({uso:'colegio'}),'')
 assert.ok(locales.length>50);for(const l of locales){assert.equal(a(l),''); assert.ok(acceso(l,{hora:2},u))}
})
test('Movimiento continuo sin atravesar altar, cama ni mostrador',()=>{
 for(const uso of ['capilla','casa','tienda']){
  const l=limites(uso),p={x:l.x||0,z:l.inicio}
  mover(p,l,0,-12);assert.ok(p.z>=l.min&&p.z<l.inicio)
  if(uso==='tienda')assert.ok(p.z>.5)
  mover(p,l,20,20);assert.ok(p.x<=l.ancho&&p.z<=l.fondo)
 }
})
