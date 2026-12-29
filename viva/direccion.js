import {ahora,reserva} from '../hermandad37.mjs'
import {dias,jornada,climas} from '../ciudad34.mjs'
import {tunicas} from './temporada.mjs'
import {balance} from '../engine.mjs'
import {rutas,itinerarios} from './ruta.mjs'
import {candidatos,repartir,comprobar,precio,inscritos,talla,experiencia,indice} from './marcha.mjs'

const dia=f=>new Date(f*60000).toLocaleString('es-ES',{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const nombre=a=>'#'+a.id+' · '+a.nombre
const crear=(padre,tag,texto,clase)=>{
 const n=document.createElement(tag);padre.append(n)
 if(texto!=null)n.textContent=texto
 if(clase)n.className=clase
 return n
}
function boton(p,t,fn,id,cta=false){
 const b=crear(p,'button',t,cta?'cta':'');b.dataset.id=id;b.onclick=fn;return b
}
function select(p,t,valor,opciones){
 const l=crear(p,'label',t),o=crear(l,'select')
 for(const [k,v] of opciones)crear(o,'option',v).value=k
 o.value=valor;return o
}
function suplentes(s,p,turno,i){
 const otros=inscritos(p)
 return candidatos(s,p,1).filter(a=>{
  if(otros.includes(a.id)||p.ausencias?.includes(a.id))return false
  const ini=Math.floor(i/p.numero)*p.numero
  const alturas=p.turnos[turno].slice(ini,ini+p.numero).map((id,j)=>talla(j+ini===i?a:s.hermandad.socios.find(b=>b.id===id)))
  return Math.max(...alturas)-Math.min(...alturas)<=11
 }).map(a=>[a.id,nombre(a)+' · '+talla(a)+' cm'])
}
export function organizar({s,panel,command,go,value,h,p,field,row,action}){
 const m=s.hermandad
 if(m.salida){p('Cierra este panel para dirigir la marcha.');return}
 if(m.convocada){
  const {plan,importe}=m.convocada
  h('Convocatoria guardada')
  row(dia(plan.fecha),value(importe)+' reservados')
  p(itinerarios[plan.ruta][0]+' · '+inscritos(plan).length+' personas. Se revisarán los precios, las bajas y el inventario antes de salir.')
  if(plan.fecha-ahora(s)+s.ciudad.min<dias(s)*1440-1)action('Concentrar e iniciar',()=>command({type:'salida',op:'convocar'}),'convocarViva',true)
  else p('Avanza hasta la semana de la salida y vuelve a Procesiones.')
  action('Cancelar y liberar reserva',()=>command({type:'salida',op:'cancelar'}),'cancelarViva')
  go('citas','Programar ensayos');return
 }
 if(m.salidas?.length){
  const u=m.salidas[0]
  h(u.exito?'Última recogida':'Salida suspendida')
  row(dia(u.fecha),u.metros+' m · '+value(u.coste))
  p(u.asistentes.length+' asistentes · '+u.relevos+' relevos · satisfacción '+(u.puntos>0?'+':'')+u.puntos+' · conservación −'+u.desgaste)
 }
 const card=crear(panel,'section',null,'vivaCard')
 crear(card,'small','SEMANA SANTA VIVA   /   SIMULACIÓN')
 crear(card,'strong','Capilla de la Misericordia')
 crear(card,'span','Salida y regreso por el trazado de Viveiro. Andas provisionales sin imágenes.')
 const ruta=field('Recorrido','breve','select',['breve','puente','completo'].map(k=>[k,itinerarios[k][0]+' · '+Math.round(rutas[k].largo)+' m']))
 ruta.dataset.id='rutaViva'
 const trono=field('Paso',m.plan?.trono||'trono-ecce','select',s.inventory.filter(a=>a.id.startsWith('trono-')).map(a=>[a.id,a.name]))
 const inicio=Date.UTC(s.year,0,1+7*(s.week-1))/60000
 const hoy=Math.floor(s.ciudad.min/1440)
 const iso=n=>new Date(n*60000).toISOString().slice(0,10)
 const fecha=field('Día',iso(inicio+hoy*1440),'date')
 fecha.step='1';fecha.min=fecha.value;fecha.max=iso(ahora(s)+365*1440)
 const hora=field('Salida',m.plan?String(m.plan.hora).padStart(2,'0')+':00':'','time')
 hora.step=60;hora.min='00:00'
 const sugerir=()=>{
  const minutos=Math.min(1439,Math.ceil(s.ciudad.min%1440+45))
  hora.value=String(Math.floor(minutos/60)).padStart(2,'0')+':'+String(minutos%60).padStart(2,'0')
 }
 if(!m.plan)sugerir()
 const num=field('Por turno y paso',8,'select',[[8,'8 portadores'],[12,'12 portadores']])
 const filas=field('Acompañantes',6,'select',[[4,'2 parejas'],[6,'3 parejas'],[8,'4 parejas']])
 const banda=field('Música',1,'select',[[1,'Banda · 4 plazas, sin audio'],[0,'Sin banda']])
 const intervalo=field('Separación',10,'select',[9,10,12].map(i=>[i,i+' m']))
 const aviso=crear(panel,'p',null,'vivaError')
 let plan
 const asignar=action('Asignar participantes',asignacion,'asignarViva',true)
 const resumen=crear(panel,'section',null,'vivaResumen')
 const inicioBtn=boton(resumen,'Concentrar e iniciar',()=>command({type:'salida',op:'iniciar',plan}),'salirViva',true)
 const guardar=boton(resumen,'Reservar en calendario',()=>command({type:'salida',op:'programar',plan}),'programarViva')
 const detalle=crear(resumen,'div')
 function cambio(){
  resumen.hidden=true;asignar.hidden=false;trono.disabled=ruta.value==='completo'
  aviso.textContent=trono.disabled?'Siete tramos · Ecce-Homo y Clemencia.':'Dos turnos por paso. Se avanzará hasta la hora elegida.'
 }
 for(const i of [ruta,trono,fecha,hora,num,filas,banda,intervalo])i.onchange=cambio
 cambio()
 function asignacion(){
  try{
   const [hh,mm]=hora.value.split(':').map(Number)
   plan=repartir(s,{fecha:fecha.valueAsNumber/60000+60*hh+mm,ruta:ruta.value,trono:trono.value,numero:+num.value,musica:+banda.value,filas:+filas.value,intervalo:+intervalo.value})
   comprobar(s,plan,false,true);pintar()
  }catch(e){aviso.textContent=e.message;resumen.hidden=true;asignar.hidden=false}
 }
 function pintar(){
  asignar.hidden=true;resumen.hidden=false;detalle.replaceChildren()
  const ids=inscritos(plan),personas=new Map(m.socios.map(a=>[a.id,a]))
  const prevista=jornada({...s,ciudad:{...s.ciudad,min:plan.fecha-inicio}})
  aviso.textContent=dia(plan.fecha)+' · '+climas[prevista.clima][0]+' · '+ids.length+' túnicas · '+value(precio(s,plan))
  inicioBtn.hidden=plan.fecha-inicio>=dias(s)*1440-1
  guardar.classList.toggle('cta',inicioBtn.hidden)
  if(inicioBtn.hidden)aviso.textContent=dia(plan.fecha)+' · '+ids.length+' túnicas · '+value(precio(s,plan))+' estimados'
  inicioBtn.textContent='Concentrar e iniciar · '+value(precio(s,plan))
  crear(detalle,'p','Tras la salida quedarán '+value(balance(s)-reserva(s)-precio(s,plan))+' libres. Se reservan la cruz, los pasos y el vestuario.')
  const jefes=[personas.get(plan.jefe),...candidatos(s,plan,null).filter(a=>!ids.includes(a.id))]
  const jefe=select(detalle,'Responsable',plan.jefe,jefes.map(a=>[a.id,nombre(a)]))
  jefe.onchange=()=>{plan.jefe=+jefe.value;pintar()}
  const seccion=t=>{const d=crear(detalle,'details');crear(d,'summary',t);return d}
  for(const [k,turno] of plan.turnos.entries()){
   const d=seccion('Cuadrilla '+(k?'B · relevo':'A · salida')+' · '+turno.length)
   turno.forEach((id,i)=>{
    const a=personas.get(id)
    if(i%plan.numero===0)crear(d,'h3',plan.pasos[Math.floor(i/plan.numero)]==='trono-ecce'?'Ecce-Homo':'Clemencia')
    const o=select(d,talla(a)+' cm · Exp. '+experiencia(a),id,[[id,nombre(a)],...suplentes(s,plan,k,i)])
    o.onchange=()=>{turno[i]=+o.value;pintar();detalle.querySelectorAll('details')[k].open=true}
   })
  }
  for(const [campo,titulo,rol] of [['apoyo','Auxiliares',0],['filas','Acompañantes',3],['banda','Banda',4]]){
   if(!plan[campo].length)continue
   const d=seccion(titulo+' · '+plan[campo].length)
   plan[campo].forEach((id,i)=>{
    const o=select(d,'Puesto '+(i+1),id,[personas.get(id),...candidatos(s,plan,rol).filter(a=>!ids.includes(a.id))].map(a=>[a.id,nombre(a)]))
    o.onchange=()=>{plan[campo][i]=+o.value;pintar()}
   })
  }
  crear(detalle,'h3','Paradas al final de tramo')
  rutas[plan.ruta].tramos.forEach((t,i)=>{
   const l=crear(detalle,'label',t.nombre+' · '+Math.round(t.hasta)+' m')
   if(i===plan.paradas.length-1){crear(l,'small','Meta');return}
   const o=crear(l,'input');o.type='checkbox';o.checked=plan.paradas[i];o.onchange=()=>plan.paradas[i]=o.checked
  })
  aviso.scrollIntoView({block:'center'})
 }
 if(m.salidas?.length){
  h('Historial')
  for(const a of m.salidas.slice(0,12))row(dia(a.fecha)+' · '+(a.exito?'Recogida':'Suspensión'),a.asistentes.length+' · '+value(a.coste))
 }
 h('Preparación y reservas')
 row('Túnicas disponibles',tunicas(s))
 go('taller','Adquirir túnicas o reparar equipo')
 go('turnos','Reservar un turno de portadores')
 go('citas','Programar un ensayo');go('registro','Gestionar personal')
}
export function mando({estado,command,game,prefs,contenedor}){
 const root=crear(contenedor,'section',null,'mandoViva');root.hidden=true
 const info=crear(root,'div',null,'mandoInfo'),titulo=crear(info,'strong'),detalle=crear(info,'span'),barra=crear(root,'progress')
 const nota=crear(root,'div',null,'mandoNota'),acciones=crear(root,'div',null,'mandoAcciones')
 let clave=''
 const enviar=(op,valor)=>command({type:'salida',op,valor})
 function pintar(){
  const s=estado(),p=s?.hermandad.salida
  root.hidden=!p;document.body.classList.toggle('enVivo',!!p)
  if(!p){clave='';return}
  const r=rutas[p.ruta],i=indice(p)
  titulo.textContent=(p.motivo&&p.fase==='parada'?p.motivo:p.fase.toUpperCase())+'  ·  '+r.tramos[i].nombre
  detalle.textContent=Math.floor(p.metros)+' / '+Math.round(r.largo)+' m  ·  '+(p.turno?'B':'A')+'  ·  Fatiga '+Math.round(p.fatiga[p.turno])+' %'
  barra.max=r.largo;barra.value=p.metros
  nota.textContent=p.fase==='llegada'?'Capilla · Guarda el material y registra la asistencia.':p.motivo==='Lluvia'&&p.fase==='parada'?'Resguarda el paso '+Math.max(0,Math.ceil(8-p.espera))+' s o asume más desgaste.':
   'Andas provisionales · '+p.relevos+' relevos · Reserva '+Math.round(p.fatiga[1-p.turno])+' % · Tráfico restringido'
  const k=[p.id,p.fase,p.falta,p.escala,p.ritmo,p.motivo,prefs.vistaViva].join('/')
  if(k===clave)return
  clave=k;acciones.replaceChildren()
  const b=(t,op,principal=false)=>boton(acciones,t,()=>enviar(op),op+'Viva',principal)
  if(p.fase==='llegada'){b('Finalizar y guardar','cerrar',true);return}
  if(p.falta){
   const opciones=suplentes(s,p,p.turno,p.turnos[p.turno].indexOf(p.falta)).filter(([id])=>!p.ausencias.includes(id))
   const o=select(acciones,'Suplente',opciones[0]?.[0],opciones)
   if(opciones.length)boton(acciones,'Sustituir',()=>enviar('suplir',+o.value),'suplirViva',true)
   else crear(acciones,'span','Sin suplentes compatibles')
  }else if(['marcha','parada'].includes(p.fase)){
   if(p.fase==='parada')b('Reanudar','seguir',true)
   else b('Parar','parar',true)
   b('Relevar','relevo')
  }
  const tiempo=select(acciones,'Tiempo',p.escala,[[1,'×1'],[4,'×4'],[12,'×12']])
  tiempo.onchange=()=>enviar('escala',+tiempo.value)
  const ritmo=select(acciones,'Paso',p.ritmo,[[.7,'Lento'],[1,'Normal'],[1.3,'Ágil']])
  ritmo.onchange=()=>enviar('ritmo',+ritmo.value)
  const cam=select(acciones,'Vista',prefs.vistaViva||'gestión',[['gestión','Gestión'],['calle','Tras el paso'],['guía','Cabecera'],['cola','Cola'],['libre','Libre']])
  cam.onchange=()=>{prefs.vistaViva=cam.value;game().camara(cam.value==='calle'?'persp':'iso')}
  const fin=boton(acciones,'Suspender',()=>{fin.textContent='Confirmar suspensión';fin.onclick=()=>enviar('suspender')},'suspenderViva')
 }
 document.addEventListener('marchaViva',pintar)
 return pintar
}
