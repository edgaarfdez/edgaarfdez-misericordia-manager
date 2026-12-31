import {aproximacion,redGuia} from './redGuia.mjs'
import {objeto,urbano} from './objetos.mjs'
import {paradas} from '../linea3612.mjs'
import {iniciar,empezar,tareas,usar,efecto,ritmo} from './vida.mjs'
import {precios,oferta,caja,comprar,trabajar,euros} from './negocios.mjs'
import {opciones,tratar} from './social.mjs'
import {vinculo} from '../relaciones3611.mjs'
import {guia,umbral} from './guia.mjs'
import {solicitarVisita} from './permisos.mjs'
import {instituciones} from './instituciones.mjs'
import {instalar,ubicacion} from './museo.mjs'
const clientes=j=>[6,12].filter(f=>(j.min+f)%14>.06&&(j.min+f)%14<13.94).length
import {destinos,acceso,horarios} from './lugares.mjs'
import {sala,puerta} from './salas.js'
import {jornada,formato} from '../ciudad34.mjs'
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function libre({reducido=()=>false,bancos=[],vida,grupo,puntos,capilla,ui,suelta,accion,lugar,pos,gesto,viajar,sentar}){
 const v=vida(),{estado,gente,red,trafico,persistir,noticia}=v.contexto,u=v.personal.u
 const m=iniciar(u),lista=destinos(puntos,gente.viviendas,u),porId=id=>lista.find(l=>l.id===id)
 instalar(estado())
 const portal=puerta();grupo.add(portal.g);portal.g.visible=false
 const velo=document.createElement('div');velo.style='position:fixed;inset:0;background:#161c20;pointer-events:none;opacity:0;z-index:45';ui.append(velo)
 // Marcas locales del documento. Nunca se escriben en la partida.
 let primeraAccion,peticionCapilla,entradaCapilla
 const segundos=ms=>(ms/1000).toFixed(1).replace('.',',')+' s'
 let carga=0,dentro=null,cerca=null,t=0,cambio=null,abriendo=false,activo=false
 const fechaCorta=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})
 const guiaPie=guia(red,pos,noticia,l=>{m.parada=l.id;noticia('Llegada · '+l.nombre+' · E para interactuar')},()=>trafico.autos)
 let actual,fechaAnterior,fechaTexto
 function reloj(){
  const s=estado()
  if(!actual||actual.min!==s.ciudad.min||actual.week!==s.week||actual.year!==s.year)
   actual={min:s.ciudad.min,week:s.week,year:s.year,j:jornada(s)}
  return actual.j
 }
 function transicion(fn){
  if(cambio)return
  suelta();t=0;cambio=fn;gesto(dentro?'cerrar_puerta':'abrir_puerta_empujar')
 }
 async function entrar(l,restaurar=false){
  if(abriendo||cambio||dentro)return
  const motivo=acceso(l,reloj(),u)
  if(motivo&&(!restaurar||['privado','casa'].includes(l.uso))){
   if(restaurar){m.interior=m.pos=null;persistir()}
   else if(l.uso==='privado')gesto('llamar_puerta')
   return noticia(motivo)
  }
  if(l.uso==='capilla'&&!restaurar)peticionCapilla=performance.now()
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
  const montar=()=>{
   const falta=acceso(l,reloj(),u)
   if(!restaurar&&(falta||distancia(l,pos)>=l.radio))return noticia(falta||'Acércate a la puerta')
   m.interior=l.id
   m.parada=l.id
   if(!restaurar){m.pos=null;caja(u,l,reloj()).visitas++}
   dentro=sala(l,capilla.fase4,m,gente.gente,{modelo:v.contexto.modelo,partida:estado,u,jornada:reloj()});portal.g.visible=false
   v.situar41(pos,0,0);persistir()
  }
  if(restaurar)montar();else transicion(montar)
 }
 function salir(){
  if(!dentro||cambio||m.actividad)return
  cerrar()
  transicion(()=>{dentro.destruir();dentro=null;m.interior=m.pos=null;persistir()})
 }
 function cancelarEntrada(){
  peticionCapilla=undefined;carga++;abriendo=false
  if(m.interior){m.interior=m.pos=null;persistir()}
  noticia('Entrada cancelada')
 }
 function buscar(){
  const j=reloj()
  if(abriendo)return {titulo:'Cancelar entrada · Preparando la capilla…',fn:cancelarEntrada}
  if(m.actividad)return {titulo:'Interrumpir · '+tareas[m.actividad.id][0],fn:cancelar}
  if(dentro){
   lugar.textContent=dentro.l.nombre
   return interior(dentro,j)
  }
  let l,d=Infinity
  for(const a of lista){
   const r=distancia(pos,a)
   if(r<a.radio&&r<d&&(a.uso!=='privado'||!l)){l=a;d=r}
  }
  const elegido=porId(m.parada)
  if(elegido){
   const q=destino(elegido)
   if(q&&distancia(pos,elegido)<elegido.radio)l=elegido
   else m.parada=null
  }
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
 const calles=urbano(puntos,bancos,paradas)
 calles.push({id:'fuente',nombre:'Beber en la fuente',x:-102.18,z:491.14,radio:2})
 const hud=document.createElement('button'),panel=document.createElement('section'),volver=document.createElement('button')
 hud.className='reloj393';panel.className='ficha393';volver.className='salir393'
 panel.hidden=volver.hidden=true;volver.textContent='Q · Salir'
 panel.setAttribute('aria-label','Vida libre');ui.append(hud,panel,volver)
 const crear=(tag,txt,fn)=>{
  const e=document.createElement(tag);e.textContent=txt;panel.append(e)
  if(fn)e.onclick=()=>{fn();persistir()}
  return e
 }
 const boton=(txt,fn)=>crear('button',txt,fn),texto=txt=>crear('p',txt)
 function cerrar(){panel.hidden=true;panel.replaceChildren()}
 function abrir(nombre){
  guiaPie.parar()
  document.exitPointerLock?.();suelta();panel.replaceChildren();panel.hidden=false;panel.scrollTop=0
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
  abrir('Vida libre');texto(u.nombre+' · '+u.animo+' · '+euros(m.dinero))
  for(const [k,v] of Object.entries({...u.necesidades,Hidratación:m.agua})){
   const r=crear('label',k),b=document.createElement('meter');b.max=100;b.low=24;b.high=55;b.optimum=100;b.value=v;r.append(b,' '+Math.round(v))
  }
  if(m.actividad)boton('Interrumpir '+tareas[m.actividad.id][0],cancelar)
  boton('Inventario · I',mochila);boton('Agenda · J',planes)
  if(!dentro)boton('Destinos · M',mapa)
  boton('Familia',casa.familia);boton('Contactos',contactos)
  if(dentro?.l.uso==='casa')boton('Despacho personal',casa.personal)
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
  if(primeraAccion!=null)texto('Desde la apertura hasta la primera acción · '+segundos(primeraAccion))
  if(entradaCapilla!=null)texto('Capilla · de pulsar E al primer dibujo · '+segundos(entradaCapilla))
  boton('Reloj ×'+estado().ciudad.vel+' · cambiar',()=>{const c=estado().ciudad;c.vel=({0:1,1:4,4:12,12:1})[c.vel];resumen()})
  texto('WASD · caminar   /   Mayús · correr   /   E · interactuar   /   Q · salir   /   V · gestión')
  for(const [,s] of u.historial.slice(-3).reverse())texto(s)
 }
 const casa=instituciones({u,gente,reloj,estado,abrir,crear,boton,texto,noticia,cerrar,salir,planes,mochila})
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
 function destino(l){
  return aproximacion(l,red.nodos?redGuia(red):red)
 }
 function trayecto(l,precio){
  if(cambio||abriendo)return
  const q=destino(l)
  if(!q)return noticia('Sin acceso peatonal')
  if(m.dinero<precio)return noticia('Saldo insuficiente')
  const error=empezar(u,'viaje',{destino:l.id})
  if(error)return noticia(error)
  m.dinero-=precio;gesto('pagar')
  if(dentro){dentro.destruir();dentro=null;m.interior=m.pos=null}
  cerrar();persistir()
 }
 function mapa(){
  abrir('Destinos')
  texto('A pie · WASD para retomar el control. Viaje rápido · 5 min · 2 €.')
  function fila(l){
   const q=destino(l),[a,b]=horarios[l.uso]
   const horario=['capilla','museo'].includes(l.uso)&&!acceso(l,{hora:1},u)?'Presidencia · 24 h':l.uso==='privado'?'Invitación':a+'–'+b+' h'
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
  for(const uso of ['casa','capilla','museo','café','bar','panadería','restaurante','tienda','súper','farmacia','cine','estación','oficina','colegio']){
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
 function negocio(l){
  const j=reloj(),a=caja(u,l,j)
  abrir(l.nombre)
  if(acceso(l,j,u)){texto('Cerrado. Puedes salir con Q.');return}
  texto('1 trabajador · '+clientes(j)+' clientes · '+euros(m.dinero))
  for(const id of oferta[l.uso]){
   const n=a.stock[id]??6
   boton(id+' · '+euros(precios[id])+' · '+n+' disponibles',()=>{
    const error=comprar(u,l,reloj(),id)
    if(error)return noticia(error)
    gesto('pagar');cerrar();noticia(id+' · −'+euros(precios[id]))
   }).disabled=!n||m.dinero<precios[id]
  }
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
 function usarCalle(o){
  if(o.id==='bus')return bus(o.i)
  if(o.id==='papelera'){
   if(!m.bolsa.Envase)return noticia('No llevas envases')
   m.bolsa.Envase=0;gesto('tirar_papelera');efecto(u,{Comodidad:4});noticia('Envases depositados')
  }else if(o.id==='fuente'){efecto(u,{},70);gesto('beber_de_pie');noticia('Has bebido agua')}
  else if(o.id==='muelle'){gesto('hacer_foto');efecto(u,{Diversión:12});noticia('Recuerdo del muelle')}
  else return comenzar(o.id==='parque-juegos'?'deporte':o.id==='silla'?'silla':'sofá')
  persistir()
 }
 function exterior(j){
  const n=v.cercanos(pos,2.4)[0]?.[0]
  if(n&&!n.conductor)return {titulo:'Hablar con '+n.nombre,fn:()=>hablar(n)}
  for(const o of calles)if(distancia(o,pos)<o.radio)return {titulo:o.nombre,fn:()=>usarCalle(o)}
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
   if(s.l.uso==='museo')return casa.exposicion(o.id)
   switch(o.id){
    case 'estante':gesto('elegir_producto');return negocio(s.l)
    case 'caja':return negocio(s.l)
    case 'armario':gesto('coger_estante');return mochila()
    case 'mesa':
     if(s.l.uso==='casa')return casa.personal()
     abrir('Mesa');boton('Descansar',()=>comenzar('silla'));boton('Tomar algo del inventario',mochila);return
    default:comenzar(o.id)
   }
  }}
 }
 function actualizar(){
  const j=reloj(),a=m.actividad
  casa.paso(j)
  if(u.invitado){
   const n=gente.gente?.[u.invitado-1]
   if(!n||n.actividad!=='visita'||n.anfitrion!==u.hogar||(!n.dentro&&n.invitacion<=gente.reloj))u.invitado=null
  }
  if(fechaAnterior!==+j.fecha){fechaAnterior=+j.fecha;fechaTexto=fechaCorta.format(j.fecha)}
  const txt=fechaTexto+'  '+formato(j.min)+'   ·   '+euros(m.dinero)+'   ·   '+(a?tareas[a.id][0]+' '+Math.ceil(a.resto)+' min':u.animo)+(guiaPie.destino?' · A pie · '+guiaPie.destino.nombre:'   /   Mi vida')
  if(hud.textContent!==txt)hud.textContent=txt
  volver.hidden=!dentro||!!a
  if(m.aviso){noticia(m.aviso);delete m.aviso;if(!m.llegada)persistir()}
  if(m.llegada){
   const id=m.llegada;delete m.llegada
   const parada=/^bus[01]$/.test(id)?paradas[+id.slice(-1)]:null
   const l=porId(id)||(parada&&{x:parada[0],z:parada[1]})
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
 hud.onclick=resumen;volver.onclick=salir
 function paso(dt){
  actualizar()
  if(cambio){
   const previo=t;t+=reducido()?1:dt
   if(previo<.48&&t>=.48){
    try{cambio()}catch(error){
     console.error('Transición de interior',error)
     if(!dentro)m.interior=m.pos=null
     cambio=null;t=0;noticia('No se pudo completar la transición')
    }
   }
   velo.style.opacity=String(Math.max(0,1-Math.abs(t-.48)/.25))
   if(t>.94){cambio=null;t=0;velo.style.opacity=0}
  }
  portal.hoja.rotation.y=-1.42*Math.min(1,t*3,(1-t)*3)
  cerca=buscar()
  if(cerca)primeraAccion??=performance.now()
  if(cerca){accion.hidden=false;const texto='E · '+cerca.titulo;if(accion.textContent!==texto)accion.textContent=texto}
  return !!cerca
 }
 function andar(x,z,dt){
  const p=dentro.p,s=Math.sin(p.yaw),c=Math.cos(p.yaw),a=p.x,b=p.z
  if(!cambio&&panel.hidden&&!m.actividad&&(x||z)){
   const dx=x*c+z*s,dz=z*c-x*s
   dentro.mueve(dx*1.52*dt,dz*1.52*dt);p.giro=Math.atan2(dx,dz)
  }
  return dt?Math.hypot(a-p.x,b-p.z)/dt:0
 }
 return {get esperandoPuerta(){return abriendo||!!cambio&&!dentro},paso,andar,guiar(dt,manual){
  if(manual)guiaPie.parar()
  return guiaPie.avanzar(dt,reloj())
 },parar:guiaPie.parar,get destino(){return guiaPie.destino?.id},get pose(){
  if(!dentro)return null
  return ({dormir:'dormir_boca_arriba','sofá':'sentado_relajado',silla:'sentado_mirando',rezar:'rezar_de_pie'})[m.actividad?.id]
 },get dentro(){return dentro},get factor(){return ritmo(u)},get bloqueado(){return !!cambio||abriendo||!panel.hidden||!!m.actividad},
  mirar(dx){if(dentro)dentro.p.yaw-=dx},
  actuar(){guiaPie.parar();if(abriendo){cancelarEntrada();return true}if(!panel.hidden)return true;if(!cerca)return false;if(!cambio&&!abriendo)cerca.fn();return true},
  tecla(k,repeat){
   if(abriendo){
    if(k==='Escape'||k==='KeyQ'||k==='KeyE'){if(!repeat)cancelarEntrada();return true}
    return k!=='KeyV'
   }
   if(k==='Escape'&&guiaPie.destino){guiaPie.parar('Recorrido cancelado');return true}
   if(['KeyI','KeyJ','KeyM','KeyB'].includes(k)){
    if(!repeat){if(k==='KeyI')mochila();if(k==='KeyJ')planes();if(k==='KeyM'&&!dentro)mapa();if(k==='KeyB')panel.hidden?resumen():cerrar()}
    return true
   }
   if(!panel.hidden){
    if(k==='Escape'){cerrar();return true}
    if(k==='KeyV'){cerrar();return false}
    return !['Tab','Space','Enter'].includes(k)
   }
   if(k==='KeyQ'&&dentro){salir();return true}return false},
  activar(){activo=true;const l=porId(m.interior);if(l&&!dentro)entrar(l,true);if(!l)m.interior=m.pos=null},
  ocultar(){guiaPie.parar();cerrar();carga++;abriendo=false;activo=false;portal.g.visible=false;cambio=null;t=0;velo.style.opacity=0;dentro?.destruir();dentro=null;cerca=null},
  pintar(renderer,jugador,dt,aspect){
   if(!dentro||!jugador)return false
   const j=reloj()
   dentro.pintar(renderer,jugador,dt,aspect,j,!acceso(dentro.l,j,u),Math.min(1,t*3,(1-t)*3))
   if(dentro.l.uso==='capilla'&&peticionCapilla!=null){
    entradaCapilla=performance.now()-peticionCapilla;peticionCapilla=undefined
   }
   return true
  }
 }
}
