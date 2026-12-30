import {claves} from './necesidades3611.mjs'
const finito=Number.isFinite
const positivo=x=>Number.isSafeInteger(x)&&x>=0
const necesidades=n=>claves.every(k=>finito(n?.[k])&&n[k]>=0&&n[k]<=100)
function relaciones(r){
 return r&&typeof r==='object'&&Object.entries(r).every(([i,v])=>positivo(+i)&&finito(v?.valor)&&positivo(v.veces)&&finito(v.ultimo))
}
export function validarVida(c){
 validarPiloto(c.piloto45)
 const u=c.personal,v=c.vecinos
 if(u){
  if(u.mundo&&Object.keys(u.mundo).length===0)iniciar(u)
  validarMundo(u.mundo);validarFamilia(u.familia45);validarAspecto(u.aspecto45)
  const a=u.tarea
  if(u.id!==0||typeof u.nombre!=='string'||!necesidades(u.necesidades)||!Array.isArray(u.historial)||
   !positivo(u.bolsa)||!positivo(u.provisiones)||!relaciones(u.relaciones)||!u.habilidades||
   !Object.values(u.habilidades).every(finito)||!finito(u.fraccion??0)||(u.fraccion??0)<0||(u.fraccion??0)>1||
   a&&(!['comer','descanso','dormir','aseo','compra','culto','deporte','plaza','acto','merienda','charla','visita'].includes(a.id)||
   !finito(a.resto)||a.resto<=0||a.resto>a.total))throw Error('Datos personales dañados')
 }
 if(!v)return
 if(v.version!==1)throw Error('Versión de censo incompatible')
 const plazas=new Set(),aforo=v.gente?.length
 if(!aforo||!positivo(v.semilla)||!positivo(v.objetivo)||v.objetivo>1000||v.tiempo<0||
  v.puertas?.length!==6||!Array.isArray(v.puertas)||!v.puertas.every(p=>Array.isArray(p)&&(p[0]===null||positivo(p[0])&&p[0]>0&&p[0]<=aforo)&&finito(p[1])&&p[1]>=0&&p[1]<=1))throw Error('Censo o puertas dañados')
 if(!Array.isArray(v.gente)||v.gente.length>1000||!finito(v.tiempo)||!Array.isArray(v.puertas))throw Error('Censo dañado')
 for(const [i,n] of v.gente.entries()){
  const p=n?.a?.punto
  const ia=n?.ia
  if(ia&&(!positivo(ia.saldo)||ia.v!==1||!Array.isArray(ia.lugares)||ia.lugares.length>6||
   !ia.lugares.every(m=>typeof m?.id==='string'&&finito(m.t)&&finito(m.valor))||
   !finito(ia.paciencia)||!finito(ia.revisar)||!finito(ia.prioridad)))throw Error('Memoria de vecino dañada')
  if(n?.asiento!=null){
   if(!positivo(n.asiento)||n.asiento>=10||plazas.has(n.asiento))throw Error('Reserva de asiento inválida')
   plazas.add(n.asiento)
  }
  if(n?.puerta!=null&&(!positivo(n.puerta)||n.puerta>=v.puertas.length)||
   ['entrada','salida','cola'].includes(n?.fase)&&n.puerta==null||
   ['acercarse','sentado','levantarse'].includes(n?.fase)&&n.asiento==null||
   !finito(n?.espera)||!finito(n?.ritmo)||n.ritmo<=0||!finito(n.v)||!finito(n.giro))throw Error('Acción de vecino inválida')
  if(n?.id!==i+1||!p||![p.x,p.y,p.z].every(finito)||!Array.isArray(n.amigos)||
   n.necesidades&&(!necesidades(n.necesidades)||!relaciones(n.relaciones)))throw Error('Identidad o estado dañado')
 }
}
import {validarMundo,iniciar} from './mundo393/vida.mjs'
import {validarPiloto} from './salto/coche/validar45.mjs'
import {validarFamilia} from './salto/interior/familia45.mjs'
import {validarAspecto} from './salto/gente/reparto45.mjs'
