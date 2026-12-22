import test from 'node:test'
import assert from 'node:assert/strict'
import {sentido,calzada,este,oeste} from '../cruce3611.mjs'
import {fase} from '../trafico34.mjs'
test('Cada sentido del paso se regula una única vez, desde fuera de la calzada',()=>{
 const nodos=['calle:-61500:302340',oeste,'costa368:cruce:1','costa368:cruce:2','costa368:cruce:3',este,'calle:-54557:303493']
 for(const direccion of [1,-1]){
  const camino=direccion===1?nodos:nodos.toReversed()
  assert(!calzada(camino[0])&&!calzada(camino.at(-1)))
  assert(camino.slice(1,-1).every(calzada))
  assert.equal(sentido(camino[0],camino[1]),direccion)
  for(let i=1;i<camino.length-1;i++)assert.equal(sentido(camino[i],camino[i+1]),0)
 }
 assert.equal(Array.from({length:41},(_,i)=>fase(i)).filter(f=>f==='peatones').length,8)
})
