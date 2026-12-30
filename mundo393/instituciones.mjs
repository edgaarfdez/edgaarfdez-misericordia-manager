import {encuentro,anotar} from '../relaciones3611.mjs'
import {ahora,gestionar37,actos,reserva} from '../hermandad37.mjs'
import {balance} from '../engine.mjs'
import {euros} from './negocios.mjs'
import {museo,ubicacion,ordenar,expositores} from './museo.mjs'
import {acceso} from './permisos.mjs'
// Parentescos ficticios. El vecino conserva su hogar, trabajo y agenda.
const reparto=[[2,'Madre'],[26,'Padre'],[3,'Hermana'],[24,'Hermano'],[12,'Abuelo'],[13,'Abuela'],[23,'Tía'],[29,'Primo']]
export function familiares(u,censo){
 const m=u.mundo,registro=m.familia??={},lista=[]
 for(const [id,parentesco] of reparto){
  const n=censo.find(n=>n.id===id)
  if(!n||!(n.edad>=18)||n.conductor)continue
  const ficha=registro[id]??={parentesco}
  m.contactos[id]??={nombre:n.nombre,veces:0,presentado:true,reciente:{}}
  lista.push({n,ficha})
 }
 return lista
}
export function llamar(u,n,t,j,visita=false){
 const f=u.mundo.familia?.[n.id]
 if(!f||n.edad<18||!n.hogar||n.conductor||j.hora<9||j.hora>=21||['laboral','estudio'].includes(n.dentro)||n.interlocutor||n.puerta!=null)return 'Ahora no puede atenderte.'
 if(t-(f.llamada??-100)<30)return 'Habéis hablado hace poco.'
 f.llamada=t
 encuentro(u,n,t,visita?5:3)
 u.mundo.contactos[n.id].veces++
 if(visita){
  u.mundo.invitacion={puerta:'c'+n.hogar,anfitrion:n.id,hasta:j.fecha.getTime()/60000+j.min+1440}
  return 'Te ha invitado a casa. La dirección está en Destinos durante 24 h.'
 }
 return n.nombre+' · '+(n.dentro==='casa'?'Estoy en casa.':n.estado)
}
export function instituciones({u,gente,reloj,estado,abrir,crear,boton,texto,noticia,cerrar,salir,planes,mochila}){
 const m=u.mundo
 familiares(u,gente.gente)
 function paso(j){
  const t=gente.reloj
  if(t<(m.proximaFamilia??0)||j.hora<10||j.hora>=20)return
  const disponibles=familiares(u,gente.gente).filter(({n})=>!n.interlocutor&&n.puerta==null&&(!n.dentro||n.dentro==='casa'))
  m.proximaFamilia=t+(disponibles.length?360:30)
  if(!disponibles.length)return
  const {n,ficha}=disponibles[Math.floor(t/360)%disponibles.length]
  ficha.mensaje=t
  anotar(u,t,ficha.parentesco+' · '+n.nombre+' te ha llamado.')
 }
 function familia(){
  abrir('Familia')
  for(const {n,ficha} of familiares(u,gente.gente)){
   crear('h3',ficha.parentesco+' · '+n.nombre)
   texto(n.edad+' años · '+n.estado+' · Afinidad '+(u.relaciones[n.id]?.valor??0))
   if(ficha.mensaje!=null&&ficha.mensaje>(ficha.llamada??-1))texto('Llamada perdida')
   if(m.interior==='c'+u.hogar&&n.dentro==='visita'&&n.acceso===u.hogar){
    boton('Compartir comida · 1 provisión',()=>{
     if(n.dentro!=='visita'||n.acceso!==u.hogar||!u.provisiones||m.actividad||gente.reloj-(ficha.comida??-200)<120)return noticia('No podéis comer ahora.')
     ficha.comida=gente.reloj;u.provisiones--;encuentro(u,n,gente.reloj,12);cerrar();noticia('Comida familiar con '+n.nombre)
    })
    continue
   }
   for(const visita of [false,true])boton(visita?'Pedir invitación familiar':'Llamar a '+n.nombre.split(' ')[0],()=>{
    const r=llamar(u,n,gente.reloj,reloj(),visita);cerrar();noticia(r)
   })
   if(m.interior==='c'+u.hogar)boton('Invitar a casa',()=>{
    const h=reloj().hora
    if(u.invitado||h<9||h>=21||!gente.invitar(n,u.hogar))return noticia('Ahora no puede venir.')
    u.invitado=n.id;cerrar();noticia('De camino · '+n.nombre)
   })
  }
 }
 function personal(){
  abrir('Despacho personal')
  texto('Saldo doméstico · '+euros(m.dinero)+' · '+u.provisiones+' provisiones')
  boton('Familia',familia);boton('Agenda',planes);boton('Comer en la mesa',mochila)
  boton('Ahorrar 5 €',()=>{if(m.dinero<500)return noticia('Saldo insuficiente');m.dinero-=500;m.ahorro=(m.ahorro||0)+500;personal()})
  if(m.ahorro)boton('Recuperar ahorros · '+euros(m.ahorro),()=>{m.dinero+=m.ahorro;m.ahorro=0;personal()})
 }
 function despacho(zona){
  if(acceso(museo,reloj(),u,zona))return noticia('Zona restringida')
  const s=estado()
  abrir(zona==='reserva'?'Reserva · Conservación':'Despacho de Presidencia')
  texto('Fondos disponibles · '+euros(balance(s)-reserva(s)))
  const tipo=zona==='reserva'?'conservacion':'reunion'
  boton(actos[tipo][0]+' en 2 h · '+euros(actos[tipo][2]),()=>{
   try{
    const siguiente=gestionar37(s,{op:'cita',tipo,fecha:Math.ceil(ahora(s))+120})
    s.hermandad=siguiente.hermandad;s.nextId=siguiente.nextId
    despacho(zona)
   }catch{noticia('Revisa la agenda, el equipo y los fondos disponibles.')}
  })
  for(const a of s.hermandad.citas.filter(a=>!a.fin))texto((actos[a.tipo]?.[0]||a.tipo)+' · en '+Math.ceil(a.fecha-ahora(s))+' min · '+a.equipo.length+' convocados')
  boton('Agenda',planes);boton('Patrimonio',()=>exposicion())
 }
 function exposicion(id){
  if(id==='despacho'||id==='reserva')return despacho(id)
  const s=estado()
  abrir(id&&id!=='recepcion'?'Cartela':'Casa de Hermandad')
  if(!id||id==='recepcion')texto('Recepción · Exposición permanente · 10–19 h. Presidencia 24 h. Despacho al fondo a la izquierda y reserva a la derecha.')
  for(const [k] of expositores){
   const a=s.inventory.find(a=>a.id===k)
   if(!a||id&&id!=='recepcion'&&id!==k)continue
   const p=ubicacion(s,k)
   crear('h3',a.name);texto('Conservación '+a.condition+' % · '+p.lugar+(p.destino?' hacia '+p.destino:''))
   if(acceso(museo,reloj(),u,'despacho')||s.hermandad.traslado)continue
   for(const sitio of ['museo','atrio','capilla'])if(p.lugar!==sitio)boton('Trasladar a '+sitio,()=>{
    if(!ordenar(s,k,sitio))return noticia('Comprueba los portadores disponibles y la convocatoria.')
    cerrar();salir();noticia('Traslado en curso · '+a.name)
   })
  }
 }
 return {familia,personal,exposicion,paso}
}
