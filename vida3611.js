import {acceso,solicitarVisita} from './mundo393/permisos.mjs'
import {pasoVida,iniciar} from './mundo393/vida.mjs'
import {domicilio} from './propiedades3611.mjs'
import {iniciales,evolucion,sumar,animo,claves} from './necesidades3611.mjs'
import {anotar,vinculo,encuentro} from './relaciones3611.mjs'
import {estancia} from './hogar3611.js'
import {abierto,formato} from './ciudad34.mjs'

// Recogida exterior en la acera conectada a 9,72 m del acceso este. El umbral pertenece a una isla del grafo.
const rutas=[
 ['mercado','Mercado · recogida exterior',87.789,528.025,'compra'],['cap','Misericordia',-1.49,13.55,'culto'],
 ['sm','Santa María',-87.75,673.18,'culto'],['sf','San Francisco',74.1,605.55,'culto'],
 ['jardin','Noriega Varela',-179,499,'deporte'],['plaza','Praza Maior',-51,575,'plaza']
]
const tareas={
 compra:['Comprar provisiones',12,{'Diversión':8},'Organización'],
 culto:['Visita y oración',20,{Comodidad:22,'Diversión':12},'Organización'],
 deporte:['Hacer ejercicio',24,{'Energía':-14,Higiene:-12,'Diversión':38},'Atletismo'],
 plaza:['Contemplar la plaza',15,{'Diversión':22,Comodidad:7}],
 acto:['Participar en el acto',25,{Social:30,'Diversión':19},'Organización'],
 merienda:['Tomar una ración',7,{Saciedad:37}],
 charla:['Conversar',9,{Social:18,'Diversión':8},'Oratoria'],
 visita:['Visitar a una amistad',24,{Social:27,'Diversión':17},'Oratoria'],
 dormir:['Dormir',360,{'Energía':95,Comodidad:55}],
 descanso:['Descansar',26,{'Energía':27,Comodidad:32,'Diversión':9}],
 comer:['Comer',18,{Saciedad:54,Comodidad:9},'Cocina'],
 aseo:['Asearse',12,{Higiene:65,Comodidad:12}],
}
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function vidaPersonal({estado,actor,gente,red,ir,seleccionar,persistir,wake,noticia}){
 const casa=gente.viviendas.find(v=>v.id===domicilio)
 const u=estado().ciudad.personal??={id:0,hogar:domicilio,familia:'P',necesidades:iniciales(),animo:'Tranquilo',
  historial:[],relaciones:{},rasgo:'Sociable',preferencia:'Paseo',habilidades:{Atletismo:0,Cocina:0,Oratoria:0,Organización:0},
  nombre:estado().presidente.nombre||'Presidente',provisiones:3,bolsa:1,enCasa:false,ropa:0,pelo:0}
 // Las entregas intermedias usaban otro edificio. Conservar progreso y posición de calle.
 if(u.hogar!==domicilio){u.hogar=domicilio;u.enCasa=false;u.fraccion=0;u.puerta=null;u.tarea=null}
 iniciar(u)
 if(u.mundo.interior&&u.mundo.interior[0]==='c'&&u.mundo.interior!=='c'+domicilio&&u.hogar===domicilio&&!u.mundo.invitacion)u.mundo.interior=u.mundo.pos=null
 const lugares=rutas.map(([id,nombre,x,z,accion])=>({id,nombre,accion,q:red.cerca(x,z,4,null,actor.nodo.grupo)})).filter(l=>l.q)
 const ubicar=()=>lugares.find(l=>d(actor.punto,l.q)<4)
 const social=()=>gente.gente.filter(n=>!n.dentro&&!n.espera&&n.fase==='viaje'&&!(n.citaJugador>gente.reloj)&&d(n.a.punto,actor.punto)<3.8)
 const panel=document.createElement('section')
 panel.id='vida11';panel.hidden=true;panel.setAttribute('aria-label','Vida personal')
 document.body.append(panel)
 function el(root,tag,str,cl){
  const n=document.createElement(tag);root.append(n);n.textContent=str??'';if(cl)n.className=cl;return n
 }
 function boton(p,id,label,fn){
  const b=el(p,'button',label);b.dataset.id='vida-'+id;b.onclick=()=>{fn();refrescar();wake()};return b
 }
 const cab=el(panel,'div','','cab11'),retrato=el(cab,'div','','retrato11'),texto=el(cab,'div'),titulo=el(texto,'strong'),detalle=el(texto,'small')
 boton(cab,'cerrar','×',()=>panel.hidden=true).setAttribute('aria-label','Cerrar vida personal')
 const avatar=el(retrato,'canvas');avatar.width=avatar.height=112
 function dibujar(){
  const c=avatar.getContext('2d')
  const forma=(color,x,y,a,b)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
  const piel=['#e2ac86','#c68a6b','#a56951','#e0b496','#db9768'][u.ropa%5]
  const pelo=['#302423','#533529','#241e1b','#7e553c','#342820'][u.ropa%5]
  c.fillStyle='#c9ac80';c.fillRect(0,0,112,112)
  forma(pelo,56,48,31,u.pelo===1?46:37)
  if(u.pelo===1)forma(pelo,56,68,33,36)
  forma(['#202637','#99394a','#d19332','#c0ad99','#356057'][u.ropa],56,117,54,34)
  forma(piel,56,79,12,11)
  forma(piel,56,53,27,32)
  forma(pelo,52,24,27,u.pelo===2?24:12)
  for(const x of [45,67])forma('#382426',x,53,3,3.8)
  c.strokeStyle='#944f40';c.lineWidth=2.7;c.beginPath();c.moveTo(48,68)
  c.quadraticCurveTo(56,['Feliz','Motivado'].includes(u.animo)?76:67,64,68);c.stroke()
 }
 const necesidades=el(panel,'div','','barras11')
 const barras=claves.map(k=>{
  const label=el(necesidades,'label',k),v=el(label,'b'),barra=el(label,'meter')
  barra.min=0;barra.max=100;barra.low=27;barra.high=59;barra.optimum=100;return {k,v,barra}
 })
 const casaUI=el(panel,'div','','casa11'),info=el(panel,'p'),acciones=el(panel,'div','','act11')
 const nota=el(panel,'output');nota.setAttribute('aria-live','polite')
 const ciudad=el(panel,'details'),resumen=el(ciudad,'summary','Destinos y agenda')
 const targets=el(ciudad,'div','','act11'),agenda=el(ciudad,'div')
 for(const l of lugares)boton(targets,'ruta-'+l.id,l.nombre,()=>{if(!actor.cola.length&&!u.enCasa&&!u.tarea&&!u.puerta){ciudad.open=false;viajar(l.q)}})
 const circulo=el(panel,'details');el(circulo,'summary','Relaciones y visitas')
 const amistades=el(circulo,'div')
 const extra=el(panel,'details');el(extra,'summary','Habilidades y diario')
 const lista=el(extra,'div')
 const estilo=el(panel,'details');el(estilo,'summary','Aspecto y personalidad')
 for(const [k,nombre,opciones] of [
  ['ropa','Conjunto',['Traje azul','Granate','Mostaza','Arena','Verde']],
  ['pelo','Peinado',['Natural','Largo','Con volumen']],
  ['rasgo','Carácter',['Sociable','Deportista','Reservado']],
  ['preferencia','Afición',[['paseo','Pasear'],['deporte','Ejercicio'],['culto','Culto'],['comer','Cocina'],['charla','Charlar']]]
 ]){
  const label=el(estilo,'label',nombre),select=el(label,'select');select.dataset.id='vida-'+k
  opciones.forEach((v,i)=>{const o=el(select,'option',Array.isArray(v)?v[1]:v)
   o.value=Array.isArray(v)?v[0]:k==='rasgo'?v:i})
  if(u.preferencia==='Paseo')u.preferencia='paseo'
  select.value=String(u[k])
  select.onchange=()=>{u[k]=['pelo','ropa'].includes(k)?Number(select.value):select.value;dibujar();guardar();wake()}
 }
 panel.onkeydown=e=>{if(e.key==='Escape'){panel.hidden=true;e.stopPropagation()}}

 let interior=null,ultima=-1,actual,clave='',ultimaNota=0
 function decir(s){nota.textContent=s;ultimaNota=gente.reloj}
 function guardar(){estado().ciudad.personal=u;persistir()}
 function acc(id,label,fn){return boton(acciones,id,label,fn)}
 function hacer(id){
  if(u.tarea||actor.cola.length||u.puerta)return
  if(id==='guardar'){
   if(!u.enCasa)return
   if(u.bolsa){u.provisiones+=u.bolsa;u.bolsa=0;decir('Compra guardada en la despensa.')}
   else if(u.provisiones){u.bolsa++;u.provisiones--;decir('Llevas una ración.')}
   else decir('No hay provisiones.')
  }else{
   if(['dormir','comer','descanso','aseo'].includes(id)!==u.enCasa)return
   if(id==='merienda'&&!u.bolsa)return
   if(id==='compra'&&u.bolsa>5){decir('No queda espacio en la mochila.');return}
   if(id==='comer'&&!u.provisiones){decir('Guarda tu compra o visita el mercado.');return}
   const [nombre,min]=tareas[id]
   u.tarea={id,nombre,resto:min,total:min}
   decir(nombre+' · '+min+' min')
  }
  guardar();refrescar()
 }
 function viajar(q){
  if(!q||!red.ruta(actor.nodo.id,q.id)){decir('Sin ruta disponible.');return}
  seleccionar();ir(q);u.destino=q.id
  decir('Ruta marcada. Puedes cerrar esta ficha durante el trayecto.')
 }
 function puerta(entrando){
  if(actor.cola.length||actor.nodo!==casa.q)return
  u.puerta=entrando?'Entrada':'Salida'
  u.enCasa=false;guardar()
 }
 function completar(){
  const {id,nombre}=u.tarea,[,,efecto,habilidad]=tareas[id]
  if(id==='comer')u.provisiones--
  if(id==='compra')u.bolsa+=3
  if(id==='merienda')u.bolsa--
  if(u.preferencia===id)sumar(u,{'Diversión':12})
  if(id==='charla'&&u.rasgo==='Sociable')sumar(u,{Social:9})
  if(id==='deporte'&&u.rasgo==='Deportista')sumar(u,{'Energía':9})
  if(habilidad)u.habilidades[habilidad]+=u.animo==='Motivado'?12:10
  sumar(u,efecto);anotar(u,gente.reloj,nombre)
  u.tarea=null;decir(nombre+' · completado');u.animo=animo(u,gente.reloj)
 }
 function refrescar(force=false){
  if(panel.hidden)return
  const j=actual
  const act=u.tarea?u.tarea.nombre+' · '+Math.ceil(u.tarea.resto)+' min':u.puerta||(actor.cola.length?'En camino':u.enCasa?'En casa':'En Viveiro')
  titulo.textContent=u.nombre;detalle.textContent=u.animo+' · '+act
  dibujar()
  for(const {k,v,barra} of barras){const x=Math.round(u.necesidades[k]);v.textContent=x;barra.value=x}
  if(u.enCasa&&!interior){
   try{interior=estancia(casaUI,hacer)}
   catch{decir('No se pudo abrir la vista 3D. Las actividades siguen disponibles.');interior=()=>casaUI.replaceChildren()}
  }
  if(!u.enCasa&&interior){interior();interior=null}
  const enPortal=actor.nodo===casa.q&&!actor.cola.length
  info.textContent=u.enCasa?'Despensa · '+u.provisiones+'   /   Mochila · '+u.bolsa:enPortal?'Portal de tu vivienda':('Tu casa · '+Math.round(d(actor.punto,casa.q))+' m en línea recta')
  if(gente.reloj-ultimaNota>40)nota.textContent=''
  const lugar=ubicar(),interlocutor=social()[0]
  const hoy=j?.agenda?.find(a=>a.activa&&a.sitio===lugar?.id)
  const disponible=lugar&&(!['mercado','cap','sf','sm'].includes(lugar.id)||j&&(lugar.id==='cap'?!acceso({uso:'capilla'},j,u):abierto(lugar.id,j)))
  ciudad.hidden=!!(u.enCasa||u.tarea||actor.cola.length||u.puerta)
  if(!ciudad.hidden&&j){
   agenda.replaceChildren()
   for(const a of j.agenda.filter(a=>a.inicio+60>=j.min).slice(0,3))el(agenda,'p',formato(a.inicio)+' · '+a.acto+' · '+(lugares.find(l=>l.id===a.sitio)?.nombre||a.sitio))
  }
  const key=[u.tarea?.id||act,enPortal,u.bolsa,u.provisiones,lugar?.id,u.enCasa?0:interlocutor?.id,hoy?.acto,disponible,Math.floor(gente.reloj/12)].join()
  if(key===clave&&!force)return
  clave=key;acciones.replaceChildren();lista.replaceChildren()
  if(u.tarea)acc('cancelar','Interrumpir',()=>{u.tarea=null;decir('Actividad interrumpida.');guardar()})
  else if(u.enCasa){
   for(const id of ['comer','descanso','aseo','dormir']){const [nombre,min]=tareas[id];acc(id,nombre+' · '+min+' min',()=>hacer(id))}
   acc('guardar',u.bolsa?'Guardar compra':'Coger ración',()=>hacer('guardar'))
   acc('salir','Salir de casa',()=>puerta(false))
  }else if(!u.puerta&&!actor.cola.length){
   if(enPortal)acc('entrar','Entrar en casa',()=>puerta(true))
   else acc('casa','Ir a casa',()=>viajar(casa.q))
   if(lugar){
    if(disponible)acc(lugar.accion,tareas[lugar.accion][0],()=>hacer(lugar.accion))
    else el(acciones,'small',lugar.nombre+' · cerrado')
    if(hoy)acc('acto','Participar en el acto',()=>hacer('acto'))
   }
   if(u.bolsa)acc('merienda','Comer una ración',()=>hacer('merienda'))
   if(interlocutor)acc('charla','Hablar con '+interlocutor.nombre.split(' ')[0],()=>{
    if(d(actor.punto,interlocutor.a.punto)<4&&gente.conversar(interlocutor,u))hacer('charla')
    else decir('Ya se ha alejado.')
   })
  }else if(actor.cola.length){
   acc('ocultar','Ver recorrido',()=>panel.hidden=true)
  }
  amistades.replaceChildren()
  const contactos=gente.gente.filter(n=>u.relaciones[n.id])
  if(!contactos.length)el(amistades,'p','Acércate a alguien en la calle para hablar.')
  for(const n of contactos){
   el(amistades,'p',n.nombre+' · '+vinculo(u,n)+' · '+u.relaciones[n.id].valor)
   if(u.tarea||u.puerta||actor.cola.length)continue
   if(u.enCasa){
    if(n.dentro==='visita'&&n.acceso===u.hogar)el(amistades,'small','En tu vivienda')
    else if(n.actividad==='visita'&&n.anfitrion===u.hogar&&n.fase==='viaje')el(amistades,'small','De camino')
    else if(n.edad>=18)boton(amistades,'invitar-'+n.id,'Invitar a casa',()=>{
     const ok=j&&j.hora>=9&&j.hora<21&&gente.invitar(n,u.hogar)
     if(ok)u.invitado=n.id
     decir(ok?'Invitación aceptada. Viene a pie.':'Ahora no puede venir.');guardar()
    })
   }else if(j&&n.dentro==='casa'&&n.hogar&&u.relaciones[n.id].valor>=32&&n.edad>=18){
    const l={id:'c'+n.hogar,uso:'privado',residentes:[n.id]}
    if(acceso(l,j,u)){
     boton(amistades,'pedir-'+n.id,'Pedir invitación',()=>{
      const error=solicitarVisita(u,n,actual)
      decir(error||'Invitación aceptada por 24 horas');guardar();refrescar(true)
     })
     continue
    }
    const q=red.nodos.get(n.casa)
    boton(amistades,'visitar-'+n.id,actor.nodo===q?'Visitar':'Ir al portal',()=>{
     if(actor.nodo!==q)viajar(q)
     else if(n.dentro==='casa'&&!acceso(l,actual,u)){encuentro(u,n,gente.reloj,13);hacer('visita')}
    })
   }
  }
  for(const [k,v] of Object.entries(u.habilidades))el(lista,'p',k+' · '+Math.floor(v)+' XP')
  for(const [,s] of [...u.historial].reverse())el(lista,'small',s)
 }
 function paso(h,j,v,corre){
  actual=j
  u.nombre=estado().presidente.nombre||'Presidente'
  u.v=v;u.corre=corre;u.actividad=v?'paseo':null
  u.delta=(u.delta??0)+h
  if(u.delta>=.5){evolucion(u,u.delta,gente.reloj,u.enCasa?0:j.lluvia);u.delta=0}
  if(v&&u.preferencia==='paseo')u.necesidades.Diversión=Math.min(100,u.necesidades.Diversión+h*.035)
  if(v)u.habilidades.Atletismo+=h*v*(corre?.09:.025)
  pasoVida(u,h,gente.reloj)
  if(u.tarea&&(u.tarea.resto-=h)<=0)completar()
  if(u.puerta){
   u.fraccion=Math.min(1,Math.max(0,(u.fraccion||0)+(u.puerta==='Entrada'?1:-1)*h/casa.d))
   if(u.fraccion===1||u.fraccion===0){
    u.enCasa=u.fraccion===1;u.puerta=null;anotar(u,gente.reloj,u.enCasa?'Entrada en casa':'Salida a la calle')
   }
  }
  const enCasa=u.enCasa||u.mundo?.interior==='c'+u.hogar
  if(u.invitado||enCasa&&u.delta===0)for(const n of gente.gente){
   if(n.dentro==='visita'&&n.acceso===u.hogar){
    if(enCasa&&n.recibido!==n.viajes){encuentro(u,n,gente.reloj,19);n.recibido=n.viajes;decir(n.nombre+' ha llegado.')}
    if(!enCasa)n.espera=0
    if(n.id===u.invitado)u.invitado=null
   }
  }
  if(!actor.cola.length)u.destino=null
 }
 return {u,abrir(){panel.hidden=false;panel.scrollTop=0;refrescar(true)},paso,refrescar,
  get libre(){return !u.mundo?.actividad&&!u.puerta&&!u.enCasa&&!u.tarea},
  get orientacion(){return Math.atan2(casa.x-casa.q.x,casa.z-casa.q.z)+(u.puerta==='Salida'?Math.PI:0)},
  get posicion(){const t=u.fraccion||0,p=actor.punto;return {x:p.x+(casa.x-p.x)*t,y:p.y,z:p.z+(casa.z-p.z)*t}},
  guardar(){estado().ciudad.personal=u},
  actualizar(ms){if(ms-ultima>350||ultima<0){refrescar();ultima=ms}},
  destruir(){interior?.();panel.remove()}}
}
