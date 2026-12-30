import {sentido} from '../cruce3611.mjs'
import {peatonal} from '../suelo3612.mjs'
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Solo genera intención de marcha. La cápsula de tercera persona sigue
// resolviendo suelo, escalones, vecinos, vehículos, giro y velocidad.
export function guia(base,pos,avisar,llegar){
 let red,plan
 function parar(motivo){
  if(plan&&motivo)avisar(motivo)
  plan=null
 }
 function iniciar(l,q){
  red??=peatonal(base)
  const a=red.cerca(pos.x,pos.z,6,pos.y),b=red.nodos.get(q?.id)
  const ruta=a&&b&&red.ruta(a.id,b.id)
  if(!ruta||distancia(b,l)>=l.radio)return 'No hay ruta hasta la puerta desde aquí'
  plan={l,camino:ruta.camino,i:0,mejor:Infinity,quieto:0,desvios:0}
  return ''
 }
 function avanzar(dt,j){
  if(!plan)return
  const p=plan
  while(p.i<p.camino.length){
   const id=p.camino[p.i],q=red.nodos.get(id),d=distancia(pos,q)
   if(red.cerrado(id)||p.quieto>3){
    const desde=p.camino[p.i-1],fin=p.camino.at(-1)
    const ruta=desde&&id!==fin&&p.desvios<2&&red.ruta(desde,fin,false,'desvio',id)
    if(!ruta)return parar('Paso bloqueado · retoma el control o elige otro destino')
    Object.assign(p,{camino:ruta.camino,i:0,mejor:Infinity,quieto:0,desvios:p.desvios+1})
    continue
   }
   if(d<.38&&Math.abs(q.y-pos.y)<.65){p.i++;p.mejor=Infinity;p.quieto=0;continue}
   if(sentido(p.camino[p.i-1],id)&&j.luzVial!=='peatones'){
    if(!p.rojo)avisar('Esperando en el paso de peatones')
    p.rojo=true;return
   }
   p.rojo=false
   if(d<p.mejor-.08){p.mejor=d;p.quieto=0}else p.quieto+=dt
   if(d<.01)return
   return {x:(q.x-pos.x)/d,z:(q.z-pos.z)/d}
  }
  parar()
  if(distancia(p.l,pos)<p.l.radio)llegar(p.l)
  else avisar('Acércate un poco más a la puerta')
 }
 return {iniciar,parar,avanzar,get destino(){return plan?.l}}
}
