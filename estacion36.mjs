import {accesos} from './pasos37.mjs'
import {peatonal,superficie} from './suelo3612.mjs'
import {itinerario} from './muelle3612.mjs'
import gis from './ribeira14.json' with {type:'json'}
import muelle44 from './cero/muelle44.json' with {type:'json'}
// Plazas de la batería cartografiada. Una reserva de maniobra en el vial común.
export function estacion(via,suelo,copia,red,vuelta=via,antigua=false){
 const origen=red?.cerca(39.14,503.77,2)
 const destinos=origen?[...red.nodos.values()].filter(q=>q.grupo===origen.grupo&&q.nivel==='calle'&&Math.hypot(q.x-origen.x,q.z-origen.z)>24):[]


 const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const punto=(x,z)=>({x,z,y:suelo(x,z)+.07})
 const calle=(u,v)=>punto(.92*u+.39*v,470-.39*u+.92*v)
 const cruce=via.puntos.reduce((a,b)=>distancia(a,{x:180,z:580})<distancia(b,{x:180,z:580})?a:b)
 const union=vuelta.puntos.reduce((a,b)=>distancia(a,{x:146,z:555})<distancia(b,{x:146,z:555})?a:b)
 function tramo(ps){
  let largo=0
  const p=ps.map((a,i)=>({...a,s:i?largo+=distancia(a,ps[i-1]):0}))
  function en(s){
   if(s<=0)return p[0]
   if(s>=largo)return p.at(-1)
   let lo=0,i=p.length-1
   while(i-lo>1){const j=(lo+i)>>1;if(p[j].s<s)lo=j;else i=j}
   const a=p[i-1],b=p[i],k=(s-a.s)/(b.s-a.s)
   return {x:a.x+k*(b.x-a.x),z:a.z+k*(b.z-a.z),y:a.y+k*(b.y-a.y)}
  }
  return {largo,en}
 }
 // Mantener E1–E40 para las partidas previas. Invertir el desplazamiento
 // de la marca lateral de ribeira14.py para las restantes posiciones.
 const cercanos=destinos.filter(q=>Math.hypot(q.x-origen.x,q.z-origen.z)<160)
 const sitios=gis.cars.slice()
 for(const [u,v,a] of gis.lines){
  const x=u+1.24*Math.sin(a),z=v-1.24*Math.cos(a)
  if(!sitios.some(([r,s])=>Math.hypot(x-r,z-s)<.2))sitios.push([x,z,a])
 }
 // 0.44: cada plaza conserva su identificador y pasa a la plaza medida en la ortofoto (cero/fuente/muelle.py)
 muelle44.E.forEach((q,i)=>{if(sitios[i])sitios[i]=q})
 const acceso=accesos(sitios,punto)
 const aceras=red?[...peatonal(red).nodos.values()].filter(q=>q.x>3&&q.x<85&&q.z>509&&q.z<527&&q.nivel==='calle'&&superficie(q.x,q.z)==='acera'):[]
 const plazas=sitios.map(([x,z,a],i)=>{
  const u=Math.cos(a),v=Math.sin(a),fin=punto(x,z),pasillo=punto(x-4.65*u,z-4.65*v)
  const eje=.92*pasillo.x-.39*(pasillo.z-470),boca=calle(eje,33)
  const plan=itinerario(x,z,u,v,cruce,union)
  const ruta=tramo(plan.ida.map(([x,z])=>punto(x,z)))
  const retroceso=ruta.largo-distancia(fin,punto(...plan.p))
  const salida=tramo([ruta.en(retroceso),...plan.vuelta.slice(1).map(([x,z])=>punto(x,z))])
  const pasos=acceso(x,z,a),ultimo=pasos.at(-1)
  const acera=aceras.slice().sort((a,b)=>distancia(a,ultimo)-distancia(b,ultimo))[0]
  const opciones=acera?aceras.filter(q=>q.grupo===acera.grupo&&distancia(q,acera)>10&&distancia(q,acera)<36):[]
  const segura=opciones.length&&peatonal(red).ruta(acera.id,opciones[i%opciones.length].id)
  const nodos=segura?segura.camino.map(k=>peatonal(red).nodos.get(k)):acera?[acera]:[]
  const pie=tramo([punto(x-v*.38,z+u*.38),...pasos,...nodos])
  const guardado=copia?.lista.find(q=>q.indice===i)
  if(guardado&&!copia.formato37){
  const puerta=punto(x-v*1.14,z+u*1.14)
  // Repartir a los viajeros por destinos diferentes de la red de la estación.
  const final=i>=gis.cars.length&&cercanos.length?cercanos[(i*97)%cercanos.length]:
   destinos.length?destinos[Math.floor((i<gis.cars.length?i/gis.cars.length:i/sitios.length)*destinos.length)]:null
  const salidaPie=final&&red.ruta(origen.id,final.id)
  const recorrido=salidaPie?salidaPie.camino.map(id=>red.nodos.get(id)):[calle(5+i%10*3.1,38+Math.floor(i/10)*1.12)]
  const anterior=tramo([punto(x-v*.38,z+u*.38),puerta,punto(puerta.x-4.6*u,puerta.z-4.6*v),boca,calle(eje,37),...recorrido])
   const f=(d,l)=>Math.min(1,Math.max(0,d/l))
   guardado.pie=f(guardado.pie,anterior.largo)*pie.largo
   if(antigua){
    const inicio=via.puntos.reduce((a,b)=>distancia(a,{x:46,z:516})<distancia(b,{x:46,z:516})?a:b)
    const medio=calle(24,41),accesoViejo=calle(24,34)
    const r=tramo([inicio,medio,accesoViejo,boca,punto(pasillo.x+.85,pasillo.z+2),punto(pasillo.x+.45*u+.22,pasillo.z+.45*v+.5),fin])
    const salidaVieja=tramo([r.en(r.largo-4.6),boca,accesoViejo,medio,via.en(inicio.s+12)])
    const d=guardado.s
    guardado.s=guardado.estado==='incorporación'?f(d,salidaVieja.largo)*salida.largo:
     guardado.estado==='retroceso'?ruta.largo-f(r.largo-d,4.6)*(ruta.largo-retroceso):f(d,r.largo)*ruta.largo
   }
  }
  return {id:'E' +(i+1),ruta,salida,retroceso,pie,estado:'libre',auto:null}
 })
 const lista=copia?.lista??[],plaza=a=>plazas[a.indice]
 let reloj=copia?.reloj??0,turno=copia?.turno??0,proxima=copia?.proxima??8
 function fase(a,estado){
  a.estado=estado;a.espera=0
  const p=plaza(a)
  p.estado=estado;p.auto=a.id
 }
 function colocar(a){
  const p=plaza(a)
  if(a.estado==='aparcado'&&a.p&&a.motivo===a.estado)return
  a.via=a.estado==='incorporación'?p.salida:p.ruta
  a.p=a.via.en(a.s);a.plaza=p.id;a.destino="Estación";a.viaje="Estacionamiento";a.motivo=a.estado;a.peaton.nombre=a.conductor
  p.auto=a.id;p.estado=a.estado
  a.peaton.a.punto=p.pie.en(a.pie)
 }
 function crear(i,c){
  const p=plazas[i],id=c?.id??100000+i
  const a={indice:i,id,color:c?.color??i%6,tipo:c?.tipo??'turismo',v:0,s:c?0:p.ruta.largo,pie:c?0:p.pie.largo,espera:0,
   estado:c?'entrada':'aparcado',hasta:reloj+75+i*35,puerta:0,conductor:c?.conductor??'Viajero '+id,
   peaton:{id:'E'+id,edad:24+i%48,aspecto:1+i%10,a:{},giro:0,v:0,estado:'Paseo'}}
  colocar(a);lista.push(a)
 }
 if(!copia)for(let i=0;i<plazas.length;i++)if(i%5<3)crear(i)
 for(const a of lista)colocar(a)
 // Una sola vía de maniobra compartida. La reserva no es ocupación.
 let reserva=null
 function soltar(){
  if(!reserva)return
  const p=plazas[reserva.indice]
  delete p.reserva
  if(p.auto==null)p.estado='libre'
  reserva=null
 }
 function reservar(indice,id,hasta){
  const p=plazas[indice]
  if(!p||p.auto!=null||!(hasta>reloj&&hasta<=reloj+24))return
  reserva={indice,id,hasta}
  p.estado='reservada';p.reserva=reserva
 }
 if(copia?.reserva){
  const {indice,id,hasta}=copia.reserva
  reservar(indice,id,hasta)
 }
 const mundo={externo:false}   // el coche del presidente maniobra en el vial común
 function paso(dt,h,autos,corte,festivo=false,cerrado=false){
  reloj+=dt
  const dia=h>=7&&h<22
  const punta=h>=8&&h<10||h>=12&&h<15||h>=18&&h<21
  const intervalo=!dia?420:festivo?40:punta?48:85
  let esperando,salidaPendiente,ocupado=!!mundo.externo
  for(const a of lista){
   if(a.estado==='espera'&&(!esperando||a.espera>esperando.espera))esperando=a
   if(a.estado==='aparcado'&&reloj>a.hasta&&(dia||a.id%13===0)&&(!salidaPendiente||a.hasta<salidaPendiente.hasta))salidaPendiente=a
   if(a.estado==='entrada'||a.estado==='retroceso'||a.estado==='incorporación')ocupado=true
  }
  // No hacer subir al conductor si el corredor de salida aún está cerrado.
  const disponible=!cerrado&&!ocupado&&!corte&&reloj>=proxima&&(!esperando||esperando.espera<15&&reloj-proxima>60)
  const apto=a=>a.i===0&&!a.plaza&&['turismo','utilitario','familiar'].includes(a.tipo)&&a.s>=cruce.s-22&&a.s<cruce.s+1
  let c=reserva&&autos.find(a=>a.id===reserva.id&&apto(a))
  if(reserva&&(!disponible||!c||reloj>=reserva.hasta)){
   if(c&&reloj>=reserva.hasta)c.renunciaMuelle=true
   soltar()
  }
  if(disponible&&!reserva){
   c=null
   for(const a of autos)if(apto(a)&&!a.renunciaMuelle&&(!c||a.s>c.s))c=a
   if(c){
    let libre=-1,coste=Infinity
    for(let k=0;k<plazas.length;k++){
     const j=(turno+k)%plazas.length,q=plazas[j]
     if(q.auto!=null||q.reserva)continue
     const valor=q.ruta.largo+.14*q.pie.largo+18*k/plazas.length
     if(valor<coste){coste=valor;libre=j}
    }
    if(libre>=0)reservar(libre,c.id,reloj+24)
   }
  }
  if(reserva&&c.s>=cruce.s){
   const i=reserva.indice
   soltar()
   crear(i,c);autos.splice(autos.indexOf(c),1);ocupado=true;turno=(i+11)%plazas.length;proxima=reloj+intervalo
  }
  for(const a of lista){
   const p=plaza(a),n=a.peaton
   if(['entrada','retroceso','incorporación'].includes(a.estado)&&lista.some(b=>{
    if(!['paseo','regreso'].includes(b.estado))return false
    const q=b.peaton.a.punto
    return distancia(a.p,q)<7&&distancia(a.via.en(a.s+(a.estado==='retroceso'?-3:3)),q)<3.1
   })){a.v=0;continue}
   a.espera+=dt;n.v=0;a.puerta=0
   if(a.estado==='entrada'){
    a.v=Math.min(3.2,a.v+dt*1.6,Math.sqrt(Math.max(.12,2*(p.ruta.largo-a.s))))
    a.s=Math.min(p.ruta.largo,a.s+a.v*dt)
    if(a.s>=p.ruta.largo){a.v=0;fase(a,'bajar')}
   }else if(a.estado==='bajar'||a.estado==='subir'){
    const signo=a.estado==='bajar'?1:-1
    a.puerta=Math.min(1,Math.max(0,1.8-Math.abs(a.espera-1.25)*1.45))
    if(a.espera>.55&&a.espera<1.95)a.pie=Math.max(0,Math.min(.8,a.pie+signo*dt*.61))
    if(a.espera>2.5)fase(a,signo>0?'paseo':'espera')
   }else if(a.estado==='paseo'||a.estado==='regreso'){
    const signo=a.estado==='paseo'?1:-1
    n.v=1.28;a.pie=Math.max(.8,Math.min(p.pie.largo,a.pie+signo*n.v*dt))
    const b=p.pie.en(a.pie+signo*.3),d=p.pie.en(a.pie-signo*.3)
    n.giro=Math.atan2(b.x-d.x,b.z-d.z)
    if(signo>0&&a.pie===p.pie.largo){fase(a,'aparcado');a.hasta=reloj+240+a.id%430}
    if(signo<0&&a.pie===.8)fase(a,'subir')
   }else if(a===salidaPendiente&&!cerrado&&!ocupado&&reloj>=proxima+12&&lista.filter(b=>b.estado==='regreso'||b.estado==='espera'||b.estado==='subir').length<3&&!lista.some(b=>b.estado==='regreso'&&b.espera<23))fase(a,'regreso')
   else if(a===esperando&&!ocupado&&!cerrado&&!corte){ocupado=true;fase(a,'retroceso')}
   else if(a.estado==='retroceso'){
    a.v=1.1;a.s=Math.max(p.retroceso,a.s-dt*a.v)
    if(a.s<=p.retroceso){a.s=0;fase(a,'incorporación')}
   }else if(a.estado==='incorporación'){
    const ceder=autos.some(b=>b.i===1&&Math.abs(b.s-union.s)<15)
    const margen=p.salida.largo-a.s-6
    const objetivo=ceder?Math.sqrt(4*Math.max(0,margen)):3.5
    a.v=Math.min(3.5,a.v+dt*1.4,objetivo)
    a.s=Math.min(p.salida.largo,a.s+dt*a.v)
    if(a.s>=p.salida.largo&&!ceder){
     autos.push({id:a.id,conductor:a.conductor,tipo:a.tipo,color:a.color,i:1,s:union.s,via:vuelta,p:vuelta.en(union.s),v:3,objetivo:4,quieto:0,estado:'circulando',origen:'Estación',destino:'Rúa da Misericordia',siguiente:'continuar',motivo:'marcha',viaje:'regreso',prioridad:'carril'})
     a.fin=true;p.auto=null;p.estado='libre';continue
    }
   }
   colocar(a)
  }
  for(let i=lista.length-1;i>=0;i--)if(lista[i].fin)lista.splice(i,1)
 }
 return {lista,plazas,paso,get externo(){return mundo.externo},set externo(v){mundo.externo=v},guardar:()=>({formato37:1,reserva:reserva&&{...reserva},reloj,turno,proxima,lista:lista.map(({via,p,...a})=>({...a,peaton:{...a.peaton,a:{}}}))})}
}
