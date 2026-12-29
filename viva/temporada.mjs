// Reglas de equilibrio ficticias. Importes enteros en céntimos.
import {balance} from '../engine.mjs'
import {ahora,reserva} from '../hermandad37.mjs'
import {avanzar,dias} from '../ciudad34.mjs'

const exigir=(v,t='Operación no disponible')=>{if(!v)throw Error(t)}
const nivel=x=>Math.max(0,Math.min(100,x))
export const fondos=s=>balance(s)-reserva(s)
export const indicePrecio=s=>Math.min(180,100+(s.year-2027)*3+Math.floor((s.week-1)/13))
export const bienes={
 imagen:['Imágenes · custodia',85000],corona:['Coronas',32000],bordado:['Bordados',22000],
 ropa:['Túnicas',16000],enseres:['Enseres',11000],cirios:['Cirios',2500],flores:['Flores',5200],
 capilla:['Capilla',95000],almacen:['Almacén',44000],equipo:['Equipamiento',18000]
}
export const talleres=[['Obradoiro do Norte',1,32],['Taller Sete',.75,20],['Taller do Porto',1.45,55]]
export const estadoBien=(s,id)=>s.hermandad.bienes?.[id]??90
export const tarifa=(s,id,k)=>Math.round(bienes[id][1]*talleres[k][1]*indicePrecio(s)/100*(s.hermandad.pacto?.year===s.year&&s.hermandad.pacto.k===k?.87:1))
export const tunicas=s=>Math.floor((64+(s.hermandad.compras||0)*8+s.inventory.filter(a=>a.name.startsWith('Túnica')).length)*estadoBien(s,'ropa')/100)
export const compromiso=a=>nivel(Math.round(a.animo*.65+Math.min(30,a.actos*2)+a.id%18))
export const gustos=['culto','ensayo','social','cultura','curso']
export function validarTemporada(s){
 const m=s.hermandad
 exigir(Number.isSafeInteger(m.fondo??0)&&(m.fondo??0)>=0&&fondos(s)>=0)
 exigir(Number.isInteger(m.compras??0)&&(m.compras??0)>=0)
 exigir(Number.isInteger(m.reputacion??50)&&nivel(m.reputacion??50)===(m.reputacion??50))
 for(const [id,n] of Object.entries(m.bienes??{}))exigir(Object.hasOwn(bienes,id)&&Number.isInteger(n)&&nivel(n)===n)
 for(const a of m.socios)exigir(Number.isInteger(a.ensayos??0)&&(a.ensayos??0)>=0&&Number.isSafeInteger(a.debe??0)&&(a.debe??0)>=0)
}
export function temporada(prev,c){
 const s=structuredClone(prev),m=s.hermandad,a=m.socios.find(a=>a.id===c.id)
 const mover=(amount,category)=>{
  exigir(Number.isSafeInteger(amount)&&amount!==0&&amount+fondos(s)>=0,'No hay caja libre suficiente')
  s.ledger.push({id:'viva'+s.nextId++,year:s.year,week:s.week,amount,category})
 }
 let texto=''
 switch(c.op){
  case 'ausencia':
   exigir(a);a.ausente=!a.ausente
   if(a.ausente&&m.plan?.equipo.includes(a.id))m.plan=null
   texto=a.nombre+(a.ausente?' · ausencia registrada':' · disponible');break
  case 'aplazar':
   exigir(a&&s.week<=4&&!a.aplazar&&!a.debe)
   a.aplazar=s.year;texto='Recibo aplazado · '+a.nombre;break
  case 'cobrar':
   exigir(a?.debe>0);mover(a.debe,'recibos');a.debe=0;a.pago=s.year-(s.week<=4?1:0)
   texto='Regularización · '+a.nombre;break
  case 'fondo':
   exigir(Number.isSafeInteger(c.valor)&&c.valor>=0&&c.valor<=fondos(s)+(m.fondo||0))
   m.fondo=c.valor;texto='Reserva de tesorería actualizada';break
  case 'donacion':{
   exigir(m.campana!==s.year*100+s.week,'Ya has organizado una colecta esta semana')
   m.campana=s.year*100+s.week
   const total=50*Math.round((m.reputacion??50)*.6+s.satisfaction*.4)+100*m.citas.filter(x=>x.fin&&x.tipo==='social').length
   exigir(total>0);mover(total,'donaciones');texto='Colecta · '+total/100+' €';break
  }
  case 'subvencion':
   exigir(m.ayuda!==s.year&&m.acuerdos.some(x=>x.year===s.year&&x.aprobado)&&m.citas.some(x=>x.tipo==='social'&&x.fin&&new Date(x.fecha*60000).getUTCFullYear()===s.year),'Necesitas cuentas aprobadas y un acto solidario celebrado este año')
   m.ayuda=s.year;mover(45000,'subvenciones');texto='Subvención simulada concedida · 450 €';break
  case 'negociar':
   exigir([0,1,2].includes(c.k)&&m.pacto?.year!==s.year)
   exigir((m.reputacion??50)>=45,'El proveedor pide reputación 45')
   mover(-3000,'administracion');m.pacto={k:c.k,year:s.year};texto='Contrato anual · 13 % de descuento';break
  case 'taller':{
   exigir(Object.hasOwn(bienes,c.id)&&[0,1,2].includes(c.k)&&estadoBien(s,c.id)<100)
   mover(-tarifa(s,c.id,c.k),'conservacion')
   ;(m.bienes??={})[c.id]=nivel(estadoBien(s,c.id)+talleres[c.k][2])
   texto='Intervención · '+bienes[c.id][0];break
  }
  case 'comprar':
   exigir((m.compras??0)<8,'Almacén completo')
   mover(-34000,'compra-bien');m.compras=(m.compras??0)+1;texto='Ocho túnicas recibidas';break
  case 'seguro':
   exigir(m.poliza!==s.year);mover(-22000,'seguros');m.poliza=s.year;texto='Cobertura adicional de lluvia y averías';break
  case 'preparar':{
   const cita=m.citas.find(x=>x.id===c.id&&!x.fin&&!x.pedido&&!x.lista)
   exigir(cita);exigir(cita.equipo.length>0,'Sin asistentes disponibles')
   cita.lista=true;texto='Personal y material confirmados';break
  }
  case 'acudir':{
   const cita=m.citas.find(x=>x.id===c.id&&!x.fin&&!x.pedido)
   exigir(cita&&cita.fecha-ahora(s)+s.ciudad.min<dias(s)*1440,'Avanza hasta la semana de la cita')
   const vel=s.ciudad.vel;s.ciudad.vel=1
   avanzar(s,Math.max(0,cita.fecha-12-ahora(s)))
   s.ciudad.vel=vel||1;texto='Convocatoria en curso · '+cita.lugar;break
  }
  case 'eleccion':{
   exigir(a&&!a.ausente&&m.eleccion?.year!==s.year)
   const votos=m.socios.filter(q=>(q.id*31+a.id*17)%100<(compromiso(a)+s.satisfaction+(m.reputacion??50))/3).length
   const elegido=votos>s.members/2
   m.eleccion={id:a.id,year:s.year,votos,elegido}
   if(elegido)m.responsables.Procesiones=a.id
   s.satisfaction=nivel(s.satisfaction+(elegido?2:-2))
   texto='Elección de responsable de Procesiones · '+votos+' votos · '+(elegido?'elegido':'rechazado');break
  }
  default:throw Error('Operación desconocida')
 }
 m.avisos.unshift({id:s.nextId++,tipo:'Dirección',texto,fecha:ahora(s),leido:false})
 s.revision++;s.log.push({...c,year:s.year,week:s.week})
 return s
}
