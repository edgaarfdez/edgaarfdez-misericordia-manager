import {expedicion} from './vida391/reglas.mjs'
import {suavizar} from './muelle3612.mjs'

// Servicio circular ficticio. La parada provisional está en el vial exterior.
// Coordenadas sustituibles sin tocar las huellas ni los cierres de la terminal.
export const paradas=[[128,537.08],[133,458.89]]
export const controles=[[128, 537.08], [107, 529.7], [103, 522.49], [107.49, 515.57], [107.86, 511.98], [104.19, 503.43], [88.85979839843391, 473.4009982691069], [88.99349894104542, 469.65365144076634], [91.36660788251335, 467.18246563280474], [95.45806504442074, 464.7616259481031], [133, 458.89], [170.31, 452.46], [216.13, 445.14], [229.46, 443.01], [233.13721537846484, 445.77413659427356], [235.19503120116056, 451.07345095898165], [236.95954933756784, 457.54956215692346], [244.02863083602423, 460.4705839166006], [249.43, 465.66], [253.42, 470.95], [257.95, 481.38], [270.7569044704983, 511.8930270123128], [227.22, 519.43], [194.57, 524.63], [195.97, 537.04], [194.67, 544.19], [192.34, 547.8], [188.91, 552.46], [180, 551.34], [174.03, 545.38], [167.55, 542.85], [162.48, 542.57], [153.94, 544.47], [143.65, 542.59], [128, 537.08]]
export function linea(suelo,copia){
 // Dos curvas de la L1. Los puntos de control no son posiciones de la carrocería.
 const ajustes=controles.slice()
 ajustes[21]=[272.3569044704983,512.6930270123128]
 ajustes[23]=[195.37,524.23]
 const ps=suavizar(ajustes,4,(a,b)=>a[0]>255||b[0]>255?4.5:
   [a,b].some(([x,z])=>x>190&&x<200&&z<540)?3.8:2.2)
 let L=0
 const puntos=ps.map(([x,z],i)=>({x,z,s:i?L+=Math.hypot(x-ps[i-1][0],z-ps[i-1][1]):0}))
 const medio=puntos.reduce((a,b)=>Math.hypot(b.x-133,b.z-458.89)<Math.hypot(a.x-133,a.z-458.89)?b:a).s
 function en(d){
  const s=(d%L+L)%L
  let i=0,k=puntos.length-1
  while(k>i+1){const j=(i+k)>>1;if(puntos[j].s>s)k=j;else i=j}
  const a=puntos[i],b=puntos[k],f=(s-a.s)/(b.s-a.s),x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
  return {x,z,y:suelo(x,z)+.07}
 }
 function pose(s,x,z){
  const p=en(s),a=en(s-1.6),b=en(s+1.6),g=Math.atan2(b.x-a.x,b.z-a.z)
  return {x:p.x+x*Math.cos(g)+z*Math.sin(g),z:p.z-x*Math.sin(g)+z*Math.cos(g),y:p.y,g}
 }
 const bus={capacidad:18,id:'L1',tipo:'autobús',nombre:'Circular · horario simulado',s:0,v:0,puerta:0,estado:'Cabecera',destino:'Muelle',tiempo:0,vueltas:0,subidas:0,bajadas:0,espera:0,...copia?.bus,via:{en,largo:L}}
 if(copia?.bus&&!copia.v37&&bus.s>medio){
  const previo=suavizar(controles,4)
  const largo=previo.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-previo[i][0],z-previo[i][1]),0)
  bus.s=medio+Math.min(1,(bus.s-medio)/(largo-medio))*(L-medio)
 }
 const viajeros=copia?.viajeros??[0,1,2].map(i=>({id:'L1-'+i,nombre:'Pasajero '+(i+1),edad:24+11*i,aspecto:i+2,a:{},origen:0,estado:'Acceso a la estación',medio:'L1',plan:'Viaje',destino:'Muelle',proxima:'Embarque',acceso:14+i*1.25,avance:0,v:0,giro:0}))
 function situar(){
  bus.p=en(bus.s)
  for(const [i,n] of viajeros.entries()){
   const d=n.origen?medio:0
   const f=n.avance,calle=n.acceso||0
   n.a.punto=n.dentro?bus.p:pose(d,-2.62+Math.max(0,f-1)*2.5,2.1-(i+1)*.84*Math.max(0,1-f)-calle)
   n.giro=(n.a.punto.g||0)+(n.estado==='Salida de la estación'?Math.PI:0)
  }
 }
 situar()
 function paso(dt,h,autos,peatones,corte,limite=Infinity){
  const a=bus
  if(h<a.horaAnterior)a.ultimaSalida=null
  a.horaAnterior=h
  a.tiempo+=dt
  a.darsena=a.estado==='Cabecera'?'L1 exterior':a.estado==='Parada'?'Muelle':null
  const terminal=a.estado==='Cabecera'
  if(terminal){
   let caminando=false
   for(const [i,n] of viajeros.entries()){
    if(n.dentro||n.origen||n.avance>0)continue
    const tope=14+i*1.25
    const salida=n.estado==='Salida de la estación'
    if(salida||n.acceso>0){
     caminando=true
     n.acceso=Math.min(tope,Math.max(0,(n.acceso||0)+(salida?1:-1)*1.12*dt))
     n.v=1.12
     if(n.acceso===tope&&salida){n.estado='Estancia en la estación';n.v=0}
     else if(n.estado==='Estancia en la estación'){
      if(h>=6.5&&h<21&&Math.floor(h+.5)%2===1&&a.espera<=15)n.estado='Acceso a la estación'
      else{n.acceso=tope;n.v=0;caminando=true}
     }else if(!n.acceso){n.estado='Esperando transporte';n.v=0}
    }
   }
   if(caminando)situar()
  }
  if(terminal||a.estado==='Parada'){
   const turno=expedicion(h),horario=turno!==null&&turno!==a.ultimaSalida
   a.espera=Math.max(0,a.espera-dt)
   if(terminal&&!viajeros.some(n=>n.dentro&&n.origen===1||n.estado==='Bajando'||n.estado==='Subiendo'||n.dentro&&n.origen===0)&&(!horario||a.espera>0||viajeros.some(n=>n.acceso>0))){
    a.puerta=Math.max(0,a.puerta-dt*.75);return
   }
   a.puerta=Math.min(1,a.puerta+dt*.75)
   if(a.puerta<1)return
   const baja=!viajeros.some(n=>n.estado==='Bajando')&&viajeros.find(n=>n.dentro&&n.origen!==+!terminal)
   if(baja){baja.dentro=false;baja.origen=+!terminal;baja.estado='Bajando';a.bajadas++}
   const ocupacion=viajeros.reduce((s,n)=>s+Number(!!n.dentro),0)
   const n=viajeros.find(n=>n.estado==='Bajando')||(ocupacion<a.capacidad&&viajeros.find(n=>!n.dentro&&n.origen===+!terminal&&!n.acceso&&n.estado!=='Salida de la estación'))
   if(n){
    const baja=n.estado==='Bajando'
    n.v=1;n.avance+=dt*(baja?-.52:.52)
    if(!baja){if(terminal&&turno!==null)a.ultimaSalida=turno;n.estado='Subiendo'}
    if(n.avance<=0){n.avance=0;n.estado=terminal?'Salida de la estación':'Esperando transporte';n.destino=terminal?'Estación':'Muelle';n.v=0}
    if(n.avance>=2){n.dentro=true;n.avance=2;n.estado='A bordo';n.v=0;a.subidas++}
   }else if(ocupacion>=a.capacidad||!viajeros.some(n=>!n.dentro&&n.origen===+!terminal))a.estado='Cerrando'
  }else if(a.puerta>0)a.puerta=Math.max(0,a.puerta-dt*.75)
  else{
   a.estado='En ruta'
   const fin=a.s<medio?medio:L
   a.destino=fin===medio?'Muelle':'Estación'
   const p=pose(a.s,0,0),q=pose(a.s+4,0,0)
   const curva=Math.atan2(Math.sin(q.g-p.g),Math.cos(q.g-p.g))/4
   a.volante=Math.atan(3.6*curva)
   let libre=Math.max(0,Math.min(fin,limite)-a.s)
   for(const b of [...autos,...peatones]){
    const r=b.p||b.punto||b.a?.punto
    if(!r||b===a||Math.hypot(p.x-r.x,p.z-r.z)>23)continue
    for(let d=0;d<18;d+=1){
     const x=en(a.s+d)
     if(Math.hypot(x.x-r.x,x.z-r.z)<(b.p?2.45:1.75)){libre=Math.min(libre,Math.max(0,d-6));break}
    }
   }
   const objetivo=corte?0:Math.min(5.2,Math.sqrt(2.4*libre),Math.sqrt(1.3/(Math.max(Math.abs(curva),...[2,4,6,8].map(d=>{const giro=pose(a.s+d+1,0,0).g-pose(a.s+d-1,0,0).g;return Math.abs(Math.atan2(Math.sin(giro),Math.cos(giro)))/2}))+.001)))
   a.v+=Math.min(.92*dt,Math.max(-1.6*dt,objetivo-a.v))
   a.s+=Math.min(libre,a.v*dt)
   if(a.s>=fin-1e-5){
    a.s=fin===L?0:medio;a.v=0;a.estado=fin===L?'Cabecera':'Parada'
    if(fin===L){a.vueltas++;a.espera=35}
   }
  }
  situar()
 }
 function guardar(){const {p,via,...datos}=bus;return {v37:true,bus:datos,viajeros:viajeros.map(n=>({...n,a:{}}))}}
 return {bus,viajeros,paso,guardar,pose}
}
