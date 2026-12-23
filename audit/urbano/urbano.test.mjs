// Validación urbana permanente. npm run test:urbano
import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {auditarTodo,resumen} from './auditar.mjs'
import {suelo} from '../escena29.mjs'
const lista=auditarTodo(),zona=lista.filter(r=>!r.protegido)
test('Ningún inmueble autorizado con incidencias críticas o graves',()=>{
 console.log(JSON.stringify(resumen(zona).grados))
 assert.deepEqual(zona.filter(r=>['Crítico','Grave'].includes(r.grado)).map(r=>r.id+' '+Object.keys(r.incidencias)),[])
})
test('Ventanas y puertas sobre la rasante, muros apoyados',()=>{
 for(const k of ['ventana enterrada','ventana parcialmente enterrada','puerta enterrada','puerta hundida','muro sin apoyo','sin puerta practicable'])
  assert.equal(zona.reduce((s,r)=>s+(r.incidencias[k]||0),0),0,k)
})
test('Juntas de la rasante entre bloques y cuadrículas por debajo de 1 cm',()=>{
 let m=0
 for(let x=-400;x<460;x+=1.5)for(let k=167;k<290;k++){
  m=Math.max(m,Math.abs(suelo(x,3*k-.001)-suelo(x,3*k+.001)),Math.abs(suelo(3*k-700-.001,x+700)-suelo(3*k-700+.001,x+700)))
 }
 assert(m<.01,String(m))
})
test('Misericordia y puente idénticos a la referencia',()=>{
 const f=path.join(mkdtempSync(path.join(tmpdir(),'urb-')),'p.json')
 execFileSync(process.execPath,['--max-old-space-size=6000','audit/urbano/huella_protegida.mjs',f])
 const a=JSON.parse(readFileSync('audit/urbano/protegida.json')),b=JSON.parse(readFileSync(f))
 assert.equal(b.triangulos,a.triangulos);assert.deepEqual(b.objetos,a.objetos);assert.deepEqual(b.archivos,a.archivos)
})
