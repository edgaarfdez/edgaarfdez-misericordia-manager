import {comercio} from '../tienda50/catalogo.js'
import {ui50} from '../interfaz50/enlace50.js'
import {indice,puertaCercana} from './proximidad.mjs'
import {objeto,urbano} from './objetos.mjs'
import {paradas} from '../linea3612.mjs'
import {iniciar,empezar,tareas,usar,efecto,ritmo} from './vida.mjs'
import {precios,caja,comprar,trabajar,euros} from './negocios.mjs'
import {opciones,tratar} from './social.mjs'
import {vinculo} from '../relaciones3611.mjs'
import {guia,umbral} from './guia.mjs'
import {solicitarVisita,horarioMuseo} from './permisos.mjs'
import {ubicacion} from './museo.mjs'
const clientes=j=>[6,12].filter(f=>(j.min+f)%14>.06&&(j.min+f)%14<13.94).length
import {destinos,acceso,horarios} from './lugares.mjs'
import {sala,puerta} from './salas.js'
import {jornada,formato} from '../ciudad34.mjs'
import {domicilio} from '../propiedades3611.mjs'
import {empadronar} from '../salto/interior/familia45.mjs'
import {dentro45,pose45} from '../salto/juego/dentro45.js'
import {abrirRueda,ruedaAbierta,cerrarRueda,teclaRueda} from '../salto/juego/rueda45.js'
import {puerta45} from '../salto/juego/sonido45.js'
import {enlace45} from '../salto/enlace45.js'
// La vivienda del presidente y el museo tienen interior propio; el resto conserva las salas comunes
const nombre45=l=>l.id==='c'+domicilio&&l.uso==='casa'?'casa':l.uso==='museo'?'museo':null,listo45={}
const alista45=(l,u)=>{const k=nombre45(l);return Promise.all([import('../salto/interior/interior45.js'),import('../salto/gente/persona45.js')]).then(([I,G])=>Promise.all([I.preparar45(k),G.talla45(G.datosDe(u)?.talla??'hombre')]).then(([M])=>{listo45.crea=I.interior45;return listo45[k]=M}))}
import {nombreSala} from '../salto/interior/puntos45.mjs'
const corto45=a=>Math.atan2(Math.sin(a),Math.cos(a))
import {avisoLimite} from '../viveiro45/limites45.mjs'
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function libre({bancos=[],vida,grupo,puntos,capilla,ui,suelta,accion,lugar,pos,gesto,viajar,sentar,vestir,encara,acciones=()=>null}){
 const v=vida(),{estado,gente,red,trafico,persistir,noticia}=v.contexto,u=v.personal.u
 const m=iniciar(u),lista=destinos(puntos,gente.viviendas,u),puertas=indice(lista)
 const ids=new Map()
 for(const a of lista)if(!ids.has(a.id))ids.set(a.id,a)
 const porId=id=>ids.get(id)
 const limite45=avisoLimite(noticia)
 const portal=puerta();grupo.add(portal.g);portal.g.visible=false
 const velo=document.createElement('div');velo.style='position:fixed;inset:0;background:#161c20;pointer-events:none;opacity:0;z-index:45';ui.append(velo)
 let carga=0,dentro=null,cerca=null,t=0,cambio=null,abriendo=false,activo=false,mira45=null,rapido=0,probador=null,adelanto=0
 const guiaPie=guia(red,pos,noticia,l=>{m.parada=l.id;noticia('Llegada · '+l.nombre+' · E para interactuar')})
 let actual
 function reloj(){
  const s=estado()
  if(!actual||actual.min!==s.ciudad.min||actual.week!==s.week||actual.year!==s.year)
   actual={min:s.ciudad.min,week:s.week,year:s.year,j:jornada(s)}
  return actual.j
 }
 function transicion(fn){
  if(cambio)return
  suelta();t=0;cambio=fn;puerta45('casa');gesto(dentro?'cerrar_puerta':'abrir_puerta_empujar')
 }
 async function entrar(l,restaurar=false){
  if(abriendo||cambio||dentro)return
  const motivo=acceso(l,reloj(),u)
  if(l.uso==='capilla'&&capilla.fisica){                 // partida guardada dentro con el sistema anterior: se aparece en la nave
   m.interior=m.pos=null;return void capilla.precargar(true).then(ok=>{if(ok&&activo)viajar({x:-.45,y:capilla.fisica.suelo,z:6.9})})
  }
  if(motivo&&(!restaurar||['privado','casa'].includes(l.uso))){
   if(restaurar){m.interior=m.pos=null;persistir()}
   else if(l.uso==='privado')gesto('llamar_puerta')
   return noticia(motivo)
  }
  if(l.uso==='capilla'&&!capilla.listo){
   abriendo=true;noticia('Preparando la capilla…')
   const id=++carga
   // La misma precarga puede seguir subiendo texturas en un equipo lento.
   // Dejar cancelar de forma explícita sin descartar un resultado válido por tiempo.
   let ok=false
   try{ok=await capilla.precargar(true)}
   catch(error){console.warn('Precarga de capilla',error)}
   finally{if(id===carga)abriendo=false}
   if(!activo||id!==carga)return
   if(!ok){m.interior=m.pos=null;return noticia('No se pudo abrir la capilla')}
  }
  if(nombre45(l)&&!listo45[nombre45(l)]){
   abriendo=true;noticia(l.uso==='casa'?'Abriendo la puerta de casa…':'Encendiendo las luces del museo…');const id=++carga;let ok=false
   try{ok=await alista45(l,u)}catch(error){console.warn('Interior',error)}finally{if(id===carga)abriendo=false}
   if(!activo||id!==carga)return
   if(!ok){m.interior=m.pos=null;return noticia('No se pudo abrir la puerta')}
  }
  const montar=()=>{
   const falta=acceso(l,reloj(),u)
   if(!restaurar&&(falta||distancia(l,pos)>=l.radio))return noticia(falta||'Acércate a la puerta')
   m.interior=l.id
   m.parada=l.id
   if(!restaurar){m.pos=null;caja(u,l,reloj()).visitas++}
   if(nombre45(l)){
    if(l.uso==='casa')alta45()
    dentro=listo45.crea(l,listo45[nombre45(l)],m,{censo:gente.gente,post:enlace45.post,u})
    mira45=dentro45({u,m,sala:dentro,gesto,comenzar(id,datos){const e=empezar(u,id,datos);if(e)return e;if(!datos)gesto(tareas[id][3]);cerrar();persistir();return ''},mochila,noticia,persistir,salir,efecto,reloj,estado,gente,aspecto,porte:()=>acciones()?.menu('porte'),panel:{abrir,texto,boton,crear,cerrar,agenda:planes}})
   }else{dentro=sala(l,capilla.fase4,m,gente.gente);mira45=null}
   portal.g.visible=false
   v.situar41(pos,0,0);persistir()
  }
  if(restaurar)montar();else transicion(montar)
 }
 // La familia se empadrona una vez, cuando el censo ya tiene vecinos suficientes
 function alta45(){const c=gente.viviendas.find(v=>v.id===u.hogar);if(c&&gente.gente.length>=30&&(!u.familia45?.miembros.length||c.capacidad<1+u.familia45.miembros.length||u.familia45.miembros.some(f=>gente.gente[f.n-1]?.hogar!==c.id)))empadronar(gente.gente,u,c,(u.nombre||'').split(' ').slice(1).join(' '))}
 function aspecto(inicial=false){
  if(probador||cambio)return;cerrar();cerrarRueda();suelta();ui.classList.add('probando45');document.body?.classList?.add('probando50')
  import('../salto/juego/probador45.js').then(({probador45})=>{probador=probador45(u,{inicial:inicial===true,fin(si,d){probador=null;ui.classList.remove('probando45');document.body?.classList?.remove('probando50');if(si){u.aspecto45=d.aspecto;if(d.nombre){u.nombre=d.nombre;estado().presidente.nombre=d.nombre}vestir()}persistir()}})})
 }
 function salir(){
  if(!dentro||cambio||m.actividad||dentro.personas?.enCama)return
  cerrar()
  transicion(()=>{const l=dentro.l;dentro.destruir();dentro=null;mira45=null;if(l.uso==='casa'||l.uso==='museo'){if(l.uso==='casa')viajar({x:l.x+l.nx,y:pos.y,z:l.z+l.nz});encara?.(Math.atan2(l.nx,l.nz))}rapido=0;m.interior=m.pos=null;persistir()})
 }
 function cancelarEntrada(){
  carga++;abriendo=false
  if(m.interior){m.interior=m.pos=null;persistir()}
  noticia('Entrada cancelada')
 }
 function buscar(){
  const j=reloj()
  const real=capilla.fisica&&portalon45(j);if(real!==undefined&&real!==false)return real
  if(abriendo)return {titulo:'Cancelar entrada · Preparando la capilla…',fn:cancelarEntrada}
  if(m.actividad)return {titulo:'Interrumpir · '+tareas[m.actividad.id][0],fn:cancelar}
  if(dentro){
   const rot=mira45?dentro.l.nombre+' · '+nombreSala(dentro.M.nom,dentro.p.x,dentro.p.z,dentro.p.planta):dentro.l.nombre;if(lugar.textContent!==rot)lugar.textContent=rot
   if(mira45)return ruedaAbierta()||dentro.obs?.activo?null:mira45()
   return interior(dentro,j)
  }
  let l=puertaCercana(puertas(pos),pos)
  const elegido=porId(m.parada)
  if(elegido){
   const q=destino(elegido)
   if(q&&distancia(pos,elegido)<elegido.radio)l=elegido
   else m.parada=null
  }
  if(l?.uso==='capilla'&&capilla.fisica)l=null           // 0.45: la capilla no lleva puerta de paso, sino su portalón
  portal.g.visible=!!l&&distancia(pos,l)<4
  if(l){
   const nx=l.nx??0,nz=l.nz??1
   portal.g.position.set(l.x-nx*.54,pos.y,l.uso==='capilla'?9.72:l.z-nz*.54)
   portal.g.rotation.y=Math.atan2(nx,nz)
   const falta=acceso(l,j,u)
   portal.hoja.children[1].material.emissive.setHex(!falta&&j.luz<.4?0x9a652e:0)
   return {titulo:(falta?falta+' · ':'Entrar · ')+l.nombre,fn:()=>entrar(l)}
  }
  return exterior(j)
 }
 // 0.45 · Capilla: el portalón derecho se abre y se cierra a mano y se entra andando. Devuelve la acción, null (dentro y sin nada que hacer) o false (no toca).
 let dentroCap=false,rotulo=''
 function portalon45(j){
  const c=capilla.fisica,adentro=c.dentro(pos),d=Math.hypot(pos.x-1.41,pos.z-9.45)
  if(m.actividad)return adentro?{titulo:'Interrumpir · '+tareas[m.actividad.id][0],fn:cancelar}:false
  if(adentro!==dentroCap){if(adentro)rotulo=lugar.textContent;lugar.textContent=adentro?'Capilla de la Misericordia':rotulo;dentroCap=adentro}
  if(abriendo)return {titulo:'Preparando la capilla…',fn:()=>{}}
  if(d<(adentro?1.75:2.6)){
   if(c.estado.jugador)return {titulo:'Cerrar el portalón',fn:()=>{c.estado.jugador=0;m.portalon=0;gesto('cerrar_puerta');persistir()}}
   return {titulo:'Abrir el portalón',fn:async()=>{
    if(!capilla.listo){abriendo=true;const ok=await capilla.precargar(true);abriendo=false;if(!ok)return noticia('No se pudo abrir la capilla')}
    c.estado.jugador=1;m.portalon=1;gesto('abrir_puerta_empujar')
    if(!adentro){caja(u,porId('capilla-puerta'),reloj()).visitas++;m.parada=null}persistir()}}
  }
  if(!adentro)return false
  const o=objeto({l:{uso:'capilla'},p:pos});return o?{titulo:o.nombre,fn:()=>acciones()?acciones().menu(o.id==='rezar'?'altar':'banco'):comenzar(o.id)}:null
 }
 // Se cierra solo cuando el presidente ya está lejos del portalón, por dentro o por fuera
 function vigila45(){const c=capilla.fisica;if(!c?.estado.jugador)return;const d=Math.hypot(pos.x-1.41,pos.z-9.45);if(d>(c.dentro(pos)?12:7)){c.estado.jugador=0;m.portalon=0;persistir()}}
 const calles=urbano(puntos,bancos,paradas)
 calles.push({id:'fuente',nombre:'Beber en la fuente',x:-102.18,z:491.14,radio:2})
 const objetosCerca=indice(calles)
 const panel=document.createElement('section'),volver=document.createElement('button')
 panel.className='ficha393';volver.className='salir393'
 panel.hidden=volver.hidden=true;volver.textContent='Q · Salir'
 panel.setAttribute('aria-label','Vida libre');ui.append(panel,volver)
 const crear=(tag,txt,fn)=>{
  const e=document.createElement(tag);e.textContent=txt;panel.append(e)
  if(fn)e.onclick=()=>{fn();persistir()}
  return e
 }
 const boton=(txt,fn)=>crear('button',txt,fn),texto=txt=>crear('p',txt)
 function cerrar(){panel.hidden=true;panel.replaceChildren()}
 function abrir(nombre){
  guiaPie.parar()
  document.exitPointerLock?.();suelta();panel.replaceChildren();panel.hidden=false
  boton('Cerrar ×',cerrar).className='cerrar393';crear('h2',nombre)
 }
 function comenzar(id){
  const error=empezar(u,id)
  if(error)return noticia(error)
  gesto(tareas[id][3]);cerrar();persistir()
 }
 function consumir(id){
  if(usar(u,id)){gesto(['Agua','Café'].includes(id)?'beber_de_pie':id==='Jabón'?'abrir_llave':id==='Revista'?'coger_estante':'comer_de_pie');noticia(id+' · usado');cerrar();persistir()}
 }
 function mochila(){
  if(ui50.abrir)return ui50.abrir('inventario')
  abrir('Inventario')
  texto('Despensa · '+u.provisiones+' provisiones')
  for(const [id,n] of Object.entries(m.bolsa))if(n){
   if(id==='Envase')texto(n+' envases para reciclar')
   else boton('Usar '+id+' × '+n,()=>consumir(id))
  }
  if(u.bolsa)boton('Comer una ración × '+u.bolsa,()=>{u.bolsa--;efecto(u,{Saciedad:36});gesto('comer_de_pie');cerrar()})
  boton('Mi vida',resumen)
 }
 function planes(){
  if(ui50.abrir)return ui50.abrir('agenda')
  abrir('Agenda')
  if(m.actividad)texto(tareas[m.actividad.id][0]+' · '+Math.ceil(m.actividad.resto)+' min')
  for(const [i,p] of m.planes.entries())boton(p.nombre+' · '+Math.max(0,Math.ceil(p.fin-gente.reloj))+' min · quitar',()=>{m.planes.splice(i,1);planes()})
  if(m.planes.length<12)for(const nombre of ['Comer','Visitar la capilla','Descansar','Ir a trabajar'])boton('+ '+nombre+' en 30 min',()=>{m.planes.push({nombre,fin:gente.reloj+30});planes()})
  crear('h3','Presidencia')
  const s=estado()
  for(const a of s.hermandad?.avisos?.slice(0,3)??[])texto([a.tipo,a.texto].filter(Boolean).join(' · '))
  boton('Consultar patrimonio',()=>{
   abrir('Patrimonio')
   for(const a of s.inventory){
    const p=ubicacion(s,a.id)
    texto(a.name+' · '+a.condition+' % · '+(p.lugar==='sin asignar'?'ubicación pendiente':p.lugar))
   }
   boton('Agenda',planes)
  })
  crear('h3','Hoy en Viveiro')
  for(const a of reloj().agenda.slice(0,4))texto(formato(a.inicio)+' · '+a.acto)
  if(!m.permiso)boton('Matricularme en el aula abierta',()=>{m.permiso=true;noticia('Matrícula lista · acceso al centro');planes()})
 }
 function resumen(){
  if(ui50.abrir)return ui50.abrir('perfil')
  abrir('Vida libre');texto(u.nombre+' · '+u.animo+' · '+euros(m.dinero))
  for(const [k,v] of Object.entries({...u.necesidades,Hidratación:m.agua})){
   const r=crear('label',k),b=document.createElement('meter');b.max=100;b.low=24;b.high=55;b.optimum=100;b.value=v;r.append(b,' '+Math.round(v))
  }
  if(m.actividad)boton('Interrumpir '+tareas[m.actividad.id][0],cancelar)
  boton('Inventario · I',mochila);boton('Agenda · J',planes)
  if(!dentro)boton('Destinos · M',mapa)
  boton('Contactos',contactos)
  boton('Vecinos cercanos',()=>{
   abrir('Vecinos cercanos')
   const lista=dentro?dentro.presentes():v.cercanos(pos,35).map(([n])=>n)
   if(!lista.length)texto('No hay vecinos cerca ahora mismo.')
   for(const n of lista.slice(0,12)){
    texto(n.nombre+' · '+n.estado)
    if(!dentro&&n.fase==='viaje'&&!n.social)texto((n.ia?.motivo||n.plan)+' · '+n.destino)
    if(!dentro&&distancia(pos,n.a.punto)<2.4)boton('Hablar con '+n.nombre,()=>hablar(n))
   }
  })
  boton('Guardar partida',()=>{cerrar();persistir()})
  boton('Reloj ×'+estado().ciudad.vel+' · cambiar',()=>{const c=estado().ciudad;c.vel=({0:1,1:4,4:12,12:1})[c.vel];resumen()})
  texto('WASD · caminar   /   Mayús · correr   /   E · interactuar   /   Q · salir   /   V · gestión')
  for(const [,s] of u.historial.slice(-3).reverse())texto(s)
 }
 function contactos(){
  abrir('Contactos')
  for(const [id,c] of Object.entries(m.contactos)){
   const n=gente.gente?.find(n=>n.id===+id)
   texto(c.nombre+' · '+vinculo(u,n||{id})+' · '+c.veces+' encuentros')
   if(!n||dentro?.l.uso!=='casa'||n.edad<18)continue
   if(n.dentro==='visita'&&n.acceso===u.hogar)texto('Está en casa')
   else if(u.invitado===n.id)texto('De camino')
   else boton('Invitar a casa · '+c.nombre,()=>{
    const h=reloj().hora
    if(u.invitado||h<9||h>=21||!gente.invitar(n,u.hogar))return noticia('Ahora no puede venir.')
    u.invitado=n.id;contactos()
   })
  }
  if(!Object.keys(m.contactos).length)texto('Acércate a alguien y pulsa E para saludar.')
 }
 function cancelar(){m.actividad=null;cerrar();noticia('Actividad interrumpida');persistir()}
 // La parada del muelle no tiene acera en la red de peatones: se espera y se baja donde ya lo hacen los viajeros de la línea
 function anden46(l){
  const b=trafico.servicioBus;if(!b)return null;let s=0,d=1e9
  for(let i=0;i<b.bus.via.largo;i++){const p=b.bus.via.en(i),q=distancia(p,l);if(q<d){d=q;s=i}}
  const p=b.pose(s,-2.9,1.6);return {x:p.x,z:p.z}
 }
 function destino(l){
  if(l.q)return l.q
  return red.cerca(l.x,l.z,12,null)??(l.uso==='cine'?{x:l.x,z:l.z}:/^bus[01]$/.test(l.id)?anden46(l):null)
 }
 function trayecto(l,precio){
  if(cambio||abriendo)return
  const q=destino(l)
  if(!q)return noticia('Sin acceso peatonal')
  if(m.dinero<precio)return noticia('Saldo insuficiente')
  const error=empezar(u,'viaje',{destino:l.id})
  if(error)return noticia(error)
  m.dinero-=precio
  if(/^bus[01]$/.test(l.id)&&acciones())acciones().autobus(l.id==='bus0'?1:0);else gesto('pagar')
  if(dentro){dentro.destruir();dentro=null;mira45=null;m.interior=m.pos=null}
  cerrar();persistir()
 }
 function mapa(){
  abrir('Destinos')
  texto('A pie · WASD para retomar el control. Viaje rápido · 5 min · 2 €.')
  function fila(l){
   const q=destino(l),[a,b]=horarios[l.uso]
   const horario=l.uso==='capilla'?'Presidencia · 24 h':l.uso==='privado'?'Invitación':a+'–'+b+' h'
   const rotulo=l.nombre+' · '+Math.round(distancia(pos,l))+' m'
   boton(rotulo+' · '+horario+' · 2 €',()=>trayecto(l,200))
   boton('Ir andando · '+l.nombre,()=>{
    if(m.actividad||u.tarea||u.puerta)return noticia('Termina primero la actividad')
    const error=guiaPie.iniciar(l,q)
    if(error)return noticia(error)
    cerrar();suelta();noticia('A pie · '+l.nombre)
   })
  }
  const visita=porId(m.invitacion?.puerta)
  if(visita&&!acceso(visita,reloj(),u))fila(visita)
  for(const uso of ['casa','museo','capilla','café','bar','panadería','restaurante','tienda','súper','farmacia','cine','estación','oficina','colegio']){
   const l=lista.filter(l=>l.uso===uso).sort((a,b)=>distancia(pos,a)-distancia(pos,b)).find(l=>destino(l))
   if(!l)continue
   fila(l)
  }
 }
 function bus(i){
  abrir('L1 · Circular')
  const b=trafico.servicioBus?.bus
  if(!b)return texto('Servicio no disponible')
  texto('Servicio simulado · '+b.estado+' · '+b.destino)
  const [x,z]=paradas[1-i]
  boton('Viajar a '+(i?'Estación':'Muelle')+' · 1,20 €',()=>trayecto({id:i?'bus0':'bus1',x,z},120))
 }
 function pagar(l,id){
  const dinero=m.dinero,bolsa={...m.bolsa},provisiones=u.provisiones,actividad=m.actividad
  const j=reloj(),a=caja(u,l,j),stock={...a.stock},ventas=a.ventas
  const error=comprar(u,l,j,id)
  if(error)return error
  if(persistir()===false){
   Object.assign(m,{dinero,bolsa,actividad});u.provisiones=provisiones
   Object.assign(a,{stock,ventas})
   return 'Compra cancelada. No se pudo guardar.'
  }
  gesto('pagar');noticia(id+' · −'+euros(precios[id]));return ''
 }
 function negocio(l){
  const j=reloj()
  abrir(l.nombre)
  comercio(panel,u,l,j,acceso(l,j,u)?'Cerrado':'',v.contexto.t??(x=>x),false,id=>{
    const error=pagar(l,id)
    if(error){noticia(error);negocio(l);return}
    cerrar()
  },cerrar)
  if(acceso(l,j,u))return
  if(l.uso==='estación')boton('Billetes de autobús',()=>bus(0))
  boton('Trabajar 30 min · +14,50 €',()=>{const error=trabajar(u,l,reloj());if(error)return noticia(error);gesto('teclear');cerrar()})
 }
 function hablar(n,respuesta){
  abrir(n.nombre)
  texto(respuesta||vinculo(u,n)+' · '+(n.ocupacion||n.estado))
  if(n.hogar&&n.edad>=18)boton('Pedir invitación a su casa',()=>{
   if(n.dentro||distancia(pos,n.a.punto)>4){cerrar();return noticia('Se ha alejado')}
   const error=solicitarVisita(u,n,reloj())
   gesto(error?'asentir':'saludar_cerca')
   hablar(n,error||'Te invito a casa durante 24 horas. Tienes la dirección en Destinos.')
  })
  for(const [id,[nombre,clip]] of Object.entries(opciones))boton(nombre,()=>{
   if(n.dentro||distancia(pos,n.a.punto)>4){cerrar();return noticia('Se ha alejado')}
   const r=tratar(u,n,id,gente.reloj);gesto(clip)
   if(id==='adiós'||m.actividad){cerrar();noticia(r)}else hablar(n,r)
  })
 }
 // En la calle se habla con el mismo menú circular que en casa. Solo salen las acciones que esa persona admite ahora.
 function charla45(n,respuesta){
  const lejos=()=>{if(n.dentro||distancia(pos,n.a.punto)>4){noticia('Se ha alejado');return true}return false},icono={saludar:'mano',presentar:'persona',hablar:'hablar',preguntar:'hablar',invitar:'corazon','adiós':'salir'},c=m.contactos[n.id]
  const motivo=id=>m.actividad&&id==='invitar'?'Ya tienes una actividad en curso':id==='presentar'&&c?.presentado?'Ya os conocéis':id==='invitar'&&(u.relaciones[n.id]?.valor??0)<24?'Os conocéis poco todavía':id==='invitar'&&n.edad<18?'No disponible':null
  abrirRueda({titulo:n.nombre,detalle:respuesta||vinculo(u,n)+' · '+(n.ocupacion||n.estado),opciones:[...Object.entries(opciones).map(([id,[texto,clip]])=>({texto,icono:icono[id],no:motivo(id),fn(){if(lejos())return;const r=tratar(u,n,id,gente.reloj);gesto(clip);persistir();if(id==='adiós'||m.actividad)noticia(r);else charla45(n,r)}})),
   n.hogar&&n.edad>=18&&{texto:'Pedir visitar su casa',icono:'casa',fn(){if(lejos())return;const e=solicitarVisita(u,n,reloj());gesto(e?'asentir':'saludar_cerca');charla45(n,e||'Te invito a casa durante 24 horas.')}}]})
 }
 function usarCalle(o){
  if(o.id==='bus')return bus(o.i)
  if(o.id==='papelera'){
   if(!m.bolsa.Envase)return noticia('No llevas envases')
   m.bolsa.Envase=0;gesto('tirar_papelera');efecto(u,{Comodidad:4});noticia('Envases depositados')
  }else if(o.id==='fuente'){efecto(u,{},70);gesto('beber_de_pie');noticia('Has bebido agua')}
  else if(o.id==='muelle'){gesto('hacer_foto');efecto(u,{Diversión:12});noticia('Recuerdo del muelle')}
  else if(o.id==='parque-juegos'&&acciones())return acciones().menu('parque')
  else return comenzar(o.id==='parque-juegos'?'deporte':o.id==='silla'?'silla':'sofá')
  persistir()
 }
 function exterior(j){
  const n=v.cercanos(pos,2.4)[0]?.[0]
  if(n&&!n.conductor)return {titulo:'Hablar con '+n.nombre,fn:()=>typeof document.head==='undefined'?hablar(n):charla45(n)}
  for(const o of objetosCerca(pos))if(distancia(o,pos)<o.radio)return {titulo:o.nombre,fn:()=>usarCalle(o)}
  for(const q of gente.asientos)if(q.ocupante==null&&distancia(q,pos)<1.36)return {titulo:q.tipo==='banco'?'Descansar en el banco':'Sentarse a la mesa',fn:()=>sentar(q)}
  for(const a of trafico.parking?.lista||[])if(a.p&&Math.abs(a.v||0)<.1&&distancia(a.p,pos)<3.2){
   return {titulo:'Vehículo · '+a.tipo,fn:()=>{abrir('Aparcamiento');texto(a.estado+' · '+a.tipo);boton('Recordar ubicación',()=>{m.vehiculo={id:a.id,x:a.p.x,z:a.p.z};cerrar();noticia('Ubicación guardada')});if(m.vehiculo)texto('Última ubicación · '+Math.round(distancia(m.vehiculo,pos))+' m')}}
  }
  return null
 }
 function interior(s,j){
  const o=objeto(s)
  if(!o)return {titulo:'Salir a la calle',fn:salir}
  return {titulo:o.nombre,fn:()=>{
   switch(o.id){
    case 'estante':gesto('elegir_producto');return negocio(s.l)
    case 'caja':return negocio(s.l)
    case 'armario':gesto('coger_estante');return mochila()
    case 'mesa':
     if(s.l.uso==='casa')return mochila()
     abrir('Mesa');boton('Descansar',()=>comenzar('silla'));boton('Tomar algo del inventario',mochila);return
    default:comenzar(o.id)
   }
  }}
 }
 function actualizar(){
  const j=reloj(),a=m.actividad
  if(u.invitado){
   const n=gente.gente?.[u.invitado-1]
   if(!n||n.actividad!=='visita'||n.anfitrion!==u.hogar||(!n.dentro&&n.invitacion<=gente.reloj))u.invitado=null
  }
  volver.hidden=!dentro||!!a
  if(m.aviso){noticia(m.aviso);delete m.aviso;if(!m.llegada)persistir()}
  if(m.llegada){
   const id=m.llegada;delete m.llegada
   const parada=/^bus[01]$/.test(id)?paradas[+id.slice(-1)]:null
   const l=porId(id)||(parada&&{id,x:parada[0],z:parada[1]})
   if(!l)return noticia('El destino ha cambiado')
   const q=destino(l)
   if(q){
    viajar(q,umbral(l,q))
    m.parada=porId(id)?id:null
    noticia((l.radio&&distancia(l,pos)>=l.radio?'Acércate a la puerta · ':'Llegada · ')+(l.nombre||'L1'))
   }
   persistir()
  }
  const i=m.planes.findIndex(e=>e.fin<=gente.reloj)
  if(i>=0)noticia('Agenda · '+m.planes.splice(i,1)[0].nombre)
 }
 volver.onclick=salir
 function paso(dt){
  actualizar();vigila45();if(!dentro)limite45(pos.x,pos.z)
  // Al acercarse a casa o al museo se leen sus datos, para que la puerta se abra sin espera
  if((adelanto-=dt)<0){adelanto=1.5;if(!dentro&&!abriendo)for(const l of lista){const k=nombre45(l);if(k&&!listo45[k]&&!alista45.en&&distancia(l,pos)<38){alista45.en=true;alista45(l,u).catch(e=>console.warn('Interior',e)).finally(()=>alista45.en=false);break}}}
  if(cambio){
   const previo=t;t+=dt
   if(previo<.48&&t>=.48){
    try{cambio()}catch(error){
     console.error('Transición de interior',error)
     if(!dentro)m.interior=m.pos=null
     cambio=null;t=0;noticia('No se pudo completar la transición')
    }
   }
   velo.style.opacity=String(Math.max(0,1-Math.abs(t-.48)/.25))
   if(t>.94){cambio=null;t=0}
  }
  portal.hoja.rotation.y=-1.42*Math.min(1,t*3,(1-t)*3)
  cerca=buscar()
  if(cerca){accion.hidden=false;const texto='E · '+cerca.titulo;if(accion.textContent!==texto)accion.textContent=texto}
  return !!cerca
 }
 function andar(x,z,dt,corre=false){
  if(mira45)return andar45(x,z,dt,corre)
  const p=dentro.p,s=Math.sin(p.yaw),c=Math.cos(p.yaw),a=p.x,b=p.z
  if(!cambio&&panel.hidden&&!m.actividad&&(x||z)){
   const dx=x*c+z*s,dz=z*c-x*s
   dentro.mueve(dx*1.52*dt,dz*1.52*dt);p.giro=Math.atan2(dx,dz)
  }
  return dt?Math.hypot(a-p.x,b-p.z)/dt:0
 }
 // En casa y en el museo el cuerpo acelera, gira y frena como en la calle
 function andar45(x,z,dt,corre){
  const p=dentro.p,s=Math.sin(p.yaw),c=Math.cos(p.yaw),a=p.x,b=p.z,l=Math.min(1,Math.hypot(x,z)),puede=!cambio&&panel.hidden&&!m.actividad&&!dentro.personas.enCama&&!probador&&!ruedaAbierta()&&l>.05
  const m0=puede?(corre?2.35:1.28)*Math.max(.55,l)*(dentro.plano.enEsc(p.x,p.z)?.66:1):0,meta=m0&&acciones()?.activa?acciones().tope(m0,corre):m0;let dif=0
  if(puede){dif=corto45(Math.atan2(x*c+z*s,z*c-x*s)-p.giro);p.giro=corto45(p.giro+Math.sign(dif)*Math.min(Math.abs(dif),(corre?8:10)*dt))}
  const f=meta*Math.max(.08,Math.cos(Math.min(1.5,Math.abs(dif))));rapido+=Math.max(-7*dt,Math.min(5.5*dt,f-rapido));if(rapido>.01)dentro.mueve(Math.sin(p.giro)*rapido*dt,Math.cos(p.giro)*rapido*dt)
  const real=dt?Math.hypot(a-p.x,b-p.z)/dt:0;if(real<rapido*.5)rapido=Math.max(real,rapido-9*dt);return real
 }
 // Lugares con nombre a los que puede llevar el coche: uno por uso, el más cercano a la avenida, y los hitos de la villa
 function lugares45(){const r=[],usos={casa:'Mi vivienda',capilla:'Capilla de la Misericordia',museo:'Museo de la Cofradía',cine:'Cine',colegio:'Colegio','estación':'Estación de autobuses',supermercado:'Supermercado','súper':'Supermercado',farmacia:'Farmacia','café':'Café',restaurante:'Restaurante','panadería':'Panadería'}
  for(const uso in usos){const l=lista.filter(l=>l.uso===uso).sort((a,b)=>Math.abs(a.x+40)+Math.abs(a.z-520)-Math.abs(b.x+40)-Math.abs(b.z-520))[0];if(l&&!r.some(q=>q.nombre===usos[uso]))r.push({id:l.id,uso,nombre:l.uso==='casa'||l.uso==='capilla'||l.uso==='museo'?usos[uso]:l.nombre,x:l.x,z:l.z})}
  for(const [id,nombre,x,z] of [['carlos-v','Porta de Carlos V',-70.8,516],['praza-maior','Praza Maior',-51,575],['muelle','Aparcamiento del muelle',44,475],['jardines','Jardines Noriega Varela',-179,499],['santa-maria','Santa María do Campo',-87.7,673],['san-francisco','San Francisco',74.1,605.5],['mercado','Mercado',87.8,528],['teatro','Teatro Pastor Díaz',-1,650]])r.push({id,nombre,x,z})
  return r}
 // 0.50 · mandos para la cola de acciones y el plano. «l»: un lugar de la lista o un punto {nombre,x,z}
 const sitio50=q=>typeof q==='string'?porId(q):{radio:2.6,...q}
 const api50={sitio:sitio50,cerca:q=>{const l=sitio50(q);return !!l&&distancia(pos,l)<l.radio-.15},
  ir(q){
   const l=sitio50(q);if(!l)return 'No se encuentra el sitio'
   if(m.actividad||u.tarea||u.puerta||cambio||abriendo)return 'Termina primero la actividad'
   const n=destino(l);if(!n)return 'Sin acceso a pie'
   if(l.nodo||!l.uso){l.x=n.x;l.z=n.z}
   cerrar();return guiaPie.iniciar(l,n)
  },
  entrar(id){const l=porId(id);if(l){guiaPie.parar();void entrar(l)}},get abriendo(){return abriendo||!!cambio},salir,consumir,
  viajar(id){const l=porId(id);return l?trayecto(l,200):noticia('Solo hay viaje a lugares con puerta')},
  negocio(luego,a){const l=dentro?.l;if(!l)return 'No estás dentro';if(luego!=='trabajar')return pagar(l,a);const e=trabajar(u,l,reloj());if(!e)gesto('teclear');persistir();return e},
  get ficha(){return !panel.hidden},cerrar}
 return {api50,lugares45,porte46:()=>acciones()?.menu('porte'),comenzar46:comenzar,cancelar46:cancelar,familia46(){if(!u.familia45?.miembros.length)alta45();return u.familia45},efecto46(e,texto){efecto(u,e);if(texto)noticia(texto);persistir()},get en45(){return mira45&&dentro},get probando(){return !!probador},get probador(){return probador},aspecto,paso,andar,guiar(dt,manual){
  if(manual)guiaPie.parar()
  return guiaPie.avanzar(dt,reloj())
 },parar:guiaPie.parar,get destino(){return guiaPie.destino?.id},get pose(){
  if(!dentro&&!(capilla.fisica?.dentro(pos)&&m.actividad))return null
  if(mira45)return dentro.personas?.enCama?'cama47':pose45(m.actividad)   // la cama lleva su propia secuencia
  return ({dormir:'dormir_boca_arriba','sofá':'sentado_relajado',silla:'sentado_mirando',rezar:'rezar_de_pie'})[m.actividad?.id]
 },get dentro(){return dentro},get factor(){return ritmo(u)},get bloqueado(){return !!cambio||abriendo||!panel.hidden||!!m.actividad||!!probador||ruedaAbierta()||!!dentro?.obs?.activo||!!dentro?.personas?.enCama},
  mirar(dx,dy=0){if(!dentro)return;if(mira45)dentro.mirar(dx,dy);else dentro.p.yaw-=dx},acercar(k){if(mira45)dentro.acercar(k)},
  actuar(){if(dentro?.obs?.activo){dentro.obs.cerrar();return true}if(probador||ruedaAbierta())return true;guiaPie.parar();if(abriendo){cancelarEntrada();return true}if(!panel.hidden)return true;if(!cerca)return false;if(!cambio&&!abriendo)cerca.fn();return true},
  tecla(k,repeat){
   if(probador)return k!=='Tab'&&k!=='Enter'&&k!=='Space'
   if(ruedaAbierta())return repeat||teclaRueda(k)
   if(dentro?.obs?.activo)return dentro.obs.tecla(k)
   if(abriendo){
    if(k==='Escape'||k==='KeyQ'||k==='KeyE'){if(!repeat)cancelarEntrada();return true}
    return k!=='KeyV'
   }
   if(k==='Escape'&&guiaPie.destino){guiaPie.parar('Recorrido cancelado');return true}
   if(['KeyI','KeyJ','KeyM','KeyB'].includes(k)){
    if(!repeat){if(ui50.abrir){cerrar();ui50.abrir({KeyI:'inventario',KeyJ:'agenda',KeyM:'mapa',KeyB:'perfil'}[k]);return true}if(k==='KeyI')mochila();if(k==='KeyJ')planes();if(k==='KeyM'&&!dentro)mapa();if(k==='KeyB')panel.hidden?resumen():cerrar()}
    return true
   }
   if(!panel.hidden){
    if(k==='Escape'){cerrar();return true}
    if(k==='KeyV'){cerrar();return false}
    return !['Tab','Space','Enter'].includes(k)
   }
   if(k==='KeyQ'&&dentro){salir();return true}return false},
  activar(){activo=true;if(capilla.fisica&&m.portalon)capilla.precargar(true).then(ok=>{if(ok)capilla.fisica.estado.jugador=1});const l=porId(m.interior);if(l&&!dentro)entrar(l,true);if(!l)m.interior=m.pos=null},
  ocultar(){guiaPie.parar();cerrarRueda();probador?.cierra(false);cerrar();carga++;abriendo=false;activo=false;portal.g.visible=false;cambio=null;t=0;velo.style.opacity=0;dentro?.destruir();dentro=null;mira45=null;cerca=null},
  pintar(renderer,jugador,dt,aspect){if(probador){probador.pintar(renderer,dt,aspect);return true}if(dentro&&jugador){const j=reloj();const publico=dentro.l.uso==='museo'?(([a,b])=>j.hora>=a&&j.hora<b)(horarioMuseo(u)):!acceso(dentro.l,j,u);dentro.pintar(renderer,jugador,dt,aspect,j,publico,Math.min(1,t*3,(1-t)*3));return true}return false}
 }
}
