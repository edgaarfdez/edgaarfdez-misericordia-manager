import {horarios,acceso} from './permisos.mjs'
// Contrato lógico. No registrar en destinos hasta contar con anclajes de la Casa de Hermandad.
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
 return {lugar:pieza.ubicacion??'sin asignar'}
}
export function trasladar(s,id,origen,destino){
 if(!['museo','atrio','capilla'].includes(destino)||origen==='cortejo'||ubicacion(s,id)?.lugar!==origen)return false
 const pieza=s.inventory.find(p=>p.id===id)
 if(!pieza)return false
 pieza.ubicacion=destino
 return true
}
