// Cruce espacial del validador geométrico con la red efectiva de los residentes.
import {city,json,suelo} from '../audit/escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {peatonal,invade} from '../suelo3612.mjs'
import {vecinos,accesos} from '../vecinos35.mjs'
import {celda} from '../atlas31.mjs'
import {writeFileSync} from 'node:fs'
import {estado} from '../audit/urbano/puertas.mjs'
import assert from 'node:assert/strict'
const [informe,puertas,salida]=process.argv.slice(2)
const u=json(informe),acceso=json(puertas),atlas=json('Atlas-0390.geojson')
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const red=peatonal(r),g=vecinos(r,null,172,base.bloqueo)
const mapa=new Map()
for(const {properties:p} of atlas.features){
 const inmuebles=u.inmuebles.filter(i=>i.celda===p.id)
 const puertas=acceso.filter(e=>e.celda===p.id)
 const d=p.control394={inmuebles:inmuebles.length,revisar:inmuebles.filter(i=>i.grado!=='Correcto').map(i=>[i.id,i.grado,i.motivo??Object.keys(i.incidencias).join(', ')]),
   nodos:0,enlacesDirigidos:0,frontera:0,pasos:0,escaleras:0,errores:0,viviendas:0,vecinosInicio:0,
   puertasRevisadas:puertas.length,conectadas:puertas.filter(e=>e.nodo).length,
   pendientes:puertas.filter(e=>!e.nodo).map(e=>[e.id,e.x,e.z,estado(e)])}
 mapa.set(p.id,d)
}
const zona=q=>mapa.get(celda(q.x,q.z))
for(const q of red.nodos.values()){
 const m=zona(q)
 if(!m)continue
 m.nodos++
 for(const [id,l,t] of q.salidas){
  const b=red.nodos.get(id)
  m.enlacesDirigidos++
  if(!b||!Number.isFinite(q.y+b.y+l)||l<0||!b.salidas.some(e=>e[0]===q.id)||t!=='paso'&&invade(q,b)){m.errores++;continue}
  if(zona(b)!==m)m.frontera++
  if(t==='paso')m.pasos++
  if(t==='steps')m.escaleras++
 }
}
for(const v of g.viviendas)if(zona(v)&&v.capacidad>0)zona(v).viviendas++
for(const n of g.gente)if(zona(n.a.punto))zona(n.a.punto).vecinosInicio++
const filas=[...mapa.values()],sum=k=>filas.reduce((s,f)=>s+f[k],0)
const resumen=atlas.resumen394={celdas:mapa.size,conNodos:filas.filter(f=>f.nodos>0).length,
 ...Object.fromEntries(['nodos','enlacesDirigidos','frontera','pasos','escaleras','errores','viviendas','inmuebles','puertasRevisadas','conectadas'].map(k=>[k,sum(k)])),
 fueraDelPerimetro:acceso.length-sum('puertasRevisadas'),accesos:accesos.map(([tipo,x,z])=>[tipo,celda(x,z),red.cerca(x,z,10)?.id]),
 criterio:'Atribución por centro. Malla de puertas del auditor fuera de la zona protegida. Nodo cercano no acredita interior practicable.'}
console.log(resumen)
writeFileSync(salida,JSON.stringify(atlas))
assert.equal(mapa.size,64)
assert.equal(sum('errores'),0)
