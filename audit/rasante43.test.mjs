import test from 'node:test'
import assert from 'node:assert/strict'
import {nodoConRasante} from '../rasanteRed43.mjs'
import {alza42,punto42,LARGO42} from '../fase2/rasante42.mjs'
import {asiento40} from '../real/calzada40.js'

test('La red incorpora la elevación del puente una sola vez',()=>{
 const s=LARGO42/2
 const [x,,z]=punto42(s,4.1,0)
 const original={id:'puente',nivel:'tablero',x,z,y:2,salidas:[]}
 const q=nodoConRasante(original)
 assert(alza42(x,z)>0.25)
 assert.equal(q.y,original.y+alza42(x,z))
 assert.equal(q.id,original.id)
 assert.equal(original.y,2)
 assert.equal(asiento40({},x,z),0)
})
test('La calzada y las zonas exteriores conservan su cota',()=>{
 const [x,,z]=punto42(LARGO42/2,0,0)
 for(const p of [{x,z,y:4,nivel:'tablero'},{x:100,z:100,y:3,nivel:'calle'},{x:-60,z:488.45,y:0,nivel:'inferior'}]){
  assert.equal(nodoConRasante(p).y,p.y)
 }
 assert.equal(asiento40({v:2},x,z),0)
})
