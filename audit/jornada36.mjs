import {city,json,suelo} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {fresh} from '../simulation.mjs'
import {recorrido,procesion,avanzar} from '../ciudad34.mjs'
import {vecinos} from '../vecinos35.mjs'
import {circulacion35} from '../trafico35.mjs'
import assert from 'node:assert/strict'
const base=city.redPeatonal(),red=validar(base,json('pasos32.json')),s=fresh(),actor=caminante(red,s.presidente),ruta=recorrido(red)
escalinata(red,suelo)
let g=vecinos(red,null,172,base.bloqueo),c=circulacion35(null,60,[],suelo,red)
const estados=new Set(),tipos=new Set(),h=.05
let maxima=0,paradas=0,bloqueados=0,cola=0,llegada=null,noche=0,apertura=0,solapes=0,parado=0
const muestra=()=>[g.gente.map(n=>[n.id,n.a.punto,n.estado,n.dentro,n.destino,n.amigos]),c.autos.map(a=>[a.id,a.i,a.s,a.v,a.estado]),g.visitas(),c.plazas.map(p=>[p.id,p.estado,p.auto]),c.parking.guardar()]
const t=performance.now()
for(let i=1;i<=4320*20;i++){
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
  assert.ok(Number.isFinite(a.s+a.p.x+a.p.y+a.p.z+a.v),"trayectoria de vehículo "+a.id)
  tipos.add(a.tipo)
  if(a.quieto>1&&a.p.z>325&&a.p.z<480&&a.motivo==='marcha')paradas++
  if(a.estado==='aparcado')parado=Math.max(parado,a.quieto)
 }
 for(const a of g.gente)estados.add(a.estado)
 if(!llegada&&Math.hypot(n.a.punto.x+51,n.a.punto.z-575)<2)llegada=m
 if(j.hora<5)noche=Math.max(noche,d.enCasa)
 if(g.visitas().puertas.some(x=>x>0))apertura++
 solapes=Math.max(solapes,d.proximidad);bloqueados=Math.max(bloqueados,d.bloqueados)
 maxima=Math.max(maxima,d.maximo);cola=Math.max(cola,c.autos.length)
 if(m%180===0||m%1440===600||m<4)console.log(m,j.hora.toFixed(2),n.estado,n.a.punto.z.toFixed(1),d.activos,d.enCasa,d.bloqueados,d.proximidad,c.autos.length,c.salidas,c.plazas[0].estado,Math.round(process.memoryUsage().heapUsed/1048576))
}
console.log('72 h',JSON.stringify({segundos:(performance.now()-t)/1000,estados:[...estados],tipos:[...tipos],maxima,cola,paradas,bloqueados,solapes,llegada,noche,apertura,parado,peatones:g.datos(),vial:c.diagnostico,salidas:c.salidas}))
assert.equal(c.diagnostico.perdidos+c.diagnostico.bucles+c.diagnostico.huérfanos+g.datos().bucles,0)
assert.ok(llegada&&noche>100&&parado>100&&c.diagnostico.recogidas>0&&c.diagnostico.atasco===0&&paradas===0&&c.salidas>400)
