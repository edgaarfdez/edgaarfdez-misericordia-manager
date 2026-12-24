import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {fresh} from '../simulation.mjs'
import {recorrido,procesion,avanzar} from '../ciudad34.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
const s=fresh(),actor=caminante(red,s.presidente),ruta=recorrido(red)
import {writeFileSync} from 'node:fs'
import {celda} from '../atlas31.mjs'
const diasPrueba=Number(process.argv[2]||1),factor=Number(process.argv[3]||1),seed=Number(process.argv[4]||351993)
const cantidad=Number(process.argv[5]||172),flota=Number(process.argv[6]||60)
let g=vecinos(red,null,cantidad,base.bloqueo,seed),c=circulacion35(null,flota,[],suelo,red)
import {superficie,peatonal} from '../suelo3612.mjs'
import {calzada} from '../cruce3611.mjs'
const estricto=peatonal(red),noches=[],incidencias={},parking={entradas:0,salidas:0},estados=new Map()
let asfalto=0,parados=0,retencion=0,causaCola=null
const maxPorMotivo={}
const atlas=json('Atlas-0370.geojson')
for(const {properties:p} of atlas.features){
 const ps=g.viviendas.filter(v=>celda(v.x,v.z)===p.id)
 p.vida3612={portalesEstimados:ps.length,plazas:ps.reduce((a,b)=>a+b.capacidad,0),ocupacionInicial:ps.reduce((a,b)=>a+b.residentes.length,0),viviendaJugador:ps.find(v=>v.residentes.includes(0))?.id??null}
}

