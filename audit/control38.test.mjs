import test from 'node:test'
import assert from 'node:assert/strict'
import {obstaculos,registrar,seguimiento,agenda} from '../autonomia38.mjs'
import {circulacion35} from '../trafico35.mjs'
import {linea} from '../linea3612.mjs'
import {conectar} from '../rutas32.mjs'
test('Índice conservador incluso en esquinas negativas, sin entradas obsoletas',()=>{
 const m=obstaculos()
 for(const x of [-16,-.01,0,7.99,16]){
  m.iniciar()
  const bus={tipo:'autobús',s:0,p:{x,z:x},via:{en:s=>({x:x+s,z:x+s})}}
  m.incluir(bus)
  for(const d of [-5,0,5])assert.equal(m.en(x+d,x+d)[0].car,bus)
  m.iniciar();assert.equal(m.en(x,x).length,0)
 }
})
test('Cierre inyectado invalida caché, desvío y reapertura',()=>{
 const r=conectar(new Map(['a','b','c','d'].map((id,i)=>[id,{id,x:i,y:0,z:0,salidas:({a:[['b',1],['c',3]],b:[['d',2]],c:[['d',1]],d:[]})[id]}])))
 assert.deepEqual(r.ruta('a','d').camino,['a','b','d'])
 r.cerrar('b');assert.deepEqual(r.ruta('a','d').camino,['a','c','d'])
 r.cerrar('c');assert.equal(r.ruta('a','d'),null)
 r.cerrar('b',false);assert.equal(r.ruta('a','d').metros,3)
})
test('Registro acotado y resolución por distancia efectiva',()=>{
 const n={id:1,nodo:'a',fase:'viaje',a:{punto:{x:0,z:0}}},m={}
 for(let i=0;i<200;i++)registrar(n,i,m,'prueba','ceder')
 assert.equal(m.causas.length,128);seguimiento(n,202,m);assert(n.incidencia)
 n.a.punto.x=1;seguimiento(n,203,m);assert.equal(m.maxRecuperacion,4)
})
test('La hora y las necesidades cambian el objetivo',()=>{
 const n={id:3,hogar:'H',necesidades:{Saciedad:50,Social:50}}
 for(const [h,plan] of [[11,'mercado'],[15,'casa'],[18,'plaza'],[21,'casa']])
  assert.equal(agenda(n,h,[{tipo:'mercado'}],30),plan)
})
test('L1 con una plaza y tres viajeros, sin exceder aforo',()=>{
 const l=linea(()=>0)
 l.bus.capacidad=1
 for(let i=0;i<6000;i++){
  l.paso(.05,7.1,[],[],false)
  assert(l.viajeros.filter(n=>n.dentro).length<=1)
 }
 assert(l.bus.bajadas>0)
})
test('Saturación y defecto deliberado en la ocupación',()=>{
 const c=circulacion35(null,120,[],()=>0)
 const p=c.parking,datos=p.guardar()
 const lista=p.plazas.map((q,i)=>({...datos.lista[0],id:100000+i,indice:i,s:q.ruta.largo,hasta:9999,pie:q.pie.largo}))
 const verificar=a=>assert.equal(new Set(a.map(x=>x.indice)).size,a.length)
 verificar(lista);assert.throws(()=>verificar([...lista,lista[0]]))
 const copia=c.guardar();copia.estacion={...datos,lista}
 const lleno=circulacion35(copia,120,[],()=>0)
 for(let i=0;i<1800;i++)lleno.paso(.05,9,[],()=>true,true,{traficoMeta:180})
 verificar(lleno.parking.lista)
 assert.equal(lleno.parking.lista.length,75);assert.equal(lleno.diagnostico.perdidos,0)
})
test('Reserva anticipada, guardado, caducidad y nueva asignación',()=>{
 const c=circulacion35(null,2,[],()=>0),p=c.parking
 const distancia=q=>Math.hypot(q.x-180,q.z-580)
 const cruce=c.vias[0].puntos.reduce((a,b)=>distancia(a)<distancia(b)?a:b)
 const a={id:999,i:0,s:cruce.s-10,tipo:'turismo'},autos=[a]
 const paso=dt=>p.paso(dt,10,autos,false)
 paso(9)
 const r=p.guardar().reserva
 assert.equal(r.id,a.id)
 const nuevo=circulacion35(c.guardar(),2,[],()=>0)
 assert.deepEqual(nuevo.parking.guardar().reserva,r)
 paso(25);assert.equal(p.guardar().reserva,null)
 autos.push({...a,id:1000,renunciaMuelle:false});paso(.05)
 assert.equal(p.guardar().reserva.id,1000)
 autos[1].s=cruce.s;paso(.05)
 assert.equal(p.guardar().reserva,null)
 assert.equal(p.lista.at(-1).id,1000)
})
import {agua38} from '../movilidad31.mjs'
import litoral from '../mapa368.mjs'
test('Índice de la ría equivale al polígono en toda la ciudad y en vértices',()=>{
 const p=litoral.sea,f=agua38(p)
 function comparar(x,z){
  const previo=p.reduce((r,[a,b],i)=>{
   const [u,v]=p[(i+1)%p.length]
   return (z<b)!==(z<v)&&x<a+(u-a)*(z-b)/(v-b)?!r:r
  },false)
  assert.equal(f(x,z),previo)
 }
 for(const [x,z] of p)comparar(x,z)
 for(let x=-600;x<450;x+=5)for(let z=-100;z<850;z+=4)comparar(x,z)
})
import {auditar} from './validar38.mjs'
test('Detectar averías deliberadas sin depender del informe visual',()=>{
 const r={cantidad:172,asfalto:0,salto:0,parados:0,recargas:1,trafico:{perdidos:0,atasco:0,huérfanos:0},dias:[{total:172,activos:10,sinDestino:0,fallos:0,bucles:0,bloqueados:0}],noches:[{casa:150}],bus:{vueltas:1,subidas:3,bajadas:3},parking:{entradas:1,salidas:1}}
 assert.deepEqual(auditar(r),[])
 for(const cambio of [{asfalto:1},{parados:1},{salto:1},{recargas:0},{noches:[{casa:0}]},{trafico:{...r.trafico,atasco:1}},{bus:{...r.bus,bajadas:4}},{parking:{entradas:0,salidas:1}},{dias:[{...r.dias[0],bloqueados:1}]}])assert(auditar({...r,...cambio}).length>0)
})
import {huella38} from '../movilidad31.mjs'
import {distanciaTramo} from '../atlas31.mjs'
test('Envolventes de edificios, misma decisión que el polígono y su margen',()=>{
 for(const [,p] of litoral.buildings){
  if(p.length<3)continue
  const ocupa=huella38(p)
  for(const [x0,z0] of p)for(const d of [-2,-.29,-.28,-.27,0,.27,.28,.29,2]){
   const x=x0+d,z=z0-d
   const centro=p.reduce((r,[a,b],i)=>{
    const [u,v]=p[(i+1)%p.length]
    return (z<b)!==(z<v)&&x<a+(u-a)*(z-b)/(v-b)?!r:r
   },false)
   assert.equal(ocupa(x,z),centro||p.some((a,i)=>distanciaTramo(x,z,a,p[(i+1)%p.length])<.28))
  }
 }
})
