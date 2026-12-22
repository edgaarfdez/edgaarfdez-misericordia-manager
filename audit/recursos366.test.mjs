import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,BoxGeometry} from 'three'
import {leerGLB,sustituir} from '../recursos366.mjs'
test('Sustitución reversible sin afectar a colisiones',async()=>{
 const ancla=new Group(),visual=new Group(),fisica=new Group()
 ancla.userData.recurso='prueba'
 visual.userData.visual=true
 ancla.add(visual,fisica)
 const modelo=new Mesh(new BoxGeometry())
 const aplicar=()=>sustituir(ancla,'prueba',[{modelo,metros:0}])
 assert.throws(aplicar,/apoyo/)
 assert.ok(visual.visible)
 modelo.position.y=.5
 const deshacer=aplicar()
 assert.ok(fisica.visible&&!visual.visible)
 deshacer()
 assert.ok(visual.visible&&fisica.visible&&ancla.children.length===2)
 await assert.rejects(leerGLB(new ArrayBuffer(24)),/Cabecera/)
})
