import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play,verify} from '../simulation.mjs'
import {ahora} from '../hermandad37.mjs'
import {balance} from '../engine.mjs'
import {repartir,inscritos,simular,candidatos,comprobar} from './marcha.mjs'
import {rutas} from './ruta.mjs'
const orden=(s,op,c={})=>play(s,{type:'salida',op,...c})
const cargar=s=>verify(JSON.parse(JSON.stringify(s)))
test('Asientos, saldos y exclusiones',()=>{
 const s=fresh(),plan=repartir(s,{fecha:ahora(s)+180})
 const salir=()=>orden(s,'iniciar',{plan})
 const p=salir()
 assert.throws(()=>play(p,{type:'advance'}))
 assert.throws(()=>orden(p,'cerrar'))
 assert.throws(()=>orden(p,'iniciar',{plan}))
 assert.equal(orden(p,'suspender').hermandad.salidas[0].exito,false)
 const copia=cargar(p);copia.hermandad.salida.metros=-1
 assert.throws(()=>cargar(copia))
 plan.turnos[0][0]=plan.turnos[1][0];assert.throws(salir)
})
test('Falta de recursos y personal',()=>{
 const s=fresh(),plan=repartir(s,{fecha:ahora(s)+15})
 const validar=()=>comprobar(s,plan)
 s.hermandad.bienes={ropa:2};assert.throws(validar);s.hermandad.bienes.ropa=100
 s.inventory[0].condition=20;assert.throws(validar);s.inventory[0].condition=80
 s.arrears=90;assert.throws(validar);s.arrears=0
 s.hermandad.socios.find(a=>a.id===plan.jefe).ausente=true;assert.throws(validar)
})
for(const ruta in rutas)test(ruta+' · salida, lluvia, parada, carga, sustitución y cierre',()=>{
 let s=fresh()
 const plan=repartir(s,{fecha:ahora(s)+180,ruta,numero:12})
 if(ruta==='completo'){
  assert.throws(()=>orden(s,'iniciar',{plan}),/túnicas/)
  s=play(s,{type:'temporada',op:'comprar'})
 }
 const caja=balance(s),total=inscritos(plan).length
 s=orden(s,'iniciar',{plan})
 const hacer=(op,c)=>s=cargar(orden(s,op,c))
 simular(s.hermandad.salida,16,.6)
 assert.equal(s.hermandad.salida.motivo,'Lluvia')
 hacer('seguir');hacer('parar')
 const metros=s.hermandad.salida.metros
 simular(s.hermandad.salida,3,0);assert.equal(s.hermandad.salida.metros,metros)
 hacer('relevo')
 for(let n=0;n<40;n++){
  let p=s.hermandad.salida
  simular(p,60,0)
  if(p.fase==='llegada')break
  if(p.fase!=='parada')continue
  if(p.falta){
   const suplente=candidatos(s,p,1).find(a=>{
    const copia=structuredClone(p);copia.turnos[p.turno][0]=a.id
    try{comprobar(s,copia,true);return !inscritos(p).includes(a.id)}catch{return false}
   })
   hacer('suplir',{valor:suplente.id})
  }
  if(p.fatiga[p.turno]>=80)hacer('relevo')
  else hacer('seguir')
 }
 hacer('cerrar')
 const a=s.hermandad.salidas[0]
 assert.equal(a.asistentes.length,total);assert.ok(a.relevos>0)
 assert.equal(balance(s),caja-a.coste);assert.equal(a.metros,Math.round(rutas[ruta].largo))
 assert.equal(s.hermandad.socios.filter(a=>a.ultimaSalida).length,total)
 assert.throws(()=>hacer('cerrar'))
})
