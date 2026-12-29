import {claves} from './necesidades3611.mjs'
const finito=Number.isFinite
const positivo=x=>Number.isSafeInteger(x)&&x>=0
const necesidades=n=>claves.every(k=>finito(n?.[k])&&n[k]>=0&&n[k]<=100)
function relaciones(r){
 return r&&typeof r==='object'&&Object.entries(r).every(([i,v])=>positivo(+i)&&finito(v?.valor)&&positivo(v.veces)&&finito(v.ultimo))
}
export function validarVida(c){
 const u=c.personal,v=c.vecinos
 if(u){
  if(u.mundo&&Object.keys(u.mundo).length===0)iniciar(u)
  validarMundo(u.mundo)
  const a=u.tarea
  if(u.id!==0||typeof u.nombre!=='string'||!necesidades(u.necesidades)||!Array.isArray(u.historial)||
   !positivo(u.bolsa)||!positivo(u.provisiones)||!relaciones(u.relaciones)||!u.habilidades||
   !Object.values(u.habilidades).every(finito)||!finito(u.fraccion??0)||(u.fraccion??0)<0||(u.fraccion??0)>1||
   a&&(!['comer','descanso','dormir','aseo','compra','culto','deporte','plaza','acto','merienda','charla','visita'].includes(a.id)||
   !finito(a.resto)||a.resto<=0||a.resto>a.total))throw Error('Datos personales dañados')
 }
 if(!v||v.version!==1)return
 if(!Array.isArray(v.gente)||v.gente.length>1000||!finito(v.tiempo)||!Array.isArray(v.puertas))throw Error('Censo dañado')
 for(const [i,n] of v.gente.entries()){
  const p=n?.a?.punto
  if(n?.id!==i+1||!p||![p.x,p.y,p.z].every(finito)||!Array.isArray(n.amigos)||
   n.necesidades&&(!necesidades(n.necesidades)||!relaciones(n.relaciones)))throw Error('Identidad o estado dañado')
 }
}
import {validarMundo,iniciar} from './mundo393/vida.mjs'
