import * as T from 'three'
import {abierto,sedes,climas,etapas,tareas,formato,entidades,jornada} from './ciudad34.mjs'
import {vias35 as vias} from './trafico35.mjs'
import mapa from './city.json' with {type:'json'}
const estaciones=[['Invierno','Inverno'],['Primavera','Primavera'],['Verano','Verán'],['Otoño','Outono']]
function estadoLugar(id,j,s,e,t){
 const a=j.agenda.find(a=>a.sitio===id&&a.activa)
 const h=j.hora
 if(e?.activa&&['sm','plaza','puente'].includes(id))return t(...etapas[e.etapa])
 if(a)return t(...tareas[a.tarea])
 if(id==='cap'&&h>=11.5&&h<13)return 'Culto'
 if(id==='casa'&&s.junta.pendiente)return t('Junta','Xunta')
 if(id==='casa'&&h>=17&&h<20)return t('Ensayo','Ensaio')
 if(id==='casa'&&h>=11&&h<14)return t('Preparativos','Preparativos')
 if(id==='jardin')return j.lluvia<.5&&h>=9&&h<20?t('Paseo','Paseo'):''
 if(id==='plaza')return j.navidad?t('Navidad','Nadal'):j.verano?t('Verano','Verán'):j.festivo?t('Encuentro','Encontro'):t('Paso peatonal','Paso peonil')
 if(id==='puente')return ''
 if(j.agenda.some(a=>a.sitio===id&&a.inicio>j.min&&a.inicio<j.min+90))return t('Programado','Programado')
 if(id==='biblioteca'&&abierto(id,j)&&j.hora>=17&&j.hora<18)return t('Lectura','Lectura')
 if(id==='mercado'&&h>=7&&h<8&&j.fecha.getUTCDay()!==0)return t('Preparativos','Preparativos')
 return abierto(id,j)?t('Abierto','Aberto'):t('Cerrado','Pechado')
}
export function tablero({visor,t,estado,abrir,config,trafico,noticia,localizar,goal,wake,persistir}){
 const el=(p,tag,cls)=>{const a=document.createElement(tag);a.className=cls||'';p.append(a);return a}
 const root=el(document.querySelector('#play'),'div','vivo34')
 function boton(p,id,label,fn){
  const b=el(p,'button',id);b.dataset.id=id;b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b
 }
 const reloj=el(root,'section','reloj34')
 const clima=boton(reloj,'ciudad34',t('Tiempo y actividad','Tempo e actividade'),()=>abrir('ciudad'))
 const icono=el(clima,'i'),hora=el(clima,'strong'),fecha=el(clima,'span'),cielo=el(clima,'small')
 const pausa=boton(reloj,'pausa34','Pausa',()=>{const c=estado().ciudad;c.vel=c.vel?0:1;persistir();wake()})
 const velocidad=boton(reloj,'vel34',t('Acelerar','Acelerar'),()=>{const c=estado().ciudad;c.vel=c.vel===1?4:c.vel===4?12:1;persistir();wake()})
 const encuentro=boton(root,'evento34','Rosario',()=>abrir('cofradias'))
 const aviso=el(encuentro,'small'),texto=el(encuentro,'strong'),barra=el(encuentro,'i')
 const mini=boton(root,'mini34',t('Mapa de Viveiro','Mapa de Viveiro'),null)
 const dibujo=el(mini,'canvas');dibujo.width=374;dibujo.height=224
 const xy=(x,z)=>[23+z*.407,107-x*.41]
 const base=document.createElement('canvas');base.width=374;base.height=224
 const b=base.getContext('2d')
 b.fillStyle='#192329';b.fillRect(0,0,374,224)
 for(const [,tipo,,pts] of mapa.roads){
  b.beginPath()
  pts.forEach(([x,z],i)=>b[i?'lineTo':'moveTo'](...xy(x,z)))
  b.strokeStyle=tipo==='primary'?'#d8b576':'#646765';b.lineWidth=tipo==='primary'?3:1.3;b.stroke()
 }
 const ctx=dibujo.getContext('2d')
 mini.onclick=e=>{
  const r=dibujo.getBoundingClientRect()
  const x=(107-(e.clientY-r.top)*224/r.height)/.41,z=((e.clientX-r.left)*374/r.width-23)/.407
  const mejor=sedes.reduce((a,b)=>Math.hypot(a[3]-x,a[4]-z)<Math.hypot(b[3]-x,b[4]-z)?a:b)
  lugar(mejor[0])
 }
 const dep=el(root,'canvas','debug34');dep.hidden=true
 const marcas=sedes.map(([id,es,gl])=>boton(root,'marca34',t(es,gl),()=>{seleccion=id;abrir('ficha34')}))
 let seleccion='cap',seguir=false,evento,visita,proximo=0,ultimaFecha='',etiqueta='',sc=0
 const vector=new T.Vector3()
 function proyectar(x,y,z,camera){
  vector.set(x,y,z).project(camera)
  return [(1+vector.x)*innerWidth/2,(1-vector.y)*innerHeight/2]
 }
 function diagnostico(camera,j){
  if(dep.hidden)return
  if(dep.width!==innerWidth||dep.height!==innerHeight){dep.width=innerWidth;dep.height=innerHeight}
  const g=dep.getContext('2d')
  g.clearRect(0,0,innerWidth,innerHeight)
  g.lineWidth=2;g.font='12px monospace'
  for(const [i,via] of vias.entries()){
   g.strokeStyle=['#90ffea','#ffdd8e','#fff'][i];g.beginPath()
   via.puntos.forEach(({x,y,z},k)=>{if(k%4===0)g[k?'lineTo':'moveTo'](...proyectar(x,y+.12,z,camera))});g.stroke()
  }
  for(const a of trafico.autos){
   let [x,y]=proyectar(a.p.x,a.p.y+1.6,a.p.z,camera)
   if(x<0||x>innerWidth||y<0||y>innerHeight)continue
   g.fillStyle='#11151cea';x=Math.max(2,Math.min(innerWidth-238,x-112));y-=65
   g.fillRect(x,y,235,61);g.fillStyle=a.bloqueo?'#ff8080':'#fff3c9'
   g.fillText('#'+a.id+' → '+a.destino+' · '+a.prioridad,x+6,y+15)
   g.fillText((a.v*3.6).toFixed(1)+' / '+(a.objetivo*3.6).toFixed(1)+' km/h · ↑ '+(a.previo?.id||'—'),x+6,y+33)
   g.fillText(a.motivo+' · '+a.quieto.toFixed(1)+' s'+(a.bloqueo?' !':''),x+6,y+50)
  }
  g.fillStyle='#19171b';g.fillRect(8,innerHeight-126,272,28);g.fillStyle='#fff'
  g.fillText('OSM 1227767482 · '+j.luzVial+' · '+trafico.salidas+' →',18,innerHeight-107)
 }
 function lugar(id){
  const [,,,x,z,y]=sedes.find(a=>a[0]===id)
  localizar(x,z,id==='puente'?48:24,id==='casa');goal.y=id==='sm'?15:id==='sf'?6:id==='mercado'?1:y-3
  if(['mercado','sm','sf','biblioteca','concello'].includes(id))goal.a=id==='mercado'?-2.02:3.13
 }
 let ultimoPlano=-1e9
 function actualizar(j,e,v,camera,cam,gente,actor){
  evento=e;visita=v
  const s=estado(),c=s.ciudad
  if(seguir&&e?.activa){
   const {x,y,z}=e.foco
   Object.assign(goal,{x,y:y+1,z,v:24,elev:1.32-.33*Math.max(0,1-Math.abs(e.metros-9-e.plaza)/16),a:-.59})
  }else seguir=false
  const k=[s.year,s.week,j.d,Math.floor(j.min),j.clima,c.vel,config.gl,e?.etapa].join('/')
  if(ultimaFecha!==k){
   ultimaFecha=k
   fecha.textContent=j.fecha.toLocaleDateString(t('es-ES','gl-ES'),{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'})
   icono.textContent=climas[j.clima][2];hora.textContent=formato(j.min)
   cielo.textContent=t(...climas[j.clima])+' · '+j.temp+'° · '+t(...estaciones[j.estacion])
   pausa.textContent=c.vel?'Ⅱ':'▶';pausa.setAttribute('aria-label',c.vel?'Pausa':t('Continuar','Continuar'))
   velocidad.textContent='×'+(c.vel||1)
   aviso.textContent=j.fin?t('FIN DE SEMANA','FIN DE SEMANA'):e?.activa?t('ROSARIO  /  ENSAYO 3D','ROSARIO  /  ENSAIO 3D'):'XUNTA DE COFRADÍAS'
   const proxima=j.agenda.filter(a=>a.inicio>=j.min).sort((a,b)=>a.inicio-b.inicio)[0]
   texto.textContent=j.fin?'Avanzar semana':e?.activa?t(...etapas[e.etapa])+(e.corte?t(' · corte vial',' · corte viario'):''):j.cita!==null&&!e?formato(j.cita)+' · '+t('Ensayo del Rosario','Ensaio do Rosario'):proxima?formato(proxima.inicio)+' · '+t(...tareas[proxima.tarea]):t('Ver cofradías','Ver confrarías')
   encuentro.onclick=()=>abrir(j.fin?'agenda':'cofradias')
   encuentro.setAttribute('aria-label',texto.textContent)
  }
  barra.style.width=(e?.activa?e.fraccion*100:0)+'%'
  const ocupados=[]
  for(const [i,[id,es,gl,x,z,y]] of sedes.entries()){
   const m=marcas[i],[u,w]=proyectar(x,y,z,camera),st=estadoLugar(id,j,s,e,t)
   const cerca=ocupados.find(a=>Math.abs(a.u-u)<148&&Math.abs(a.w-w)<62)
   m.hidden=config.filtro34==='off'||config.markers==='off'||!st||u<65||u>innerWidth-65||w<(innerWidth<880?160:95)||w>innerHeight-100||!!cerca||config.filtro34==='actos'&&['Abierto','Aberto','Cerrado','Pechado','Paseo'].includes(st)
   if(cerca&&st)cerca.n++
   if(m.hidden)continue
   ocupados.push({u,w,m,n:1,st,id,es,gl})
   m.style.left=u+'px';m.style.top=w+'px'
  }
  for(const a of ocupados){
   const l=(a.id==='cap'?'✠  ':a.id==='casa'?'⌂  ':'◇  ')+a.st+(a.n>1?'  +'+(a.n-1):'')
   if(a.m.textContent!==l)a.m.textContent=l
   a.m.onclick=()=>{seleccion=a.id;abrir(a.n>1?'ciudad':'ficha34')}
  }
  const ahora=performance.now();if(ahora-ultimoPlano>120&&ctx.canvas.offsetParent){ultimoPlano=ahora   // plano: ocho veces por segundo, y solo si se ve
  ctx.drawImage(base,0,0)
  function punto(p,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(...xy(p.x,p.z),r,0,Math.PI*2);ctx.fill()}
  for(const [,,,x,z] of sedes)punto({x,z},4,'#eed3a1')
  ctx.fillStyle='#a8e1de'
  for(const n of gente)if(!n.dentro)ctx.fillRect(...xy(n.a.punto.x,n.a.punto.z),2,2)
  ctx.fillStyle='#e7a688'
  for(const a of trafico.autos)if(config.trafico)ctx.fillRect(...xy(a.p.x,a.p.z),2,2)
  punto(actor.punto,6,'#ffe389')
  if(e?.activa)punto(e.foco,7,'#ff616c')
  const [x,z]=xy(cam.x,cam.z),l=Math.max(16,cam.v*.45)
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x-l/2,z-l/2,l,l)
  }
  diagnostico(camera,j)
  const info=document.querySelector('[data-vivo]')
  if(info){
   const sitio=info.dataset.vivo
   info.textContent=estadoLugar(sitio,j,s,e,t)+(sitio in v.ocupacion?' · '+v.ocupacion[sitio]+' '+t('dentro','dentro'):'')
  }
 }
 function panel(id,{h,p,row,action,field,close,open,go}){
  const s=estado(),c=s.ciudad,j=jornada(s)
  const ubicar=k=>{close();lugar(k)}
  if(id==='ficha34'){
   const [k,es,gl]=sedes.find(a=>a[0]===seleccion)
   h(t(es,gl))
   const dato=el(document.querySelector('aside'),'p','ficha33');dato.dataset.vivo=k
   dato.textContent=estadoLugar(k,j,s,evento,t)
   p(t('Horarios y ocupación simulados.','Horarios e ocupación simulados.'))
   if(k==='cap')go('place')
   if(k==='mercado')row(t('Horario de juego','Horario de xogo'),t('Lun–Sáb · 8–15 h','Lun–Sáb · 8–15 h'))
   if(k==='biblioteca')row('Lectura','17–18 h')
   if(k==='concello')row(t('Horario de juego','Horario de xogo'),t('Lun–Vie · 9–14 h','Lun–Ven · 9–14 h'))
   if(k==='casa'){go('junta');go('ensayo')}
   if(['sf','sm','plaza'].includes(k))go('cofradias')
   action(t('Centrar mapa','Centrar mapa'),()=>ubicar(k),'sitio34')
   go('ciudad');return
  }
  if(id==='ciudad'){
   h(t('Tiempo de juego','Tempo de xogo')+' · '+formato(j.min))
   const clima=field(t('Cielo','Ceo'),c.clima,'select',[[-1,'Auto'],...climas.map((a,i)=>[i,t(...a)])])
   clima.dataset.id='clima34';clima.onchange=()=>{c.clima=+clima.value;persistir();wake()}
   const f=field(t('Indicadores','Indicadores'),config.filtro34||'todo','select',[['todo','Todos'],['actos','Actos'],['off',t('Ocultar','Agochar')]])
   f.onchange=()=>{config.filtro34=f.value;wake()}
   action(t('Diagnóstico vial','Diagnóstico viario')+' · '+(dep.hidden?'OFF':'ON'),()=>{dep.hidden=!dep.hidden;close();wake()},'debug34')
   action(t('Ver semáforo','Ver semáforo'),()=>{close();localizar(-58,302,26)},'semaforo34')
   visor.panel({h,row,action,field,p})
   h(t('Actividad simulada','Actividade simulada'))
   for(const [k,es,gl] of sedes)action(t(es,gl)+'   ·   '+(estadoLugar(k,j,s,evento,t)||'Mapa'),()=>ubicar(k),'viaje-'+k)
   go('cofradias');go('layers');return
  }
  h('Xunta de Cofradías')
  p(t('Agenda común simulada. Solo gestionas la Misericordia.','Axenda común simulada. Só xestionas a Misericordia.'))
  h(t('Rosario · ensayo procesional','Rosario · ensaio procesional'))
  p(t('Santa María, Praza Maior y Travesía. Recorrido ficticio y andas provisionales sin talla.','Santa María, Praza Maior e Travesía. Percorrido ficticio e andas provisionais sen talla.'))
  if(j.cita!==null)row(t('Convocatoria','Convocatoria'),formato(j.cita))
  if(evento?.activa)row(t('Estado','Estado'),t(...etapas[evento.etapa]))
  action(evento?.activa?t('Seguir cortejo','Seguir cortexo'):t('Ver ensayo ahora','Ver ensaio agora'),()=>{
   if(!evento?.activa)c.ensayo=Math.floor(c.min)
   if(!c.vel)c.vel=1
   close();localizar(-84,673,24);seguir=true;persistir();wake()
  },'seguir34',true)
  if(seguir)action('Soltar cámara',()=>{seguir=false;close()},'soltar34')
  p(t('El programa de 2026 se muestra como referencia. Las cifras y citas de la partida son ficticias.','O programa de 2026 amósase como referencia. As cifras e citas da partida son ficticias.'))
  for(const [i,[nombre,k,acto]] of entidades.entries()){
   const a=j.agenda[i],g=c.grupos[i]
   const det=el(document.querySelector('aside'),'details','entidad34')
   el(det,'summary').textContent=nombre
   el(det,'p').textContent='2026 · '+acto
   el(det,'b').textContent=formato(a.inicio)+' · '+t(...tareas[a.tarea])+' · '+(a.activa?t('En curso','En curso'):j.min<a.inicio?t('Previsto','Previsto'):t('Finalizado','Rematado'))
   el(det,'p').textContent=g.socios+' cofrades · '+g.caja+' € · '+g.actos+' actos'
   el(det,'p').textContent='Patrimonio '+g.estado+' % · '+t('Reputación','Reputación')+' '+g.reputacion+' · '+t('Relación','Relación')+' '+g.relacion
   el(det,'p').textContent=t('Coordinación de turno','Coordinación de quenda')+' · '+(g.turno+1)+' / 4'
   const sitio=sedes.find(b=>b[0]===a.sitio)
   boton(det,'localizar34-'+i,'Mapa',()=>ubicar(a.sitio)).textContent='⌖  '+t(sitio[1],sitio[2])
  }
 }
 return {actualizar,panel,soltar(){seguir=false},destruir(){root.remove()},
  anunciar(e){noticia('Rosario · '+t(...etapas[e.etapa]))},
  datos:()=>({evento,visita,seguimiento:seguir,autos:trafico.autos.map(a=>[a.id,a.i,a.s,a.v,a.motivo,a.quieto]),salidas:trafico.salidas})}
}
