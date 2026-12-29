// Motor completo de peatones y tráfico, sin render. Paso en minutos virtuales.
// node ia394/resistencia.mjs dias población coches paso semilla salida.json
import {city,json,suelo} from '../audit/escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {jornada,recorrido,procesion} from '../ciudad34.mjs'
import {fresh} from '../simulation.mjs'
import {circulacion35} from '../trafico35.mjs'
import {validarVida} from '../validar3611.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [dias=1,poblacion=150,flota=60,dt=.05,seed=351993]=process.argv.slice(2,7).map(Number)
const salida=process.argv[7]||'resistencia394.json'
assert(dt>0&&dt<=.2&&dias>0&&dias<=365)
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const s=fresh(),actor=caminante(r,s.presidente),ruta=recorrido(r)
let g=vecinos(r,null,poblacion,base.bloqueo,seed),c=circulacion35(null,flota,[],suelo,r)
const ids=g.gente.map(n=>[n.id,n.hogar,n.nombre,n.familia])
assert.equal(g.gente.length,poblacion)
const resultado={poblacion,flota,seed,dt,dias:[]}
const estados=new Set(),casa=new Set(),inmovil=new Float64Array(poblacion),prev=g.gente.map(n=>({...n.a.punto}))
let tiempoIA=0,pasos=0,maxQuieto=0,saltos=0,parados=0,maxConversacion=0
for(let dia=0;dia<dias;dia++){
 const fecha=new Date(Date.UTC(2026,0,dia+1))
 const ordinal=(fecha-Date.UTC(fecha.getUTCFullYear(),0,1))/86400000
 s.year=fecha.getUTCFullYear();s.week=Math.min(52,1+Math.floor(ordinal/7))
 for(let i=0;i<Math.round(1440/dt);i++){
  s.ciudad.min=(ordinal-(s.week-1)*7)*1440+i*dt
  const j=jornada(s),e=procesion(s,j,ruta),evento=e?.activa?e:null
  const vial={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,vecinos:g.gente,traficoMeta:flota,transporte:c.servicioBus.bus,muelle:c.parking.lista}
  const comienzo=performance.now()
  g.paso(dt,j,actor,c.autos,poblacion,vial)
  tiempoIA+=performance.now()-comienzo;pasos++
  const peatones=[actor]
  for(const n of g.gente){
   const p=n.a.punto,o=prev[n.id-1],k=n.id-1
   if(!n.dentro){
    peatones.push(n.a)
    const d=Math.hypot(p.x-o.x,p.z-o.z)
    if(!o.dentro&&d>dt*4+.01)saltos++
    if(n.fase==='viaje'&&!n.espera&&!n.social&&!['Semáforo','Paso de peatones','Revisando ruta'].includes(n.estado)&&d<.0001){
     inmovil[k]+=dt
     if(inmovil[k]>=5&&inmovil[k]-dt<5)parados++
     maxQuieto=Math.max(maxQuieto,inmovil[k])
    }else inmovil[k]=0
   }else if(n.dentro==='casa')casa.add(n.id)
   o.dentro=n.dentro;o.x=p.x;o.z=p.z
   if(n.interlocutor)maxConversacion=Math.max(maxConversacion,g.reloj-n.inicioCharla)
   if(i%20===0){
    estados.add(n.estado)
    assert(Number.isFinite(p.x+p.y+p.z))
    assert(Object.values(n.necesidades).every(x=>x>=0&&x<=100))
    if(n.asiento!=null)assert.equal(g.asientos[n.asiento].ocupante,n.id)
   }
  }
  c.paso(dt,j.hora,peatones,null,true,vial)
  if(i%20===0){
   const reservas=c.parking.lista.map(a=>a.indice)
   assert.equal(new Set(reservas).size,reservas.length)
   assert(c.autos.every(a=>Number.isFinite(a.s+a.v+a.p.x+a.p.y+a.p.z)))
  }
 }
 const snap=g.guardar()
 validarVida({vecinos:snap})
 assert.deepEqual(snap.gente.map(n=>[n.id,n.hogar,n.nombre,n.familia]),ids)
 const d=g.datos();delete d.causas
 const fila={dia:dia+1,...d,trafico:{...c.diagnostico},casa:casa.size,estados:[...estados],msIA:tiempoIA/pasos,maxQuieto,parados,maxConversacion,saltos,heap:process.memoryUsage().heapUsed,bytes:Buffer.byteLength(JSON.stringify(snap))}
 resultado.dias.push(fila);writeFileSync(salida,JSON.stringify(resultado,null,2))
 console.log(fila.dia,d.viajes,d.fallos,maxQuieto,saltos,d.bloqueados,c.diagnostico.atasco)
 g=vecinos(r,JSON.parse(JSON.stringify(snap)),poblacion,base.bloqueo)
 c=circulacion35(JSON.parse(JSON.stringify(c.guardar())),flota,[],suelo,r)
}
