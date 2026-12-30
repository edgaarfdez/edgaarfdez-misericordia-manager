import {caminante} from '../rutas32.mjs'
import {r,lista,origen,u,celda} from './base40.mjs'
import {redGuia,aproximacion} from '../mundo393/redGuia.mjs'
import {acceso,limites,mover} from '../mundo393/lugares.mjs'
import {umbral} from '../mundo393/guia.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const g=redGuia(r),d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const zonas=Object.fromEntries([...'ABCDEFGH'].flatMap(a=>Array.from({length:8},(_,i)=>[a+(i+1),{puertas:0,sinRuta:0,nodos:0,conexiones:0}])))
const conexiones=[],puertas=[]
for(const a of g.nodos.values()){
 const zona=zonas[celda(a.x,a.z)]
 if(zona)zona.nodos++
 for(const [id,l,t] of a.salidas){
  const b=g.nodos.get(id)
  assert(b&&l>0&&Number.isFinite(l)&&b.salidas.some(([k,m])=>k===a.id&&Math.abs(m-l)<1e-5),a.id+' / '+id)
  if(a.id>=id)continue
  if(zona)zona.conexiones++
  conexiones.push([a.id,id,t,Math.round(l*100)/100,celda(a.x,a.z),celda(b.x,b.z)])
 }
}
const inicio=g.nodos.get(origen.id)
const viajero=caminante(g)
function recorrer(id){
 assert(viajero.ir(id),id)
 let pasos=0
 while(viajero.cola.length){
  const {x,y,z}=viajero.punto,b=viajero.avanzar(.25)
  assert(Math.hypot(x-b.x,y-b.y,z-b.z)<=.250001,id)
  assert(++pasos<100000,id)
 }
 assert.equal(viajero.nodo.id,id)
 return pasos
}
for(const l of lista){
 const q=aproximacion(l,g),p=q&&umbral(l,q),z=celda(l.x,l.z)
 const ida=q&&g.ruta(inicio.id,q.id),vuelta=q&&g.ruta(q.id,inicio.id)
 const motivo=!q?'sin nodo':!ida||!vuelta?'aislada':d(l,p)>=l.radio?'fuera de alcance':'ok'
 let pasos=0
 if(motivo==='ok'){
  pasos=recorrer(q.id)
  assert(d(viajero.punto,q)<.001)
  pasos+=recorrer(inicio.id)
 }
 const reloj={hora:12},perfil=l.uso==='privado'?{hogar:l.id.slice(1)}:u
 assert.equal(acceso(l,reloj,perfil),'',l.id)
 if(l.uso==='privado')assert(acceso(l,reloj,u))
 else if(l.uso!=='casa')assert(acceso(l,{hora:2},{id:-1}))
 const lim=limites(l.uso),a={x:lim.x||0,z:lim.inicio}
 mover(a,lim,0,-.15);assert(a.z<lim.inicio,l.id)
 if(zonas[z]){zonas[z].puertas++;if(motivo!=='ok')zonas[z].sinRuta++}
 puertas.push({id:l.id,celda:z,uso:l.uso,x:l.x,z:l.z,pasos,nodo:q?.id,ida:ida&&Math.round(ida.metros),vuelta:vuelta&&Math.round(vuelta.metros),motivo})
}
assert.equal(new Set(puertas.map(p=>p.id)).size,puertas.length)
console.log(g.componentes,puertas.length,conexiones.length,puertas.filter(a=>a.motivo!=='ok').map(a=>a.id))
writeFileSync(process.argv[2]||'../atlas.json',JSON.stringify({inicio:inicio.id,componentes:g.componentes,zonas,puertas,conexiones}))
if(process.env.MM_GRAFO)writeFileSync(process.env.MM_GRAFO,JSON.stringify([...g.nodos.values()]))

assert.equal(Object.keys(zonas).length,64)
assert.equal(puertas.filter(p=>p.motivo!=='ok').length,0)
