// Registro patrimonial: una ficha por pieza y un único lugar para cada una. Sin three.js: se prueba en Node.
// El lugar se guarda en la partida. Las piezas del inventario de gestión (engine.mjs) usan su campo «ubicacion»; las demás, mundo.piezas45.
import {ubicacion,trasladar} from '../mundo393/museo.mjs'
export const TITULAR='Cofradía del Santísimo Ecce-Homo de la Misericordia y Nuestra Señora de la Clemencia'
// aprobacion: provisional (expuesta para que Edgar la vea) · pendiente (entregada, sin aprobar: no se muestra) · sin modelo
const P=(id,nombre,habitual,admite,aprobacion,x={})=>({id,nombre,titular:TITULAR,habitual,admite,aprobacion,configuracion:null,...x})
export const PIEZAS=Object.freeze([
 P('ecce-homo','Santísimo Ecce-Homo de la Misericordia','capilla',['capilla'],'provisional',{nota:'En la capilla se ve la versión 4. La versión 5 está entregada y sin aprobar.',procesion:'trono-ecce'}),
 P('clemencia','Nuestra Señora de la Clemencia','capilla',['capilla'],'provisional',{nota:'En la capilla se ve la versión 5 con corona. La versión 6 (rostro nuevo y vestimenta procesional) está entregada y sin aprobar.',procesion:'trono-clemencia'}),
 P('san-antonio','San Antonio de Padua','capilla',['capilla'],'pendiente',{nota:'El modelo del 29-12 no está en el repositorio. Su rostro no es fiel: faltan fotos.'}),
 P('san-juan','San Juan Evangelista','museo',['museo','almacen'],'pendiente',{ancla:'altar-san-juan',nota:'Altar preparado. La versión 4 espera aprobación.',procesion:'trono-clemencia'}),
 P('magdalena','Santa María Magdalena','museo',['museo','almacen'],'pendiente',{ancla:'altar-magdalena',nota:'Altar preparado. La versión 3 espera aprobación.',procesion:'trono-clemencia'}),
 P('trono-ecce','Trono del Santísimo Ecce-Homo','museo',['museo'],'provisional',{inventario:true,ancla:'trono-ecce',nota:'Trasera deducida por simetría. Se expone sin flores ni velas encendidas.'}),
 P('trono-clemencia','Trono de Nuestra Señora de la Clemencia','museo',['museo'],'provisional',{inventario:true,ancla:'trono-clemencia',nota:'Trasera y escudos laterales sin documentar. Medidas estimadas.'}),
 P('trono-antiguo','Trono antiguo','museo',['museo'],'sin modelo',{ancla:'reserva',nota:'Espacio reservado. No se modela hasta tener fotografías y medidas.'}),
 P('corona-clemencia','Corona de Nuestra Señora de la Clemencia','museo',['museo','almacen','capilla'],'provisional',{ancla:'corona',nota:'Pieza única: si se lleva a la capilla, la luce la imagen y la vitrina queda vacía. Trasera provisional; escala con margen del 9 %.'}),
 P('cruz-guia','Cruz de Guía','museo',['museo','almacen'],'provisional',{inventario:true,ancla:'cruz',nota:'Medida sobre una foto. El pie de la cruz no se ve en ella.'}),
 P('farol-1','Farol de escolta (1)','museo',['museo','almacen'],'provisional',{ancla:'farol-1',modelo:'farol',nota:'Medido sobre una foto. Relieve de la cubierta simplificado.'}),
 P('farol-2','Farol de escolta (2)','museo',['museo','almacen'],'provisional',{ancla:'farol-2',modelo:'farol',nota:'Medido sobre una foto. Relieve de la cubierta simplificado.'}),
 P('crucificado-cortejo','Crucificado del cortejo','museo',['museo','almacen'],'sin modelo',{nota:'Solo hay una foto por detrás. Faltan el rostro y el frente.'}),
 P('estandarte','Estandarte','museo',['museo','almacen'],'sin modelo',{nota:'Hay constancia de uno nuevo en 2014. Falta una fotografía de la pieza.'}),
 P('varas','Varas presidenciales','museo',['museo','almacen'],'sin modelo',{nota:'Faltan fotografías completas, con el pie.'}),
 P('libro-reglas','Libro de Reglas','museo',['museo','almacen'],'sin modelo',{nota:'Presentado en 2024. Falta una fotografía de la pieza.'})])
export const pieza=id=>PIEZAS.find(p=>p.id===id)??null
/** Lugar actual de una pieza: capilla, museo, atrio, almacen o cortejo. Siempre uno solo. */
export function lugarDe(s,mundo,id){
 const p=pieza(id);if(!p)return null
 if(p.inventario){const q=s?.inventory&&ubicacion(s,id);if(q?.lugar==='cortejo')return 'cortejo';if(mundo?.piezas45?.[id]==='almacen')return 'almacen';if(q&&q.lugar!=='sin asignar')return q.lugar}
 return mundo?.piezas45?.[id]??p.habitual
}
/** habitual · exposicion · almacenamiento · procesion */
export function estadoDe(s,mundo,id){const l=lugarDe(s,mundo,id);return l==='cortejo'?'procesion':l==='almacen'?'almacenamiento':l==='museo'?'exposicion':'habitual'}
/** Cambia de lugar una pieza. Devuelve '' si se ha podido, o el motivo. */
export function mover(s,mundo,id,destino){
 const p=pieza(id);if(!p)return 'No existe esa pieza'
 const de=lugarDe(s,mundo,id);if(de===destino)return 'Ya está ahí'
 if(de==='cortejo')return 'Está en la calle'
 if(!p.admite.includes(destino))return 'Esta pieza no se guarda ahí'
 if(['pendiente','sin modelo'].includes(p.aprobacion))return 'Falta aprobar su modelo'
 const M=mundo.piezas45??={}
 if(p.inventario&&destino!=='almacen'){delete M[id];const q=s.inventory?.find(x=>x.id===id);if(q&&ubicacion(s,id).lugar!==destino&&!trasladar(s,id,ubicacion(s,id).lugar,destino))return 'No se ha podido trasladar'}
 else if(destino===p.habitual)delete M[id];else M[id]=destino
 return ''
}
export function validarPiezas(M){
 if(M==null)return
 if(typeof M!=='object'||Array.isArray(M))throw Error('piezas45')
 for(const k in M)if(!pieza(k)||!pieza(k).admite.includes(M[k]))throw Error('piezas45: '+k)
}
/** Reserva del trono antiguo: rectángulo ajustable, en metros. */
export const RESERVA={largo:[3.5,7.6],ancho:[1.6,3.4],inicial:{largo:5.6,ancho:2.4}}
export function reserva(mundo){const r=mundo?.reserva45??{},f=(k)=>Math.min(RESERVA[k][1],Math.max(RESERVA[k][0],Number.isFinite(r[k])?r[k]:RESERVA.inicial[k]));return {largo:f('largo'),ancho:f('ancho')}}
