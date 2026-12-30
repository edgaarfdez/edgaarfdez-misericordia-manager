import {horarios,acceso} from './permisos.mjs'
// Acceso compartido por la crujía del lado de la sacristía. Distribución provisional.
export const museo={id:'casa-hermandad-museo',uso:'museo',horario:horarios.museo,
 zonas:{reserva:['presidente','conservación'],despacho:['presidente','directiva']}}
export function recorridoMuseo(plano,j,u){
 const motivo=acceso(museo,j,u)
 if(motivo)return {motivo}
 const {entrada,salas,salida}=plano
 if(!entrada||!salida||!salas?.length)return {motivo:'Faltan anclajes'}
 return {ruta:[entrada,...salas.filter(s=>!acceso(museo,j,u,s.zona)).map(s=>s.nodo),salida]}
}
// inventory es el único registro de piezas. La salida en curso tiene prioridad
// sobre el emplazamiento de reposo y conserva el progreso al recargar.
export function ubicacion(s,id){
 const pieza=s.inventory.find(p=>p.id===id)
 if(!pieza)return null
 const marcha=s.hermandad?.salida
 if(marcha&&(marcha.pasos.includes(id)||id==='cruz-guia'))return {lugar:'cortejo',salida:marcha.id,metros:marcha.metros}
 const t=s.hermandad?.traslado
 if(t?.id===id)return {lugar:'traslado',destino:t.destino,tiempo:t.tiempo}
 return {lugar:pieza.ubicacion??'sin asignar'}
}
export function trasladar(s,id,origen,destino){
 if(!['museo','atrio','capilla'].includes(destino)||['cortejo','traslado'].includes(origen)||ubicacion(s,id)?.lugar!==origen)return false
 const pieza=s.inventory.find(p=>p.id===id)
 if(!pieza)return false
 pieza.ubicacion=destino
 return true
}
export const entrada={...museo,nombre:'Museo · Casa de Hermandad',x:5.62,z:10.18,nx:0,nz:1,radio:2.55}
export const expositores=[['trono-ecce',-2.85,0],['trono-clemencia',2.85,0],['cruz-guia',0,-2.36]]
export function instalar(s){
 for(const [id] of expositores){
  const bien=s.inventory.find(a=>a.id===id)
  if(bien&&bien.ubicacion==null)bien.ubicacion='museo'
 }
}
const posiciones={museo:[5.62,10.18],atrio:[2.8,11.86],capilla:[0,10.15]}
export function ordenar(s,id,destino){
 const origen=ubicacion(s,id)?.lugar
 if(!expositores.some(([k])=>k===id)||!Object.hasOwn(posiciones,destino)||!Object.hasOwn(posiciones,origen)||origen===destino||s.hermandad.traslado||s.hermandad.salida||s.hermandad.convocada)return false
 const equipo=s.hermandad.socios.filter(a=>!a.ausente&&a.puesto===1).slice(0,id==='cruz-guia'?1:6).map(a=>a.id)
 if(equipo.length!==(id==='cruz-guia'?1:6))return false
 s.hermandad.traslado={id,origen,destino,equipo,tiempo:0}
 return true
}
export function trayecto(t){
 const a=posiciones[t.origen],b=posiciones[t.destino]
 const f=Math.min(1,Math.max(0,(t.tiempo-2)/12))
 return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f+.85*Math.sin(Math.PI*f),a:Math.atan2(b[0]-a[0],b[1]-a[1]+.85*Math.PI*Math.cos(Math.PI*f)),marcha:f>0&&f<1}
}
export function avanzarTraslado(s,dt){
 const h=s.hermandad,t=h.traslado
 if(!t)return
 const pieza=s.inventory.find(a=>a.id===t.id)
 if(!pieza||pieza.ubicacion!==t.origen||h.salida||h.convocada){delete h.traslado;return}
 t.tiempo+=dt
 if(t.tiempo>=16){pieza.ubicacion=t.destino;delete h.traslado;return true}
}
