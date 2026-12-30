import {calzada} from '../cruce3611.mjs'
import {encuentro,vinculo} from '../relaciones3611.mjs'
import {empezar} from './vida.mjs'
export const opciones={saludar:['Saludar','saludar_mano',3],presentar:['Presentarme','llevarse_mano_pecho',9],hablar:['Conversar','conversar_b',13],preguntar:['Preguntar por su día','escuchar_a',7],invitar:['Invitar a pasar un rato','ven_aqui',8],adiós:['Despedirme','despedirse',1]}
export function tratar(u,n,id,t){
 const m=u.mundo,r=m.contactos[n.id]??={nombre:n.nombre,veces:0,reciente:{}}
 if(n.dentro||n.conductor||n.interlocutor||n.puerta!=null||n.a?.cruce||calzada(n.nodo??''))return 'Ahora estoy ocupado.'
 if(id==='presentar'&&r.presentado)return 'Ya nos conocemos, '+u.nombre+'.'
 if(t-(r.reciente[id]??-100)<8)return 'Dame un momento, por favor.'
 const v=u.relaciones[n.id]?.valor??0
 if(id==='invitar'){
  if(v<24)return 'Prefiero que nos conozcamos un poco más.'
  if(n.edad<18||n.puerta!=null||n.fase!=='viaje')return 'Ahora tengo que irme.'
  const error=empezar(u,'paseo',{persona:n.id});if(error)return error
 }
 const respuestas={saludar:r.veces?'¡Qué bien volver a verte, '+u.nombre+'!':'¡Hola! ¿Qué tal?',presentar:'Encantado de conocerte. Soy '+n.nombre+'.',hablar:v>=32?'Me alegro de que podamos vernos otra vez.':(n.preferencia?'Me gusta dedicar tiempo a '+n.preferencia.toLowerCase()+'.':'Hoy me apetecía salir a pasear.'),preguntar:'Hoy estoy de '+(n.estado||'paseo').toLowerCase()+'. '+(n.ocupacion||''),invitar:'¡Claro! Tengo un rato libre.',adiós:'¡Hasta pronto!'}
 if(id==='presentar')r.presentado=true
 r.veces++;r.reciente[id]=t;r.ultimo=id
 encuentro(u,n,t,opciones[id][2])
 if(n.fase==='viaje'&&n.puerta==null){n.espera=id==='adiós'?0:Math.max(n.espera||0,10);n.social=id!=='adiós';n.v=0;n.estado=n.social?'Conversando':'Paseo'}
 return respuestas[id]+' · '+vinculo(u,n)
}
