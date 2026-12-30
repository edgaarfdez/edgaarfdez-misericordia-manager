import test from 'node:test'
import assert from 'node:assert/strict'
import {district,mapData} from '../escena29.mjs'

// Comparar también las costuras de materiales y los atributos de vértice.
// La duración depende del equipo. Lo obligatorio es poder interrumpir el trabajo.
test('Chamorro y dos sectores del centro se pueden reanudar sin alterar el modelo',()=>{
 for(const id of ['321495091','195272453','195079971']){
  const fila=mapData.buildings.find(r=>r[0]===id)
  assert(fila,id)
  for(const nivel of [0,1,2]){
   const ref=district([fila],nivel,true).geometry
   const pasos=district([fila],nivel,true,true)
   assert.equal(typeof pasos.next,'function')
   let n=0,s
   do{s=pasos.next();n++}while(!s.done&&n<5000)
   assert(s.done)
   if(id==='321495091')assert(n>10,'No se puede construir el campo de una sola vez')
   const actual=s.value.geometry
   assert.deepEqual(Object.keys(actual.attributes),Object.keys(ref.attributes))
   for(const [k,v] of Object.entries(ref.attributes)){
    const a=actual.attributes[k]
    assert.equal(a.itemSize,v.itemSize)
    assert.equal(a.normalized,v.normalized)
    assert.deepEqual(a.array,v.array,id+' '+nivel+' '+k)
   }
   actual.dispose();ref.dispose()
  }
 }
})
