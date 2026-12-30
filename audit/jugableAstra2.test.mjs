import {test} from 'node:test'
import assert from 'node:assert/strict'
import {conectar} from '../rutas32.mjs'
import {guia} from '../mundo393/guia.mjs'
import {acceso,solicitarVisita} from '../mundo393/permisos.mjs'
import {museo,recorridoMuseo,ubicacion,trasladar} from '../mundo393/museo.mjs'
import {fresh,verify} from '../simulation.mjs'
import {jornada,avanzar,abierto} from '../ciudad34.mjs'
import {commit,recover} from '../store.js'
import {validarMundo,iniciar} from '../mundo393/vida.mjs'
import {peatonal} from '../suelo3612.mjs'
import {oeste,este} from '../cruce3611.mjs'

test('Presidencia 24 horas, público, reserva y recorrido del museo',()=>{
 const s=fresh(),p={id:0},v={rol:'visitante'},cap={uso:'capilla'}
 assert.equal(jornada(s).fecha.getUTCDate(),1)
 for(let m=0;m<1440;m++){
  s.ciudad.min=m
  const j=jornada(s)
  assert.equal(acceso(cap,j,p),'')
  assert.equal(acceso(museo,j,{rol:'presidente'}),'')
  assert.equal(abierto('cap',j),m>=480&&m<1260)
  assert.equal(!acceso(museo,j,v),m>=600&&m<1140)
 }
 const plano={entrada:'umbral',salas:[{nodo:'pieza'},{nodo:'archivo',zona:'reserva'}],salida:'salida'}
 assert.deepEqual(recorridoMuseo(plano,{hora:12},v).ruta,['umbral','pieza','salida'])
 assert.deepEqual(recorridoMuseo(plano,{hora:2},p).ruta,['umbral','pieza','archivo','salida'])
 assert(acceso(museo,{hora:12},p,'desconocida'))
})
test('Residencia e invitación explícita de 24 horas, sin heredar acceso por amistad',()=>{
 const s=fresh(),u={id:0,relaciones:{7:{valor:50}}},n={id:7,edad:31,hogar:'123'},l={id:'c123',uso:'privado',residentes:[7,8]}
 iniciar(u)
 assert.equal(acceso(l,jornada(s),{id:8}),'')
 assert(acceso(l,jornada(s),u))
 assert.equal(solicitarVisita(u,n,jornada(s)),'')
 const copia=JSON.parse(JSON.stringify(u))
 validarMundo(copia.mundo)
 assert.equal(acceso(l,jornada(s),copia),'')
 assert(acceso({...l,id:'c124'},jornada(s),copia))
 assert(acceso({...l,residentes:[8]},jornada(s),copia))
 for(const vel of [1,4,12]){
  s.ciudad.vel=vel
  avanzar(s,480/vel)
 }
 assert(acceso(l,jornada(s),copia))
 copia.mundo.invitacion.hasta=Infinity
 assert.throws(()=>validarMundo(copia.mundo))
})
test('Inventario único y persistente, sin duplicar la pieza en el cortejo',()=>{
 const db=new Map();globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 const s=fresh(),id=s.inventory[0].id
 assert(trasladar(s,id,'sin asignar','museo'))
 commit(s,null,true)
 const b=recover();verify(b)
 assert.deepEqual(ubicacion(b,id),{lugar:'museo'})
 assert(trasladar(b,id,'museo','atrio'))
 assert(!trasladar(b,id,'museo','capilla'))
 b.hermandad.salida={id:42,pasos:[id],metros:23}
 assert.equal(ubicacion(b,id).lugar,'cortejo')
 assert(!trasladar(b,id,'atrio','capilla'))
 b.hermandad.salida=null
 assert(trasladar(b,id,'atrio','museo'))
 assert.equal(b.inventory.filter(a=>a.id===id).length,1)
})
test('Guía a pie, espera, cierre compartido, cancelación y llegada sin alterar la posición',()=>{
 const a='calle:-61500:302340',nodos=new Map()
 for(const [id,x] of [[a,-63.24],[oeste,-59.935],[este,-56.46]])nodos.set(id,{x,y:0,z:302.65,id,salidas:[],nivel:'acceso'})
 for(const [i,k] of [[a,oeste],[oeste,este]]){
  nodos.get(i).salidas.push([k,2,'paso']);nodos.get(k).salidas.push([i,2,'paso'])
 }
 // La versión Punto Cero conserva los identificadores y desplaza el
 // paso seis metros. Tomar la posición física que usa el controlador.
 const red=conectar(nodos),fisica=peatonal(red),acera=fisica.nodos.get(a)
 const pos={x:acera.x,y:acera.y,z:acera.z},avisos=[]
 const q=fisica.nodos.get(este),l={id:'meta',x:q.x,z:q.z,radio:1}
 const g=guia(red,pos,t=>avisos.push(t),l=>avisos.push(l.id))
 assert.equal(g.iniciar(l,q),'')
 const verde={luzVial:'peatones'}
 assert(!g.avanzar(1,{luzVial:'coches'}))
 assert(g.avanzar(.1,verde).x>.95)
 g.parar();assert(!g.avanzar(.1,verde));assert.equal(pos.x,acera.x)
 g.iniciar(l,q);red.cerrar(oeste);g.avanzar(.1,verde)
 assert(!g.destino);red.cerrar(oeste,false)
 g.iniciar(l,q)
 for(let i=0;i<130;i++){
  const via=g.avanzar(.1,verde)
  if(via){pos.x+=via.x*.1;pos.z+=via.z*.1}
 }
 assert.equal(avisos.at(-1),'meta')
})
import {enlace,conversar} from '../ia394/mente.mjs'
import {tratar} from '../mundo393/social.mjs'
test('Recuperar diálogo dañado y no detener a un peatón en un cruce',()=>{
 const a={id:1},b={id:2}
 enlace(a,b,13,9)
 delete b.finCharla
 assert(!conversar(a,b,14))
 assert(!a.social&&!b.social)
 enlace(a,b,14,1000)
 assert(!conversar(a,b,45))
 assert(!a.interlocutor&&!b.interlocutor)
 const u={id:0,relaciones:{}}
 iniciar(u)
 Object.assign(a,{nodo:oeste,estado:'Cruzando',fase:'viaje',v:1.2})
 assert.match(tratar(u,a,'saludar',50),/ocupado/)
 assert.equal(a.v,1.2)
 assert.equal(a.estado,'Cruzando')
})
test('Caminar desde una acera ocupada hasta el umbral real de la vivienda de C1',()=>{
 const a={id:'a',x:-82,y:-.981,z:17.22,nivel:'calle',salidas:[['b',1.35,'footway']]}
 const b={id:'b',x:-80.65,y:-.981,z:17.22,nivel:'calle',salidas:[['a',1.35,'footway']]}
 const red=conectar(new Map([[a.id,a],[b.id,b]]))
 const pos={x:a.x-.5,z:a.z,y:a.y},l={q:b,id:'c204520319',x:-79.4766667,z:14.02,radio:3}
 let llegado=false
 const g=guia(red,pos,assert.fail,()=>{llegado=true})
 assert.equal(g.iniciar(l,b),'')
 for(let i=0;i<100&&!llegado;i++){
  const via=g.avanzar(.05,{})
  if(via){pos.x+=via.x*.05;pos.z+=via.z*.05}
 }
 assert(llegado)
 assert(Math.hypot(pos.x-l.x,pos.z-l.z)<l.radio)
 assert(pos.z>l.z)
})
