// Horas de juego. El 0 identifica al protagonista de las partidas antiguas.
export const horarios={casa:[0,24],privado:[0,24],capilla:[8,21],museo:[10,19],colegio:[8,18],oficina:[8,17],estación:[6,23],cine:[12,24],farmacia:[8,22],restaurante:[12,24],bar:[9,24],café:[7,22],panadería:[6,20],súper:[8,22],tienda:[9,21]}
// El presidente puede cambiar el horario público del museo; él entra siempre.
export const horarioMuseo=u=>{const m=u?.mundo?.museo45??{};return m.cerrado?[0,0]:[m.abre??10,m.cierra??19]}
export const rol=u=>u.rol??(u.id===0?'presidente':'visitante')
export function acceso(l,j,u={},zona=null){
 const cargo=rol(u)
 if(zona&&(!l.zonas?.[zona]||!l.zonas[zona].includes(cargo)))return 'Zona restringida'
 if(['capilla','museo'].includes(l.uso)&&cargo==='presidente')return ''
 if(l.uso==='privado'||l.uso==='casa'){
  if(u.hogar!=null&&l.id==='c'+u.hogar||u.id!=null&&l.residentes?.includes(u.id))return ''
  const i=u.mundo?.invitacion
  if(i&&i.puerta===l.id&&l.residentes?.includes(i.anfitrion)&&instante(j)<i.hasta)return ''
  return 'Sin invitación'
 }
 const h=l.uso==='museo'?horarioMuseo(u):l.horario??horarios[l.uso]
 if(!h)return 'Sin acceso'
 const [a,b]=h
 if(!(j.hora>=a&&j.hora<b))return 'Cerrado · '+a+'–'+b+' h'
 if(l.uso==='colegio'&&!u.mundo?.permiso)return 'Falta matrícula'
 return ''
}
const instante=j=>j.fecha?.getTime()/60000+j.min
export function solicitarVisita(u,n,j){
 if(!n.hogar||n.edad<18||(n.dentro&&n.dentro!=='casa')||n.conductor||n.interlocutor||n.puerta!=null||!(u.relaciones[n.id]?.valor>=32))return 'Ahora no puedo invitarte.'
 const hasta=instante(j)+1440
 if(!Number.isFinite(hasta))return 'Fecha no disponible'
 u.mundo.invitacion={puerta:'c'+n.hogar,anfitrion:n.id,hasta}
 return ''
}