s.ciudad.min=0
const ids=g.gente.map(n=>[n.id,n.nombre,n.hogar,n.familia]),dt=.05
const t=performance.now(),poses=new Map(),quietos=new Map(),vistos=new Set(),actividades={},animos={},dias=[],alarmas=[],turnos=new Set()
let esperaPaso=0,maxPaso=0,salto=0,contactos=0,maxParado=0,pares=0,maxPasos=0,muestra=0,recargas=0,bytes=0,nocturnos=0
assert(ids.every(e=>e[2]&&e[3]))
assert(new Set(ids.map(e=>e[0])).size===cantidad)
assert(g.viviendas.every(v=>v.residentes.length<=v.capacidad))
for(let i=1;i<=diasPrueba*28800/factor;i++){
 const j=avanzar(s,dt*factor),e=procesion(s,j,ruta),evento=e?.activa?e:null
 const v={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,vecinos:g.gente,traficoMeta:flota,transporte:c.servicioBus.bus,muelle:c.parking.lista}
 g.paso(dt,j,actor,c.autos,cantidad,v)
 c.paso(dt,j.hora,[actor,...g.gente.filter(n=>!n.dentro).map(n=>n.a)],()=>true,true,v)
 if(i%10===0){
  for(const a of c.autos)if(a.estado==='detenido'){
   let origen=a,k=0
   while(origen.motivo?.startsWith('cola')&&origen.previo&&k++<c.autos.length)origen=origen.previo
   const clave=origen.motivo?.split(' #')[0]
   maxPorMotivo[clave]=Math.max(maxPorMotivo[clave]||0,a.quieto)
   if(a.quieto>retencion){retencion=a.quieto;causaCola={id:a.id,h:j.hora,cabeza:origen.id,motivo:clave,x:origen.p.x,z:origen.p.z,corte:v.corte}}
  }
 }
 for(const n of g.gente){
  if(!n.dentro&&n.fase==='viaje'&&superficie(n.a.punto.x,n.a.punto.z)==='asfalto'){
   const q=estricto.nodos.get(n.nodo)
   if(q.nivel==='calle'&&!calzada(n.nodo)&&!q.salidas.some(([id,,t])=>id===n.ruta[n.indice]&&t==='paso')){
    asfalto++;incidencias[n.nodo]=(incidencias[n.nodo]||0)+1
   }
  }
  const pos=n.a.punto,old=poses.get(n.id)
  if(old&&!n.dentro&&!old.dentro){
   const d=Math.hypot(pos.x-old.x,pos.z-old.z)
   maxPasos=Math.max(maxPasos,d)
   if(d>.2)salto++
   if(n.estado==='Paso de peatones'||n.estado==='Semáforo'){
    n.medicion=(n.medicion||0)+1
    maxPaso=Math.max(maxPaso,n.medicion);esperaPaso++
   }else n.medicion=0
   const q=d<.0001&&!n.sentado&&!n.social&&!['Semáforo','Paso de peatones','Esperando transporte'].includes(n.estado)?(quietos.get(n.id)||0)+1:0
   if(q===101&&n.fase==='viaje')parados++
   quietos.set(n.id,q)
   maxParado=Math.max(maxParado,q)
   if((q===101||q===600||q===1200)&&alarmas.length<80)alarmas.push([i,n.id,q*dt,n.fase,n.estado,n.nodo,n.meta])
  }else quietos.set(n.id,0)
  poses.set(n.id,{x:pos.x,z:pos.z,dentro:n.dentro})
  if(n.dentro==='casa'){vistos.add(n.id);if(j.hora<5)turnos.add(n.id)}
 }
 for(const a of c.parking.lista){
  if(a.estado==='bajar'&&estados.get(a.id)!=='bajar')parking.entradas++
  estados.set(a.id,a.estado)
 }
 for(const [id,estado] of estados)if(estado==='incorporación'&&!c.parking.lista.some(a=>a.id===id)){parking.salidas++;estados.delete(id)}
 if(i*factor%28800===3600)noches.push({casa:g.datos().enCasa,calle:g.gente.filter(n=>!n.dentro).map(n=>[n.id,n.estado,n.actividad])})
 if(i*factor%28800===3600) console.log("03h",g.datos().enCasa,g.gente.filter(n=>!n.dentro).map(n=>n.estado))
 if(i%3600===0)console.log('Hora',i*factor/1200)
 if(i%20)continue
 assert.equal(new Set(c.parking.lista.map(a=>a.indice)).size,c.parking.lista.length)
 assert(c.servicioBus.viajeros.filter(n=>n.dentro).length<=c.servicioBus.bus.capacidad)
 for(const n of g.gente){
  actividades[n.estado]=(actividades[n.estado]||0)+1
  animos[n.animo]=(animos[n.animo]||0)+1
  assert(Object.values(n.necesidades).every(v=>v>=0&&v<=100))
 }
 for(const a of c.autos)assert(Number.isFinite(a.s+a.p.x+a.p.y+a.p.z+a.v))
 const d=g.datos()
 if(d.proximidad&&contactos<15)for(const a of g.gente)for(const b of g.gente){
  if(a.id>=b.id||a.dentro||b.dentro)continue
  const p=a.a.punto,q=b.a.punto
  if(Math.abs(p.y-q.y)<1.5&&Math.hypot(p.x-q.x,p.z-q.z)<.52)console.log('CONTACTO',i,a.id,a.fase,b.id,b.fase,p,q)
 }
 contactos+=d.proximidad;muestra++
 if(j.hora<5)nocturnos=Math.max(nocturnos,d.enCasa)
 if(i*factor%28800===14400){
  const raw=JSON.stringify([g.guardar(),c.guardar(),s.ciudad]),[p,q,r]=JSON.parse(raw)
  const firma=()=>JSON.stringify([g.gente.map(n=>[n.id,n.hogar,n.a.punto,n.relaciones,n.necesidades,n.estado,n.meta]),c.autos.map(a=>[a.id,a.s,a.v]),s.ciudad.min])
  const antes=firma()
  g=vecinos(red,p,cantidad,base.bloqueo);c=circulacion35(q,flota,[],suelo,red);s.ciudad=r
  assert(firma()===antes);recargas++;bytes=Math.max(bytes,raw.length)
 }
 if(i*factor%28800===0){
  assert.deepEqual(g.gente.map(n=>[n.id,n.nombre,n.hogar,n.familia]),ids)
  const dia={dia:i*factor/28800,esperaMaximaPaso:maxPaso*dt,atascos:c.diagnostico.atasco,residentesAntesDeLasCinco:turnos.size,maxNoche:nocturnos,contactos,maxParado:maxParado*dt,segundos:Math.round((performance.now()-t)/1000),...d}
  dias.push(dia);console.log(dia,alarmas.slice(-3));turnos.clear();nocturnos=0
 }
}
pares=g.gente.reduce((a,n)=>a+Object.keys(n.relaciones).length,0)/2
const informe={causaCola,maxPorMotivo,retencion,factor,seed,cantidad,flota,min:s.ciudad.min,parados,asfalto,incidencias,noches,parking,bus:c.servicioBus.guardar().bus,dias,esperaPaso,maxPaso:maxPaso*dt,dt,recargas,bytes,animos,actividades,pares,vuelven:vistos.size,salto,maxPasos,contactos,muestra,maxParado:maxParado*dt,alarmas,trafico:c.diagnostico,salidas:c.salidas,segundos:(performance.now()-t)/1000}
console.log(JSON.stringify(informe));writeFileSync('audit/ejecucion-'+seed+'.json',JSON.stringify(informe,null,2))
assert(maxPaso*dt<85&&c.diagnostico.atasco===0,'Revisar espera en cruce o retenciones de tráfico')
assert(!salto&&recargas===diasPrueba&&g.datos().bucles===0)
