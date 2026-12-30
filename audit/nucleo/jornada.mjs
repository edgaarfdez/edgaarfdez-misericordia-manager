import {city,json,suelo} from '../escena29.mjs'
import {validar} from '../../rutas32.mjs'
import {escalinata} from '../../portales36.mjs'
import {vecinos} from '../../vecinos35.mjs'
import {circulacion35} from '../../trafico35.mjs'
import {fresh} from '../../simulation.mjs'
import {jornada,avanzar,recorrido,procesion} from '../../ciudad34.mjs'
import {validarVida} from '../../validar3611.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const dias=Number(process.argv[3]||2)
assert([1,2].includes(dias))
const semilla=Number(process.argv[2]||351993),s=fresh(),ruta=recorrido(r)
assert.equal(jornada(s).fecha.getUTCDate(),1)
const h=.05,porMinuto=20,poblacion=Number(process.argv[4]||172),flota=Number(process.argv[5]||60)
const memoria=[],coste=[],max={coches:0,vecinos:0,proximidad:0,demora:0},alertas=new Map()
const limites=new Map()
function medir(){
 const {heapUsed,arrayBuffers}=process.memoryUsage()
 memoria.push([heapUsed,arrayBuffers])
}
if(process.argv.includes('--laborable'))s.ciudad.min+=3*1440
const inicio=s.ciudad.min,horas=[],atascos=new Map(),quietos=new Map(),trabajo=new Set(),casa=new Set()
let g=vecinos(r,null,poblacion,base.bloqueo,semilla),c=circulacion35(null,flota,[],suelo,r)
for(let i=0;i<dias*1440*porMinuto;i++){
 s.ciudad.vel=[1,4,12][Math.floor(i/(120*porMinuto))%3]
 s.ciudad.clima=i>=180*porMinuto&&i<360*porMinuto?6:0
 const j=avanzar(s,h/s.ciudad.vel),a=procesion(s,j,ruta),evento=a?.activa?a:null
 const vial={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,
  vecinos:g.gente,traficoMeta:flota,transporte:c.servicioBus.bus,muelle:c.parking.lista}
 const t0=performance.now()
 g.paso(h,j,null,c.autos,poblacion,vial)
 c.paso(h,j.hora,g.gente.filter(n=>!n.dentro).map(n=>n.a),null,true,vial)
 coste.push(performance.now()-t0)
 max.coches=Math.max(max.coches,c.autos.length)
 if(i%porMinuto===0){
  const ids=new Set()
  for(const a of c.autos){
   assert(!ids.has(a.id),'Vehículo repetido '+a.id);ids.add(a.id)
   assert(Number.isFinite(a.s+a.p.x+a.p.y+a.p.z+a.v)&&a.s>=0&&a.s<=a.via.largo+.001)
   if(a.estado!=='aparcado'&&a.quieto>max.demora){
    let lider=a
    while(lider.previo&&lider.motivo.startsWith('cola'))lider=lider.previo
    max.demora=a.quieto
    max.causa={id:a.id,hora:j.hora,carril:a.i,motivo:a.motivo,cabeza:lider.id,causa:lider.motivo,corte:!!vial.corte,x:lider.p.x,z:lider.p.z}
   }
  }
  for(const n of g.gente){
   const b=limites.get(n.id),p=n.a.punto
   if(!b||n.dentro||n.social||n.espera>0||n.conductor||n.sentado||n.fase!=='viaje'||n.estado==='Semáforo'||n.estado==='Paso de peatones'||Math.hypot(p.x-b.x,p.z-b.z)>.25)limites.set(n.id,{x:p.x,z:p.z,i})
   else if(i-b.i>5*porMinuto){
    const sec=(i-b.i)/porMinuto
    if(!alertas.has(n.id)||alertas.get(n.id).sec<sec)alertas.set(n.id,{id:n.id,sec,estado:n.estado,nodo:n.nodo,actividad:n.actividad,q:n.ruta[n.indice],x:p.x,z:p.z})
   }
  }
 }
 if(i%porMinuto===0)for(const n of g.gente){
  const {x,y,z}=n.a.punto
  assert(Number.isFinite(x+y+z))
  if(n.dentro==='laboral')trabajo.add(n.id)
  if(n.dentro==='casa')casa.add(n.id)
  if(n.interlocutor)assert(g.reloj-n.inicioCharla<30)
  const p=quietos.get(n.id)
  if(n.dentro||n.social||n.espera>0||n.sentado||n.conductor||!p||Math.hypot(x-p.x,z-p.z)>.25)quietos.set(n.id,{x,z,i})
  else if(i-p.i>=60*porMinuto)atascos.set(n.id,[n.id,n.estado,n.fase,n.nodo,Math.round((i-p.i)/porMinuto)])
 }
 if((i+1)%(60*porMinuto)===0){
  const {activos,enCasa,bloqueados,sinDestino}=g.datos()
  max.vecinos=Math.max(max.vecinos,activos)
  max.proximidad=Math.max(max.proximidad,g.datos().proximidad)
  global.gc?.();medir()
  console.error(semilla,horas.length+1,activos,enCasa,bloqueados,sinDestino)
  horas.push([Math.floor(j.hora),activos,enCasa,bloqueados,sinDestino])
  assert.equal(g.gente.length,poblacion)
  validarVida({vecinos:g.guardar()})
 }
 if(i+1===dias*720*porMinuto){
  const v=JSON.parse(JSON.stringify(g.guardar()))
  g=vecinos(r,v,poblacion,base.bloqueo)
  assert.equal(g.reloj,v.tiempo)
  c=circulacion35(JSON.parse(JSON.stringify(c.guardar())),flota,[],suelo,r)
 }
}
assert(Math.abs(s.ciudad.min-inicio-dias*1440)<1e-5)
const {entradas,salidas,conversaciones,regresos,bucles,fallos}=g.datos()
coste.sort((a,b)=>a-b)
const ms=[.50,.95,.99,.999,1].map(p=>coste[Math.ceil(coste.length*p)-1])
console.log(JSON.stringify({dias,ms,max,alertas:[...alertas.values()],memoria,semilla,h,poblacion,flota,horas,entradas,salidas,conversaciones,regresos,bucles,fallos,trabajo:trabajo.size,casa:casa.size,atascos:[...atascos.values()],trafico:c.diagnostico}))
assert.equal(c.diagnostico.perdidos,0)
assert.equal(c.diagnostico.huérfanos,0)
assert.equal(horas.length,dias*24)
assert(!horas.some(f=>f[4]),'Viaje sin destino')
assert.equal(atascos.size,0,'Inmovilidad prolongada')
if(process.argv.includes('--estricto')){
 assert.equal(alertas.size,0,'Pausas de más de cinco segundos, revisar las muestras')
 assert.equal(c.diagnostico.atasco,0,'Retenciones de más de 240 segundos')
}
