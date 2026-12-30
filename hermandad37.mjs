// Reglas de carrera. Importes en céntimos, sin datos ni estatutos reales.
import {balance,CATALOG} from './engine.mjs'
export const actos={
 misa:['Misa','Capilla',4000,40,'cultos'],reunion:['Reunión de trabajo','Casa',1500,12,'administracion'],
 cultura:['Acto cultural','Casa',12500,42,'comunicacion'],conservacion:['Preparación de patrimonio','Sacristía',6000,14,'conservacion'],
 captacion:['Captación','Casa',7800,26,'comunicacion'],fiesta:['Celebración','Local',15000,48,'grupo-joven'],
 extra:['Acto extraordinario','Local',19000,60,'imprevistos'],
 culto:['Culto','Sacristía',4500,48,'cultos'],ensayo:['Ensayo','Local',2500,64,'procesiones'],
 curso:['Formación','Casa',3500,30,'grupo-joven'],social:['Acción social','Casa',8500,36,'accion-social'],
 convivencia:['Convivencia','Casa',6000,40,'comunicacion']}
export const areas=['Presidencia','Secretaría','Tesorería','Patrimonio','Cultos','Procesiones','Formación','Comunicación','Acción social','Logística']
export const puestos=['Apoyo','Portadores','Insignias','Cirios','Música']
const nombres='Alba Antón Lara Iago Sabela Lois Uxía Brais Celia Xoán Marta Xurxo María Xiana Ana'.split(' ')
const apellidos='Paz Soto Varela Castro Díaz Novo Andrade Souto Pardo Pena Rei Rois Mariño Ramos Vila Freire'.split(' ')
const exigir=b=>{if(!b)throw Error('gestión')}
const limitar=n=>Math.min(100,Math.max(0,n))
export const ahora=s=>Date.UTC(s.year,0,1+7*(s.week-1))/60000+s.ciudad.min
export const reserva=s=>(s.hermandad.fondo??0)+(s.hermandad.convocada?.importe??0)+s.hermandad.citas.reduce((n,a)=>n+(a.fin?0:a.coste),0)
export const proximaCuota=(s,a)=>a.pago===s.year||s.collections.includes(s.year)?s.year+1:s.year
function alta(s){
 const m=s.hermandad,id=++m.serie
 m.socios.push({id,desde:s.year,edad:18+id*17%60,nombre:nombres[id%15]+' '+apellidos[Math.floor(id/15)%16]+' '+apellidos[Math.floor(id/240)%16],
  puesto:id%5,animo:s.satisfaction,turno:id%3,actos:0,pago:0})
}
export function migrar37(s){
 if(!('hermandad' in s)){
  exigir(s.members<=100000)
  s.hermandad={v:1,serie:0,socios:[],bajas:[],citas:[],avisos:[],acuerdos:[],responsables:{},relaciones:{Parroquia:50,Asociaciones:50,Colaboradores:50},plan:null}
  for(let i=0;i<s.members;i++)alta(s)
  for(const a of s.hermandad.socios)a.pago=s.collections.at(-1)||0
 }
 const m=s.hermandad
 exigir(m?.v===1&&m.socios.length===s.members&&Number.isSafeInteger(m.serie)&&new Set(m.socios.map(a=>a.id)).size===s.members)
 for(const a of m.socios)exigir(Number.isInteger(a.id)&&a.id>0&&a.id<=m.serie&&typeof a.nombre==='string'&&Number.isInteger(a.puesto)&&a.puesto>=0&&a.puesto<puestos.length&&Number.isInteger(a.actos)&&a.actos>=0&&a.animo>=0&&a.animo<=100)
 exigir(Array.isArray(m.avisos)&&Array.isArray(m.acuerdos)&&Array.isArray(m.bajas)&&m.relaciones&&m.responsables)
 exigir(Array.isArray(m.citas)&&new Set(m.citas.map(a=>a.id)).size===m.citas.length)
 for(const a of m.citas)exigir(Number.isSafeInteger(a.coste)&&a.coste>0&&Number.isFinite(a.fecha)&&Array.isArray(a.equipo)&&
  (Object.hasOwn(actos,a.tipo)||CATALOG.some(b=>b.id===a.tipo))&&typeof a.fin==='boolean')
 const ids=new Set(m.socios.map(a=>a.id))
 if(m.traslado){
  const t=m.traslado,lugares=['capilla','atrio','museo']
  exigir(['trono-ecce','trono-clemencia','cruz-guia'].includes(t.id)&&s.inventory.some(a=>a.id===t.id&&a.ubicacion===t.origen))
  exigir(lugares.includes(t.origen)&&lugares.includes(t.destino)&&t.origen!==t.destino&&Number.isFinite(t.tiempo)&&t.tiempo>=0&&t.tiempo<16)
  exigir(Array.isArray(t.equipo)&&t.equipo.length===(t.id==='cruz-guia'?1:6)&&new Set(t.equipo).size===t.equipo.length&&t.equipo.every(id=>ids.has(id)))
 }
 for(const a of m.bajas){exigir(Number.isInteger(a.id)&&!ids.has(a.id));ids.add(a.id)}
 for(const a of m.citas){
  const bien=CATALOG.find(b=>b.id===a.tipo)
  exigir(a.pedido===!!bien&&a.coste===(bien?bien.price:actos[a.tipo][2])&&Number.isSafeInteger(a.id)&&a.id<s.nextId&&a.id>0)
  exigir(new Set(a.equipo).size===a.equipo.length&&a.equipo.every(id=>ids.has(id)))
  const movimiento=s.ledger.find(b=>b.id==='cita'+a.id)
  exigir(a.fin?movimiento?.amount===-a.coste:!movimiento)
  if(bien)exigir(a.fin===s.inventory.some(b=>b.id==='pedido'+a.id))
 }
 if(m.plan)exigir(Array.isArray(m.plan.equipo)&&m.plan.equipo.every(i=>ids.has(i))&&s.inventory.some(a=>a.id===m.plan.trono))
 if(m.plan&&m.plan.year<s.year){
  m.plan=null
  aviso(s,'Procesiones','Turno finalizado al cerrar el año. Reserva un turno para el nuevo ejercicio.')
 }
 if(m.plan&&m.plan.equipo.some(i=>!m.socios.some(a=>a.id===i&&a.puesto===1))){
  m.plan=null
  aviso(s,'Procesiones','Turno cancelado: hay portadores que ya no están disponibles')
 }
 exigir(reserva(s)<=balance(s)&&s.inventory.length+m.citas.filter(a=>a.pedido&&!a.fin).length<=24)
}
export function vincular(s,gente){
 const m=s.hermandad
 for(const n of gente){
  if(n.rol!=='cofrade'||n.edad<18||m.socios.some(a=>a.vecino===n.id)||m.bajas.some(a=>a.vecino===n.id))continue
  const a=m.socios.find(a=>!a.vecino&&a.desde===2027&&!a.actos&&a.id<=600)
  if(a)Object.assign(a,{vecino:n.id,nombre:n.nombre,edad:n.edad})
 }
}
export function convocatoria(s){
 const m=s.hermandad,hoy=ahora(s)
 const acto=m.citas.find(a=>['culto','misa'].includes(a.tipo)&&!a.fin&&a.fecha-hoy<90)
 if(!acto)return
 return {id:acto.id,grupo:new Set(m.socios.filter(a=>a.vecino&&acto.equipo.includes(a.id)).map(a=>a.vecino))}
}
export function conciliar(s,prev){
 const m=s.hermandad
 if(m.plan&&m.plan.year<s.year){
  m.plan=null
  aviso(s,'Procesiones','Turno finalizado al cerrar el año. Reserva un turno para el nuevo ejercicio.')
 }
 if(s.week!==prev.week){
  if(m.convocada&&m.convocada.plan.fecha<Date.UTC(s.year,0,1+7*(s.week-1))/60000){
   m.convocada=null;s.satisfaction=limitar(s.satisfaction-2)
   aviso(s,'Procesiones','Se perdió la convocatoria · reserva devuelta y satisfacción −2')
  }
  const variacion=balance(s)-balance(prev)
  aviso(s,'Economía','S'+prev.week+' · '+(variacion/100).toFixed(2)+' € · '+(s.arrears/100).toFixed(2)+' € pendientes')
 }
 if(s.collections.length>prev.collections.length)for(const a of m.socios){
  if(a.aplazar===prev.year){a.debe=prev.fee;delete a.aplazar}else a.pago=prev.year
 }
 if(s.year!==prev.year){
  for(const a of m.socios)a.edad++
  for(const id of Object.keys(m.bienes||{}))m.bienes[id]=limitar(m.bienes[id]-5)
 }
 while(m.socios.length<s.members)alta(s)
 while(m.socios.length>s.members){
  const a=m.socios.reduce((a,b)=>a.animo<b.animo?a:b)
  baja(s,a)
 }
}
function baja(s,a){
 const m=s.hermandad
 cancelarPlan(s,a.id)
 for(const cita of m.citas)if(!cita.fin&&cita.responsable===a.id)cita.responsable='Presidencia'
 m.socios.splice(m.socios.indexOf(a),1)
 m.bajas.push({...a,salida:s.year})
 for(const k of Object.keys(m.responsables))if(m.responsables[k]===a.id)delete m.responsables[k]
}
function cancelarPlan(s,id){
 if(s.hermandad.plan?.equipo.includes(id)){
  s.hermandad.plan=null
  aviso(s,'Procesiones','Turno cancelado: hay portadores que ya no están disponibles')
 }
}
function aviso(s,tipo,texto){
 s.hermandad.avisos.unshift({id:s.nextId++,tipo,texto,fecha:ahora(s),leido:false})
}
export function procesar37(s){
 const m=s.hermandad
 if(!m)return
 const hoy=ahora(s)
 for(const a of m.citas){
  if(a.fin||a.fecha>hoy)continue
  a.fin=true
  s.ledger.push({id:'cita'+a.id,year:s.year,week:s.week,amount:-a.coste,category:a.pedido?'compra-bien':actos[a.tipo][4]})
  if(a.pedido){
   const b=CATALOG.find(b=>b.id===a.tipo)
   s.inventory.push({id:'pedido'+a.id,name:b.name,protected:false,condition:100,lugar:'Sacristía'})
   aviso(s,'Patrimonio','Entrega · '+b.name.split(' / ')[0])
  }else{
   const asistentes=m.socios.filter(b=>!b.ausente&&a.equipo.includes(b.id))
   if(a.tipo==='ensayo')for(const b of asistentes)b.ensayos=(b.ensayos||0)+1
   if(a.lista&&asistentes.length){
    m.reputacion=limitar((m.reputacion??50)+1)
    if(a.tipo==='captacion'){alta(s);s.members++;s.peak=Math.max(s.peak,s.members)}
    if(a.tipo==='conservacion')for(const bien of s.inventory.slice(0,3))bien.condition=limitar(bien.condition+3)
    if(a.tipo==='social'&&m.reputacion>=52){
     s.ledger.push({id:'apoyo'+a.id,amount:5500,week:s.week,year:s.year,category:'donaciones'})
     aviso(s,'Economía','Donación de colaboradores · 55 €')
    }
   }
   for(let i=0;i<asistentes.length;i++){
    const b=asistentes[i],otro=asistentes[(i+1)%asistentes.length]
    if(otro!==b){b.contacto=otro.id;b.afinidad=limitar((b.afinidad||0)+5)}
   }
   for(const b of asistentes){b.actos++;b.animo=limitar(b.animo+(a.lista?5:3))}
   a.asistencia=asistentes.length
   const exito=a.asistencia>=Math.ceil(actos[a.tipo][3]/2)
   s.satisfaction=limitar(s.satisfaction+(exito?2:-1))
   s.xp+=exito?(a.lista?18:12):2;s.level=Math.min(100,1+Math.floor(s.xp/100))
   const k=a.tipo==='culto'?'Parroquia':a.tipo==='social'?'Asociaciones':'Colaboradores'
   m.relaciones[k]=limitar(m.relaciones[k]+(exito?3:-1))
   aviso(s,'Agenda',actos[a.tipo][0]+' · '+a.asistencia+' asistentes · '+k+(exito?' +3':' −1'))
  }
 }
}
export function gestionar37(prev,c){
 const s=structuredClone(prev),m=s.hermandad
 const socio=m.socios.find(a=>a.id===c.id)
 const disponible=balance(s)-reserva(s)
 switch(c.op){
  case 'alta':alta(s);s.members++;s.peak=Math.max(s.peak,s.members);break
  case 'baja':exigir(socio&&s.members>1);baja(s,socio);s.members--;break
  case 'cargo':exigir(socio&&areas.includes(c.area));m.responsables[c.area]=socio.id;break
  case 'puesto':exigir(socio&&Number.isInteger(c.puesto)&&c.puesto>=0&&c.puesto<puestos.length);if(c.puesto!==1)cancelarPlan(s,socio.id);socio.puesto=c.puesto;break
  case 'leer':for(const a of m.avisos)a.leido=true;break
  case 'cita':{
   const b=CATALOG.find(b=>b.id===c.tipo),a=actos[c.tipo]
   exigir((b||Object.hasOwn(actos,c.tipo))&&!s.arrears)
   const coste=b?b.price:a[2]
   exigir(coste<=disponible)
   const fecha=b?Math.ceil(ahora(s))+1440*(b.id==='robe'?7:2):c.fecha
   exigir(Number.isSafeInteger(fecha)&&fecha>ahora(s)&&fecha-ahora(s)<=366*1440)
   const lugar=b?'Sacristía':a[1]
   exigir(b||!m.citas.some(q=>!q.pedido&&q.lugar===lugar&&Math.abs(q.fecha-fecha)<90))
   exigir(b||!m.convocada||Math.abs(m.convocada.plan.fecha-fecha)>=90)
   const equipo=b?[]:m.socios.filter(q=>!q.ausente&&q.turno!==Math.floor(fecha/1440)%3&&!m.citas.some(v=>Math.abs(v.fecha-fecha)<90&&v.equipo.includes(q.id)))
    .sort((a,b)=>(c.tipo==='ensayo'?Number(b.puesto===1)-Number(a.puesto===1):0)||a.actos-b.actos||b.animo-a.animo).slice(0,a[3]).map(q=>q.id)
   exigir(b||equipo.length>0)
   const area=b?'Logística':({culto:'Cultos',ensayo:'Procesiones',curso:'Formación',social:'Acción social',convivencia:'Comunicación',misa:'Cultos',conservacion:'Patrimonio',reunion:'Presidencia',cultura:'Comunicación',captacion:'Secretaría',fiesta:'Logística',extra:'Logística'})[c.tipo]
   m.citas.push({id:s.nextId++,tipo:c.tipo,pedido:!!b,lugar,fecha,equipo,coste,fin:false,responsable:m.responsables[area]||'Presidencia'})
   aviso(s,b?'Patrimonio':'Agenda',(b?'Encargo · '+b.name.split(' / ')[0]:a[0])+' · '+lugar)
   break
  }
  case 'asamblea':{
   exigir(!m.acuerdos.some(a=>a.year===s.year))
   const total=Object.values(s.budget).reduce((a,b)=>a+b,0)
   const fondos=disponible+(s.week<=4?s.members*s.fee:0)-s.arrears
   const votos=m.socios.filter(a=>(s.satisfaction+a.animo)/2+(fondos>=total?10:-25)+a.actos>=50).length
   const aprobado=votos>s.members/2
   m.acuerdos.push({year:s.year,total,votos,censo:s.members,aprobado,cuentas:balance(s),presupuesto:{...s.budget}})
   s.satisfaction=limitar(s.satisfaction+(aprobado?2:-3))
   aviso(s,'Gobierno','Asamblea · '+votos+' / '+s.members+(aprobado?' · aprobado':' · rechazado'))
   break
  }
  case 'plan':{
   exigir(Number.isInteger(c.hora)&&c.hora>=0&&c.hora<24&&Number.isInteger(c.numero)&&c.numero>0)
   const equipo=m.socios.filter(q=>q.puesto===1).slice(0,c.numero).map(a=>a.id)
   exigir(equipo.length===c.numero&&s.inventory.some(a=>a.id===c.trono&&a.id.startsWith('trono-')))
   m.plan={year:s.year,hora:c.hora,equipo,trono:c.trono}
   aviso(s,'Procesiones','Turno · '+equipo.length+' portadores')
   break
  }
  default:throw Error('operación')
 }
 s.revision++;s.log.push({...c,week:s.week,year:s.year})
 return s
}

