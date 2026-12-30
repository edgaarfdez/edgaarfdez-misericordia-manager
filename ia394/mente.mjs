// Planificación pura. Metros, minutos del reloj de la ciudad y céntimos ficticios.
const limite=(x,a,b)=>Math.max(a,Math.min(x,b))
const azar=(id,k)=>((Math.imul(id+17,2654435761) ^ Math.imul(k+13,2246822519))>>>0)/4294967296
export const precio={mercado:390,terraza:165}
export function iniciarMente(n,t){
 if(n.ia)return n.ia
 return n.ia={v:1,saldo:650+Math.floor(azar(n.id,1)*3300),paciencia:azar(n.id,2),
  organizacion:azar(n.id,3),actividad:azar(n.id,4),lugares:[],revisar:t+azar(n.id,5)*4,
  motivo:'Itinerario inicial',prioridad:0,ultimoHogar:t}
}
export function experiencia(n,id,valor,t){
 const lista=n.ia.lugares,i=lista.findIndex(m=>m.id===id)
 const previa=i<0?0:lista.splice(i,1)[0].valor
 lista.push({id,t,valor:limite(previa*.5+valor,-50,24)})
 if(lista.length>6)lista.shift()
}
export function recuerdo(n,id,t){
 const m=n.ia.lugares.find(m=>m.id===id)
 if(!m)return 0
 const peso=1-(t-m.t)/(m.valor<0?210:2880)
 return peso>0?m.valor*peso:0
}
export function valorar(n,j,t,opciones){
 const a=n.necesidades,m=n.ia
 const hambre=100-a.Saciedad,cansancio=100-Math.min(a.Energía,a.Comodidad)
 const social=(100-a.Social)*(n.rasgo==='Sociable'?1.25:n.rasgo==='Reservado'?.72:1)
 const ocio=100-a.Diversión,dia=j.fecha?.getUTCDate()??0
 let ganador=null,prioridad=29+azar(n.id,dia)*13
 for(const o of opciones){
  const k=o.tipo,precioLocal=precio[k]??0
  if(o.lleno||!o.disponible||precioLocal>m.saldo)continue
  const eta=o.d/Math.max(.5,n.ritmo)
  if(eta+3>=o.cierre-j.min||eta>260||k===n.ultimo&&k!=='casa')continue
  let v=0,motivo
  switch(k){
   case 'banco':v=cansancio*.81+ocio*.18;motivo='Descansar en los jardines';break
   case 'terraza':v=hambre*.39+social*.51+ocio*.26;motivo='Tomar algo en la plaza';break
   case 'mercado':v=hambre*.94+8;motivo='Comprar comida antes del cierre';break
   case 'plaza':v=ocio*.42+social*.52;motivo='Encontrarse con gente';break
   case 'jardin':v=ocio*.67+20*m.actividad;motivo='Salir a caminar';break
   case 'casa':v=Math.max(100-a.Higiene,cansancio,hambre)*.8-12+j.lluvia*39;motivo=j.lluvia>.5?'Resguardarse de la lluvia':'Recuperarse en casa';break
   default:v=ocio*.32+social*.25+cansancio*.35+(n.rol==='cofrade'?16:0);motivo='Visita al templo'
  }
  if(o.exterior)v-=j.lluvia*68
  v+=recuerdo(n,o.id,t)-eta*(.1+.055*m.organizacion)-o.cola*(20-13*m.paciencia)
  if(precioLocal)v-=10*precioLocal/m.saldo
  if(o.amigo){v+=23;motivo='Coincidir con '+o.amigo.nombre.split(' ')[0]}
  if(o.favorito)v+=12
  if(j.festivo&&o.exterior)v+=7
  if(v>prioridad){prioridad=v;ganador={...o,motivo,prioridad:Math.round(v)}}
 }
 return ganador
}
export function intencion(n,motivo,prioridad){
 n.ia.motivo=motivo;n.ia.prioridad=prioridad
}
export function pagar(n,tipo){
 const coste=precio[tipo]??0
 if(coste>n.ia.saldo)return false
 n.ia.saldo-=coste
 return true
}
export function enlace(a,b,t,duracion){
 const fin=t+duracion
 for(const [u,v] of [[a,b],[b,a]]){
  u.interlocutor=v.id;u.finCharla=fin;u.inicioCharla=t;u.social=true
  u.habla=u.id<v.id;u.v=0;u.control=null;u.estado='Saludando'
 }
}
export function conversar(n,b,t,interrumpir=false){
 const juntos=b&&b.interlocutor===n.id
 const valido=u=>Number.isFinite(u.inicioCharla)&&Number.isFinite(u.finCharla)&&
  u.inicioCharla<=t&&t<u.finCharla&&t-u.inicioCharla<30
 if(!juntos||interrumpir||!valido(n)||!valido(b)){
  for(const u of juntos?[n,b]:[n]){
   u.social=false;u.habla=null;u.interlocutor=null
   u.finCharla=null;u.inicioCharla=null
   if(!u.sentado)u.espera=0
   u.estado=u.sentado?'Descanso':'En camino'
  }
  return false
 }
 const dt=t-n.inicioCharla
 n.habla=(Math.floor(dt/2.1)%2===0)===(n.id<b.id)
 n.estado=dt<.65?'Saludando':n.finCharla-t<.7?'Despidiéndose':n.habla?'Conversando':'Escuchando'
 return true
}
export function nivel(n,foco,seguido){
 if(n.dentro&&!n.interior)return 4
 if(n.id===seguido||n.social||n.incidencia||n.puerta!=null||n.conductor)return 1
 if(!foco)return 2
 const dx=n.a.punto.x-foco.x,dz=n.a.punto.z-foco.z,d=dx*dx+dz*dz
 return d<35*35?1:d<125*125?2:3
}
