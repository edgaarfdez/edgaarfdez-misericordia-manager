import {iniciarMente,experiencia,valorar,intencion,pagar,precio,enlace,conversar,nivel} from './ia394/mente.mjs'
import {cajaNegra} from './ia394/caja.mjs'
import {recordar,ocio} from './vida391/reglas.mjs'
import {obstaculos,registrar as incidente,seguimiento,agenda} from './autonomia38.mjs'
import {peatonal,superficie} from './suelo3612.mjs'
import {sentido,calzada,PASO44} from './cruce3611.mjs'
import {iniciales,rutina} from './necesidades3611.mjs'
import {personalidad,anotar,encuentro,vinculo} from './relaciones3611.mjs'
import {preparar,ocupar} from './propiedades3611.mjs'
// Un segundo de marcha equivale a un minuto de calendario, como en la procesión.
// Los domicilios y empleos son destinos de simulación asociados a nodos transitables.
// Ningún plan ni identificador depende de la posición de cámara.
import {abierto} from './ciudad34.mjs'
import {pisadaSF,barreraSF,mundoSF} from './accesoSF.mjs'
import {entradas} from './portales36.mjs'
import {inicio} from './rutas32.mjs'
export const accesos=[
 ['cap',-1.49,13.55,9.72,[-1.15,-1.16,-1.18,-1.18,-1.18,-1.18,-1.18,-1.18,-.98]],
 ['cap',1.49,12.25,9.72,[-1.13,-1.13,-1.12,-1.12,-1.12,-.98]],
 ['sm',-87.75,673.18,680.35,[13.51,13.69,13.85,13.94,14.13,14.51,14.7,14.89,15.08,15.46,15.65,15.65],-87.88],
 ['sf',74.1,605.55,616.72,[5.6,5.6,5.6,5.6,5.6,5.6,5.68,6,6.3,6.51,6.6],74.2],
 ['mercado',63.544,540.165,541.833,[-.38,-.37,-.36,-.32,-.31,-.3,-.28],66.858],
 ['mercado',83.52,536.755,540.056,[-.56,-.56,-.54,-.54,-.52,-.51,-.5],81.835]
]
const nombres='Aroa Antón Mara Luís Sabela Brais Elba Joel Candela Miguel Carme Mateo Uxía Iago Clara Lois Alma Roi Lara Diego Olalla Saúl Alba Teo Xiana Xoán Eva Dani Cora Andrés Sara André Antía Carlos Alicia Xurxo Nicolás Xosé Carme Paula María Iria Xavier Berta Noa Enzo Carmen Manuel Rosalía Antonio Mariña Estela Afonso Luz Antón Xiana Noelia Gonzalo Sofía Martín Inés Raúl Carola Ana Ramón Lidia Francisco Xela Bieito Olga Suso Pilar Amalia Arturo Amelia Xacobe Pepe Nerea Celia Maruxa Ricardo Tomás Helena Nuria Iván Anaís Sergio Xan Félix Xoana Elena Álex Amaro Breixo Isabel Ángel Rocío'.split(' ')
const apellidos='Lago Vieito Carballo Ponte Braña Lousa Soutelo Casal Río Pazo Vila Freixo Castro Paz Solís Graña Varela Fraga Amado Rama Outeiro Doval Gándara Vidal Eiroa Méndez Ríos Prados Fernández Gómez López Díaz García Martínez Castro Pereira Blanco Pérez Rodríguez Barreiro Pardo Pena Núñez Pena Otero Mosquera Seoane Santos Pazos Freire Quintela Silva Cid Torres Castro Vázquez Corral Lamas Souto Camba Pita Vilar Freitas Piñeiro Sánchez Cabanas Seijas Vilariño Matos Miranda Lema Alonso Teijeiro Fontán Suárez Domínguez Pena Vilela Calvo Rey Iglesias Veiga Fariña Durán'.split(' ')
const titulos={visita:'Visita personal',cap:'Misericordia',sm:'Santa María',sf:'San Francisco',mercado:'Mercado',plaza:'Praza Maior',jardin:'Noriega Varela',arco:'Porta de Carlos V',casa:'Casa',puente:'Ponte da Misericordia',terraza:'Terraza',banco:'Banco',laboral:'Trabajo',estudio:'Estudios',compra:'Compras',paseo:'Paseo',evento:'Cortejo',p2:'Calexón · P2'}
// Abanico completo para escapar de rincones, siempre pasa los mismos controles de suelo y ocupación.
const rescate=Array.from({length:48},(_,i)=>(i%2?1:-1)*Math.ceil(i/2)*Math.PI/24)
const punto=q=>({x:q.x+0,y:q.y+0,z:q.z+0}),d2=(p,q)=>(p.x-q.x)**2+(p.z-q.z)**2
const dist=(p,q)=>Math.sqrt(d2(p,q))
const par=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const perfiles=['vecino','turista','visitante','cofrade','vecino']
const celda=p=>Math.floor(p.x/3)+4096*Math.floor(p.z/3)
const offsets=[0,-1,1,-4096,4096,4095,4097,-4095,-4097]
const tope=n=>Math.max(1,Math.min(1000,Math.floor(n)||150))
const colocacion=(q,giro,lado,frente)=>({x:q.x+Math.cos(giro)*lado+Math.sin(giro)*frente,y:q.y,z:q.z-Math.sin(giro)*lado+Math.cos(giro)*frente})
export function vecinos(red,guardado,limite=150,bloqueo,seed=351993,caja=cajaNegra()){
 red=peatonal(red)
 const coste={ms:0,pasos:0,max:0,decisiones:0,aplazadas:0}
 const evento=(n,tipo,motivo)=>caja.registrar(tipo,n.id,motivo,n.a.punto)
 const gente=[],asientos=[],nodos=red.nodos,barrios=new Map(),index=new Map(),ocupados=new Set()
 const inicioRed=nodos.get(inicio),principal=inicioRed.grupo
 const lugares={plaza:[-51,575],arco:[-70.68,519.36],jardin:[-179,499],puente:[-69,404]}
 const sitios=Object.fromEntries(Object.entries(lugares).map(([k,[x,z]])=>[k,red.cerca(x,z,3,null)]))
 const portales=accesos.map(([tipo,x,z,fin,ys,xf=x],i)=>{
  const q=red.cerca(x,z,10),dest={x:xf,z:fin,y:ys.at(-1)}
  if(tipo==='sf'&&red.perfilSF){
   ;[dest.x,dest.z]=mundoSF(0,-.2)
   dest.y=red.perfilSF.y+1
  }
  return {tipo,q,dest,i,ys,x,z,usuario:null,apertura:0}
 })
 const viviendas=entradas(red,bloqueo).lista.map(preparar),porId=new Map(viviendas.map(p=>[p.id,p]))
 function asignar(q,id,plazas=1){
  const candidatos=viviendas.filter(p=>p.q.grupo===q.grupo&&p.residentes.length+plazas<=p.capacidad).sort((a,b)=>d2(q,a.q)-d2(q,b.q))
  return candidatos[id%Math.min(7,candidatos.length)]
 }
 const habitables=viviendas.filter(p=>p.capacidad>0&&barriosSeguros(p.q))
 function barriosSeguros(q){return red.componentes[q.grupo]>=24&&superficie(q.x,q.z)!=='asfalto'}
 const descanso=(n,j,vial)=>!n.conductor&&(n.id>objetivo||!(vial?.evento&&n.rol==='cofrade')&&(j.min>=1320+n.id*17%47||j.min<n.turno))
 const parking=red.cerca(30.69,-12.4,1)
 // Si queda cortado el itinerario largo, conservar la ida y vuelta al comercio accesible de P2.
 const trabajoP2=red.cerca(85.4,-5.62,1,null,parking.grupo)??red.cerca(32,3,6,null,parking.grupo)
 for(const q of nodos.values()){
  if(!barrios.has(q.grupo))barrios.set(q.grupo,[])
  barrios.get(q.grupo).push(q)
 }
 function mobiliario(tipo,x,z,giro){
  const q=red.cerca(x,z,1.5,null)
  if(!q)return
  const mesa=asientos.length/2
  for(const s of [-1,1]){
   const banco=tipo==='banco',pos=colocacion(q,giro,s*(banco?.325:.66),banco?-1.35:-1.85)
   asientos.push({...pos,id:asientos.length,tipo,mesa,giro:banco?giro:giro-s*Math.PI/2,nodo:q.id,ocupante:null})
  }
 }
 // Mobiliario de simulación, exento de las líneas principales del grafo.
 mobiliario('terraza',-55.71,578,Math.PI+.56)
 mobiliario('terraza',-60.43,581,Math.PI+.56)
 mobiliario('terraza',-46.5,577.5,-.51)
 mobiliario('banco',-179,499,Math.PI)
 mobiliario('banco',-185.75,499,Math.PI)
 let tiempo=0,semilla=seed>>>0,objetivo=tope(limite)
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const elegir=a=>a[Math.floor(azar()*a.length)]
 const metricas={quedadas:0,replanes:0,interrupciones:0,completadas:0,colasCanceladas:0,agotadas:0,alternativas:0,semaforos:0,entradas:0,salidas:0,conversaciones:0,viajes:0,capilla:0,bucles:0,regresos:0,desvios:0,fallos:0,esperasLargas:0,recogidas:0,asientos:0}
 const vecindario=q=>barrios.get(q.grupo)
 function local(q,min=55,max=220,recientes=[]){
  const b=vecindario(q)
  let mejor=q
  for(let i=0;i<42;i++){
   const p=elegir(b),d=dist(q,p)
   if(p.nivel!=='calle'||d>max||recientes.includes(p.id))continue
   if(d>=min)return p
   if(d>dist(q,mejor))mejor=p
  }
  return mejor
 }
 function perfil(n){
  personalidad(n);iniciarMente(n,tiempo);n.necesidades??=iniciales(n.id);n.animo??='Tranquilo'
  if(!n.trabajo&&n.edad<66&&n.rol!=='turista'){
   const q=nodos.get(n.centro)
   const p=viviendas.filter(v=>v.q.grupo===q.grupo&&v.uso==='vivienda'&&v.id!==n.hogar&&v.area>=65).sort((a,b)=>d2(a,q)-d2(b,q))[0]
   if(p){n.trabajo=p.id;n.centro=p.q.id}
  }
 }
 function crear(q,grupo=null,pariente=null,edad=null){
  const id=gente.length+1,compa=pariente?gente[pariente-1]:null
  edad??=id%11===0?66+id%20:id%9===0?14+id%4:20+(id*19)%45
  const rol=id===1?'secretaria':grupo==='turistas'?'turista':perfiles[id%5]
  const ocupacion=edad<19?'Estudiante':edad>=66?'Jubilación':rol==='secretaria'?'Secretaría':rol==='turista'?'Turismo':['Docencia','Comercio','Hostelería','Transporte','Administración'][id%5]
  if(!asignar(q,id,2)||!barriosSeguros(q)){
   const candidatos=habitables.filter(p=>p.residentes.length+2<=p.capacidad&&!ocupados.has(p.q.id))
   const libre=candidatos.sort((a,b)=>d2(q,a.q)-d2(q,b.q))[0]
   if(libre&&id!==22)q=libre.q
  }
  const familiar=grupo==='familia'||grupo==='pareja'
  const hogar=(familiar&&compa?porId.get(compa.hogar):null)??asignar(q,id,familiar&&!compa?2:1),casa=hogar?.q.id??q.id
  const n={id,rol,grupo,pareja:pariente,edad,ocupacion,aspecto:1+(id*7)%11,clase:id===1?'secundario':'ambiental',
   nombre:nombres[(id*13)%nombres.length]+' '+apellidos[(id*7+Math.floor(id/32))%apellidos.length]+' '+apellidos[(id*37+Math.floor(id/9)+11)%apellidos.length],
   ritmo:grupo==='deporte'?2.52:grupo==='familia'?1.1:grupo?1.32:edad>=66?.89:1.16+azar()*.37,
   casa,hogar:hogar?.id,centro:local(q,65,194).id,turno:compa?.turno??360+id*31%152,amigos:pariente?[pariente]:[],
   a:{punto:punto(q)},nodo:q.id,ruta:[],meta:null,indice:0,actividad:null,estado:'En camino',plan:'Paseo',destino:'Paseo',proxima:'Casa',medio:'A pie',
   v:0,giro:0,social:false,sentado:false,corre:grupo==='deporte',dentro:null,espera:0,puerta:null,asiento:null,
   fase:'libre',bloqueo:0,cita:0,reserva:0,ultimo:null,visita:-999,metros:0,recorrido:0,viajes:0}
  if(hogar)ocupar(hogar,n)
  else n.familia="F-"+id
  if(familiar&&compa)n.familia=compa.familia
  if(compa){compa.amigos.push(id);compa.pareja=id}
  perfil(n);gente.push(n);ocupados.add(q.id)
  return n
 }
 function viaje(n,q,tipo,puerta=null,motivo=null,prioridad=0){
  if(n.interlocutor)conversar(n,gente[n.interlocutor-1],tiempo,true)
  const actual=nodos.get(n.nodo)
  if(q&&actual&&actual.grupo!==q.grupo){
   if(tipo==='casa'||tipo==='visita'||tipo==='laboral'||tipo==='estudio'){evento(n,'sin conexión',tipo);n.espera=4;return false}
   const destinos=vecindario(actual)?.filter(b=>b.id!==actual.id&&b.nivel==='calle'&&dist(b,actual)>6)
   if(destinos?.length){
    q=destinos.sort((a,b)=>d2(a,q)-d2(b,q))[0]
    tipo='paseo';puerta=null;metricas.alternativas++
   }
  }
  const r=q&&red.ruta(n.nodo,q.id)
  if(!r){
   metricas.fallos++;evento(n,'sin ruta',q?.id)
   if(q)experiencia(n,q.id,-32,tiempo)
   const origen=nodos.get(n.nodo)
   const opcion=origen?.salidas.find(([id])=>id!==q?.id&&red.ruta(n.nodo,id))
   liberar(n);n.puerta=null;n.fase='libre';n.espera=2+n.ia.paciencia*3;n.v=0;n.estado='Revisando ruta'
   if(opcion){metricas.alternativas++;viaje(n,nodos.get(opcion[0]),'paseo')}
   return false
  }
  n.control=null;n.meta=q.id;n.ruta=r.camino;n.indice=r.camino.length>1?1:0;n.fase='viaje';n.puerta=puerta
  n.actividad=tipo;n.destino=titulos[tipo]||tipo;n.estado='En camino';n.plan=n.corre?'Carrera':tipo==='casa'?'Regreso':puerta!==null&&tipo!=='mercado'?'Visita':n.destino
  n.proxima=tipo==='casa'?'Descanso':tipo==='laboral'?'Regreso':tipo==='terraza'?'Encuentro':tipo==='p2'?'Conducir':'Paseo'
  n.espera=0;n.bloqueo=0;n.recorrido=0;n.viajes++;n.ia.salida=tiempo
  n.sinAvance=0;n.esperaPasoDesde=null;n.social=false
  intencion(n,motivo??({casa:'Volver al domicilio',laboral:'Turno de trabajo',estudio:'Horario de clase',evento:'Convocatoria',visita:'Visita acordada',p2:'Recoger el vehículo'}[tipo]||n.destino),prioridad||(['laboral','estudio','casa'].includes(tipo)?92:34))
  evento(n,'ruta',tipo+' · '+q.id+' · '+Math.round(r.metros)+' m · '+n.ia.motivo)
  return true
 }
 function buscarAsiento(n,tipo,elegido,motivo,prioridad){
  if(n.ia.saldo<(precio[tipo]??0))return false
  const pareja=gente[n.pareja-1]
  const a=elegido||asientos.find(a=>a.tipo===tipo&&!a.ocupante&&a.mesa===asientos[pareja?.asiento]?.mesa)
   ||asientos.find(a=>a.tipo===tipo&&!a.ocupante)
  if(!a||a.ocupante||nodos.get(a.nodo).grupo!==nodos.get(n.nodo).grupo)return false
  if(!viaje(n,nodos.get(a.nodo),tipo,null,motivo,prioridad))return false
  a.ocupante=n.id;n.asiento=a.id
  n.ia.reservaHasta=tiempo+Math.max(45,n.ruta.length*5+45)
  return true
 }
 function liberar(n){
  if(n.interlocutor)conversar(n,gente[n.interlocutor-1],tiempo,true)
  if(n.asiento!=null){const a=asientos[n.asiento];if(a?.ocupante===n.id)a.ocupante=null;n.asiento=null}
  n.ia.reservaHasta=null
  n.sentado=false;n.social=false
 }
 function visitar(n,i){
  if((precio[portales[i].tipo]??0)>n.ia.saldo)return false
  return viaje(n,portales[i].q,portales[i].tipo,i)}
 function arranque(){
  // Distribución de partida. Las parejas conservan relación y horarios tras el primer viaje.
  const cerca=(x,z)=>red.cerca(x,z,3)
  const duo=(a,b,tipo,edad=33,edad2=29)=>{
   const u=crear(cerca(...a),tipo,null,edad),v=crear(cerca(...b),tipo,u.id,edad2)
   return [u,v]
  }
  viaje(crear(cerca(-3.1,14.09)),sitios.plaza,'plaza')
  visitar(crear(cerca(2.15,12.43)),1)
  for(const n of duo([-6.27,15],[-7.67,15.44],'amigos'))viaje(n,sitios.jardin,'jardin')
  for(const n of duo([-13.71,15.16],[-15.62,14.73],'familia',42,8))viaje(n,cerca(-210,32),'paseo')
  // Entrenar dentro de un componente continuo, evitando fijar como meta un arco desconectado.
  const atletismo=habitables.filter(p=>p.q.grupo===sitios.plaza.grupo&&p.residentes.length+2<=p.capacidad)
   .sort((a,b)=>a.q.z-b.q.z)[0]
  const pista=atletismo?.q??sitios.plaza
  const extremo=vecindario(pista).filter(q=>q.nivel==='calle').sort((a,b)=>d2(b,pista)-d2(a,pista))[0]
  const corredor=crear(pista,'deporte',null,33)
  const salida=nodos.get(pista.salidas[0][0])
  for(const n of [corredor,crear(salida,'deporte',corredor.id,29)])viaje(n,extremo,'deporte')
  visitar(crear(cerca(-11.8,15.6)),0)
  for(const n of duo([-51,575],[-49.5,575.83],'amigos',28,25))buscarAsiento(n,'terraza')
  for(const n of duo([-174.1,500.46],[-175.73,498.61],'amigos',72,70))buscarAsiento(n,'banco')
  for(const n of duo([-54,570],[-53,571.67],'estudiantes',15,17))viaje(n,sitios.arco,'arco')
  for(const n of duo([-69.545,648.719],[-69.293,650.597],'turistas'))viaje(n,sitios.plaza,'plaza')
  for(const i of [2,3,4,5])visitar(crear(portales[i].q),i)
  const conductor=crear(parking,null,null,44)
  if(!conductor.hogar)ocupar(habitables.find(p=>p.residentes.length<p.capacidad),conductor)
  conductor.conductor=true;conductor.dentro='coche';conductor.medio='Coche';conductor.estado='Conduciendo';conductor.ocupacion='Comercio'
  conductor.destino=titulos.p2;conductor.centro=trabajoP2.id
 }
 function ampliar(){
  const focos=[inicioRed,sitios.plaza,sitios.arco,sitios.jardin,sitios.puente,portales[2].q,portales[5].q,parking]
  let intentos=0
  while(gente.length<objetivo&&intentos++<3000){
   const f=intentos>objetivo?elegir(habitables).q:focos[(gente.length+intentos)%focos.length]
   const q=local(f,2,34+objetivo*.34+intentos*.14)
   if(!barriosSeguros(q)||!asignar(q,gente.length+1,2)||ocupados.has(q.id)||gente.some(n=>!n.dentro&&d2(q,n.a.punto)<1))continue
   const par=gente.at(-1),juntos=gente.length%19===0&&par?.edad>=21&&!par.pareja&&par.hogar&&porId.get(par.hogar)?.capacidad>porId.get(par.hogar)?.residentes.length&&nodos.get(par.nodo).grupo===q.grupo
   if(juntos)par.grupo='pareja'
   const n=juntos?crear(q,'pareja',par.id,Math.max(21,par.edad+2)):crear(q)
   if(tiempo>0&&n.hogar){const p=porId.get(n.hogar);n.nodo=n.casa;n.a.punto={x:p.x,z:p.z,y:p.q.y};n.dentro='casa';n.espera=azar()*30}
  }
 }
 function charla(n,b){
  const mal=n.rasgo==='Reservado'&&b.rasgo==='Sociable'&&azar()<.22
  encuentro(n,b,tiempo,mal?-6:8+Math.floor(azar()*7))
  n.social=b.social=true;n.espera=b.espera=(mal?2:4)+azar()*(n.rasgo==='Sociable'?10:5);n.cita=b.cita=tiempo+58+azar()*60
  n.giro=par(n.a.punto,b.a.punto);b.giro=n.giro+Math.PI
  n.estado=b.estado='Conversando';n.v=b.v=0
  for(const [a,c] of [[n,b],[b,n]])if(!a.amigos.includes(c.id)){a.amigos.push(c.id);if(a.amigos.length>10)a.amigos.splice(a.pareja?1:0,1)}
  enlace(n,b,tiempo,n.espera)
  evento(n,'saludo',b.id);metricas.conversaciones++
 }
 // El mismo par de plazas se comprueba y reserva en el turno de la despedida.
 function quedar(a,b,j){
  if(!b||j.hora<10||j.hora>=20||j.lluvia>.35||a.ia.quedar>tiempo||b.ia.quedar>tiempo)return
  const libre=n=>!n.dentro&&!n.conductor&&n.fase==='viaje'&&n.puerta==null&&n.asiento==null&&
   ['paseo','plaza','jardin','arco','compra'].includes(n.actividad)&&!calzada(n.nodo)
  if(!libre(a)||!libre(b)||a.relaciones[b.id]?.valor<1)return
  const opciones=asientos.filter((s,i)=>i%2===0&&!s.ocupante&&!asientos[i+1].ocupante&&
   Math.min(a.ia.saldo,b.ia.saldo)>=(precio[s.tipo]??0)&&dist(s,a.a.punto)<90)
  opciones.sort((s,t)=>d2(s,a.a.punto)-d2(t,a.a.punto))
  for(const s of opciones){
   const u=red.ruta(a.nodo,s.nodo),v=red.ruta(b.nodo,s.nodo)
   if(!u||!v||Math.max(u.metros/a.ritmo,v.metros/b.ritmo)>Math.min(110,1250-j.min))continue
   buscarAsiento(a,s.tipo,s,'Quedada con '+b.nombre.split(' ')[0],72)
   buscarAsiento(b,s.tipo,asientos[s.id+1],'Quedada con '+a.nombre.split(' ')[0],72)
   a.ia.quedar=b.ia.quedar=tiempo+240;metricas.quedadas++
   evento(a,'quedada',b.id+' · '+s.tipo);return
  }
 }
 function elegirPlan(n,q,j,locales){
  const opciones=[],par=gente[n.pareja-1]
  function opcion(tipo,p,cierre,disponible,exterior,favorito,datos){
   if(!p||p.grupo!==q.grupo||p.id===q.id&&tipo!=='banco'&&tipo!=='terraza')return
   const d=dist(q,p)
   if(d>225)return
   const amigo=n.amigos.map(id=>gente[id-1]).find(b=>b&&(b.meta===p.id||b.nodo===p.id)&&b.actividad===tipo)
   opciones.push({tipo,id:p.id,p,d,cierre,cola:0,disponible,exterior,favorito,amigo,...datos})
  }
  for(const p of locales)opcion(p.tipo,p.q,p.tipo==='mercado'?900:1260,true,false,n.preferencia==='Culto'&&p.tipo!=='mercado',{puerta:p.i,cola:colas[p.i]})
  if(j.hora>=8&&j.hora<21)for(const a of asientos){
   if(a.ocupante)continue
   const junto=asientos[a.id^1].ocupante
   opcion(a.tipo,nodos.get(a.nodo),1260,true,true,par?.id===junto||a.tipo==='terraza'&&n.preferencia==='Terraza',{asiento:a,cola:junto&&junto!==par?.id?1:0})
  }
  opcion('jardin',sitios.jardin,1260,j.luz>.4,true,n.preferencia==='Jardines'||n.corre)
  opcion('plaza',sitios.plaza,1310,true,true,n.rasgo==='Sociable')
  if(n.hogar&&!(n.domestico>tiempo))opcion('casa',nodos.get(n.casa),1440,true,false,false)
  const o=valorar(n,j,tiempo,opciones)
  if(!o)return false
  if(o.asiento){
   if(!buscarAsiento(n,o.tipo,o.asiento,o.motivo,o.prioridad))return false
   // Invitar solo a un acompañante disponible, próximo y sin compromiso incompatible.
   const otra=asientos[o.asiento.id^1]
   if(par&&otra&&!otra.ocupante&&!par.dentro&&!par.social&&!par.espera&&par.fase==='viaje'&&
    par.asiento===null&&par.puerta===null&&['paseo','plaza','jardin'].includes(par.actividad)&&
    !calzada(par.nodo)&&!descanso(par,j)&&dist(n.a.punto,par.a.punto)<18&&
    par.ia.saldo>=(precio[o.tipo]??0)&&red.ruta(par.nodo,otra.nodo)){
    if(buscarAsiento(par,o.tipo,otra,'Quedada con '+n.nombre.split(' ')[0],o.prioridad))metricas.quedadas++
   }
   return true
  }
  return viaje(n,o.p,o.tipo,o.puerta??null,o.motivo,o.prioridad)
 }
 const colas=new Uint16Array(portales.length)
 function decidir(n,j,vial){
  const q=nodos.get(n.nodo),h=j.hora,i=n.id,b=gente[n.pareja-1]
  const localAbierto=portales.filter(p=>p.q.grupo===q.grupo&&p.tipo!==n.ultimo&&colas[p.i]<2&&n.ia.saldo>=(precio[p.tipo]??0)&&abierto(p.tipo,j)&&dist(q,p.q)<220&&tiempo-n.visita>130)
  if(descanso(n,j,vial)&&n.hogar){
   if(q.id!==n.casa)return viaje(n,nodos.get(n.casa),'casa')
   n.fase='portal';return
  }
  if(vial?.culto?.grupo.has(n.id)&&n.ultimoCulto!==vial.culto.id){
   const cap=localAbierto.find(p=>p.tipo==='cap')
   if(cap){n.ultimoCulto=vial.culto.id;return visitar(n,cap.i)}
  }
  if(b&&b.meta&&nodos.get(b.meta)?.grupo===q.grupo&&b.actividad!=='laboral'&&b.actividad!=='estudio'&&b.actividad!=='visita'&&b.meta!==n.meta&&b.fase==='viaje'&&b.asiento===null&&b.puerta===null&&n.nodo!==b.meta&&tiempo>=n.reserva&&b.actividad!=='casa')return viaje(n,nodos.get(b.meta),b.actividad)
  if(vial?.evento&&n.rol==='cofrade'&&q.grupo===principal&&n.actividad!=='evento'){
   const f=vial.evento.foco
   const a=red.cerca(f.x,f.z,10,null,q.grupo)
   if(a&&dist(q,a)<230)return viaje(n,a,'evento')
  }
  if((n.jornada==null||n.jornada!==j.fecha?.getTime())&&!j.festivo&&h>=n.turno/60&&h<11&&n.edad<66&&n.rol!=='turista'&&n.centro!==q.id&&(!j.verano||n.edad>=19)&&n.actividad!=='laboral'&&n.actividad!=='estudio')return viaje(n,nodos.get(n.centro),n.edad<19?'estudio':'laboral')
  if(n.invitacion>tiempo&&porId.has(n.anfitrion)&&n.actividad!=='visita'){
   return viaje(n,porId.get(n.anfitrion).q,'visita')
  }
  if(n.hogar&&!n.conductor&&q.id!==n.casa&&!(n.domestico>tiempo)&&Math.min(n.necesidades.Energía,n.necesidades.Higiene,n.necesidades.Saciedad)<26){
   const mercado=localAbierto.find(p=>p.tipo==='mercado')
   if(mercado&&n.necesidades.Saciedad<26)return visitar(n,mercado.i)
   n.domestico=tiempo+170;return viaje(n,nodos.get(n.casa),'casa')
  }
  if(n.hogar&&j.lluvia>.7&&i%4&&q.id!==n.casa&&!(n.domestico>tiempo))return viaje(n,nodos.get(n.casa),'casa')
  if(n.ia.pendiente&&j.lluvia<.32){
   const plan=n.ia.pendiente;n.ia.pendiente=null
   if(plan.hasta>tiempo&&h<21){
    if(['terraza','banco'].includes(plan.tipo)){
     if(buscarAsiento(n,plan.tipo,null,'Retomar el plan tras la lluvia',58))return
    }else if(nodos.has(plan.meta)&&viaje(n,nodos.get(plan.meta),plan.tipo,null,'Retomar el paseo',58))return
   }
  }
  if(h>15&&h<19&&!(n.proximaVisita>tiempo)&&n.amigos.length){
   const amigo=n.amigos.map(id=>gente[id-1]).find(a=>a?.dentro==='casa'&&a.edad>=18&&n.edad>=18&&a.hogar!==n.hogar&&(a.relaciones[n.id]?.valor??0)>=32&&dist(q,a.a.punto)<90)
   if(amigo&&porId.get(amigo.hogar)?.q.grupo===q.grupo){n.anfitrion=amigo.hogar;n.invitacion=tiempo+120;n.proximaVisita=tiempo+380;return viaje(n,porId.get(n.anfitrion).q,'visita')}
  }
  const acto=localAbierto.find(p=>j.agenda?.some(a=>a.activa&&a.sitio===p.tipo))
  if(acto&&i%3)return visitar(n,acto.i)
  if(!n.conductor&&tiempo>=(n.ia.propuesta??0)){
   n.ia.propuesta=tiempo+30+n.id%19
   if(elegirPlan(n,q,j,localAbierto))return
  }
  if(!n.conductor&&!(n.agendaHasta>tiempo)){
   const plaza=sitios.plaza
   const plan=agenda(n,h,localAbierto,plaza?.grupo===q.grupo?dist(q,plaza):Infinity)
   if(plan&&plan!==n.ultimo){
    n.agendaHasta=tiempo+125
    if(plan==='mercado')return visitar(n,localAbierto.find(p=>p.tipo===plan).i)
    if(plan==='plaza'&&q!==plaza)return viaje(n,plaza,plan)
    if(plan==='casa'&&n.casa!==q.id)return viaje(n,nodos.get(n.casa),plan)
   }
  }
  const visita=ocio(n,j,localAbierto)
  if(visita)return visitar(n,visita.i)
  if(localAbierto.length&&(azar()<.3+(j.santa?.24:0)||n.rol==='cofrade'))return visitar(n,elegir(localAbierto).i)
  if(q.z>450&&j.lluvia<.5&&h>8&&h<21&&n.ultimo!=='terraza'&&n.ultimo!=='banco'&&(azar()<(j.verano?.44:.23)||b?.asiento!=null)){
   if(buscarAsiento(n,b?.asiento!=null?asientos[b.asiento].tipo:n.edad>=66?'banco':'terraza'))return
  }
  // Visitas diurnas por el grafo existente, sin crear ciudadanos adicionales.
  if(q.grupo===sitios.jardin?.grupo&&sitios.jardin&&q.z>405&&dist(q,sitios.jardin)>28&&dist(q,sitios.jardin)<260&&
     j.lluvia<.32&&j.luz>.46&&h>8&&h<21&&n.ultimo!=='jardin'&&
     (n.corre||n.grupo||n.rol==='turista')&&azar()<(j.verano?.38:.22)+(n.preferencia==='Jardines'?.2:0))return viaje(n,sitios.jardin,'jardin')
  if(q.grupo===sitios.plaza?.grupo&&q.z>490&&n.rol==='turista'&&n.actividad!=='plaza'&&azar()<.5)return viaje(n,sitios.plaza,'plaza')
  const target=local(q,n.corre?175:55,n.corre?385:j.lluvia>.5?113:245,n.recientes)
  if(target===q){
   n.recientes=[]
   const prox=q.salidas.find(([id])=>id!==n.anterior)??q.salidas[0]
   if(prox)viaje(n,nodos.get(prox[0]),'paseo')
   return
  }
  viaje(n,target,h>=10&&h<19&&i%4===0&&!n.grupo&&n.ultimo!=='compra'?'compra':'paseo')
 }
 function finViaje(n,j,auto){
  n.recientes=[...(n.recientes||[]).slice(-4),n.nodo]
  recordar(n,tiempo);evento(n,'llegada',n.actividad);metricas.viajes++
  if(['jardin','plaza','paseo','evento'].includes(n.actividad)){
   experiencia(n,n.nodo,6,tiempo);metricas.completadas++
  }
  if(n.recientes.length===5&&new Set(n.recientes).size<3&&n.fase==='viaje'&&!n.conductor){
   evento(n,'trayecto repetido',n.nodo);n.ia.propuesta=tiempo
   experiencia(n,n.nodo,-26,tiempo)
  }
  n.ultimo=n.actividad;n.v=0
  if(n.actividad==='p2'){
   if(auto){auto.pendiente=false;metricas.recogidas++}
   n.dentro='coche';n.estado='Conduciendo';n.medio='Coche';n.fase='libre';return
  }
  if(n.puerta!==null){
   const p=portales[n.puerta]
   if(!abierto(p.tipo,j)||gente.filter(b=>b.dentro===p.tipo).length>=12){
    experiencia(n,n.nodo,-36,tiempo);evento(n,'cambio','cerrado o completo')
    n.puerta=null;n.fase='libre';n.espera=1;return
   }
   n.fase='cola';n.inicioCola=tiempo;n.estado='Esperando acceso';return
  }
  if(n.asiento!==null){n.fase='acercarse';return}
  n.fase='libre'
  if(n.actividad==='casa'){n.fase='portal';return}
  if(!n.conductor&&(n.actividad==='visita'||['laboral','estudio'].includes(n.actividad)&&n.trabajo)){
   if(n.actividad==='visita'&&(!(n.invitacion>tiempo)||!porId.has(n.anfitrion))){
    n.invitacion=0;n.estado='Invitación caducada';evento(n,'cambio',n.estado);return
   }
   if(n.actividad!=='visita'&&(j.festivo||j.min>=(n.edad<19?820:940)+n.id%65)){
    n.estado='Fin del turno';n.jornada=j.fecha?.getTime();evento(n,'cambio',n.estado);return
   }
   n.acceso=n.actividad==='visita'?n.anfitrion:n.trabajo
   n.fase='portal';return
  }
  if(!n.conductor&&['laboral','estudio'].includes(n.actividad)){
   n.jornada=j.fecha?.getTime()
   n.estado=n.destino;n.espera=0
   return
  }
  if(n.conductor&&n.actividad==='laboral'){
   n.dentro=n.actividad;n.estado=n.actividad==='casa'?'Descanso':n.destino
   n.espera=n.actividad==='compra'?22+azar()*31:n.actividad==='casa'?25+azar()*47:n.conductor?128:Math.max(58,805+n.id%62-j.min)
   if(n.actividad==='casa')metricas.regresos++
  }else{
   n.espera=0;n.estado='En camino';n.reserva=tiempo+10
  }
 }
 function actualizarAcceso(n,p,dt,j){
  if(n.fase==='cola'&&(!abierto(p.tipo,j)||gente.filter(b=>b.dentro===p.tipo).length>=12)){
   n.puerta=null;n.fase='libre';n.visita=tiempo;n.estado='Cambio de plan';n.v=0
   experiencia(n,p.q.id,-38,tiempo);evento(n,'cambio','cierre o aforo');metricas.colasCanceladas++
   return
  }
  if(n.fase==='entrada'&&!abierto(p.tipo,j)){
   n.fase='salida';n.estado='Salida';n.visita=tiempo;experiencia(n,p.q.id,-38,tiempo)
   evento(n,'cambio','cierre en el umbral');metricas.interrupciones++
  }
  const pos=n.a.punto
  const salida=n.fase==='salida',dest=salida?p.q:p.dest
  if(n.fase==='cola'){
   if(p.usuario!==null||gente.some(b=>b.dentro===p.tipo&&b.puerta===p.i&&b.espera<=0)){
    n.inicioCola??=tiempo
    if(tiempo-n.inicioCola>2+4*n.ia.paciencia){
     experiencia(n,p.q.id,-33,tiempo);evento(n,'cola','espera agotada')
     metricas.colasCanceladas++
     n.fase='libre';n.puerta=null;n.visita=tiempo;n.estado='Cambio de plan'
    }
    return
   }
   p.usuario=n.id;n.fase='entrada';n.estado='Entrada'
  }
  if(p.apertura<.88){n.v=0;return}
  const d=dist(pos,dest)
  if(d<.025){
   p.usuario=null;n.v=0;n.fase='libre'
   if(salida){
    n.puerta=null;n.estado='Paseo';metricas.salidas++
   }else{
    n.dentro=p.tipo;pagar(n,p.tipo);experiencia(n,p.q.id,13,tiempo);evento(n,'entrada',p.tipo)
    if(p.tipo!=='mercado'){
     const sitios=new Set(gente.filter(b=>b!==n&&b.dentro===p.tipo).map(b=>b.sitio36))
     let i=0;while(sitios.has(i))i++
     n.sitio36=i
     const u=i%2?1.48:-1.18,v=5.2+.98*Math.floor(i/2)
     n.interior=p.tipo==='sm'?{x:-87.86+u*Math.cos(.15)+v*Math.sin(.15),z:680.5-u*Math.sin(.15)+v*Math.cos(.15),y:15.65}:
      p.tipo==='sf'?{x:74.22+u+.23*v,z:616.82+v-.23*u,y:p.dest.y}:
      {x:p.x+(i%2?.34:-.34),z:8.95-.73*Math.floor(i/2),y:-.98}
    }
    n.estado=p.tipo==='mercado'?'Compras':n.rol==='cofrade'?'Preparativos':'Visita'
    n.espera=32+azar()*52+(n.rol==='cofrade'?24:0)
    if(tiempo-n.visita<30)metricas.bucles++
    n.visita=tiempo;metricas.entradas++
    if(p.tipo==='cap')metricas.capilla++
   }
   return
  }
  if(!salida&&cederAcceso(n,dest,dt*1.08)){
   n.v=0
   if((n.cola36||0)>4){n.fase='salida';n.estado='Salida';n.visita=tiempo;metricas.interrupciones++;evento(n,'cambio','umbral ocupado')}
   return
  }
  if(salida&&d<1.6){
   const siguiente={x:pos.x+(dest.x-pos.x)*Math.min(1,dt*1.08/d),z:pos.z+(dest.z-pos.z)*Math.min(1,dt*1.08/d)}
   if(proximos(pos).some(b=>b!==n&&!b.dentro&&d2(siguiente,b.a.punto)<.57**2&&d2(siguiente,b.a.punto)<d2(pos,b.a.punto))){
    p.usuario=null;n.v=0;n.fase='libre';n.puerta=null;n.estado='Paseo';metricas.salidas++;return
   }
  }
  n.v=1.08;n.giro=par(pos,dest)
  const k=Math.min(1,dt*n.v/d)
  pos.x+=(dest.x-pos.x)*k;pos.z+=(dest.z-pos.z)*k
  const t=Math.max(0,1-dist(pos,p.dest)/dist(p.q,p.dest))*(p.ys.length-1)
  const a=Math.floor(t)
  pos.y=(p.tipo==="sf"&&red.perfilSF?pisadaSF(red.perfilSF,pos.x,pos.z):undefined)??p.ys[a]+((p.ys[a+1]??p.ys[a])-p.ys[a])*(t-a)
 }
 function cederAcceso(n,fin,paso){
  const pos=n.a.punto,k=Math.min(1,paso/(dist(pos,fin)||1))
  const siguiente={x:pos.x+k*(fin.x-pos.x),z:pos.z+k*(fin.z-pos.z)}
  const rival=proximos(pos).find(b=>b!==n&&!b.dentro&&Math.abs(b.a.punto.y-pos.y)<1.5&&
   d2(siguiente,b.a.punto)<.59**2&&d2(siguiente,b.a.punto)<d2(pos,b.a.punto))
  if(!rival){n.cola36=0;return false}
  n.cola36=(n.cola36||0)+paso
  if(n.cola36<.72)return true
  const dx=fin.x-pos.x,dz=fin.z-pos.z,d=Math.hypot(dx,dz)||1
  for(const signo of [1,-1]){
   const x=pos.x+signo*dz/d*paso,z=pos.z-signo*dx/d*paso
   if(bloqueo?.(x,z,'calle')&&!bloqueo(pos.x,pos.z,'calle'))continue
   if(proximos(pos).some(b=>b!==n&&!b.dentro&&d2({x,z},b.a.punto)<.59**2))continue
   pos.x=x;pos.z=z;n.giro=Math.atan2(signo*dz,-signo*dx)
   return true
  }
  return true
 }
 function direccion(n,q,dt){
  const p=n.a.punto,d=dist(p,q)
  if(d<.012)return true
  const t=Math.min(1,dt*.95/d)
  n.v=.95;n.giro=par(p,q)
  for(const k of ['x','y','z'])p[k]+=(q[k]-p[k])*t
  return false
 }
 function sentarse(n,dt){
  const a=asientos[n.asiento],salida=n.fase==='levantarse'
  // Salir por el lado propio de la mesa, sin converger en el centro.
  const base=nodos.get(a.nodo)
  const destino=salida?{x:a.x*.38+base.x*.62,y:base.y,z:a.z*.38+base.z*.62}:a
  if(salida&&dist(n.a.punto,base)<1.22&&proximos(n.a.punto).some(b=>b!==n&&d2(destino,b.a.punto)<.6**2)){
   liberar(n);n.fase='libre';n.estado='Paseo';return
  }
  // El acceso al asiento también atraviesa la banda de circulación.
  const pos=n.a.punto,k=Math.min(1,dt*.95/(dist(pos,destino)||1))
  const siguiente={x:pos.x+k*(destino.x-pos.x),z:pos.z+k*(destino.z-pos.z)}
  if(proximos(pos).some(b=>b!==n&&!b.dentro&&d2(siguiente,b.a.punto)<.59**2&&d2(siguiente,b.a.punto)<d2(pos,b.a.punto))){
   n.v=0;n.esperaMesa=(n.esperaMesa||0)+dt
   if(n.esperaMesa>3){liberar(n);n.fase='libre';n.esperaMesa=0;n.estado='Cambio de plan'}
   return
  }
  n.esperaMesa=0
  if(!direccion(n,destino,dt))return
  if(salida){liberar(n);n.estado='Paseo';n.fase='libre';return}
  pagar(n,a.tipo);experiencia(n,a.nodo,12,tiempo);evento(n,'asiento',a.tipo+' '+a.id)
  n.fase='sentado';n.estado=a.tipo==='banco'?'Descanso':'Terraza';n.v=0;n.sentado=true;n.giro=a.giro
  n.espera=28+azar()*47;metricas.asientos++
  const b=gente[asientos[n.asiento^1].ocupante-1]
  if(b?.sentado){
   n.espera=b.espera=Math.max(n.espera,b.espera);n.social=b.social=true;n.estado=b.estado='Conversando'
   enlace(n,b,tiempo,Math.min(16,n.espera))
   encuentro(n,b,tiempo,15);metricas.conversaciones++
  }
 }
 // El paso legal es una propiedad del arco estático. No recorrer las salidas en cada fotograma.
 const pasosLegales=new Map()
 for(const q of nodos.values())for(const [id,,tipo] of q.salidas)if(tipo==='paso'){
  if(!pasosLegales.has(q.id))pasosLegales.set(q.id,new Set())
  pasosLegales.get(q.id).add(id)
 }
 const lotes=[]
 const cercanos=[],indiceVial=obstaculos(),activos=indiceVial.todos
 function proximos(pos){
  cercanos.length=0
  const k=celda(pos)
  for(const off of offsets){
   const grupo=index.get(k+off)
   if(grupo)for(const b of grupo)if(Math.abs(pos.y-b.a.punto.y)<1.5&&d2(pos,b.a.punto)<4.84)cercanos.push(b)
  }
  return cercanos
 }
 function peaton(n,dt,j,auto){
  const pos=n.a.punto
  let q=nodos.get(n.ruta[n.indice])
  if(q&&red.cerrado(q.id)){
   if(n.ia.reintento>tiempo){n.v=0;n.estado='Revisando ruta';return}
   const otra=red.ruta(n.nodo,n.meta)
   n.v=0;n.control=null;metricas.replanes++
   evento(n,'corte',q.id+(otra?' · desvío':' · alternativa'))
   if(otra){n.ruta=otra.camino;n.indice=otra.camino.length>1?1:0;metricas.desvios++}
   else{
    n.ia.reintento=tiempo+3+n.ia.paciencia*4
    if(!n.conductor){
     experiencia(n,n.meta,-42,tiempo);liberar(n);n.puerta=null
     n.fase='libre';n.espera=.5;n.estado='Cambio de plan';n.visita=tiempo
    }
   }
   return
  }
  const atrio=Math.abs(pos.x)<6&&pos.z>11&&pos.z<16
  // No liberar el cruce al entrar en el radio de llegada si aún queda carril bajo los pies.
  const bordillo=q=>calzada(n.nodo)&&!calzada(q.id)||n.ruta[n.indice+1]&&sentido(q.id,n.ruta[n.indice+1])
  while(q&&!red.cerrado(q.id)&&dist(q,pos)<(bordillo(q) ? (superficie(pos.x,pos.z)==='acera' ? .42 : .24) : atrio&&n.bloqueo>.8?1.18:n.indice===n.ruta.length-1?.66:.83)){
   if(n.nodo!==q.id)n.ultimoDesvio=null;n.anterior=n.nodo;n.nodo=q.id;q=nodos.get(n.ruta[++n.indice])
  }
  if(q&&red.cerrado(q.id)&&q.id!==n.nodo){
   n.v=0;n.estado='Revisando ruta'
   if(!(n.proximaRevision>tiempo)){
    n.proximaRevision=tiempo+1+n.id%5*.1
    const otra=red.ruta(n.nodo,n.meta)
    if(otra){n.ruta=otra.camino;n.indice=0;n.control=null;metricas.desvios++}
   }
   return
  }
  if(!q&&(!n.meta||n.nodo!==n.meta||dist(pos,nodos.get(n.nodo))>1.3)){
   metricas.agotadas++
   viaje(n,nodos.get(n.meta),n.actividad,n.puerta)
   return
  }
  if(!q){if(n.actividad==='p2'){n.fase="hastaP2";return}finViaje(n,j,auto);return}
  const enCruce=calzada(n.nodo),sent=sentido(n.nodo,q.id)
  if(sent){
   const rojo=j.luzVial&&j.luzVial!=='peatones'
   const contrario=!rojo&&gente.some(b=>b!==n&&!b.dentro&&b.sentidoPaso===-sent&&
    (calzada(b.nodo)||b.cruzandoHasta>tiempo))
   if(rojo||contrario){
    if(n.esperaPasoDesde==null){n.esperaPasoDesde=tiempo;metricas.semaforos++}
    n.estado=rojo?'Semáforo':'Paso de peatones';n.v=0;n.control=null
    if(tiempo-n.esperaPasoDesde>43){
     const otra=red.ruta(n.nodo,n.meta,false,'desvio',q.id)
     n.esperaPasoDesde=null
     if(otra){n.ruta=otra.camino;n.indice=1;metricas.desvios++}

    }
    return
   }
   n.sentidoPaso=sent;n.cruzandoHasta=tiempo+1.4
  }else if(!enCruce)n.sentidoPaso=0
  n.esperaPasoDesde=null
  // Un giro lateral puede sumar metros sin acercarse al siguiente nodo.
  const restante=dist(pos,q)
  if(n.control?.id!==q.id||restante<n.control.mejor-.12)
   n.control={id:q.id,mejor:restante,t:tiempo}
  const estancado=tiempo-n.control.t
  const socio=gente[n.pareja-1]
  let velocidad=n.ritmo*(n.animo==='Cansado'?.84:n.animo==='Motivado'?1.04:1)
  if(socio&&!socio.dentro&&socio.fase==='viaje'&&socio.meta===n.meta){
   const sep=dist(socio.a.punto,pos)
   if(sep>2.4&&sep<12&&socio.ruta.length-socio.indice>n.ruta.length-n.indice)velocidad*=.52
   else if(sep>2.3)velocidad*=1.08
  }
  const origen=nodos.get(n.nodo),l=dist(q,origen)||1
  const ceder=n.sinAvance>.85||estancado>1.85||(n.bloqueo>.65&&n.bloqueo<3.6||estancado>2)&&cercaPrioritario()
  function cercaPrioritario(){return proximos(pos).some(b=>b!==n&&!b.dentro&&(b.id??0)<n.id&&d2(pos,b.a.punto)<1.02)}
  const pasoLegal=pasosLegales.get(n.nodo)?.has(q.id)
  if(pasoLegal&&!sent&&!enCruce&&superficie(pos.x,pos.z)!=='asfalto'&&activos.some(({car})=>{
   if(d2(car.p,q)>361)return false
   const f=car.via.en(car.s+Math.min(14,car.v*2))
   return dist(car.p,q)<4||dist(f,q)<4
  })){n.estado='Paso de peatones';n.v=0;n.control=null;return}
  // Si el primer desvío sigue bloqueado, comprobar el espacio de salida
  // a escala de una zancada. Elegir un lado con recorrido libre, no la
  // primera dirección en la que quepan unos milímetros de movimiento.
  const resolver=!sent&&!enCruce&&!pasoLegal&&origen.nivel==='calle'&&q.nivel==='calle'&&
   n.incidencia&&tiempo-n.incidencia.t<2.5
  const ancho=origen.nivel==='tablero'?.47:resolver?1.5:atrio||ceder?1.12:.79
  const margen=bordillo(q)||estancado>1.1?0:enCruce?.14:n.indice===n.ruta.length-1?.21:.36
  const tx=q.x+margen*(q.z-origen.z)/l,tz=q.z-margen*(q.x-origen.x)/l
  n.a.cruce=pasoLegal||sent||enCruce?q:null
  // La travesía de la senda OSM 396237308 abarca los dos sentidos.
  n.a.pasoP2=Math.abs(q.x-108.7)<1.55&&Math.abs(q.z+18.28)<3.15
  const d=Math.hypot(tx-pos.x,tz-pos.z)||1,dx=(tx-pos.x)/d,dz=(tz-pos.z)/d
  let lado=0
  const cerca=proximos(pos)
  const charlaPosible=!enCruce&&!sent&&j.hora<22&&j.hora>=7&&n.cita<=tiempo&&!n.corre&&!n.social&&j.lluvia<.6
  for(const b of cerca){
   if(b===n||b.dentro)continue
   const c=b.a.punto,x=c.x-pos.x,z=c.z-pos.z,frente=x*dx+z*dz,lateral=x*dz-z*dx
   if(frente>-.1&&frente<1.65&&Math.abs(lateral)<.66){
    lado=lateral>.15?-1:1
    if(frente<1)velocidad*=.75
   }
   if(charlaPosible&&b.id&&x*x+z*z>=.76&&x*x+z*z<2.31&&
    b.cita<=tiempo&&!b.espera&&b.fase==='viaje'&&!b.corre&&
    !calzada(b.nodo)&&!b.a.cruce&&!b.social&&Math.hypot(pos.x-PASO44[0],pos.z-PASO44[1])>7&&(n.amigos.includes(b.id)||((n.id+b.id)%13===0&&n.rol===b.rol)||((n.rasgo==='Sociable'||n.necesidades?.Social<35)&&b.rol===n.rol&&(n.id+b.id)%4===0))){
    if(!bloqueo?.((pos.x+c.x)/2,(pos.z+c.z)/2,'calle')){charla(n,b);return}
   }
  }
  if(enCruce||sent)velocidad=Math.max(1.33,velocidad)
  const v=Math.min(velocidad,n.v+dt*3.4),paso=Math.min(d,v*dt)
  let ox=0,oz=0
  // Preferencia por la derecha y giro progresivo. El segundo lado se prueba sólo si el primero no cabe.
  const opciones=resolver||n.sinAvance>1.1?rescate:ceder?[0,.65,-.65,1.3,-1.3,1.65,-1.65,2.1,-2.1,2.65,-2.65,3.14]:atrio&&n.bloqueo>.5?[0,.65,-.65,1.3,-1.3,1.59,-1.59,2,-2]:lado?[lado*.53,0,lado*1.14,-lado*1.12,lado*1.55,-lado*1.55]:[0,.62,-.62,1.3,-1.3,1.55,-1.55]
  let causa='límite de itinerario'
  const l2=d2(q,origen)||1
  const calle=origen.nivel==='calle'&&q.nivel==='calle'
  // Si el cambio de tramo deja al vecino fuera de la banda, permitir un paso
  // oblicuo de vuelta. Antes solo podía avanzar recto, incluso ante otro peatón.
  let margen2=ancho*ancho
  if(ceder&&calle&&!pasoLegal&&!sent&&!enCruce){
   const u=Math.max(0,Math.min(1,((pos.x-origen.x)*(q.x-origen.x)+(pos.z-origen.z)*(q.z-origen.z))/l2))
   margen2=Math.max(margen2,(pos.x-origen.x-u*(q.x-origen.x))**2+(pos.z-origen.z-u*(q.z-origen.z))**2-1e-8)
  }
  let mejor=-Infinity
  const ux=resolver?Math.sin(n.giro):0,uz=resolver?Math.cos(n.giro):0
  for(const ang of opciones){
   const c=paso*Math.cos(ang),s=paso*Math.sin(ang)
   let x=pos.x+c*dx+s*dz,z=pos.z+c*dz-s*dx
   const k=Math.max(0,Math.min(1,((x-origen.x)*(q.x-origen.x)+(z-origen.z)*(q.z-origen.z))/l2))
   if((x-origen.x-k*(q.x-origen.x))**2+(z-origen.z-k*(q.z-origen.z))**2>margen2&&c<.95*paso)continue
   if(origen.nivel==='tablero'&&q.nivel==='tablero'&&z>311&&z<489){
    const eje=origen.x+k*(q.x-origen.x)
    const ajuste=Math.max(eje-.43,Math.min(eje+.43,x))
    const factor=Math.min(1,paso/(Math.hypot(ajuste-pos.x,z-pos.z)||1))
    x=pos.x+(ajuste-pos.x)*factor
    z=pos.z+(z-pos.z)*factor
   }
   if(!pasoLegal&&calle&&superficie(x,z)==='asfalto'&&superficie(pos.x,pos.z)!=='asfalto')continue
   if(red.perfilSF&&x>52&&x<94&&z>596&&z<624){
    if(barreraSF(red.perfilSF,x,z)&&!barreraSF(red.perfilSF,pos.x,pos.z))continue
    if((q.nivel==='acceso'||origen.nivel==='acceso')&&bloqueo?.(x,z,'calle')&&!bloqueo(pos.x,pos.z,'calle'))continue
   }
   if(bloqueo&&calle){
    let obstaculo=bloqueo(x,z,q.nivel)
    const partes=Math.ceil(paso/.14)
    for(let i=1;!obstaculo&&i<partes;i++)
     obstaculo=bloqueo(pos.x+(x-pos.x)*i/partes,pos.z+(z-pos.z)*i/partes,q.nivel)
    if(obstaculo&&!bloqueo(pos.x,pos.z,q.nivel))continue
   }
   let libre=true
   for(const b of cerca){
    if(b===n||b.dentro)continue
    const a=b.a.punto,ll=(a.x-x)**2+(a.z-z)**2
    if(ll<.59**2&&ll<=d2(a,pos)){causa="peatón "+(b.id??0);libre=false;break}
   }
   if(!libre)continue
   for(const b of indiceVial.en(x,z)){
    const car=b.car
    const p=car.p
    if(Math.abs(pos.y-p.y)>1.65)continue
    if(n.conductor&&car===auto)continue
    // Distancia al rectángulo orientado del vehículo. La rueda de una
    // bicicleta no debe bloquear a quien cruza delante de su manillar.
    const huella=(u,v)=>Math.max(Math.abs((u-p.x)*b.x+(v-p.z)*b.z)/b.largo,Math.abs((u-p.x)*b.z-(v-p.z)*b.x)/b.ancho)
    const l=huella(x,z)
    if(l<1&&l<=huella(pos.x,pos.z)){causa="vehículo "+car.id;libre=false;break}
   }
   if(!libre)continue
   if(resolver){
    const vx=(x-pos.x)/(paso||1),vz=(z-pos.z)/(paso||1)
    let alcance=0
    for(let i=1;i<=5;i++){
     const a=pos.x+.13*i*vx,b=pos.z+.13*i*vz
     if(bloqueo?.(a,b,'calle')||superficie(a,b)==='asfalto')break
     let ocupado=false
     for(const otro of cerca){
      if(otro===n||otro.dentro)continue
      const p=otro.a.punto
      if((p.x-a)**2+(p.z-b)**2<.59**2){ocupado=true;break}
     }
     if(ocupado)break
     alcance++
    }
    const nota=alcance+.3*(ux*vx+uz*vz)+.7*(vx*dx+vz*dz)
    if(nota<=mejor)continue
    mejor=nota;ox=x-pos.x;oz=z-pos.z
   }else{ox=x-pos.x;oz=z-pos.z;break}
  }
  if(ox||oz){
   n.sinAvance=0
   if(ox*dx+oz*dz>paso*.4)n.bloqueo=0
   else n.bloqueo+=dt
   pos.x+=ox;pos.z+=oz;
   const apoyo=red.perfilSF&&(q.nivel==='acceso'||origen.nivel==='acceso')?pisadaSF(red.perfilSF,pos.x,pos.z):undefined
   pos.y=apoyo??pos.y+(q.y-pos.y)*Math.min(1,paso/d)
   n.v=v;n.estado='En camino';n.metros+=Math.hypot(ox,oz);n.recorrido+=Math.hypot(ox,oz)
   const giro=Math.atan2(ox,oz)-n.giro
   n.giro+=Math.atan2(Math.sin(giro),Math.cos(giro))*Math.min(1,dt*7)
  }else{
   n.v=0;n.bloqueo+=dt;n.sinAvance=(n.sinAvance||0)+dt;n.estado='Esperando'
  }
  if(Math.max(n.bloqueo,estancado)>2.2+n.id%4*.18){
   n.control=null
   metricas.esperasLargas++
   if(!n.incidencia)evento(n,'bloqueo',causa+' → '+q.id)
   if(!n.incidencia)incidente(n,tiempo,metricas,n.v?'sin progreso':causa,'ceder y reorientarse')
   const e=n.incidencia
   e.intentos=(e.intentos||0)+1
   if(n.ia.reintento>tiempo){n.bloqueo=0;return}
   n.ia.reintento=tiempo+Math.min(12,e.intentos*1.6)
   const otra=!enCruce&&red.ruta(n.nodo,n.meta,false,'desvio',q.id)
   if(otra&&n.ultimoDesvio!==q.id){
    n.ultimoDesvio=q.id;n.ruta=otra.camino;n.indice=0;metricas.desvios++
    // A* empieza por el nodo ya registrado. Con otro ciudadano encima,
    // evitar el bucle de intentar ocupar exactamente el mismo punto.
    // El tramo siguiente aún debe pasar las pruebas de cada pisada.
    if(otra.camino.length>1&&origen.nivel==='calle'&&dist(pos,origen)<1.6&&
       !calzada(otra.camino[1])&&!pasosLegales.get(n.nodo)?.has(otra.camino[1])&&
       cerca.some(b=>b!==n&&!b.dentro&&d2(origen,b.a.punto)<.59**2))n.indice=1
    e.accion='desvío al destino'
   }else if(!n.conductor&&!enCruce){
    // Retroceder por una arista válida y volver a enlazar el plan original.
    // No liberar la plaza ni cambiar la actividad por un paseo.
    for(const [id] of origen.salidas){
     if(id===q.id||id===n.atascoAnterior||red.cerrado(id))continue
     const vuelta=red.ruta(id,n.meta)
     if(!vuelta)continue
     n.atascoAnterior=id;n.ruta=[n.nodo,...vuelta.camino];n.indice=1
     e.accion='retroceso y enlace';metricas.alternativas++;break
    }
   }
   n.bloqueo=0
  }
 }
 function revisar(n,j,p){
  const m=n.ia
  if(n.fase!=='viaje'||n.dentro||n.conductor||n.social||n.espera>0||calzada(n.nodo))return
  const cierre=p&&!abierto(p.tipo,j)
  const sinPlaza=n.asiento!=null&&m.reservaHasta!=null&&m.reservaHasta<tiempo
  const lluvia=j.lluvia>.7&&['terraza','banco','jardin'].includes(n.actividad)
  const urgente=Math.min(n.necesidades.Saciedad,n.necesidades.Energía)<14&&n.hogar&&
   !(n.domestico>tiempo)&&['paseo','jardin','terraza','plaza','compra','banco'].includes(n.actividad)
  if(!cierre&&!sinPlaza&&!lluvia&&!urgente)return
  const causa=cierre?'Horario de cierre':sinPlaza?'Reserva caducada':lluvia?'Buscar refugio':'Comer y descansar'
  if(cierre||sinPlaza)experiencia(n,n.meta,-42,tiempo)
  if(lluvia&&!m.pendiente)m.pendiente={tipo:n.actividad,meta:n.meta,hasta:tiempo+240}
  evento(n,'interrupción',causa);metricas.interrupciones++
  liberar(n);n.puerta=null;n.control=null;n.estado='Cambio de plan';n.fase='libre';n.v=0
  if(cierre)n.visita=tiempo
  if((urgente||lluvia)&&n.hogar)viaje(n,nodos.get(n.casa),'casa',null,causa,98)
 }
 function paso(dt,j,actor,coches=[],cantidad=objetivo,vial={}){
  if(!(dt>0)||!Number.isFinite(dt)||!Number.isFinite(j?.min)||!Number.isFinite(j?.hora))return
  const inicioPaso=performance.now()
  tiempo+=dt;caja.reloj(tiempo)
  let presupuesto=Math.max(4,Math.ceil(gente.length/50))
  if(tope(cantidad)!==objetivo){objetivo=tope(cantidad);if(objetivo>gente.length)ampliar()}
  for(const p of portales)p.apertura=Math.max(0,Math.min(1,p.apertura+(p.usuario===null?-1:1)*dt*1.65))
  index.clear();indiceVial.iniciar();colas.fill(0)
  let auto
  for(const c of coches){
   if(c.plaza==='P2'&&c.estado==='aparcado')auto=c
   indiceVial.incluir(c)
  }
  if(vial.transporte)indiceVial.incluir(vial.transporte)
  if(vial.muelle)for(const c of vial.muelle)indiceVial.incluir(c)
  function registrar(n){
   const k=celda(n.a.punto)
   let lote=index.get(k)
   if(!lote){
    lote=lotes[index.size]??=[]
    lote.length=0;index.set(k,lote)
   }
   lote.push(n)
  }
  if(actor?.punto)registrar({a:actor})
  for(const n of gente){
   const q=n.a.punto
   if(Number.isFinite(q.x+q.y+q.z)){
    const respaldo=n.ultimaPosicion??={}
    respaldo.x=q.x;respaldo.y=q.y;respaldo.z=q.z
   }else{
    const previo=n.ultimaPosicion
    if(!previo)throw Error('Posición no recuperable N'+n.id)
    Object.assign(q,previo);n.v=0;n.control=null;evento(n,'posición inválida','última posición válida')
   }
   if(!n.dentro){
    registrar(n)
    if(n.puerta!=null)colas[n.puerta]++
   }
  }
  for(const n of gente){
   if(n.incidencia)seguimiento(n,tiempo,metricas)
   if(n.interlocutor){
    const b=gente[n.interlocutor-1]
    const ruptura=!b||b.interlocutor!==n.id||j.lluvia>.72||descanso(n,j,vial)||descanso(b,j,vial)||
      Math.min(n.necesidades.Energía,b.necesidades.Energía)<12||d2(n.a.punto,b.a.punto)>6.25
    if(!conversar(n,b,tiempo,ruptura)){
     if(ruptura)metricas.interrupciones++
     else{metricas.completadas++;quedar(n,b,j)}
     evento(n,'despedida',b?.id)
    }
   }
   // Ritmo por entidad, independiente del encuadre. En el interior basta un minuto.
   n.deltaVital=(n.deltaVital||0)+dt
   if(n.deltaVital+1e-8>=(n.dentro?1:.5)){
    rutina(n,j,tiempo,n.deltaVital);n.deltaVital=0
    n.nivelIA=nivel(n,vial.foco,vial.seguido)
    if(n.dentro==='laboral'&&n.necesidades.Saciedad<30&&!(n.ia.pausa>tiempo)){
     n.necesidades.Saciedad+=38;n.ia.pausa=tiempo+210;anotar(n,tiempo,'Pausa para comer')
    }
    if(tiempo-n.ia.ultimoHogar>1800&&n.hogar&&!n.conductor&&!(n.ia.avisoHogar>tiempo)){
     evento(n,'sin regreso',n.meta);n.ia.avisoHogar=tiempo+720
    }
    if(n.necesidades.Saciedad<5||n.necesidades.Energía<5){
     n.ia.critica??=tiempo
     if(tiempo-n.ia.critica>=45){evento(n,'necesidad desatendida',n.estado);n.ia.critica=tiempo}
    }else n.ia.critica=null
   }
   n.a.cruce=null;n.a.pasoP2=false
   let p=n.puerta==null?null:portales[n.puerta]
   if(tiempo>=n.ia.revisar){
    n.ia.revisar=tiempo+([0,.5,1.5,4,8][n.nivelIA||2])
    revisar(n,j,p);p=portales[n.puerta]
   }
   if(p&&n.dentro===p.tipo&&n.espera>0&&!abierto(p.tipo,j)){
    n.espera=0;evento(n,'cierre',p.tipo)
   }
   if(n.dentro==='coche'){
    if(auto&&auto.pendiente!==false){
     n.dentro=null;n.medio='A pie';n.a.punto={x:30.3,y:-.15,z:-16.25}
     auto.conductor=n.nombre;auto.pendiente=true
     n.fase='desdeP2';registrar(n)
    }
    continue
   }
   if(n.interior&&p){
    if(n.espera>0){
     if(direccion(n,n.interior,dt)){n.v=0;n.giro=Math.PI+(p.tipo==='sm'?.15:0);n.banco36=p.tipo==='sm';n.espera-=dt}
     continue
    }
    n.banco36=false
    if(p.usuario!==null&&p.usuario!==n.id)continue
    p.usuario=n.id
    if(!direccion(n,p.dest,dt))continue
    p.usuario=null;n.interior=null
   }
   const casa=porId.get(n.acceso??n.hogar),noche=descanso(n,j,vial)
   // En el reloj comprimido, cruzar Viveiro puede consumir más de ocho horas.
   const lejos=casa&&!n.conductor&&!n.dentro&&j.hora>=19&&j.hora<22&&
    !(vial.evento&&n.rol==='cofrade')&&dist(n.a.punto,casa.q)>n.ritmo*(26-j.hora)*60
   if(casa&&n.dentro==='casa'){
    if(noche||n.espera>0||j.min<n.turno+32&&j.hora<11&&n.necesidades.Saciedad<78){n.espera=Math.max(0,n.espera-dt);continue}
    if(proximos(n.a.punto).some(b=>b!==n&&!b.dentro&&d2(n.a.punto,b.a.punto)<1.2))continue
    n.dentro=null;n.fase='calle';registrar(n)
   }
   if(n.acceso&&n.dentro){
    if(n.dentro==='laboral'||n.dentro==='estudio'){
     const cierre=(n.dentro==='estudio'?820:940)+n.id%65
     if(n.jornada!==j.fecha?.getTime()||j.min>=cierre)n.espera=0
    }
    if(n.espera>0&&!noche){n.espera-=dt;continue}
    if(proximos(n.a.punto).some(b=>b!==n&&!b.dentro&&d2(n.a.punto,b.a.punto)<1))continue
    if(n.dentro==='laboral')n.ia.saldo=Math.min(25000,n.ia.saldo+1250)
    metricas.completadas++
    n.dentro=null;n.fase='calle';registrar(n)
   }
   if(casa&&(n.fase==='portal'||n.fase==='calle')){
    const entrando=n.fase==='portal',fin=entrando?{x:casa.x,z:casa.z,y:casa.q.y}:casa.q
    n.estado=entrando?'Entrada':'Salida'
    if(cederAcceso(n,fin,dt*.95)){
     n.v=0
     if(n.cola36>4){
      n.cola36=0;n.estado='Cediendo el portal'
      if(entrando){n.fase='calle';n.invitacion=0}
      n.espera=.4+n.ia.paciencia
     }
     continue
    }
    if(!entrando&&dist(n.a.punto,fin)<.72&&proximos(fin).some(b=>b!==n&&!b.dentro&&d2(fin,b.a.punto)<.55)){n.fase='libre';n.acceso=null;n.v=0;continue}
    if(direccion(n,fin,dt)){
     n.v=0;n.fase='libre'
     if(!entrando)n.acceso=null
     else if(n.acceso){
      n.dentro=n.actividad
      if(n.actividad==='visita'){
       n.invitacion=0;n.estado='De visita';n.espera=28+azar()*22
       const amigo=gente.find(b=>b.hogar===n.acceso&&b.dentro==='casa')
       if(amigo)encuentro(n,amigo,tiempo,16)
      }else{
       n.jornada=j.fecha?.getTime();n.estado=n.edad<19?'Estudiando':'Trabajando'
       n.espera=Math.max(0,Math.min(430,(n.edad<19?820:940)+n.id%65-j.min))
      }
      anotar(n,tiempo,n.estado)
     }else{anotar(n,tiempo,'Llegada a casa');n.dentro='casa';n.ia.ultimoHogar=tiempo;n.estado='Descanso';n.espera=48+n.id%31;n.domestico=tiempo+180;metricas.regresos++}
    }
    continue
   }
   if((noche||lejos)&&!(n.rodeoHasta>tiempo)&&casa&&!n.dentro&&n.fase==='viaje'&&n.actividad!=='casa'){
    liberar(n);n.puerta=null;viaje(n,casa.q,'casa')
   }
   if(noche&&!n.dentro&&n.fase==='libre')n.espera=0
   if(n.espera>0){n.espera-=dt;n.v=0;continue}
   if(n.fase==='libre'&&!n.dentro&&n.asiento==null)n.social=false
   if(n.fase==='desdeP2'){
    if(direccion(n,parking,dt))viaje(n,trabajoP2,'laboral')
    continue
   }
   if(n.fase==='hastaP2'){
    if(direccion(n,{x:30.3,y:-.15,z:-16.25},dt))finViaje(n,j,auto)
    continue
   }
   if(n.dentro){
    if(p&&p.usuario!==null)continue
    if(proximos(n.a.punto).some(b=>!b.dentro&&d2(b.a.punto,n.a.punto)<.8))continue
    n.dentro=null;registrar(n)
    if(p){metricas.completadas++;p.usuario=n.id;n.fase='salida';n.estado='Salida';evento(n,'salida',p.tipo)}
    else if(n.conductor)viaje(n,parking,'p2')
   }
   if(n.fase==='sentado'){metricas.completadas++;n.sentado=false;n.fase='levantarse'}
   n.social=false
   if(n.fase==='entrada'||n.fase==='salida'||n.fase==='cola'){actualizarAcceso(n,p,dt,j);continue}
   if(n.fase==='acercarse'||n.fase==='levantarse'){sentarse(n,dt);continue}
   if(n.fase==='libre'){
    if(presupuesto<=0){coste.aplazadas++;continue}
    presupuesto--;coste.decisiones++;decidir(n,j,vial);continue
   }
   if(n.fase==='viaje')peaton(n,dt,j,auto)
  }
  const elapsed=performance.now()-inicioPaso
  coste.ms+=elapsed;coste.pasos++;coste.max=Math.max(coste.max,elapsed)
 }
 function visitas(){
  const ocupacion={cap:0,sm:0,sf:0,mercado:0}
  for(const n of gente)if(Object.hasOwn(ocupacion,n.dentro))ocupacion[n.dentro]++
  return {lista:[],hogares:gente.filter(n=>n.dentro==="casa").map(n=>n.hogar),ocupacion,puertas:portales.map(p=>p.apertura)}
 }
 function datos(){
  const activos=gente.filter(n=>!n.dentro),sinDestino=activos.filter(n=>n.fase==='viaje'&&!n.meta).length
  let proximidad=0,maximo=0
  for(const b of index.values()){
   if(b.length>maximo)maximo=b.length
   for(const n of b)if(n.id)for(const a of proximos(n.a.punto))if(n.id<a.id&&d2(a.a.punto,n.a.punto)<.52**2)proximidad++
  }
  return {...metricas,total:gente.length,activos:activos.length,enCasa:gente.filter(n=>n.dentro==='casa').length,
   bloqueados:activos.filter(n=>n.fase==='viaje'&&!n.social&&!n.espera&&!['Semáforo','Paso de peatones'].includes(n.estado)&&
    (n.sinAvance>3||n.incidencia&&tiempo-n.incidencia.t>3)).length,sinDestino,proximidad,maximo,tiempo}
 }
 // Las partidas antiguas pueden traer cachés de presentación parciales.
 function guardar(){
  const resultado={version:1,tiempo,semilla,objetivo,metricas:{...metricas},puertas:portales.map(p=>[p.usuario,p.apertura]),
   gente:gente.map(({ruta,indice,ultimaPosicion,__c44,__t41,...n})=>({...n,a:{punto:punto(n.a.punto)},amigos:[...n.amigos],siguiente:ruta[indice]}))}
  return structuredClone(resultado)
 }
 if(guardado?.version===1&&Array.isArray(guardado.gente)&&guardado.gente.length<=1000&&guardado.gente.every(n=>nodos.has(n.nodo)&&nodos.has(n.casa)&&nodos.has(n.centro)&&(!n.meta||nodos.has(n.meta)))){
  guardado=structuredClone(guardado)
  tiempo=guardado.tiempo;semilla=guardado.semilla;objetivo=guardado.objetivo
  Object.assign(metricas,guardado.metricas)
  for(const n of guardado.gente)if(n.incidencia)n.incidencia=metricas.causas?.find(e=>e.id===n.id&&e.t===n.incidencia.t)??n.incidencia
  portales.forEach((p,i)=>{
   const [id,apertura]=guardado.puertas?.[i]??[null,0],n=guardado.gente[id-1]
   if(n&&n.puerta===i&&(['entrada','salida'].includes(n.fase)||n.interior))p.usuario=id
   else if(id!=null)caja.registrar('puerta liberada',id,p.tipo)
   p.apertura=Number.isFinite(apertura)?Math.max(0,Math.min(1,apertura)):0
  })
  for(const {siguiente,__c44,__t41,...dato} of guardado.gente){
   const n={...dato,a:{punto:punto(dato.a.punto)},amigos:[...dato.amigos],ruta:[],indice:0}
   const previo=porId.get(n.hogar)
   if(previo&&previo.residentes.length<previo.capacidad)ocupar(previo,n)
   else {
    const c=asignar(nodos.get(n.nodo),n.id)
    if(c){ocupar(c,n);if(n.dentro==='casa')n.a.punto={x:c.x,y:c.q.y,z:c.z}}
   }
   if(n.fase==='viaje')n.ruta=(nodos.get(n.nodo)?.salidas.some(([id])=>id===siguiente)&&red.ruta(siguiente,n.meta)?.camino)||red.ruta(n.nodo,n.meta)?.camino||[]
   if(n.asiento!=null){
    const a=asientos[n.asiento]
    if(!a||a.ocupante)throw Error('Conflicto de reserva de asiento')
    a.ocupante=n.id
   }
   perfil(n);gente.push(n);ocupados.add(n.casa)
  }
 }else{arranque();ampliar()}
 caja.reloj(tiempo);caja.registrar('inicio',0,'semilla '+semilla+' · '+gente.length)
 return {gente,paso,caja,coste,invitar(n,id){
   const p=porId.get(id)
   if(!p||n.conductor||n.edad<18||p.q.grupo!==nodos.get(n.nodo).grupo||n.dentro||n.asiento!==null||n.puerta!==null||n.social||n.fase!=='viaje'||n.actividad==='casa'||!red.ruta(n.nodo,p.q.id))return false
   n.anfitrion=id;n.invitacion=tiempo+240
   return viaje(n,p.q,'visita')
  },conversar(n,u){
   if(n.dentro||n.interlocutor||n.a.cruce||calzada(n.nodo)||n.puerta!=null||n.espera>0||n.fase!=='viaje'||tiempo<n.citaJugador)return false
   n.espera=9;n.social=true;n.estado='Conversando';n.v=0;n.citaJugador=tiempo+35
   encuentro(u,n,tiempo,12);metricas.conversaciones++;return true
  },get reloj(){return tiempo},guardar,visitas,datos,asientos,viviendas}
}
