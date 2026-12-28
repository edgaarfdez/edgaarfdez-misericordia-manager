import {gestos} from './acciones.mjs'
export function exportar(g,c,j){
 const s=g.guardar(),l=c.servicioBus.guardar()
 const personas=s.gente.map(n=>({
 id:'persona:'+n.id,nombre:n.nombre,edad:n.edad,rol:n.rol,hogar:n.hogar,
 familia:n.familia,pareja:n.pareja||null,relaciones:n.relaciones,necesidades:n.necesidades,
 turno:n.turno,trabajo:n.centro,nodo:n.nodo,meta:n.meta,siguiente:n.siguiente,
 estado:n.estado,fase:n.fase,accion:n.actividad,memoria:n.memoria391??[],
 posicion:[n.a.punto.x,n.a.punto.y,n.a.punto.z]
 }))
 if(new Set(personas.map(n=>n.id)).size!==personas.length)throw Error('Identidad repetida')
 return JSON.stringify({version:1,unidades:'m',vertical:'Y',fecha:j.fecha.toISOString(),hora:j.hora,
 lluvia:j.lluvia,personas,transporte:l,vehiculos:c.autos.map(a=>({id:'vehiculo:'+a.id,
 tipo:a.tipo,estado:a.estado,velocidad:a.v,distancia:a.s,via:a.via?.id})),
 acciones:gestos.map(([es,gl,clip])=>({es,gl,clip,capa:'superior',veces:1}))})
}
