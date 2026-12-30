import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play,verify} from '../simulation.mjs'
import {ahora,reserva} from '../hermandad37.mjs'
import {balance} from '../engine.mjs'
import {repartir,experiencia} from './marcha.mjs'
import {fondos,tarifa} from './temporada.mjs'
import {circulacion35,vias35} from '../trafico35.mjs'
import {limites} from './desvios.mjs'
const ejecutar=(s,op,c={})=>play(s,{type:'temporada',op,...c})
const salida=(s,op,c={})=>play(s,{type:'salida',op,...c})
const cargar=s=>verify(JSON.parse(JSON.stringify(s)))
test('Reserva a futuro · liberación, vencimiento y cobro único',()=>{
 let s=fresh()
 const plan=repartir(s,{fecha:ahora(s)+8*1440})
 s=cargar(salida(s,'programar',{plan}))
 const retenido=reserva(s)
 assert.ok(retenido>0)
 assert.throws(()=>salida(s,'convocar'))
 assert.throws(()=>salida(s,'programar',{plan}))
 assert.equal(reserva(salida(s,'cancelar')),0)
 s=cargar(play(s,{type:'advance'}))
 assert.equal(reserva(play(s,{type:'advance'})),0)
 const caja=balance(s)
 s=cargar(salida(s,'convocar'))
 assert.equal(reserva(s),0);assert.equal(balance(s),caja-retenido)
})
test('Recibo individual, presupuesto comprometido y ejercicio',()=>{
 let s=ejecutar(fresh(),'aplazar',{id:20})
 s=ejecutar(s,'fondo',{valor:300000})
 assert.equal(fondos(s),200000)
 assert.throws(()=>play(s,{type:'expense',category:'cultos',amount:200001}))
 for(let i=0;i<4;i++)s=play(s,{type:'advance'})
 assert.equal(s.hermandad.socios.find(a=>a.id===20).debe,2000)
 const caja=balance(s)
 s=cargar(ejecutar(s,'cobrar',{id:20}))
 assert.equal(balance(s)-caja,2000)
 assert.throws(()=>ejecutar(s,'cobrar',{id:20}))
})
test('Taller, descuento anual, colecta, elecciones y seguro',()=>{
 let s=fresh()
 const antes=tarifa(s,'imagen',0)
 s=ejecutar(s,'negociar',{k:0});assert.ok(tarifa(s,'imagen',0)<antes)
 s=ejecutar(s,'taller',{k:0,id:'imagen'});assert.equal(s.hermandad.bienes.imagen,100)
 for(const op of ['donacion','eleccion','seguro']){
  s=ejecutar(s,op,{id:20});assert.throws(()=>ejecutar(s,op,{id:20}))
 }
 assert.throws(()=>ejecutar(s,'subvencion'))
})
test('Asistencia, entrenamiento y tareas de preparación',()=>{
 let s=fresh()
 const fecha=ahora(s)+120
 s=play(s,{type:'gestion',op:'cita',tipo:'ensayo',fecha})
 const {id,equipo}=s.hermandad.citas[0]
 const socio=s=>s.hermandad.socios.find(a=>a.id===equipo[0])
 const exp=experiencia(socio(s))
 s=ejecutar(s,'preparar',{id});s=ejecutar(s,'acudir',{id})
 assert.equal(ahora(s),fecha-12)
 s=play(s,{type:'advance'})
 assert.ok(experiencia(socio(s))>exp)
 assert.equal(s.hermandad.reputacion,51);assert.equal(socio(s).contacto,equipo[1])
})
test('Desvío antes de formar, liberación y censo de vehículos',()=>{
 const trafico=circulacion35(null,60)
 const tramo=limites('completo',vias35)
 // Desde 990fc65 el corte impide nuevas entradas y deja evacuar el
 // interior del tramo. No borrar vehículos para vaciarlo en cinco segundos.
 const dentro=a=>a.i<2&&a.s>tramo[a.i].inicio&&a.s<=tramo[a.i].fin
 const iniciales=new Set(trafico.autos.filter(dentro).map(a=>a.id))
 assert(iniciales.size>0)
 const censo=trafico.autos.length
 let detenidos=false
 for(let i=0;i<7200;i++){
  trafico.paso(.05,12,[],()=>true,true,{corte:true,rutaViva:'completo'})
  assert.equal(trafico.autos.length+trafico.salidas,censo)
  for(const a of trafico.autos){
   if(dentro(a))assert(iniciales.has(a.id),'Entró en el corte V'+a.id)
   if(a.motivo==='desvío por procesión'&&a.v<.1)detenidos=true
  }
  if(detenidos&&!trafico.autos.some(dentro))break
 }
 assert(detenidos)
 assert(!trafico.autos.some(dentro))
 const prev=trafico.diagnostico.entradas
 for(let i=0;i<600;i++)trafico.paso(.05,12,[],()=>true,true,{})
 assert.ok(trafico.diagnostico.entradas>prev);assert.equal(trafico.diagnostico.perdidos,0)
})
