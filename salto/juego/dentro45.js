// Qué se puede hacer dentro de la vivienda y del museo. Cada opción de la rueda hace algo de verdad; lo que falta sale apagado y dice por qué.
import {abrirRueda} from './rueda45.js'
import {PARENTESCOS,editar} from '../interior/familia45.mjs'
import {ROSTROS,ROPAS} from '../gente/reparto45.mjs'
import {nombreSala} from '../interior/puntos45.mjs'
import {horarioMuseo} from '../../mundo393/permisos.mjs'
import {museo as contrato,ubicacion} from '../../mundo393/museo.mjs'
import {PIEZAS,pieza,lugarDe,mover,reserva,RESERVA} from '../../patrimonio45/registro.mjs'
import {HITOS} from '../../patrimonio45/historia45.mjs'
const POSE={dormir:'dormir_boca_arriba',leer:'leer_sentado',comer:'comer_sentado','sofá':'sentado_relajado',silla:'sentado_mirando',charlar:'sentado_hablando'}
/** Pose del cuerpo durante una actividad sentada o acostada; null si se hace de pie. */
export const pose45=a=>a&&a.sitio!=null?POSE[a.id]??'sentado_mirando':null
const FRASES={
 cocinar:['Hoy toca caldo. ¿Me pasas la sal?','En un rato está listo, no te vayas lejos.'],comer:['Se enfría, siéntate con nosotros.','¿Qué tal ha ido el día en la Cofradía?'],leer:['Voy por la mitad y no lo suelto.','¿Se oye el viento de la ría desde aquí?'],
 estudiar:['Me queda una página de deberes.','¿Me ayudas luego con esto?'],movil:['Estoy quedando con los de clase para luego.','Ahora voy, un segundo.'],charla:['Tenemos que organizar la semana.','El domingo podríamos dar una vuelta por el puerto.'],
 fuego:['Con esta humedad se agradece la chimenea.','Aquí se está bien.'],despacho:['He ordenado los papeles de la mesa.','Tienes aquí las cartas de esta semana.'],desayuno:['Hay café hecho.','Buenos días. ¿Sales pronto?'],jugar:['¿Juegas conmigo?','Mira lo que he montado.'],aseo:['Un momento, ya salgo.'],salir:['Vuelvo luego.','Voy a dar un paseo.'],visita:['Gracias por invitarme.','Qué casa tan luminosa.']}
