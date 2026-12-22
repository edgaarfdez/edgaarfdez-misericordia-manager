import {distanciaTramo} from '../atlas31.mjs'
import {escalinata,entradas} from '../portales36.mjs'
import {writeFileSync} from 'node:fs'
import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {fresh} from '../simulation.mjs'
import {recorrido,procesion,avanzar} from '../ciudad34.mjs'
import {vecinos} from '../vecinos35.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json')),s=fresh(),actor=caminante(red,s.presidente),ruta=recorrido(red)
escalinata(red,suelo)
const atlas=entradas(red,base.bloqueo).atlas
writeFileSync('Atlas-0366.json',JSON.stringify(atlas,null,2))
const registro=new Map(),llegaron=new Set(),fases=new Map(),repetidos=new Set()
// Aproximación conservadora por anchura OSM. No implica invasión confirmada.
const celdas=new Map(),clave=(x,z)=>Math.floor(x/10)*4096+Math.floor(z/10)
for(const {w,p,t} of base.vehiculos){
 if(t==='living_street')continue
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],r=w/2
  for(let x=Math.floor((Math.min(a[0],b[0])-r)/10);x<=Math.floor((Math.max(a[0],b[0])+r)/10);x++)
   for(let z=Math.floor((Math.min(a[1],b[1])-r)/10);z<=Math.floor((Math.max(a[1],b[1])+r)/10);z++){
    const k=x*4096+z
    if(!celdas.has(k))celdas.set(k,[])
    celdas.get(k).push({a,b,r})
   }
 }
}
let calzada=0,proximidadAuto=0
const parados=new Map()
let inmovil=0,enHuella=0,fuera=0,contactos=0
let g=vecinos(red,null,172,base.bloqueo),c=circulacion35(null,60,[],suelo,red)
const estados=new Set(),tipos=new Set(),h=.05
let maxima=0,paradas=0,bloqueados=0,cola=0,llegada=null,noche=0,apertura=0,solapes=0,parado=0
const muestra=()=>[g.gente.map(n=>[n.id,n.a.punto,n.estado,n.dentro,n.destino,n.amigos]),c.autos.map(a=>[a.id,a.i,a.s,a.v,a.estado]),g.visitas(),c.plazas.map(p=>[p.id,p.estado,p.auto]),c.parking.lista.map(a=>[a.id,a.estado,a.s,a.pie,a.p])]
const t=performance.now()
for(let i=1;i<=1440*20;i++){
 const j=avanzar(s,h),e=procesion(s,j,ruta),evento=e?.activa?e:null
 const v={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,vecinos:g.gente,traficoMeta:60}
 g.paso(h,j,actor,c.autos,172,v)
 c.paso(h,j.hora,[actor,...g.gente.filter(n=>!n.dentro).map(n=>n.a)],()=>true,true,v)
 if(i===2400){
  const previo=muestra(),snap=JSON.stringify([g.guardar(),c.guardar()]),[p,q]=JSON.parse(snap)
  g=vecinos(red,p,172,base.bloqueo);c=circulacion35(q,60,[],suelo,red)
  assert.deepEqual(muestra(),previo);console.log('RECUPERACIÓN',snap.length)
 }
 if(i%20)continue
 const d=g.datos(),n=g.gente[0],m=i/20
 for(const a of c.autos){
  tipos.add(a.tipo)
  if(a.quieto>1&&a.p.z>325&&a.p.z<480&&a.motivo==='marcha')paradas++
  if(a.estado==='aparcado')parado=Math.max(parado,a.quieto)
 }
 for(const a of g.gente){
  estados.add(a.estado)
  if(j.hora<6&&a.dentro==='casa')llegaron.add(a.id)
  const p=a.a.punto,prev=registro.get(a.id)
  const andando=!a.dentro&&a.espera<=0&&a.fase==='viaje'
  const quieto=andando&&prev&&Math.hypot(p.x-prev.x,p.z-prev.z)<.1?prev.quieto+1:0
  inmovil=Math.max(inmovil,quieto)
  if(quieto===20)parados.set(a.id,[a.nodo,a.ruta[a.indice],a.actividad])
  if(andando){
   if(c.autos.some(v=>Math.abs(v.p.y-p.y)<1.5&&Math.abs(v.p.x-p.x)<1&&Math.hypot(v.p.x-p.x,v.p.z-p.z)<1))proximidadAuto++
   const q=red.nodos.get(a.nodo),b=red.nodos.get(a.ruta[a.indice])
   if(q.nivel==='calle'&&base.bloqueo(p.x,p.z,'calle'))enHuella++
   if(b){
    if(q.nivel==='calle'&&b.nivel==='calle'&&!q.salidas.some(([id,,t])=>id===b.id&&t==='paso')&&
     celdas.get(clave(p.x,p.z))?.some(e=>distanciaTramo(p.x,p.z,e.a,e.b)<e.r))calzada++
    const x=b.x-q.x,z=b.z-q.z,k=Math.max(0,Math.min(1,((p.x-q.x)*x+(p.z-q.z)*z)/(x*x+z*z||1)))
    if(Math.hypot(p.x-q.x-k*x,p.z-q.z-k*z)>1.2)fuera++
   }
  }
  if(prev&&prev.viajes!==a.viajes&&prev.meta===a.meta&&prev.tipo===a.actividad)repetidos.add(a.id)
  registro.set(a.id,{...p,quieto,viajes:a.viajes,meta:a.meta,tipo:a.actividad})
 }
 for(const a of c.parking.lista){
  if(!fases.has(a.id))fases.set(a.id,new Set())
  fases.get(a.id).add(a.estado)
 }
 contactos+=d.proximidad
 if(!llegada&&Math.hypot(n.a.punto.x+51,n.a.punto.z-575)<2)llegada=m
 if(j.hora<5)noche=Math.max(noche,d.enCasa)
 if(g.visitas().puertas.some(x=>x>0))apertura++
 solapes=Math.max(solapes,d.proximidad);bloqueados=Math.max(bloqueados,d.bloqueados)
 maxima=Math.max(maxima,d.maximo);cola=Math.max(cola,c.autos.length)
 if(m%180===0||m<4)console.log(m,j.hora.toFixed(2),n.estado,n.a.punto.z.toFixed(1),d.activos,d.enCasa,d.bloqueados,d.proximidad,c.autos.length,c.salidas,c.plazas[0].estado,Math.round(process.memoryUsage().heapUsed/1048576))
}
const pendientes=g.gente.filter(n=>!n.conductor&&!llegaron.has(n.id)).map(n=>n.id)
console.log('Sin progreso durante 20 muestras',Object.fromEntries(parados))
console.log(JSON.stringify({calzada,proximidadAuto,segundos:(performance.now()-t)/1000,nodos:red.nodos.size,tipos:[...tipos],inmovil,contactos,solapes,bloqueados,enHuella,fuera,pendientes,repetidos:[...repetidos],noche,apertura,paradas,ciclos:[...fases.values()].filter(f=>f.size===9).length,peatones:g.datos(),vial:c.diagnostico,salidas:c.salidas}))
assert.equal(g.gente.length,172)
assert.equal(c.diagnostico.perdidos+c.diagnostico.huérfanos+g.datos().bucles,0)
