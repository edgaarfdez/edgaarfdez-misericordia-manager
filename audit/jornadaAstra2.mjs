import {writeFileSync,renameSync,existsSync,readFileSync} from 'node:fs'
// Desde la raíz, node audit/jornadaAstra2.mjs [semilla] [--muestreo]. Por defecto usa el paso de 0,05 de paseo32.
import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {circulacion35} from '../trafico35.mjs'
import {fresh} from '../simulation.mjs'
import {jornada,avanzar,recorrido,procesion} from '../ciudad34.mjs'
import {validarVida} from '../validar3611.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const semilla=Number(process.argv[2]||351993),s=fresh(),ruta=recorrido(r)
assert.equal(jornada(s).fecha.getUTCDate(),1)
const muestreo=process.argv.includes('--muestreo'),h=muestreo?.2:.05,porMinuto=Math.round(1/h),poblacion=muestreo?50:150,flota=muestreo?12:60
const inicio=s.ciudad.min,horas=[],atascos=new Map(),quietos=new Map(),trabajo=new Set(),casa=new Set()
let g=vecinos(r,null,poblacion,base.bloqueo,semilla),c=circulacion35(null,flota,[],suelo,r)
const rutaArchivo=process.env.MM_JORNADA
let desde=0
if(rutaArchivo&&existsSync(rutaArchivo)){
 const a=JSON.parse(readFileSync(rutaArchivo))
 assert.deepEqual([a.semilla,a.h],[semilla,h])
 desde=a.desde;Object.assign(s,a.s)
 g=vecinos(r,a.g,poblacion,base.bloqueo);c=circulacion35(a.c,flota,[],suelo,r)
 horas.push(...a.horas)
 for(const [k,v] of a.quietos)quietos.set(k,v)
 for(const [k,v] of a.atascos)atascos.set(k,v)
 a.trabajo.forEach(k=>trabajo.add(k));a.casa.forEach(k=>casa.add(k))
}
for(let i=desde;i<1440*porMinuto;i++){
 s.ciudad.vel=[1,4,12][Math.floor(i/(120*porMinuto))%3]
 s.ciudad.clima=i>=180*porMinuto&&i<360*porMinuto?6:0
 const j=avanzar(s,h/s.ciudad.vel),a=procesion(s,j,ruta),evento=a?.activa?a:null
 const vial={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,
  vecinos:g.gente,traficoMeta:flota,transporte:c.servicioBus.bus,muelle:c.parking.lista}
 g.atenderMuseo?.(j)
 g.paso(h,j,null,c.autos,poblacion,vial)
 c.paso(h,j.hora,g.gente.filter(n=>!n.dentro).map(n=>n.a),null,true,vial)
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
  console.error(semilla,horas.length+1,activos,enCasa,bloqueados,sinDestino)
  horas.push([Math.floor(j.hora),activos,enCasa,bloqueados,sinDestino])
  assert.equal(g.gente.length,poblacion)
  validarVida({vecinos:g.guardar()})
  assert(c.autos.every(a=>Number.isFinite(a.p.x+a.p.y+a.p.z)))
  if(rutaArchivo){
   writeFileSync(rutaArchivo+'.tmp',JSON.stringify({desde:i+1,s,semilla,h,horas,g:g.guardar(),c:c.guardar(),quietos:[...quietos],atascos:[...atascos],trabajo:[...trabajo],casa:[...casa]}))
   renameSync(rutaArchivo+'.tmp',rutaArchivo)
  }
 }
 if(i+1===720*porMinuto){
  const v=JSON.parse(JSON.stringify(g.guardar()))
  g=vecinos(r,v,poblacion,base.bloqueo)
  assert.equal(g.reloj,v.tiempo)
  c=circulacion35(c.guardar(),flota,[],suelo,r)
 }
}
assert(Math.abs(s.ciudad.min-inicio-1440)<1e-5)
const {entradas,salidas,conversaciones,regresos,bucles,fallos}=g.datos()
console.log(JSON.stringify({semilla,h,poblacion,flota,horas,entradas,salidas,conversaciones,regresos,bucles,fallos,trabajo:trabajo.size,casa:casa.size,atascos:[...atascos.values()],trafico:c.diagnostico}))
