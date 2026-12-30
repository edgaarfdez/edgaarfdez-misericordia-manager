import {sentido} from '../cruce3611.mjs'
import {redGuia,peligro} from './redGuia.mjs'
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// El portal puede estar a varios metros del último nodo de acera.
// portales36 ya ha comprobado el segmento. Se recorre con la cápsula.
export function umbral(l,q){
 if(l.fin)return l.fin
 const d=distancia(l,q)
 if(!l.q||d<l.radio-.35)return q
 const t=1-Math.min(1.05,l.radio*.65)/d
 return {x:q.x+(l.x-q.x)*t,z:q.z+(l.z-q.z)*t,y:q.y}
}
// Solo genera intención de marcha. La cápsula de tercera persona sigue
// resolviendo suelo, escalones, vecinos, vehículos, giro y velocidad.
export function guia(base,pos,avisar,llegar,autos=()=>[]){
 let red,plan
 function parar(motivo){
  if(plan&&motivo)avisar(motivo)
  plan=null
 }
 function iniciar(l,q){
  red??=redGuia(base)
  const a=red.cerca(pos.x,pos.z,6,pos.y),b=red.nodos.get(q?.id)
  const ruta=a&&b&&red.ruta(a.id,b.id)
  if(!ruta||distancia(umbral(l,b),l)>=l.radio)return 'No hay ruta hasta la puerta desde aquí'
  plan={l,fin:umbral(l,b),camino:ruta.camino,i:0,mejor:Infinity,quieto:0,desvios:0}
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
   // El vecino parado en un nodo ocupa un radio de 0,50 m. No exigir
   // coincidir con su centro ni adelantar el inicio de un cruce.
   if(distancia(pos,p.l)<p.l.radio-.25&&Math.abs(p.fin.y-pos.y)<.65&&p.camino.length-p.i<=3&&!p.camino.slice(p.i).some((n,k)=>sentido(p.camino[p.i+k-1],n))){
    parar();llegar(p.l);return
   }
   const previo=red.nodos.get(p.camino[p.i-1])
   if(previo?.salidas.some(([k,,tipo])=>k===id&&tipo==='cruce')&&distancia(previo,pos)<.9&&peligro(previo,q,autos())){
    if(!p.rojo)avisar('Esperando a que pase el tráfico')
    p.rojo=true
    if((p.espera=(p.espera||0)+dt)>12)parar('Cruce ocupado · retoma el control')
    return
   }
   p.espera=0
   const siguiente=p.camino[p.i+1]
   const margen=siguiente&&!sentido(id,siguiente)&&!sentido(p.camino[p.i-1],id)? .58 : .38
   if(d<margen&&Math.abs(q.y-pos.y)<.65){p.i++;p.mejor=Infinity;p.quieto=0;continue}
   if(sentido(p.camino[p.i-1],id)&&j.luzVial!=='peatones'){
    if(!p.rojo)avisar('Esperando en el paso de peatones')
    p.rojo=true;return
   }
   p.rojo=false
   if(d<p.mejor-.08){p.mejor=d;p.quieto=0}else p.quieto+=dt
   if(d<.01)return
   return {x:(q.x-pos.x)/d,z:(q.z-pos.z)/d}
  }
  if(distancia(p.l,pos)>=p.l.radio-.2&&(p.l.q||p.l.fin)){
   if(p.fin.tipo==='cruce'&&peligro(pos,p.fin,autos())){if((p.espera=(p.espera||0)+dt)>12)parar('Acceso ocupado');return}
   const d=distancia(pos,p.fin)
   if(d<p.mejor-.08){p.mejor=d;p.quieto=0}else p.quieto+=dt
   if(d>.15&&p.quieto<3)return {x:(p.fin.x-pos.x)/d,z:(p.fin.z-pos.z)/d}
  }
  parar()
  if(distancia(p.l,pos)<p.l.radio)llegar(p.l)
  else avisar('Acércate un poco más a la puerta')
 }
 return {iniciar,parar,avanzar,get destino(){return plan?.l}}
}
