import {orden} from '../viva/marcha.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fresh,verify} from '../simulation.mjs'
import {iniciar,validarMundo} from './vida.mjs'
import {familiares,llamar,instituciones} from './instituciones.mjs'
import {acceso} from './permisos.mjs'
import {sala} from './salas.js'
import {objeto} from './objetos.mjs'
import {instalar,entrada,ubicacion,ordenar,trayecto,avanzarTraslado} from './museo.mjs'
import {reserva} from '../hermandad37.mjs'
const j={hora:12,min:720,fecha:new Date(Date.UTC(2027,0,1))}
test('Pieza única, seis portadores, pausa, recarga, llegada, vuelta y exclusión con la marcha',()=>{
 let s=fresh();instalar(s)
 const id='trono-ecce'
 for(const destino of ['atrio','capilla','museo']){
  assert(ordenar(s,id,destino))
  assert(!ordenar(s,'cruz-guia','capilla'))
  assert.throws(()=>orden(s,{op:'programar'}),/traslado/)
  assert.equal(ubicacion(s,id).lugar,'traslado')
  assert.equal(new Set(s.hermandad.traslado.equipo).size,6)
  const a=trayecto(s.hermandad.traslado)
  avanzarTraslado(s,8)
  const b=trayecto(s.hermandad.traslado)
  assert(b.marcha&&Math.hypot(a.x-b.x,a.z-b.z)>1)
  s=verify(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(trayecto(s.hermandad.traslado),b)
  avanzarTraslado(s,8)
  assert.equal(ubicacion(s,id).lugar,destino)
  assert.equal(s.inventory.filter(p=>p.id===id).length,1)
 }
 s.hermandad.salida={pasos:[id],metros:3}
 assert(!ordenar(s,id,'capilla'));assert.equal(ubicacion(s,id).lugar,'cortejo')
})
test('Recepción, despachos con puertas físicas y cambios de inventario en la sala abierta',()=>{
 const s=fresh();instalar(s)
 const grupo=new T.Group();grupo.add(new T.Group())
 const jugador={grupo:grupo.children[0]}
 for(const u of [{id:0},{id:4}]){
  const sala3d=sala(entrada,null,{},[],{partida:()=>s,u,jornada:j})
  assert.equal(objeto(sala3d).id,'recepcion')
  const mirar=()=>sala3d.pintar({render:(scene,cam)=>{
   assert.equal(scene.getObjectByName('trono-ecce').visible,ubicacion(s,'trono-ecce').lugar==='museo')
   assert(cam.position.toArray().every(Number.isFinite))
  }},jugador,.05,1.3,j,true,0)
  mirar()
  if(!u.id){assert(ordenar(s,'trono-ecce','atrio'));mirar();avanzarTraslado(s,16)}
  sala3d.mueve(-1.62,0);sala3d.mueve(0,-6.8);sala3d.mueve(-.64,0);sala3d.mueve(0,-2.62)
  if(!u.id){assert(sala3d.p.z< -4.8);assert.equal(objeto(sala3d).id,'despacho')}
  else assert(sala3d.p.z> -3.8)
  sala3d.destruir()
 }
})
test('El familiar del censo abre por invitación, con horarios, sin sustituir el domicilio',()=>{
 const u={id:0,hogar:'12',nombre:'Presidencia',relaciones:{},historial:[]}
 iniciar(u)
 const n={id:2,hogar:'87',nombre:'Eva',edad:58,relaciones:{},historial:[]}
 const l={id:'c87',uso:'privado',residentes:[2]}
 assert.equal(familiares(u,[n])[0].n,n)
 assert(acceso(l,j,u));llamar(u,n,1,{...j,hora:2},true);assert(acceso(l,j,u))
 llamar(u,n,2,j,true);assert(!acceso(l,j,u));assert.equal(u.hogar,'12')
 assert(acceso(l,{...j,fecha:new Date(+j.fecha+86400000)},u));validarMundo(u.mundo)
})
test('Reunión de junta reserva fondos institucionales y respeta los ahorros personales',()=>{
 const u={id:0},s=fresh(),m=iniciar(u),botones=new Map(),antes=reserva(s)
 const c=instituciones({u,estado:()=>s,gente:{gente:[]},reloj:()=>j,abrir:()=>{},boton:(t,f)=>botones.set(t,f),texto:()=>{},noticia:assert.fail})
 c.personal();botones.get('Ahorrar 5 €')()
 assert.equal(m.dinero,8000);assert.equal(m.ahorro,500)
 c.exposicion('despacho');[...botones].find(([k])=>k.startsWith('Reunión'))[1]()
 assert.equal(reserva(s),antes+1500);assert.equal(m.dinero,8000);verify(s)
})
