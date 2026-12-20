import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,play,verify} from '../simulation.mjs'
import {fase,regular,motorVial} from '../trafico34.mjs'
import {jornada,avanzar,recorrido,procesion,entidades,dias} from '../ciudad34.mjs'
import {visitas} from '../calle34.js'
import {circulacion,poblacion,vias} from '../movilidad33.mjs'
import {city,json} from './escena29.mjs'
import {validar,caminante} from '../rutas32.mjs'
const red=validar(city.redPeatonal(),json('pasos32.json'))
const ruta=recorrido(red)
test('Migrar 0330, pausar, recuperar y cerrar semana sin duplicar decisiones',()=>{
 let s=fresh();delete s.ciudad
 s=verify(JSON.parse(JSON.stringify(s)))
 const c=s.ciudad
 assert.equal(c.grupos.length,7)
 c.vel=0;avanzar(s,38);assert.equal(c.min,720)
 c.vel=4;avanzar(s,6);assert.equal(c.min,744)
 assert.deepEqual(verify(JSON.parse(JSON.stringify(s))).ciudad,c)
 const next=play(s,{type:'advance'})
 assert.equal(next.ciudad.min,540);assert.equal(next.week,2)
 assert.equal(c.min,744)
 assert(next.ciudad.grupos.every(g=>g.actos>=6))
 next.ciudad.vel=200;assert.throws(()=>verify(next))
})
test('Fin de año y Semana Santa, clima y luz independientes de la hora del dispositivo',()=>{
 const s=fresh(),c=s.ciudad
 c.min=220;const noche=jornada(s);c.min=810
 assert(jornada(s).luz>noche.luz)
 c.clima=6;assert.equal(jornada(s).lluvia,1)
 s.week=12;c.min=6*1440+810;assert.equal(jornada(s).fecha.toISOString().slice(0,10),"2027-03-25");assert(jornada(s).santa)
 s.week=52;assert.equal(dias(s),8);c.min=dias(s)*1440-1;avanzar(s,5)
 assert.equal(c.vel,0);assert.equal(jornada(s).fecha.getUTCDate(),31)
})
test('Calendario compartido, 7 actividades, evolución y junta de coordinación',()=>{
 const s=fresh(),c=s.ciudad
 assert.equal(new Set(entidades.map(a=>a[0])).size,7)
 c.min=1440+1079
 const j=avanzar(s,3)
 assert(j.agenda.every(a=>a.activa&&a.sitio==='plaza'))
 const caja=c.grupos[0].caja
 avanzar(s,60);assert.notEqual(c.grupos[0].caja,caja)
 assert.equal(c.grupos[3].relacion,52)
})
test('Entrada y salida de dos puertas de capilla y dos iglesias con ocupación',()=>{
 const s=fresh(),j=jornada(s)
 for(const i of [0,3,6,9,12,15]){
  const fases=new Set();let prev
  for(let n=0;n<600;n++){
   const v=visitas(j,n*.1),a=v.lista.find(a=>a.id===i)
   fases.add(a.estado);if(prev)assert(Math.abs(a.p.z-prev.p.z)<.12)
   if(a.estado==='dentro'){assert(v.ocupacion[a.sitio]>0);assert.equal(a.alpha,0)}
   prev=a
  }
  assert.equal(fases.size,4)
 }
})
test('Recorrido completo del Rosario, corte temporal, llegada y reanudación',()=>{
 const s=fresh(),etapas=new Set()
 let corte=0,parada,ultimo
 assert(ruta.largo>250)
 for(let n=0;n<1540;n++){
  const j=avanzar(s,.25),e=procesion(s,j,ruta)
  if(!e)continue
  etapas.add(e.etapa);if(e.corte)corte++
  if(e.parada){parada??=e.metros;assert.equal(e.metros,parada)}
  assert(Number.isFinite(e.foco.y));ultimo=e
 }
 assert.equal(etapas.size,8);assert(corte>0&&!ultimo.corte&&!ultimo.activa)
 console.log('Itinerario de juego',ruta.largo,'m. Corte',corte*.25,'min de reloj')
})
test('STOP, ceda, glorieta y fases con despeje peatonal',()=>{
 assert(regular('stop',2,3,false));assert(!regular('stop',0,0,false,null,true))
 assert(regular('stop',0,0,true,null,true))
 for(const tipo of ['ceda','glorieta']){
  assert(regular(tipo,2,2,true));assert(!regular(tipo,2,2,false))
 }
 assert.deepEqual([0,32,35,37,46,48].map(fase),['verde','ámbar','despeje','peatones','rojo','verde'])
 assert(!regular('semáforo',1,7,false,'ámbar'));assert(regular('semáforo',15,7,false,'ámbar'))
})
test('Sobre el puente, dos sentidos sin detenerse aunque se vea el final del tramo',()=>{
 const c=circulacion();let cruces=[0,0],simultaneo=false
 for(let n=0;n<3600;n++){
  c.paso(.05,12,[],()=>true)
  const presentes=new Set()
  for(const a of c.autos)if(a.p.z>325&&a.p.z<483){
   assert(a.v>3);presentes.add(a.i);cruces[a.i]++
  }
  simultaneo||=presentes.size===2
 }
 assert(simultaneo&&cruces.every(n=>n>300))
 assert(c.salidas>28)
 console.log('180 s, salidas',c.salidas,'inmóviles de paso',c.autos.filter(a=>a.i<2&&a.v<.05).length)
})
test('Hora punta, noche, lluvia, cruces peatonales, estacionamiento y cortes durante 30 minutos',()=>{
 const c=circulacion(),causas=new Set()
 let minimo=Infinity,maxCola=0,detenidos=0
 for(let k=0;k<36000;k++){
  const t=k*.05
  c.paso(.05,t<1000?8:23,[],()=>true,true,{luz:fase(t),lluvia:t>650?.8:0,corte:t>=440&&t<590})
  for(const a of c.autos){
   assert(!a.bloqueo&&Number.isFinite(a.s)&&a.s<=a.via.largo)
   if(a.p.z>325&&a.p.z<480&&a.v<.04)detenidos++
   if(a.v<.05){causas.add(a.motivo.split(' ')[0]);assert.notEqual(a.motivo,'marcha')}
   if(a.motivo.startsWith('cola'))maxCola=Math.max(maxCola,a.quieto)
   for(const b of c.autos)if(a!==b&&a.i===b.i)minimo=Math.min(minimo,Math.abs(a.s-b.s))
  }
 }
 console.log('30 min',c.salidas,'salidas',minimo,'m longitudinal',maxCola,'s cola máxima',causas,'muestras detenidas sobre tablero',detenidos)
 assert(minimo>=5.99&&c.salidas>160)
 assert(causas.has('semáforo')&&causas.has('corte')&&causas.has('aparcado'))
})
test('Cambian destinos y rutinas en el entorno de la capilla sin abandonar la red',()=>{
 const a=caminante(red),g=poblacion(red),planes=new Set()
 for(let n=0;n<150;n++){
  g.paso(.05,{x:0,z:13,v:18},12,18,()=>false,a,[],false,{lluvia:0})
  for(const p of g.gente)if(p.plan)planes.add(p.plan)
 }
 assert(planes.size>=3)
})

