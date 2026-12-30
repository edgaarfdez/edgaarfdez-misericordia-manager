// Recrear redes al cargar varias partidas. Hace falta una tarea nueva entre GC y deref().
import {conectar} from '../../rutas32.mjs'
import {setImmediate as siguiente} from 'node:timers/promises'
import assert from 'node:assert/strict'
if(!global.gc)throw Error('Ejecutar con node --expose-gc')
function grafo(){
 const nodos=new Map([['a',{id:'a',x:0,y:0,z:0,salidas:[]}],['b',{id:'b',x:1,y:0,z:0,salidas:[]}]])
 return conectar(nodos)
}
const base=grafo(),activa=grafo(),refs=[]
base.vincularCierres(activa)
function reemplazar(){
 for(let i=0;i<128;i++){const r=grafo();base.vincularCierres(r);refs.push(new WeakRef(r))}
}
reemplazar()
for(let i=0;i<4;i++){await siguiente();global.gc()}
base.cerrar('a')
assert(activa.cerrado('a'))
base.cerrar('a',false)
assert(!activa.cerrado('a'))
const retenidas=refs.filter(r=>r.deref()).length
console.log(JSON.stringify({sustituidas:refs.length,retenidas,cierreActivo:true}))
assert.equal(retenidas,0)
