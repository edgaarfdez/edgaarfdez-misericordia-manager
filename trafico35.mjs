import {PASO44,HOLGURA44} from './cruce3611.mjs'
import {velocidad as prudente391} from './vida391/reglas.mjs'
import {limites} from './viva/desvios.mjs'
import {arbitrar} from './enlace38.mjs'
import {linea} from './linea3612.mjs'
// Motor continuo de circulación. Las coordenadas de las prolongaciones se
// obtienen en audit/carriles35.mjs. Horarios y prioridades son de juego.
import {estacion} from './estacion36.mjs'
import {vias} from './movilidad33.mjs'
import {regular,fase} from './trafico34.mjs'
import datos from './carriles35.json' with {type:'json'}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const cercania=(linea,x,z)=>linea.puntos.reduce((a,b)=>dist(a,{x,z})<dist(b,{x,z})?a:b).s
function via(id,...tramos){
 const puntos=[]
 let largo=0
 for(const tramo of tramos)for(const p of tramo){
  let [x,y,z]=Array.isArray(p)?p.map(v=>v/1000):[p.x,p.y,p.z]
  if(z>310&&z<490&&x< -48&&x> -80){
   const w=Math.min(1,(z-310)/12,(490-z)/12)
   x+=(id==='Ramón Canosa'?-.415:.415)*w
  }
  if(puntos.length){
   const d=dist({x,z},puntos.at(-1))
   if(d<.003)continue
   largo+=d
  }
  puntos.push({x,y,z,s:largo})
 }
 function en(s){
  if(s<=0)return puntos[0]
  if(s>=largo)return puntos.at(-1)
  let a=0,b=puntos.length-1
  while(b-a>1){let i=(a+b)>>1;if(puntos[i].s>s)b=i;else a=i}
  const p=puntos[a],q=puntos[b],u=(s-p.s)/(q.s-p.s)
  return {x:p.x+u*(q.x-p.x),y:p.y+u*(q.y-p.y),z:p.z+u*(q.z-p.z)}
 }
 return {id,puntos,largo,en}
}
export const vias35=[
 via('Ramón Canosa',datos[0],vias[0].puntos,datos[2]),
 via('Rúa da Misericordia',datos[3],vias[1].puntos,datos[1]),
 via('Calexón · P2',datos[4],vias[2].puntos),
 via('incorporación',datos[5]),via('salida de plaza',datos[6])
]
const [ida,vuelta,acceso,salida,reversa]=vias35
const giro=cercania(ida,42,3.2),union=cercania(vuelta,43.9,5.13)
const cruce=cercania(ida,36.8,4.23),ceder=cercania(salida,35.65,-.3)
const lineas=[ida,vuelta].map(v=>cercania(v,...PASO44)-HOLGURA44)
const pasoP2=[cercania(ida,108.62,-19.22),cercania(vuelta,108.947,-17.363)]
const cierre=[lineas[0],cercania(vuelta,-37,515)]
const portales=['Rúa da Misericordia','Ramón Canosa']
const servicios=['policía','ambulancia','bomberos']
const tipos=['furgoneta','moto','turismo','bicicleta','suv','utilitario','familiar','turismo','taxi','utilitario','turismo','reparto','ciclomotor','familiar','turismo','suv','furgoneta','turismo','bicicleta','moto','mantenimiento','turismo','turismo','utilitario']
const motivos={reparto:'reparto',taxi:'traslado',mantenimiento:'mantenimiento',bicicleta:'deporte',furgoneta:'trabajo'}
const dosRuedas=t=>['bicicleta','moto','ciclomotor'].includes(t)
function situar(a,i,s){
 if(a.i!==i){a.stop=null;a.pasar=false}
 a.i=i;a.via=vias35[i];a.s=s;a.p=a.via.en(s)
}
export function circulacion35(copia,metaInicial=60,controles=[],suelo,red){
 const externos=[]   // coches que entran en un carril desde una trazada propia (salto/coche/piloto45.mjs)
 const autos=[],plazas=[{id:'P2',estado:'libre',auto:null}],plaza=plazas[0]
 const servicioBus=suelo?linea(suelo,copia?.linea):null
 const parking=suelo?estacion(ida,suelo,structuredClone(copia?.estacion),red,vuelta,!!copia&&!copia.linea):null
 if(parking)plazas.push(...parking.plazas)
 const diagnostico={entradas:0,perdidos:0,aparcamientos:0,recogidas:0,bucles:0,alertas:0,servicios:0,reacciones:0,maxCola:0,atasco:0,huérfanos:0}
 let serial=0,t=0,proxima=0,turno=0,salidas=0,servicio=0,previoParking=-Infinity,regreso=null
 const calles=vias35.map(()=>[])
 const celdas=new Map(),clave=p=>Math.floor(p.x/24)+2048*Math.floor(p.z/24)
 function entrar(i,s,clase,aparcamiento=false,regresa=null){
  if(autos.some(a=>a.i===i&&Math.abs(a.s-s)<11))return false
  if(aparcamiento&&plaza.auto!==null)return false
  const id=regresa?.id??++serial
  const tipo=clase||tipos[(id*7)%tipos.length]
  const urgente=servicios.includes(tipo)
  const viaje=urgente?'servicio urgente':aparcamiento?'trabajo':motivos[tipo]||['trabajo','compras','regreso','visita'][id%4]
  const a={id,tipo,color:regresa?.color??(id*5)%6,viaje,conductor:regresa?.conductor??(urgente?tipo:'Viajero '+id),
   origen:portales[i],destino:aparcamiento?'Calexón · P2':portales[1-i],plaza:aparcamiento?'P2':null,
   estado:'circulando',siguiente:aparcamiento?'aparcar':'continuar',urgente,alpha:1,freno:false,intermitente:0,
   v:tipo==='bicicleta'?4.2:5.7,objetivo:6,quieto:0,espera:0,atras:false,motivo:'marcha',prioridad:'carril'}
  situar(a,i,s)
  if(aparcamiento)Object.assign(plaza,{auto:id,estado:'reservada'})
  if(urgente)diagnostico.servicios++
  autos.push(a);diagnostico.entradas++
  return true
 }
 function guardar(){
  const lista=autos.filter(a=>!a.propio).map(({p,via,previo,...a})=>({...a}))
  return {version:1,linea:servicioBus?.guardar(),estacion:parking?.guardar(),lista,serial,t,proxima,turno,salidas,servicio,previoParking:Number.isFinite(previoParking)?previoParking:null,
   regreso:regreso&&{...regreso},plaza:{...plaza},diagnostico:{...diagnostico}}
 }
 if(copia?.version===1&&Array.isArray(copia.lista)&&copia.lista.length<=256&&copia.lista.every(a=>
   vias35[a.i]&&Number.isFinite(a.s)&&a.s>=0&&a.s<=vias35[a.i].largo&&Number.isFinite(a.v))){
  ;({serial,t,proxima,turno,salidas,servicio}=copia)
  previoParking=copia.previoParking??-Infinity
  regreso=copia.regreso&&{...copia.regreso}
  Object.assign(plaza,copia.plaza);Object.assign(diagnostico,copia.diagnostico)
  for(const item of copia.lista){const a={...item};situar(a,a.i,a.s);autos.push(a)}
 }else{
  const cantidad=Math.max(2,Math.min(240,Math.round(metaInicial)))
  entrar(0,giro-18,'utilitario',true)
  for(let n=0;n<cantidad-1;n++){
   const i=n%2,s=3+(Math.floor(n/2)+.55)*(vias35[i].largo-6)/Math.ceil((cantidad-1)/2)
   entrar(i,s)
  }
 }
 function paso(dt,hora,personas=[],visible,activo=true,m={}){
  if(!activo||!(dt>0)||!Number.isFinite(dt)||!Number.isFinite(hora))return
  t+=dt
  // La distancia a lo largo del carril es la referencia para recuperar la pose derivada.
  for(const a of autos){
   if(!Number.isFinite(a.s)||!vias35[a.i])throw Error('Carril o abscisa inválida V'+a.id)
   if(!Number.isFinite(a.v)||!Number.isFinite(a.p?.x+a.p?.y+a.p?.z)||a.v<0){
    situar(a,a.i,a.s);a.v=0;a.objetivo=0;a.quieto=0;diagnostico.alertas++
    m.caja?.registrar('recuperar vehículo',a.id,'pose desde carril',a.p)
   }
  }
  const tramos=m.rutaViva?limites(m.rutaViva,vias35):null
  // Los que ya entraron evacúan por su carril. El cortejo conserva prioridad.
  const luz=m.luz||fase(t)
  const punta=!m.festivo&&(hora>=8&&hora<10||hora>=17&&hora<20)
  const meta=Math.max(2,Math.min(240,Math.round((m.traficoMeta||60)*(hora<5?.055:hora<7?.055+.32*(hora-5):hora>=23?.11:hora>=21?.64-.265*(hora-21):punta?1.18:m.festivo?.86:1)*
   (m.verano?1.09:1)*(m.evento?.87:1)*(1-.13*(m.lluvia||0)))))
  if(regreso&&t>=regreso.t&&hora>=7&&hora<15&&!m.corte&&entrar(0,0,'utilitario',true,regreso))regreso=null
  if(t>=proxima&&autos.length<meta&&!m.corte){
   const i=turno++%2
   const urg=t>=110+servicio*410
   if(entrar(i,0,urg?servicios[servicio%3]:null)){
    if(urg)servicio++
    proxima=t+Math.max(.7,Math.min(5,118/meta))
   }else proxima=t+.35
  }
  for(const lista of calles)lista.length=0
  for(const a of autos)calles[a.i].push(a)
  for(const lista of calles)lista.sort((a,b)=>b.s-a.s)
  const maniobra=parking?.lista.some(a=>a.estado==='entrada'||a.estado==='retroceso'||a.estado==='incorporación')
  const pasoComun=arbitrar(servicioBus?.bus,maniobra,calles[1])
  if(servicioBus)servicioBus.bus.tramoCompartido=pasoComun.titular
  celdas.clear()
  let pasoOcupado=false
  for(const b of personas){
   if(b.dentro)continue
   const r=b.punto??b.a?.punto
   if(!r)continue
   if(b.pasoP2)pasoOcupado=true
   const k=clave(r)
   let celda=celdas.get(k)
   if(!celda)celdas.set(k,celda=[])
   celda.push(r)
   // El paso se reserva al aproximarse al bordillo, antes de que el
   // peatón entre en la calzada. Si ya está encima el coche despeja.
   if(b.cruce){
    const destino=clave(b.cruce)
    if(!celdas.has(destino))celdas.set(destino,[])
    celdas.get(destino).push({x:b.cruce.x,y:b.cruce.y,z:b.cruce.z,reserva:true})
   }
  }
  // Cuadrícula para proximidad peatonal y precedente por carril. El coste no
  // depende del producto del número de peatones y el número de vehículos.
  for(const lista of calles)for(let k=0;k<lista.length;k++){
   const a=lista[k],{i,via,s,p}=a
   const radio=dosRuedas(a.tipo)?.77:1.26
   const signo=a.atras?-1:1,resto=a.atras?s:via.largo-s
   const maniobra=i>=2
   a.previo=lista[k-1]??null
   if(a.estado==='aparcado'){
    a.espera+=dt;a.quieto=a.espera
    if(a.espera>=60&&(a.pendiente===false||a.pendiente==null&&a.espera>=270)){
     a.estado='saliendo';a.viaje='regreso';a.siguiente='incorporarse';a.origen='Calexón · P2';a.destino=portales[0]
     a.quieto=0;a.atras=true;plaza.estado='saliendo';situar(a,4,reversa.largo)
     diagnostico.recogidas++
    }
    continue
   }
   const q=via.en(s+signo*2.7),d=dist(q,p)||1
   const u=via.en(s+signo*8),w=via.en(s-signo*2)
   const curva=dist(u,w)<Math.min(9.83,s+7.86,resto+1.86)
   const pendiente=(u.y-w.y)/Math.max(1,dist(u,w))
   const ang=Math.atan2((p.x-w.x)*(u.z-p.z)-(p.z-w.z)*(u.x-p.x),(p.x-w.x)*(u.x-p.x)+(p.z-w.z)*(u.z-p.z))
   a.intermitente=maniobra?(i===2?1:-1):Math.abs(ang)>.32?Math.sign(ang):0
   const local=p.z<50&&p.x<110||p.z>485&&p.x<235
   const pequena=dosRuedas(a.tipo),bici=a.tipo==='bicicleta'
   let vmax=maniobra?(i===4?1.12:1.66):curva?(pequena?3.8:3.37):local?5.98:9.48
   // Variación estable sin rebasar la velocidad de la vía.
   const estilo=a.urgente||maniobra||pequena?0:(a.id*17)%3
   a.perfil=['normal','prudente','suave'][estilo]
   vmax*=1-estilo*.035
   const ta=lista[k+1]
   const abrir=ta?.urgente&&s-ta.s<38&&!maniobra
   if(abrir&&!a.abriendo)diagnostico.reacciones++
   a.abriendo=!!abrir
   if(a.urgente||abrir)vmax*=1.13
   if(bici)vmax=Math.min(vmax,4.85)
   if(a.tipo==='ciclomotor')vmax=Math.min(vmax,6.6)
   vmax*=Math.max(.66,1-.23*(m.lluvia||0)-Math.max(0,pendiente)*(bici?1.9:.6))
   let libre=maniobra&&i!==3?resto:Infinity,causa=maniobra?'maniobra':curva?'curva':'marcha'
   a.prioridad=maniobra?'maniobra':abrir?'dejar paso':a.urgente?'urgente':p.x< -10&&p.z>10&&p.z<38?'glorieta':'carril'
   function limite(x,motivo){if(x<libre){libre=x;causa=motivo}}
   if(a.previo){
    const b=a.previo
    const hueco=(pequena&&dosRuedas(b.tipo)?3.55:6.1)+Math.max(0,a.v-b.v)*.7+Math.max(0,a.v*(.65+estilo*.08)-2)
    limite(b.s-s-hueco,'cola #'+b.id)
   }
   if(a.hasta!=null)limite(Math.max(0,a.hasta-s),'destino')
   for(const e of externos)if(e.i===i&&e.s>s-1&&e.s-s<40)limite(Math.max(0,e.s-s-5.4),'incorporación')
   if(!maniobra){
    for(let n=0;n<controles.length;n++){
     const ctrl=controles[n],x=ctrl.s-s
     if(ctrl.via!==i||x<-.001||x>36)continue
     a.prioridad=ctrl.tipo
     if(ctrl.tipo==='stop'&&x<=.04&&a.v<.05)a.stop=n
     if(regular(ctrl.tipo,x,a.v,ctrl.ocupado?.(a,autos)??false,luz,a.stop===n))limite(x,ctrl.tipo)
    }
    if(i===1&&pasoComun.ceder&&s<=243)limite(243-s,'prioridad L1')
    const alPaso=pasoP2[i]-s
    if(pasoOcupado&&alPaso>4&&alPaso<34)limite(alPaso-5.3,'peatón')
    const l=lineas[i]-s
    if(l>=0&&l<45){
     a.prioridad=luz
     if(luz==='verde')a.pasar=false
     if(luz==='ámbar'&&!regular('semáforo',l,a.v,false,luz))a.pasar=true
     if(!a.pasar&&regular('semáforo',l,a.v,false,luz))limite(l,'semáforo · '+luz)
    }
    if(tramos?.[i]&&s<=tramos[i].inicio)limite(tramos[i].inicio-s,'desvío por procesión')
    if(m.cortejo)for(const r of m.cortejo){
     const x=r.x-p.x,z=r.z-p.z,delante=(x*(q.x-p.x)+z*(q.z-p.z))/d
     if(delante>0&&delante<42&&Math.hypot(x,z)**2-delante**2<8)limite(Math.max(0,delante-6),'cortejo en marcha')
    }
    // No bloquear la evacuación con un segundo corte genérico dentro del tramo.
    if(m.corte&&!Number.isFinite(tramos?.[i]?.inicio)&&s<=cierre[i])limite(cierre[i]-s,'corte procesional')
    if(a.plaza&&i===0&&s<=giro&&giro-s<14){
     a.intermitente=1
     vmax=Math.min(vmax,Math.sqrt(2.4+1.7*(giro-s)))
    }
    const espera=calles[3][0]
    if(espera&&espera.s>=ceder-.01){
     const x=(i===0?cruce:union)-s
     if(espera.pasoLibre&&x>=5)limite(x-5,'incorporación')
    }
    const desvio=calles[2][0]
    if(i===0&&desvio&&desvio.s<7&&s<=giro)limite(giro+desvio.s-s-6.15,'maniobra')
   }else if(i===3&&s<=ceder+.01){
    // Una sola reserva para atravesar el carril de entrada e incorporarse.
    const cerca=[cruce,union].some((x,n)=>calles[n].some(b=>b.s>x-(a.quieto>9?9:22)&&b.s<x+7))
    if(!cerca)a.pasoLibre=true
    if(!a.pasoLibre)limite(ceder-s,'ceda')
   }
   const cell=clave(p)
   for(let dx=-1;dx<=1;dx++)for(let dz=-2048;dz<=2048;dz+=2048){
    const cercanos=celdas.get(cell+dx+dz)
    if(!cercanos)continue
    for(const r of cercanos){
     const X=r.x-p.x,Z=r.z-p.z
     if(Math.abs(r.y-p.y)>1.9||Math.abs(X)+Math.abs(Z)>33)continue
     const delante=(X*(q.x-p.x)+Z*(q.z-p.z))/d
     if(delante>(r.reserva?(pequena?1.85:3.25):0)&&dist(via.en(s+signo*delante),r)<(r.reserva?1.48:radio))limite(delante-(pequena?3.15:4.45),'peatón')
    }
   }
   a.objetivo=prudente391(libre,vmax,Math.min(1,Math.max(0,libre)/4)*.35)
   a.freno=a.v>a.objetivo+.08||a.objetivo===0
   a.v+=Math.min((bici?1.1:a.urgente?2.56:1.95-estilo*.15)*dt,Math.max(-3.85*dt,a.objetivo-a.v))
   const avance=Math.min(Math.max(0,libre),a.v*dt,resto)
   a.s+=signo*avance;a.p=via.en(a.s)
   if(avance<dt*.001)a.v=0
   a.quieto=a.v<.05?a.quieto+dt:0
   a.motivo=a.v<.05||a.objetivo<vmax*.93?causa:curva?'curva':abrir?'dejar paso':maniobra?'maniobra':'marcha'
   a.estado=maniobra?(i===2?'aparcando':'saliendo'):a.v<.05?'detenido':'circulando'
   const anomalia=a.quieto>8&&!maniobra&&a.motivo==='marcha'
   if(anomalia&&!a.bloqueo){
    diagnostico.alertas++;m.caja?.registrar('detención',a.id,a.motivo,a.p)
    a.pasar=false;a.stop=null
   }
   a.bloqueo=anomalia
   if(a.motivo.startsWith('cola'))diagnostico.maxCola=Math.max(diagnostico.maxCola,a.quieto)
   if(a.quieto>240&&!a.aviso){diagnostico.atasco++;a.aviso=true;m.caja?.registrar('retención',a.id,a.motivo,a.p)}
   if(a.v>.1)a.aviso=false
   if(i===0&&a.plaza&&a.s>=giro){
    situar(a,2,a.s-giro);a.estado='aparcando';a.siguiente='estacionar'
   }else if(i===2&&via.largo-a.s<.001){
    situar(a,2,via.largo);a.v=a.objetivo=0;a.quieto=0;a.intermitente=0;a.freno=false
    a.estado=a.motivo='aparcado';a.siguiente='esperar al conductor';plaza.estado='ocupada'
    if(t-previoParking<240)diagnostico.bucles++
    previoParking=t;diagnostico.aparcamientos++
   }else if(i===4&&a.s<.001){
    situar(a,3,0);a.atras=false;a.plaza=null;a.v=0;plaza.estado='libre';plaza.auto=null
   }else if(i===3&&via.largo-a.s<.001){
    situar(a,1,union);a.siguiente='continuar';a.estado='circulando';a.pasoLibre=false
   }else if(!maniobra&&via.largo-a.s<.001){
    a.estado='fuera del mapa';a.fin=true;salidas++
    if(a.origen==='Calexón · P2')regreso={id:a.id,conductor:a.conductor,color:a.color,t:Math.max(t+420,previoParking+1200)}
   }
  }
  for(let i=autos.length-1;i>=0;i--)if(autos[i].fin)autos.splice(i,1)
  if(parking){
   const antes=autos.length
   servicioBus.paso(dt,hora,[...autos,...parking.lista],personas,m.corte,pasoComun.limiteBus)
   parking.paso(dt,hora,autos,m.corte,m.festivo,pasoComun.cerrado)
   if(autos.length>antes)diagnostico.entradas+=autos.length-antes
   else salidas+=antes-autos.length
  }
  if(diagnostico.entradas-salidas!==autos.length-autos.filter(a=>a.propio).length)diagnostico.perdidos++
  if(plaza.auto!=null&&!autos.some(a=>a.id===plaza.auto))diagnostico.huérfanos++
 }
 return {externos,servicioBus,parking,autos,paso,lineas,guardar,diagnostico,plazas,vias:vias35,get salidas(){return salidas}}
}