test('Los vehículos frenan y vuelven a salir ante prioridades del circuito de prueba',()=>{
 for(const tipo of ['stop','ceda','glorieta']){
  let ocupado=tipo!=='stop'
  const c=motorVial(vias,[{tipo,s:33,via:0,ocupado:()=>ocupado}]),a=c.autos[0]
  let freno=false
  for(let n=0;n<340;n++){
   c.paso(.05,12,[],()=>true)
   if(n===140){if(ocupado)assert(a.v===0&&a.s<=33.001);ocupado=false}
   if(a.v<.05&&a.s>32.8)freno=true
  }
  assert(freno&&a.s>39,tipo)
 }
 const c=motorVial(vias,[{tipo:'ceda',s:33,via:0}])
 for(let n=0;n<150;n++){c.paso(.05,12,[],()=>true);assert(c.autos[0].v>2.7)}
})
test('Adelantar y atrasar la iluminación no vuelve a pagar una actividad',()=>{
 const s=fresh(),c=s.ciudad,h=jornada(s).agenda[1].inicio+60
 c.min=h-2;avanzar(s,4);const g=structuredClone(c.grupos[1])
 c.min=h-2;avanzar(s,4);assert.deepEqual(c.grupos[1],g)
})
test('Separación lateral en Carlos V tras apartar el eje de la fábrica',()=>{
 const anchos=json('anchos34.json')
 assert(anchos.length===Math.floor(ruta.largo/.4)+1&&Math.min(...anchos)>=.46)
})

test('El mercado abre en horario de simulación y cierra los domingos',()=>{
 const s=fresh(),c=s.ciudad
 const mercado=()=>visitas(jornada(s),c.min).lista.filter(a=>a.sitio==='mercado')
 assert(mercado().some(a=>a.alpha>0))
 c.min=2*1440+720;assert.equal(jornada(s).fecha.getUTCDay(),0)
 assert(mercado().every(a=>a.estado==='ausente'))
})
import {persona} from '../figuras33.mjs'
test('Primer dibujo, pausa y cambios de distancia sin vértices inválidos',()=>{
 for(const n of poblacion(red).gente){
  const m=persona(n.aspecto)
  assert.equal(n.v,0)
  for(const lejos of [false,true,true,false]){
   m.animar(lejos?.03:0,n.v,n.giro,720,lejos)
   m.root.updateMatrixWorld(true)
   m.root.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite))
    if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))
   })
   n.v=1.2
  }
 }
})
