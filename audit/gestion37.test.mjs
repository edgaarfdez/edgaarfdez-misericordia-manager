import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play,verify} from '../simulation.mjs'
import {balance} from '../engine.mjs'
import {ahora,reserva,proximaCuota} from '../hermandad37.mjs'
import {avanzar} from '../ciudad34.mjs'
const ejecutar=(s,op,c={})=>play(s,{type:'gestion',op,...c})
const cargar=s=>verify(JSON.parse(JSON.stringify(s)))
test('Un alta posterior al cobro muestra la renovación del próximo año',()=>{
 let s=fresh()
 assert.equal(proximaCuota(s,s.hermandad.socios[0]),s.year)
 for(let i=0;i<4;i++)s=play(s,{type:'advance'})
 s=ejecutar(s,'alta')
 const nuevo=s.hermandad.socios.at(-1)
 assert.notEqual(nuevo.pago,s.year)
 assert.equal(proximaCuota(s,nuevo),s.year+1)
})
test('Un salto de varios días procesa las reuniones de todos los días intermedios',()=>{
 const rapido=fresh(),lento=structuredClone(rapido)
 avanzar(rapido,3*1440)
 for(let i=0;i<3*1440/30;i++)avanzar(lento,30)
 assert.deepEqual(rapido.ciudad.grupos,lento.ciudad.grupos)
 assert.deepEqual(rapido.ciudad.ejecutadas,lento.ciudad.ejecutadas)
})
test('Migración, identificación, alta, baja y colocación',()=>{
 let s=fresh();delete s.hermandad;s=cargar(s)
 assert.equal(s.members,600)
 s=ejecutar(s,'alta');s=ejecutar(s,'cargo',{area:'Cultos',id:601})
 assert.equal(s.hermandad.responsables.Cultos,601)
 s=ejecutar(s,'baja',{id:601});assert.equal(s.members,600)
 assert.equal(s.hermandad.responsables.Cultos,undefined)
 assert.equal(ejecutar(s,'alta').hermandad.serie,602)
})
test('Culto y flores · el reloj y el cierre dan el mismo resultado',()=>{
 let s=fresh()
 s=ejecutar(s,'cita',{tipo:'flowers'})
 s=ejecutar(s,'cita',{tipo:'culto',fecha:ahora(s)+180})
 assert.throws(()=>ejecutar(s,'cita',{tipo:'culto',fecha:ahora(s)+180}))
 assert.equal(reserva(s),13500)
 assert.throws(()=>play(s,{type:'expense',category:'cultos',amount:490000}))
 const salto=play(s,{type:'advance'})
 avanzar(s,180);assert.equal(balance(s),495500)
 s=cargar(s);avanzar(s,3000);assert.equal(reserva(s),0)
 const fin=play(cargar(s),{type:'advance'})
 assert.deepEqual(fin.ledger,salto.ledger)
 assert.equal(fin.inventory.length,4);assert.equal(fin.hermandad.citas[1].asistencia,48)
 assert.equal(fin.hermandad.relaciones.Parroquia,53)
 assert.equal(fin.xp,13)
})
test('Junta, asamblea, portadores y cierre anual con 52 recargas',()=>{
 let s=fresh()
 s=play(s,{type:'convocar',orden:['campana'],revision:s.revision})
 const id=s.junta.pendiente.id
 s=play(s,{type:'votar',id,asunto:'campana',si:true})
 s=play(s,{type:'firmar',id});assert.equal(s.members,602)
 s=ejecutar(s,'asamblea');assert.throws(()=>ejecutar(s,'asamblea'))
 s=ejecutar(s,'plan',{numero:32,hora:22,trono:'trono-ecce'})
 assert.equal(s.hermandad.plan.equipo.length,32)
 for(let i=0;i<52;i++){
  if(i%4===0)s=ejecutar(s,'cita',{tipo:'ensayo',fecha:Math.ceil(ahora(s))+720})
  s=cargar(play(s,{type:'advance'}))
  assert.equal(s.hermandad.socios.length,s.members)
 }
 assert.equal(s.year,2028);assert.equal(s.collections.length,1)
 assert.equal(s.hermandad.plan,null)
 assert.equal(s.hermandad.citas.filter(a=>a.fin).length,13)
 console.log({saldo:balance(s),movimientos:s.ledger.length,socios:s.members,actos:s.hermandad.citas.length})
})
test('Un vencimiento manipulado o sin su apunte no se cobra dos veces',()=>{
 const s=ejecutar(fresh(),'cita',{tipo:'flowers'})
 const rota=structuredClone(s)
 rota.hermandad.citas[0].coste=1
 assert.throws(()=>cargar(rota))
 avanzar(s,3000)
 s.hermandad.citas[0].fin=false
 assert.throws(()=>cargar(s))
})

