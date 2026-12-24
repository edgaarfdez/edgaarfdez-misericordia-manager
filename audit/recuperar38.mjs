import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {vecinos} from '../vecinos35.mjs'
import {escalinata} from '../portales36.mjs'
import {fresh} from '../simulation.mjs'
import {avanzar} from '../ciudad34.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json'))
escalinata(red,suelo)
let barrera
function bloqueo(x,z,nivel){
 if(barrera){
  const radio=Math.hypot(x-barrera.x,z-barrera.z)
  if(radio>.000001&&radio<.25)return 'barrera de prueba'
 }
 return base.bloqueo(x,z,nivel)
}
const s=fresh(),g=vecinos(red,null,172,bloqueo),dt=.05
s.ciudad.min=650
function tick(){g.paso(dt,avanzar(s,dt),null,[],172,{})}
for(let i=0;i<60;i++)tick()
const n=g.gente.find(a=>!a.dentro&&a.fase==='viaje'&&a.v>1&&!a.pareja&&!a.conductor&&a.ruta.length-a.indice>4&&red.nodos.get(a.nodo)?.nivel==='calle'&&!bloqueo(a.a.punto.x,a.a.punto.z,'calle'))
assert(n)
const origen={...n.a.punto},meta=n.meta,t=g.reloj
barrera=origen
let disparo=null,libre=null,maxPaso=0
for(let i=0;i<400;i++){
 if(i===140)barrera=null
 const p={...n.a.punto}
 tick()
 const d=Math.hypot(n.a.punto.x-origen.x,n.a.punto.z-origen.z)
 if(i<140)assert(d<.000001,'El agente atravesó la barrera artificial')
 if(n.incidencia&&disparo===null)disparo=g.reloj-t
 maxPaso=Math.max(maxPaso,Math.hypot(n.a.punto.x-p.x,n.a.punto.z-p.z))
 if(d>.65){libre=g.reloj-t;break}
}
tick() // El controlador verifica el progreso al principio del paso siguiente.
const r={id:n.id,origen,meta,final:n.meta,barrera_s:7,disparo,libre,maxPaso,registro:g.datos().causas?.filter(a=>a.id===n.id)}
writeFileSync('audit/recuperar38.json',JSON.stringify(r,null,2))
console.log(r)
assert(disparo!==null&&disparo<=5&&libre!==null&&libre<12&&meta===n.meta&&maxPaso<.2&&r.registro.some(e=>e.resolucion==="avance"))
