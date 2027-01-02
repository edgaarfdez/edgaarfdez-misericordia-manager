import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {libre} from './libre.js'
import {pasoVida} from './vida.mjs'
import {iniciales} from '../necesidades3611.mjs'
import {fresh} from '../simulation.mjs'
import {cargarFase4} from '../modules/capilla-interior/src/fase4.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
class Nodo{
 dataset={}
 textContent=''
 isConnected=true
 showModal(){this.open=true}
 close(){this.open=false}
 remove(){}
 focus(){}
 children=[]
 set style(cssText){this.css={cssText}}
 get style(){return this.css}
 append(...e){this.children.push(...e)}
 setAttribute(){}
 replaceChildren(){this.children=[]}
 getContext(){return {fillText(){}}}
}
function entorno(capilla={},persistir=()=>true){
 globalThis.document={body:new Nodo(),getElementById:()=>new Nodo(),querySelector:()=>null,createElement:()=>new Nodo()}
 const s=fresh(),u={hogar:1,nombre:'Alex',historial:[],necesidades:iniciales(),habilidades:{Organización:0},provisiones:3}
 s.ciudad.min=720
 const grupo=new T.Group(),pos=new T.Vector3(0,0,11.6),ui=new Nodo(),accion=new Nodo(),jugador={grupo:new T.Group()}
 grupo.add(jugador.grupo)
 const casa={id:1,capacidad:2,x:500,z:500,a:0,signo:1,q:{x:500,y:0,z:501}}
 const gente={gente:[],reloj:0,viviendas:[casa],asientos:[]},noop=()=>{},red={cerca:(x,z)=>({x,y:0,z})}
 const v={personal:{u},contexto:{estado:()=>s,gente,red,trafico:{},persistir,noticia:noop},situar41:noop,cercanos:()=>[]}
 const libreta=libre({vida:()=>v,grupo,puntos:[{id:'capilla-puerta',z:11.6,radio:3}],capilla,ui,suelta:noop,accion,lugar:new Nodo(),pos,gesto:noop,viajar:q=>pos.copy(q)})
 const tick=()=>{for(let i=0;i<30;i++)libreta.paso(.04)}
 const pulsar=txt=>{const e=ui.children.find(c=>c.className==='ficha393').children.find(x=>x.textContent.startsWith(txt));assert.ok(e&&!e.disabled,txt);e.onclick();tick()}
 function pintar(){
  let escena
  assert.ok(libreta.pintar({render:(scene,cam)=>{scene.updateMatrixWorld();escena=scene;assert.ok(scene.children.includes(jugador.grupo));assert.ok(cam.position.toArray().every(Number.isFinite))}},jugador,.04,1.6))
  assert.equal(jugador.grupo.parent,grupo);assert.ok(escena.children.length>=4)
 }
 libreta.activar();tick()
 return {ui,gente,u,s,accion,pos,pintar,tick,pulsar,l:libreta,tecla:c=>libreta.tecla('Key'+c,false),usar:()=>{assert.ok(libreta.actuar());tick()}}
}
test('Fallo de guardado revierte mochila, dinero y existencias del comercio',()=>{
 const {u,tecla,pulsar,tick,usar,l}=entorno({},()=>false)
 tecla('M');pulsar('Café ');pasoVida(u,5,5);tick();usar()
 const m=u.mundo,dinero=m.dinero,bolsa={...m.bolsa}
 assert.match(l.api50.negocio('comprar','Café'),/cancelada/)
 assert.equal(m.dinero,dinero);assert.deepEqual(m.bolsa,bolsa)
 const local=m.locales[l.dentro.l.id]
 assert.equal(local.ventas,0);assert.equal(local.stock.Café,undefined)
})
test('Calle, viaje, compra en una cafetería, inventario, turno y vivienda con cambio de cámara',()=>{
 const {ui,u,accion,pos,pintar,tick,pulsar,l,tecla,usar}=entorno()
 const m=u.mundo
 tecla('M');pulsar('Café ');pasoVida(u,5,5);tick()
 assert.match(accion.textContent,/Entrar · Café/);usar();pintar()
 assert.equal(l.dentro.l.uso,'café');assert.match(accion.textContent,/mostrador/);usar()
 const buscar=(n,f)=>f(n)?n:n.children.map(h=>buscar(h,f)).find(Boolean)
 
 const comprar=()=>{
  buscar(ui,n=>n.dataset.id==='ver-Café').onclick()
  buscar(document.body.children.at(-1),n=>n.className==='pagar50').onclick()
 }
 comprar()
 assert.equal(m.bolsa.Café,1);assert.equal(m.dinero,8120);tecla('I');pulsar('Usar Café')
 assert.equal(m.bolsa.Envase,1);usar();pulsar('Trabajar');pasoVida(u,30,35);tick()
 assert.equal(m.dinero,9570);tecla('Q');tick();assert.ok(!l.dentro)
 tecla('M');pulsar('Mi vivienda');pasoVida(u,5,40);tick();usar();pintar()
 const p={...m.pos};l.ocultar();l.activar();tick();pintar();assert.deepEqual(m.pos,p)
 tecla('Q');tick();assert.equal(m.interior,null);assert.ok(pos.x===500)
})
test('Interior fase 4, acción en el banco, altar y salida',async()=>{
 const fase4=await cargarFase4(async()=>({default:new Uint8Array(await readFile('modules/capilla-interior/modelos/capilla-fase4.bin'))}),new GLTFLoader().register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new T.Texture()})))
 const {u,accion,pintar,tick,l,tecla,usar}=entorno({listo:true,fase4})
 usar();pintar();usar();assert.equal(u.mundo.actividad.id,'banco')
 pasoVida(u,4,4);l.andar(0,-1,4);tick();assert.match(accion.textContent,/altar/);usar()
 assert.equal(l.pose,'rezar_de_pie');pasoVida(u,5,9);tecla('Q');tick();assert.ok(!l.dentro)
})
test('Presidente, visita en el censo, cierre de las 21 h, regreso de madrugada y agenda',()=>{
 const capilla={listo:true,fase4:{fijo:new T.Group(),muros:new T.Group()}}
 const {gente,u,s,l,tecla,pulsar,tick,pintar,usar}=entorno(capilla)
 u.id=0;s.ciudad.min=1259
 gente.gente.push({id:9,dentro:'cap',sitio36:0},{id:4,dentro:'casa'})
 tick();usar();pintar()
 assert.deepEqual(l.dentro.presentes().map(n=>n.id),[9])
 s.ciudad.min=1260;gente.gente[0].dentro=null;tick();pintar()
 assert.equal(l.dentro.presentes().length,0)
 assert.equal(u.mundo.interior,'capilla-puerta')
 tecla('Q');tick();s.ciudad.min=1560;tick();usar();pintar()
 assert.equal(l.dentro.l.uso,'capilla')
 tecla('J');pulsar('Consultar patrimonio');pulsar('Agenda');l.tecla('Escape',false)
 tecla('Q');tick();assert(!l.dentro)
})
test('Una precarga lenta se puede cancelar y reintentar sin entrar dos veces',async()=>{
 let resolver
 const tarea=new Promise(resolve=>{resolver=resolve})
 const capilla={listo:false,precargar:()=>tarea,fase4:{fijo:new T.Group(),muros:new T.Group()}}
 const {u,l,usar,accion,tick}=entorno(capilla)
 usar()
 assert.match(accion.textContent,/Cancelar entrada/)
 assert(l.bloqueado)
 l.tecla('Escape',false);tick()
 assert(!l.bloqueado)
 resolver(true);await tarea;tick()
 assert(!l.dentro);assert(!u.mundo.interior)
 usar();await tarea;tick()
 assert.equal(u.mundo.interior,'capilla-puerta')
 assert.equal(u.mundo.locales['capilla-puerta'].visitas,1)
})
