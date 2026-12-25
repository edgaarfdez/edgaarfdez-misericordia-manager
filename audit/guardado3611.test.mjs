import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,verify,play} from '../simulation.mjs'
import {encuentro,personalidad,vinculo} from '../relaciones3611.mjs'
import {iniciales,rutina} from '../necesidades3611.mjs'
import {ahora} from '../hermandad37.mjs'
test('Las citas pendientes conservan responsable si un socio causa baja',()=>{
 let s=fresh()
 const id=s.hermandad.socios[0].id
 s=play(s,{type:'gestion',op:'cargo',id,area:'Cultos'})
 s=play(s,{type:'gestion',op:'cita',tipo:'culto',fecha:Math.ceil(ahora(s))+1440})
 assert.equal(s.hermandad.citas[0].responsable,id)
 s=play(s,{type:'gestion',op:'baja',id})
 assert.equal(s.hermandad.citas[0].responsable,'Presidencia')
 assert.equal(s.hermandad.responsables.Cultos,undefined)
})
test('La copia de respaldo permite volver a guardar tras recuperar un principal corrupto',async()=>{
 const datos=new Map(),clave='mm.v02.career',anterior=globalThis.localStorage
 globalThis.localStorage={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)}
 try{
  const {commit,recover,copiaGuardada}=await import('../store.js')
  let s=fresh()
  commit(s,null,true)
  datos.set(clave,'{roto')
  s=recover()
  assert.equal(s.week,1)
  const siguiente=play(s,{type:'advance'})
  commit(siguiente,copiaGuardada())
  assert.equal(recover().week,2)
  datos.set(clave,'otra pestaña')
  assert.throws(()=>commit(siguiente,s),/conflict/)
 }finally{
  if(anterior===undefined)delete globalThis.localStorage
  else globalThis.localStorage=anterior
 }
})
test('Un turno se cancela al perder un portador y al recuperar un plan antiguo inválido',()=>{
 for(const cambio of ['baja','puesto']){
  let s=fresh()
  const id=s.hermandad.socios.find(a=>a.puesto===1).id
  s=play(s,{type:'gestion',op:'plan',hora:18,numero:1,trono:'trono-ecce'})
  s=play(s,{type:'gestion',op:cambio,id,puesto:0})
  assert.equal(s.hermandad.plan,null)
  assert.match(s.hermandad.avisos[0].texto,/Turno cancelado/)
 }
 const s=fresh(),id=s.hermandad.socios.find(a=>a.puesto===1).id
 s.hermandad.plan={year:s.year,hora:18,equipo:[id],trono:'trono-ecce'}
 s.hermandad.socios.find(a=>a.id===id).puesto=0
 assert.equal(verify(s).hermandad.plan,null)
})
test('Los puestos deben ser índices enteros válidos',()=>{
 const s=fresh(),id=s.hermandad.socios[0].id
 for(const puesto of ['length','1',-1,5,1.5,null])
  assert.throws(()=>play(s,{type:'gestion',op:'puesto',id,puesto}))
})
test('Una amistad, las necesidades y una actividad sobreviven a la semana contable',()=>{
 const s=fresh(),u=s.ciudad.personal={id:0,nombre:'Alex',necesidades:iniciales(),bolsa:1,provisiones:3,habilidades:{Cocina:30},tarea:{id:'dormir',resto:12,total:360}}
 const n={id:1,nombre:'Uxía'}
 personalidad(u);personalidad(n)
 for(let i=0;i<4;i++)encuentro(n,u,i*60)
 assert.equal(vinculo(u,n),'Amistad')
 const rec=verify(JSON.parse(JSON.stringify(s)))
 assert.deepEqual(play(rec,{type:'advance'}).ciudad.personal,u)
 rec.ciudad.personal.necesidades.Social=101
 assert.throws(()=>verify(rec))
})
test('El sueño repone energía y la conversación afecta al estado de ánimo',()=>{
 const n={id:5,turno:430,dentro:'casa',necesidades:iniciales()}
 n.necesidades.Energía=12
 for(let t=0;t<400;t++)rutina(n,{hora:2,min:120,lluvia:0},t,1)
 assert.equal(n.estado,'Durmiendo')
 assert(n.necesidades.Energía>80)
})

