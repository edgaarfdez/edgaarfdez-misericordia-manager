import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {peatonal,superficie,invade} from '../suelo3612.mjs'
import {circulacion35} from '../trafico35.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(base,suelo)
const red=peatonal(base),errores=[],tipos={}
for(const q of red.nodos.values())for(const [id,l,t] of q.salidas){
 const b=red.nodos.get(id)
 tipos[t]=(tipos[t]||0)+1
 if(!b||!Number.isFinite(l)||l<0||t!=='paso'&&invade(q,b))errores.push([q.id,id,t])
}
const c=circulacion35(null,60,[],suelo,base)
// Calzada del tablero modelada aparte del viario. Exigir coincidencia
// en las dos mallas por proyección del punto sobre la cara superior.
const cubiertas=['ponte0.json','ponte1.json'].map(file=>{
 const [,paleta,ps,fs]=json(file).find(g=>g[0].startsWith('Tablero'))
 return fs.filter(([c,...ids])=>paleta[c]==='505456'&&ids.every(i=>ps[i][1]===.061)).map(([,i,j,k])=>[ps[i],ps[j],ps[k]])
})
function capa(x,z){
 const t=superficie(x,z)
 if(t)return t
 const lado=(a,b)=>(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0])
 if(cubiertas.every(m=>m.some(([a,b,c])=>{
  const u=lado(a,b),v=lado(b,c),w=lado(c,a)
  return Math.abs(u+v+w)>1e-8&&(Math.min(u,v,w)>=-1e-8||Math.max(u,v,w)<=1e-8)
 })))return 'calzada del puente'
}
function comprobar(via,id){
 const capas={},acera=[]
 for(let s=0;s<via.largo;s+=.5){
  const {x,z}=via.en(s)
  assert(Number.isFinite(x+z))
  const t=capa(x,z)||'sin clasificar'
  capas[t]=(capas[t]||0)+1
  if(t==='acera')acera.push({s,x,z})
 }
 return {id,capas,acera}
}
const rutas=[...c.vias,c.servicioBus.bus.via].map((v,i)=>comprobar(v,v.id||'L1'))
const estacion=c.parking.plazas.flatMap(p=>[comprobar(p.ruta,p.id+' entrada'),comprobar(p.salida,p.id+' salida')])
const resumen={nodos:red.nodos.size,componentes:red.componentes.length,descartes:red.baja.length,tipos,errores,rutas,estacion}
writeFileSync('audit/red38.json',JSON.stringify(resumen))
console.log(resumen.nodos,resumen.componentes,errores.length,rutas.map(r=>[r.id,r.capas]),estacion.reduce((s,a)=>s+a.acera.length,0))
assert.equal(errores.length,0)
// Anexo técnico por sector. Se preservan íntegramente la geometría y
// los atributos anteriores, incluidos los edificios y las fuentes.
import {celda} from '../atlas31.mjs'
const atlas=json('Atlas-0370.geojson')
const registros=new Map()
for(const {properties:p} of atlas.features){
 const m=p.movilidad38={nodos:0,aristasDirigidas:0,pasosDirigidos:0,escalerasDirigidas:0,aislados:0,muestrasViales:0,ejeAcera:0,tablero:0,sinClasificar:0}
 registros.set(p.id,m)
}
assert.equal(registros.size,64)
for(const q of red.nodos.values()){
 const m=registros.get(celda(q.x,q.z))
 if(!m)continue
 m.nodos++;m.aristasDirigidas+=q.salidas.length
 if(!q.salidas.length)m.aislados++
 for(const [,,t] of q.salidas){
  if(t==='paso')m.pasosDirigidos++
  if(t==='steps')m.escalerasDirigidas++
 }
}
for(const v of [...c.vias,c.servicioBus.bus.via])for(let s=0;s<v.largo;s+=.5){
 const q=v.en(s),m=registros.get(celda(q.x,q.z))
 if(!m)continue
 m.muestrasViales++
 const t=capa(q.x,q.z)
 if(t==="calzada del puente")m.tablero++
 if(!t)m.sinClasificar++
 if(t==='acera')m.ejeAcera++
}
writeFileSync('Atlas-0380.geojson',JSON.stringify(atlas))
