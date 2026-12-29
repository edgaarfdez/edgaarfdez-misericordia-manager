import {test} from 'node:test'
import assert from 'node:assert/strict'
import {objeto,urbano} from './objetos.mjs'
import {limites,mover} from './lugares.mjs'
test('Objetos alcanzables en zonas libres y selección por distancia',()=>{
 for(const [uso,ids] of [['casa',['dormir','aseo','sofá','mesa','cocina','armario']],['capilla',['rezar','banco']],['súper',['estante','caja']],['café',['mesa','caja']]]){
  const l=limites(uso),vistos=new Set(),pila=[{x:l.x||0,z:l.inicio}],celdas=new Set()
  while(pila.length){
   const p=pila.pop(),k=Math.round(p.x*10)+','+Math.round(p.z*10)
   if(celdas.has(k))continue
   celdas.add(k);vistos.add(objeto({l:{uso},p})?.id)
   for(const [dx,dz] of [[.1,0],[-.1,0],[0,.1],[0,-.1]]){const q={...p};mover(q,l,dx,dz);pila.push(q)}
  }
  for(const id of ids)assert.ok(vistos.has(id),uso+' '+id)
 }
})
test('Papeleras en las mismas coordenadas que el paseo y paradas en línea',()=>{
 const o=urbano([],[[1,2,3],[2,3,0]],[[1,1],[3,4]])
 assert.equal(o[0].x,3.6);assert.equal(o[2].i,1)
})
