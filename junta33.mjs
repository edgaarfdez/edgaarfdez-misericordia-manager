// Las cifras y roles se refieren a la carrera. Ninguna identidad real.
import {balance,calendar} from './engine.mjs'
import {inicio} from './inicio39.mjs'
export const cargos=['presidencia','secretaria','tesoreria','vocalia']
export const asuntos=['campana','cruz','culto']
const exigir=b=>{if(!b)throw Error('junta')}
const entero=Number.isSafeInteger
const opcionesValidas=a=>Array.isArray(a)&&a.length>0&&a.length<=asuntos.length&&new Set(a).size===a.length&&a.every(k=>asuntos.includes(k))
export const perfil=()=>({id:globalThis.crypto?.randomUUID?.()||'p-'+Date.now()+'-'+Math.random().toString(36).slice(2),nombre:'',edad:35,origen:inicio,extremo:inicio,t:0})
export function validarCarrera(s){
 // Migración de la edición 2 en memoria. Solo se escribe al guardar.
 if(!('presidente' in s)&&!('junta' in s)){
  s.presidente=perfil()
  s.junta={pendiente:null,actas:[]}
 }
 const p=s.presidente,j=s.junta
 exigir(p&&typeof p.id==='string'&&p.id.length>0&&p.id.length<=80&&typeof p.nombre==='string'&&p.nombre.length<=32&&
  entero(p.edad)&&p.edad>=18&&p.edad<=100&&[p.origen,p.extremo].every(v=>typeof v==='string'&&v.length<96)&&p.t>=0&&p.t<=1&&Number.isFinite(p.t))
 exigir(j&&Array.isArray(j.actas))
 const ids=new Set()
 for(const a of [...j.actas,...(j.pendiente?[j.pendiente]:[])]){
  exigir(a&&entero(a.id)&&a.id<s.nextId&&a.id>0&&!ids.has(a.id)&&entero(a.year)&&a.year>=2027&&a.year<=s.year&&entero(a.week)&&a.week>=1&&a.week<=52)
  ids.add(a.id)
  exigir(opcionesValidas(a.orden)&&a.votos&&Object.keys(a.votos).every(k=>a.orden.includes(k)&&typeof a.votos[k]==='boolean'))
  exigir(Array.isArray(a.acciones)&&a.acciones.length===a.orden.length&&a.acciones.every((c,i)=>
   c&&({campana:'campaign',cruz:'maintain',culto:'prepare'})[a.orden[i]]===c.type&&
   (c.type!=='prepare'||calendar(a.year).some(e=>e.id===c.id))))
  exigir(a.cargos?.join('|')===cargos.join('|')&&a.presidente===p.id)
  if(a!==j.pendiente)exigir(a.orden.every(k=>typeof a.votos[k]==='boolean')&&['saldo','xp','socios','animo'].every(k=>entero(a[k])))
 }
 exigir(j.pendiente===null||ids.has(j.pendiente?.id))
}
export function propuesta(s,k){
 if(k==='campana')return {type:'campaign'}
 if(k==='cruz'&&s.inventory.some(a=>a.id==='cruz-guia'&&a.condition<100))return {type:'maintain',id:'cruz-guia'}
 if(k==='culto'){
  const evento=calendar(s.year).find(e=>s.week<=e.week&&!s.prepared.includes(e.id))
  if(evento)return {type:'prepare',id:evento.id}
 }
 return null
}
export function sesion(prev,c,play,verify){
 let s=structuredClone(prev),a=s.junta.pendiente
 if(c.type==='convocar'){
  exigir(!a&&opcionesValidas(c.orden)&&c.revision===s.revision)
  const orden=[...c.orden],acciones=orden.map(k=>propuesta(s,k))
  exigir(acciones.every(Boolean))
  s.junta.pendiente={id:s.nextId++,year:s.year,week:s.week,presidente:s.presidente.id,
   cargos:[...cargos],orden,acciones,votos:{}}
 }else{
  exigir(a&&a.id===c.id)
  if(c.type==='votar'){
   exigir(a.orden.includes(c.asunto)&&typeof c.si==='boolean')
   a.votos[c.asunto]=c.si
  }else if(c.type==='desconvocar')s.junta.pendiente=null
  else{
   exigir(c.type==='firmar'&&a.orden.every(k=>typeof a.votos[k]==='boolean'))
   // La sesión y cada decisión aprobada se validan sobre una copia. Un solo
   // commit al final. No se sustituye el culto votado si cambia el calendario.
   s.junta.pendiente=null
   for(const [i,k] of a.orden.entries())if(a.votos[k]){
    const accion=propuesta(s,k)
    exigir(accion&&JSON.stringify(accion)===JSON.stringify(a.acciones[i])&&(k!=='culto'||a.year===s.year))
    s=play(s,accion)
   }
   s.junta.actas.push({...a,cierre:s.year,semana:s.week,saldo:balance(s)-balance(prev),
    xp:s.xp-prev.xp,socios:s.members-prev.members,animo:s.satisfaction-prev.satisfaction})
  }
 }
 s.revision++
 s.log.push({...structuredClone(c),year:s.year,week:s.week})
 return verify(s)
}
