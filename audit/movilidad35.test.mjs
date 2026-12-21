import test from 'node:test'
import assert from 'node:assert/strict'
import {circulacion35,vias35} from '../trafico35.mjs'
import {city,json} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {vecinos} from '../vecinos35.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
test('Poblaciones, identidades y relaciones estables al guardar cuatro perfiles',()=>{
 for(const limite of [50,150,300,600]){
  const g=vecinos(r,null,limite,base.bloqueo)
  assert.equal(g.gente.length,limite)
  assert.equal(new Set(g.gente.map(n=>n.id)).size,limite)
  const guardado=JSON.parse(JSON.stringify(g.guardar()))
  const segundo=vecinos(r,guardado,limite,base.bloqueo)
  const datos=m=>m.gente.map(n=>[n.id,n.nombre,n.casa,n.edad,n.amigos,n.meta,n.a.punto,n.turno])
  assert.deepEqual(datos(g),datos(segundo))
 }
})
test('Conversación real, bancos, terrazas, carrera, acceso de capilla con cierre, ausencia de reentrada inmediata',()=>{
 const g=vecinos(r,null,150,base.bloqueo),s=fresh(),n=g.gente[1]
 let max=0,estancia=0,salio=false,social=0,banco=0,mesa=0
 const pos={...g.gente[6].a.punto}
 for(let i=0;i<2400;i++){
  const j=avanzar(s,.05)
  g.paso(.05,j,null,[],150,{})
  const v=g.visitas()
  max=Math.max(max,v.puertas[1])
  if(n.dentro==='cap'){assert.ok(!salio);estancia++}
  else if(estancia)salio=true
  if(i%10)continue
  for(const a of g.gente){
   if(a.social&&!a.sentado&&a.amigos.length)social++
   if(a.sentado)g.asientos[a.asiento].tipo==='banco'?banco++:mesa++
  }
  const ids=g.asientos.map(a=>a.ocupante).filter(Boolean)
  assert.equal(new Set(ids).size,ids.length)
 }
 assert.equal(max,1);assert.ok(estancia>=630&&salio)
 assert.ok(social&&banco&&mesa)
 assert.ok(Math.hypot(pos.x-g.gente[6].a.punto.x,pos.z-g.gente[6].a.punto.z)>80)
})
test('Las vías de paso continúan fuera del puente y la cámara no determina las salidas',()=>{
 assert.ok(vias35.slice(0,2).every(v=>v.largo>1200))
 const a=circulacion35(),b=circulacion35()
 for(let i=0;i<5200;i++){
  a.paso(.05,12,[],()=>true)
  b.paso(.05,12,[],()=>false)
 }
 assert.deepEqual(a.guardar(),b.guardar());assert.ok(a.salidas>35)
 assert.equal(a.diagnostico.perdidos,0);assert.equal(a.diagnostico.bucles,0)
 assert.equal(a.plazas[0].estado,'ocupada')
 const c=circulacion35(JSON.parse(JSON.stringify(a.guardar())))
 assert.deepEqual(c.guardar(),a.guardar())
})
test('Cesión al peatón antes de ocupar el cruce, reanudación tras despejar y prioridad de STOP controlada',()=>{
 const x=circulacion35(null,2),n=x.autos.find(a=>!a.plaza)
 const p=n.via.en(n.s+20),persona={punto:{...p,z:p.z+4},cruce:p}
 for(let i=0;i<160;i++)x.paso(.05,12,[persona],null,true,{traficoMeta:2,luz:'verde'})
 assert.equal(n.v,0);assert.equal(n.motivo,'peatón')
 for(let i=0;i<80;i++)x.paso(.05,12,[],null,true,{traficoMeta:2,luz:'verde'})
 assert.ok(n.v>0)
 for(const tipo of ['stop','ceda','glorieta']){
  let ocupado=true
  const y=circulacion35(null,2,[{tipo,s:x.autos.find(a=>!a.plaza).s+10,via:0,ocupado:()=>ocupado}])
  const m=y.autos.find(a=>!a.plaza)
  for(let i=0;i<260;i++)y.paso(.05,12,[],null,true,{traficoMeta:2,luz:'verde'})
  assert.equal(m.v,0);ocupado=false
  for(let i=0;i<70;i++)y.paso(.05,12,[],null,true,{traficoMeta:2,luz:'verde'})
  assert.ok(m.v>0)
 }
})
test('Veinte caminantes en sentidos opuestos por la misma acera del puente',()=>{
 const s=fresh(),g=vecinos(r,null,50,base.bloqueo)
 const snap=g.guardar()
 const inicio=r.cerca(-3.1,14.09,2),fin=r.cerca(-51,575,2)
 const nodos=r.ruta(inicio.id,fin.id).camino.map(k=>r.nodos.get(k)).filter(p=>p.z>=350&&p.z<=440)
 assert.ok(nodos.length>28)
 const grupo=snap.gente.slice(0,20)
 snap.gente=grupo
 for(const [i,n] of grupo.entries()){
  const a=i<10?nodos[i]:nodos.at(9-i),b=i<10?nodos.at(-1):nodos[0]
  Object.assign(n,{grupo:null,pareja:null,puerta:null,asiento:null,nodo:a.id,siguiente:a.id,meta:b.id,actividad:'paseo',fase:'viaje',ritmo:1.28,cita:300})
  n.a.punto={x:a.x,y:a.y,z:a.z}
 }
 const m=vecinos(r,snap,50,base.bloqueo)
 let minimo=100
 for(let k=0;k<1100;k++){
  m.paso(.05,avanzar(s,.05),null,[],50,{})
  for(const a of m.gente)for(const b of m.gente)if(a.id<b.id){
   const p=a.a.punto,q=b.a.punto
   minimo=Math.min(minimo,Math.hypot(p.x-q.x,p.z-q.z))
  }
 }
 const cruzan=m.gente.filter(n=>n.id<=10?n.a.punto.z>396:n.a.punto.z<394)
 console.log('Cruce',cruzan.length,'mínimo en metros',minimo)
 assert.equal(cruzan.length,20)
 assert.ok(minimo>=.56)
})
