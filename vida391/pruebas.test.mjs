import {test} from 'node:test'
import assert from 'node:assert/strict'
import {giro,velocidad,ocio,recordar,expedicion} from './reglas.mjs'
import {transicion} from './acciones.mjs'
import {exportar} from './intercambio.mjs'
test('memoria limitada, lluvia y locales repetidos',()=>{
 const n={id:1}
 for(let i=0;i<12;i++){n.nodo=i;recordar(n,i)}
 assert.equal(n.memoria391.length,8)
 const p=ocio(n,{lluvia:1,hora:15},[{q:{id:11}},{q:{id:4}}])
 assert.equal(p.q.id,4)
 const s=JSON.parse(exportar({guardar:()=>({gente:[{...n,a:{punto:{x:1,y:0,z:2}}}]})},{autos:[],servicioBus:{guardar:()=>({})}},{fecha:new Date(0)}))
 assert.deepEqual(s.personas[0].memoria,n.memoria391)
})
test('envolvente de frenado',()=>{
 for(let d=0;d<100;d+=.1){let v=velocidad(d,12,.35);assert(v*.35+v*v/5.4<=d+1e-8)}
})
test('giro y umbrales de parada',()=>{
 assert.equal(giro(Math.PI),0);assert.equal(giro(0),1)
 const e={}
 assert(transicion(e,.2,.05,Math.PI)<=.24)
 transicion(e,.11,.05,0);assert(e.marcha)
 transicion(e,.07,.05,0);assert(!e.marcha)
})
test('ventanas simuladas de la L1',()=>{
 assert.deepEqual([6,7,7.49,7.5,8,19,21].map(expedicion),[null,7,7, null,null,19,null])
})