export function dentro45({u,m,sala,gesto,comenzar,mochila,noticia,persistir,salir,efecto,reloj,estado,gente,aspecto,panel}){
 const D=sala,{personas,p}=D,mirarA=(x,y)=>{p.giro=Math.atan2(x-p.x,-y-p.z)}
 const sentarse=(id,s)=>{const e=comenzar(id,{sitio:personas.indice(s)});if(e)noticia(e)}
 const nombre=h=>h.ficha?.nombre??h.n?.nombre??'Visitante'
 function hablar(h,abraza){
  const n=h.n,r=n&&(u.relaciones[n.id]??={valor:10,veces:0,ultimo:0});personas.charla(h,abraza?5:9);mirarA(h.x,-h.z);gesto(abraza?'abrazar':'conversar_a')
  if(h.c&&h.act?.tipo==='pie'){h.c.prio=0;h.c.gesto(abraza?'abrazar':'conversar_b',{veces:1})}h.c?.cara?.siente?.('alegre',.7)
  const antes=h.hablado??-99,t=gente.reloj;if(t-antes>5){h.hablado=t;if(r){r.valor=Math.min(100,r.valor+(abraza?3:2));r.veces++;r.ultimo=t}efecto(u,{Social:abraza?9:13,Diversión:4})}
  const L=FRASES[h.act?.id]??['¿Todo bien?','Me alegro de verte.'];noticia(nombre(h).split(' ')[0]+': «'+(abraza?'Ven aquí.':L[Math.floor(t)%L.length])+'»');persistir()
 }
 function ficha(h){
  const f=h.ficha;panel.abrir(f.nombre);panel.texto((PARENTESCOS[f.par]??'')+' · '+f.edad+' años · duerme en: '+(personas.cuarto(h)??'—').toLowerCase());panel.texto('Personaje ficticio. Puedes cambiar sus datos; se guardan con la partida.')
  const campo=(rot,valor,poner,tipo='text')=>{const l=panel.crear('label',rot),i=document.createElement('input');i.type=tipo;i.value=valor;i.maxLength=48;if(tipo==='number'){i.min=3;i.max=95}i.onchange=()=>poner(i.value);l.append(i)},lista=(rot,op,valor,poner)=>{const l=panel.crear('label',rot),s=document.createElement('select');op.forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;o.selected=v===valor;s.append(o)});s.onchange=()=>poner(s.value);l.append(s)}
  const c={};campo('Nombre',f.nombre,v=>c.nombre=v);campo('Edad',f.edad,v=>c.edad=v,'number');lista('Parentesco',Object.entries(PARENTESCOS),f.par,v=>c.par=v)
  lista('Rostro',ROSTROS[f.talla].map((v,i)=>[v,'Rostro '+(i+1)]),f.cara,v=>c.cara=v);lista('Ropa',ROPAS[f.talla].map((v,i)=>[v,'Conjunto '+(i+1)]),f.ropa,v=>c.ropa=v)
  panel.boton('Guardar cambios',()=>{editar(gente.gente,u,f.n,c);personas.refresca(f.n);panel.cerrar();noticia('Ficha de '+f.nombre+' actualizada')})
 }
 function persona(h){
  const fam=PARENTESCOS[h.ficha?.par],duerme=h.act?.id==='dormir',no=duerme?'Está durmiendo':null
  abrirRueda({titulo:nombre(h),detalle:[fam,h.act?.n].filter(Boolean).join(' · '),opciones:[
   {texto:'Hablar',icono:'hablar',no,fn:()=>hablar(h)},fam&&{texto:'Abrazar',icono:'corazon',no:no??(h.act?.tipo!=='pie'?'Ahora está sentado':h.ficha.par==='hijo'?'Falta la animación entre un adulto y un niño':null),fn:()=>hablar(h,true)},
   fam&&{texto:'Comer juntos',icono:'olla',no:no??(h.act?.id==='comer'?null:'Se come a las 14:00 y a las 21:00'),fn:()=>{const s=personas.asientoCerca(['silla'],2.3,7.4);s?sentarse('comer',s):noticia('No queda silla libre')}},
   fam&&{texto:'Ver y editar',icono:'editar',fn:()=>ficha(h)},fam&&{texto:'Salir a pasear',icono:'punto',no:'Aún no se puede: salen por su cuenta con su rutina',fn(){}}]})
 }
 const TEXTO={
  museo(){const [a,b]=horarioMuseo(u);panel.abrir('Museo de la Cofradía');panel.texto('Edificio de la Casa de Hermandad · distribución provisional, pendiente de aprobación.');panel.texto(b>a?'Abierto al público de '+a+' a '+b+' h. La presidencia entra a cualquier hora.':'Cerrado al público. La presidencia entra a cualquier hora.')
   const s=estado(),L=PIEZAS.filter(q=>lugarDe(s,m,q.id)==='museo');panel.texto('En las salas: '+L.filter(q=>q.aprobacion==='provisional').map(q=>q.nombre).join(', ')+'.');panel.texto('Con su sitio preparado, a la espera del modelo: '+L.filter(q=>q.aprobacion!=='provisional').map(q=>q.nombre).join(', ')+'.');panel.texto('El Santísimo Ecce-Homo y Nuestra Señora de la Clemencia están en la Capilla.')},
  historia(){panel.abrir('Historia');for(const h of HITOS)panel.texto(h.a+' · '+h.t+'. '+h.d+' ('+h.f+')');panel.texto('Resumen del archivo del Museo Digital de la Misericordia.')},
  reserva(){panel.abrir('Reserva del trono antiguo');panel.texto('El espacio queda vacío hasta tener fotografías y medidas del trono. Ajusta aquí lo que debe ocupar.');const r=reserva(m),n=v=>v.toFixed(1).replace('.',',')+' m';for(const [k,rot] of [['largo','Largo'],['ancho','Ancho']]){const l=panel.crear('label',rot+' · '+n(r[k])),i=document.createElement('input');i.type='range';[i.min,i.max]=RESERVA[k];i.step=.1;i.value=r[k];i.oninput=()=>{r[k]=+i.value;m.reserva45={...r};l.firstChild.data=rot+' · '+n(r[k]);D.piezas?.refresca()};i.onchange=persistir;l.append(i)}},
  horario(){const M=m.museo45??={abre:10,cierra:19};panel.abrir('Horario del museo');const pon=(k,rot,min,max)=>{const l=panel.crear('label',rot+' · '+M[k]+' h'),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=1;i.value=M[k];i.oninput=()=>{const v=+i.value;if(k==='abre'?v>=M.cierra:v<=M.abre){i.value=M[k];return}M[k]=v;l.firstChild.data=rot+' · '+v+' h'};i.onchange=persistir;l.append(i)}
   M.abre??=10;M.cierra??=19;pon('abre','Apertura',7,20);pon('cierra','Cierre',9,23);panel.boton(M.cerrado?'Abrir al público':'Cerrar al público',()=>{M.cerrado=!M.cerrado;TEXTO.horario()})},
  conservacion(){panel.abrir('Conservación y reserva');const s=estado();panel.texto('Acceso: '+contrato.zonas.reserva.join(' y ')+'.');for(const q of s.inventory.slice(0,14))panel.texto(q.name+' · '+q.condition+' % · '+ubicacion(s,q.id).lugar);panel.texto('Los trabajos de restauración se encargan desde Gestión.')}}
 const LUGAR={capilla:'Capilla de la Misericordia',museo:'Museo',almacen:'Almacén del museo',atrio:'Atrio',cortejo:'En la calle'},APRUEBA={provisional:'Expuesta de forma provisional, pendiente de aprobación',pendiente:'Modelo entregado, pendiente de aprobación','sin modelo':'Sin modelo: falta documentación'}
 function verPieza(id){
  const q=pieza(id),s=estado(),l=lugarDe(s,m,id);if(!q)return;panel.abrir(q.nombre);panel.texto(q.titular);panel.texto('Lugar: '+LUGAR[l]+' · '+APRUEBA[q.aprobacion]+'.');panel.texto(q.nota)
  if(q.aprobacion==='provisional')for(const a of q.admite)if(a!==l)panel.boton(a==='almacen'?'Guardar en el almacén':'Llevar a: '+LUGAR[a],()=>{const e=mover(s,m,id,a);if(e)return noticia(e);D.piezas?.refresca();persistir();verPieza(id);noticia(q.nombre+' · '+LUGAR[a])})
 }
 function haz(op){
  if(op.startsWith('pieza:'))return verPieza(op.slice(6))
  if(op.startsWith('clip:')){gesto(op.slice(5));return}
  if(op==='mochila'){gesto('coger_estante');return mochila()}if(op==='agua'){gesto('beber_de_pie');efecto(u,{},45);noticia('Has bebido agua');return persistir()}
  if(op==='aspecto')return aspecto();if(TEXTO[op])return TEXTO[op]();const e=comenzar(op);if(e)noticia(e)
 }
 /** {titulo,fn} para la acción de la tecla E, o null. */
 return ()=>{
  const o=personas.objeto(),cerca=D.piezas?.cerca(p,1.5)
  // Con un visitante al lado manda lo que se mira: si es la pieza, la pieza
  const mirada=cerca&&(q=>q&&Math.sin(p.giro)*(q.a.x-p.x)+Math.cos(p.giro)*(-q.a.y-p.z)>.72*Math.hypot(q.a.x-p.x,-q.a.y-p.z))(D.piezas.lista.find(q=>q.id===cerca))
  if(cerca&&(!o||o.tipo==='asiento'||o.tipo==='persona'&&mirada)){const q=pieza(cerca);return {titulo:q.nombre,fn:()=>abrirRueda({titulo:q.nombre,detalle:nombreSala(D.M.nom,p.x,p.z,p.planta),opciones:[{texto:'Contemplar',icono:'ojo',fn(){const c=D.piezas.lista.find(x=>x.id===cerca);if(c)mirarA(c.a.x,c.a.y);gesto('mirar_arriba')}},{texto:'Santiguarse',icono:'mano',fn:()=>gesto('santiguarse')},{texto:'Ficha de la pieza',icono:'editar',fn:()=>verPieza(cerca)}]})}}
  if(!o)return null
  if(o.tipo==='persona')return {titulo:nombre(o.h)+(o.h.act?.n?' · '+o.h.act.n:''),fn:()=>persona(o.h)}
  if(o.tipo==='punto'){const q=o.q;if(q.id==='salir')return {titulo:q.n,fn:salir};return {titulo:q.op.length===1?q.op[0][0]:q.n,fn(){if(q.m)mirarA(...q.m);if(q.op.length===1)return haz(q.op[0][1])
   abrirRueda({titulo:q.n,detalle:nombreSala(D.M.nom,p.x,p.z,p.planta),opciones:q.op.map(([t,op])=>({texto:t,icono:{cocina:'olla',agua:'agua',mochila:'mano',aseo:'agua',museo:'ojo',horario:'reloj',conservacion:'ojo'}[op]??'mano',no:op==='cocina'&&!u.provisiones?'No quedan provisiones':null,fn:()=>haz(op)}))})}}}
  if(o.tipo==='cama')return {titulo:'Cama',fn:()=>abrirRueda({titulo:'Cama',opciones:[{texto:'Dormir',icono:'cama',fn:()=>sentarse('dormir',o.s)},{texto:'Cambiar de aspecto',icono:'persona',fn:aspecto},{texto:'Hacer la cama',icono:'mano',no:'Falta la animación',fn(){}}]})}
  const mesa=o.s.tipo==='silla'&&p.planta===0&&p.x<4.9,b=Object.keys(m.bolsa).find(k=>['Menú','Bocadillo','Pan'].includes(k)&&m.bolsa[k]>0)
  return {titulo:{sofa:'Sofá',butaca:'Butaca',oficina:'Silla del escritorio',taburete:'Taburete',banco:'Banco'}[o.s.tipo]??'Silla',fn:()=>abrirRueda({titulo:'Sentarse',detalle:nombreSala(D.M.nom,p.x,p.z,p.planta),opciones:[
   {texto:'Descansar',icono:'silla',fn:()=>sentarse('sofá',o.s)},D.l.uso==='casa'&&{texto:'Leer',icono:'ojo',fn:()=>sentarse('leer',o.s)},(mesa||o.s.tipo==='taburete')&&{texto:'Comer algo',icono:'olla',no:b?null:'No llevas comida: cocina una ración',fn(){m.bolsa[b]--;sentarse('comer',o.s)}},
   o.s.tipo==='oficina'&&{texto:'Trabajar',icono:'editar',pista:'Abre la agenda de la presidencia',fn:()=>panel.agenda()},D.l.uso==='casa'&&o.s.tipo==='sofa'&&{texto:'Ver la televisión',icono:'ojo',no:'Aún no hay programas',fn(){}}]})}
 }
}
