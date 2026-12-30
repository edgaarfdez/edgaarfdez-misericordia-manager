import {PASO44,HOLGURA44} from './cruce3611.mjs'
// Posición del cruce OSM 1227767482. El plan de fases es de juego.
export function fase(segundos){
 const t=segundos%41
 return t<26?'verde':t<29?'ámbar':t<31?'despeje':t<39?'peatones':'rojo'
}
export function regular(tipo,distancia,v,prioritario,luz,detenido=false){
 if(distancia<-.01)return false
 if(tipo==='stop')return !detenido||prioritario
 if(tipo==='ceda'||tipo==='glorieta')return prioritario
 if(tipo==='semáforo')return luz==='ámbar'?distancia>=v*v/6+.25*v:luz!=='verde'
 return false
}
export function motorVial(vias,controles=[]){
 const autos=[],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let serial=0,reloj=0,turno=0,salidas=0
 const lineas=vias.slice(0,2).map(v=>v.puntos.reduce((a,b)=>Math.abs(a.z-PASO44[1])<Math.abs(b.z-PASO44[1])?a:b).s-HOLGURA44)
 function entrar(i,s,color){
  const via=vias[i],p=via.en(s)
  if(autos.some(a=>a.via===via&&Math.abs(a.s-s)<14||dist(a.p,p)<2.12))return
  const destino=['Travesía','Misericordia','Calexón · P2'][i]
  autos.push({via,i,destino,id:++serial,color,p,s,v:i===2?1.5:4.7,objetivo:0,espera:0,quieto:0,atras:false,motivo:'marcha'})
 }
 for(const i of [0,1])for(let s=i?vias[i].largo-41:16;s>=0&&s<vias[i].largo;s+=i?-59:62)entrar(i,s,autos.length%6)
 entrar(2,2,2)
 function paso(dt,hora,personas,visible,activo=true,m={}){
  if(!activo||dt<=0)return
  reloj-=dt
  const luz=m.luz||'verde'
  if(reloj<=0){
   const i=turno++%2
   if(!m.corte)entrar(i,0,turno%6)
   const punta=!m.festivo&&(hora>=8&&hora<10||hora>=17&&hora<20)
   reloj=(hora<7||hora>=22?10:punta?2.45:m.festivo?5:3.85)*(m.verano?.78:1)*(m.evento?1.65:1)
  }
  for(const a of autos){
   const {i,via,s,p}=a,parking=i===2,signo=a.atras?-1:1,resto=a.atras?s:via.largo-s
   a.previo=null;a.prioridad=parking?'maniobra':i===0&&s>60&&s<130?'glorieta':'carril'
   if(parking&&resto<.001){
    a.s=a.atras?0:via.largo;a.p=via.en(a.s);a.v=a.objetivo=0
    a.motivo=a.atras?'maniobra':'aparcado';a.quieto=a.espera+=dt
    if(a.espera>(a.atras?4:14)){a.atras=!a.atras;a.espera=0}
    continue
   }
   const q=via.en(s+signo*2.7),d=dist(q,p)||1
   let libre=parking?resto:Infinity,causa=parking?'maniobra':'marcha'
   function limite(x,motivo){if(x<libre){libre=x;causa=motivo}}
   for(const b of autos)if(a!==b&&via===b.via&&b.s>s){
    if(!a.previo||b.s<a.previo.s)a.previo=b
    limite(b.s-s-6-Math.max(0,a.v-b.v)*.55,'cola #'+b.id)
   }
   let aproximacion=Infinity
   if(!parking){
    // Solo se instancian controles que tengan una posición de referencia.
    for(const ctrl of controles){
     const x=ctrl.s-s
     if(ctrl.via!==i||x<-.001||x>36)continue
     const prioridad=ctrl.ocupado?.(a,autos)??false
     a.prioridad=ctrl.tipo
     if(ctrl.tipo==='stop'&&x<=.04&&a.v<.05)a.stop=ctrl
     if(ctrl.tipo!=='stop')aproximacion=Math.min(aproximacion,Math.sqrt(9+3.8*x))
     if(regular(ctrl.tipo,x,a.v,prioridad,luz,a.stop===ctrl))limite(x,ctrl.tipo)
    }
    const l=lineas[i]-s
    if(l>=0&&l<45){
     a.prioridad=luz
     if(luz==='verde')a.pasar=false
     if(luz==='ámbar'&&!regular('semáforo',l,a.v,false,luz))a.pasar=true
     if(!a.pasar&&regular('semáforo',l,a.v,false,luz))limite(l,'semáforo · '+luz)
    }
    // Cerrar el acceso antes del tablero y dejar evacuar a quien ya entró.
    if(m.corte&&i===0&&s<=lineas[0])limite(lineas[0]-s,'corte procesional')
    if(m.corte&&i===1&&s<=13)limite(13-s,'corte procesional')
   }
   for(const b of personas){
    const r=b.punto,dx=r.x-p.x,dz=r.z-p.z
    if(Math.abs(r.y-p.y)>1.9||Math.abs(dx)+Math.abs(dz)>29)continue
    const delante=(dx*(q.x-p.x)+dz*(q.z-p.z))/d
    // Proyectar en el arco, no en la tangente que corta la acera en curva.
    if(delante>0&&dist(via.en(s+signo*delante),r)<1.17)limite(delante-3.18,'peatón')
   }
   const u=via.en(s+signo*8),w=via.en(s-signo*2)
   const curva=dist(u,w)<Math.min(9.83,s+7.86,resto+1.86)
   const vmax=parking?1.55:curva?3.4:p.z<48||p.z>485?4.7:8.1
   const objetivo=Math.min(aproximacion,vmax*(1-.23*(m.lluvia||0)),Math.sqrt(Math.max(0,5.4*libre)))
   a.objetivo=objetivo
   a.v+=Math.min(1.95*dt,Math.max(-3.85*dt,objetivo-a.v))
   const avance=Math.min(Math.max(0,libre),a.v*dt,resto),pos=via.en(s+signo*avance)
   const conflicto=autos.find(b=>b!==a&&b.via!==via&&dist(pos,b.p)<2.06)
   if(conflicto){a.v=a.objetivo=0;causa='prioridad #'+conflicto.id}
   else {a.s+=signo*avance;a.p=pos;if(avance<dt*.001)a.v=0}
   a.quieto=a.v<.05?a.quieto+dt:0
   a.motivo=a.v<.05||objetivo<vmax*.75?causa:curva?'curva':'marcha'
   a.bloqueo=a.quieto>8&&!parking&&causa==='marcha'
   if(a.bloqueo){a.pasar=false;a.v=Math.min(.35,objetivo)}
   if(!parking&&via.largo-a.s<.001){a.fin=true;salidas++}
  }
  for(let i=autos.length-1;i>=0;i--)if(autos[i].fin)autos.splice(i,1)
 }
 return {autos,paso,lineas,get salidas(){return salidas}}
}
