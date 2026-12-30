// Motor sin DOM ni Three. El adaptador de la ciudad aporta minutos y meteorología.
import {tunicas,estadoBien,indicePrecio} from './temporada.mjs'
import {balance} from '../engine.mjs'
import {ahora,reserva} from '../hermandad37.mjs'
import {avanzar,dias} from '../ciudad34.mjs'
import {rutas} from './ruta.mjs'

const exigir=(ok,msg='Salida inválida')=>{if(!ok)throw Error(msg)}
const limitar=x=>Math.max(0,Math.min(100,x))
const media=arr=>arr.reduce((a,b)=>a+b,0)/Math.max(1,arr.length)
export const talla=a=>165+(a.id*13)%24
export const experiencia=a=>Math.min(100,15+a.id*7%36+a.actos*2+(a.ensayos||0)*8)
export const disponible=(s,a,fecha)=>a.turno!==Math.floor(fecha/1440)%3&&!a.ausente&&
 !s.hermandad.citas.some(c=>!c.pedido&&Math.abs(c.fecha-fecha)<90&&c.equipo.includes(a.id))
export const inscritos=p=>[...p.turnos.flat(),p.jefe,...p.apoyo,...p.filas,...p.banda]
export const largoCola=p=>p.pasos.length*p.intervalo+8+(p.banda.length?5:0)
export const indice=p=>Math.max(0,rutas[p.ruta].tramos.findIndex(t=>p.metros<=t.hasta))
export const precio=(s,p)=>Math.round((8500+3500*p.pasos.length+750*p.filas.length+(p.banda.length?24000:0))*(indicePrecio(s))/100)
const roles=p=>[...p.turnos.flat().map(()=>1),null,...p.apoyo.map(()=>0),...p.filas.map(()=>3),...p.banda.map(()=>4)]
export function candidatos(s,p,rol){
 return s.hermandad.socios.filter(a=>(rol===null||a.puesto===rol)&&disponible(s,a,p.fecha))
}
export function repartir(s,{ruta='breve',trono='trono-ecce',fecha,numero=8,musica=true,filas=6,intervalo=10}){
 exigir(Object.hasOwn(rutas,ruta)&&[8,12].includes(numero)&&[4,6,8].includes(filas)&&[9,10,12].includes(intervalo))
 exigir(['trono-ecce','trono-clemencia'].includes(trono)&&Number.isSafeInteger(fecha))
 const pasos=ruta==='completo'?['trono-ecce','trono-clemencia']:[trono]
 const p={ruta,fecha,numero,pasos,intervalo,turnos:[[],[]],filas:[],apoyo:[],banda:[],paradas:rutas[ruta].tramos.map((_,i)=>i===Math.floor(rutas[ruta].tramos.length/2)-1)}
 const prioridad=new Set(s.hermandad.plan?.equipo)
 const bolsa=candidatos(s,p,1).sort((a,b)=>Number(prioridad.has(b.id))-Number(prioridad.has(a.id))||experiencia(b)-experiencia(a))
 // Cada bloque corresponde a un trono. Agrupar por talla dentro de cada bloque.
 for(const turno of p.turnos)for(const id of pasos){
  let mejor=[],nota=-Infinity
  for(let base=165;base<=188;base++){
   const grupo=bolsa.filter(a=>talla(a)>=base&&talla(a)<=base+11).slice(0,numero)
   const puntos=grupo.reduce((n,a)=>n+experiencia(a)+(prioridad.has(a.id)?90:0),0)
   if(grupo.length===numero&&puntos>nota){nota=puntos;mejor=grupo}
  }
  exigir(mejor.length,'Faltan portadores compatibles. Cambia la fecha o reduce la cuadrilla.')
  for(const a of mejor.sort((a,b)=>talla(a)-talla(b))){turno.push(a.id);bolsa.splice(bolsa.indexOf(a),1)}
 }
 const tomar=(rol,n)=>candidatos(s,p,rol).slice(0,n).map(a=>a.id)
 p.apoyo=tomar(0,3);p.filas=tomar(3,filas);p.banda=tomar(4,musica?4:0)
 const cargo=s.hermandad.responsables.Procesiones
 p.jefe=candidatos(s,p,null).find(a=>a.id===cargo&&!inscritos(p).includes(a.id))?.id??tomar(2,1)[0]
 exigir(p.apoyo.length===3&&p.filas.length===filas&&p.banda.length===(musica?4:0)&&p.jefe,'Falta personal auxiliar o de acompañamiento')
 return p
}
export function comprobar(s,p,enCurso=false,anual=false){
 const r=Object.hasOwn(rutas,p.ruta)&&rutas[p.ruta],m=s.hermandad
 exigir(r&&Number.isSafeInteger(p.fecha)&&[8,12].includes(p.numero)&&[9,10,12].includes(p.intervalo))
 exigir(p.ruta==='completo'?p.pasos.join(',')==='trono-ecce,trono-clemencia':p.pasos.length===1&&['trono-ecce','trono-clemencia'].includes(p.pasos[0]))
 exigir(p.turnos.length===2&&p.turnos.every(a=>a.length===p.numero*p.pasos.length)&&[0,4].includes(p.banda.length)&&[4,6,8].includes(p.filas.length)&&p.apoyo.length===3)
 exigir(p.paradas.length===r.tramos.length&&p.paradas.every(v=>typeof v==='boolean'))
 const ids=inscritos(p),porId=new Map(m.socios.map(a=>[a.id,a])),funciones=roles(p)
 exigir(new Set(ids).size===ids.length,'Una persona no puede cubrir dos puestos')
 for(const [i,id] of ids.entries()){
  const a=porId.get(id)
  exigir(a&&(funciones[i]===null||a.puesto===funciones[i])&&(enCurso||disponible(s,a,p.fecha)),'Hay una baja o un conflicto de horarios. Vuelve a repartir.')
 }
 for(const turno of p.turnos)for(let k=0;k<turno.length;k+=p.numero){
  const alturas=turno.slice(k,k+p.numero).map(id=>talla(porId.get(id)))
  exigir(Math.max(...alturas)-Math.min(...alturas)<=11,'Desnivel de hombros. Elige una talla más próxima.')
 }
 if(enCurso)return
 exigir(p.fecha>=ahora(s)&&p.fecha-ahora(s)<=365*1440,'Elige una hora futura dentro de los próximos 365 días')
 if(!anual)exigir(p.fecha-ahora(s)+s.ciudad.min<dias(s)*1440-1,'Primero avanza hasta la semana de la salida')
 exigir(!m.salidas?.some(a=>Math.abs(a.fecha-p.fecha)<180),'Deja al menos tres horas entre salidas')
 exigir(!s.arrears&&precio(s,p)<=balance(s)-reserva(s),'Tesorería insuficiente o pagos pendientes')
 exigir(tunicas(s)>=ids.length,'No hay suficientes túnicas en el almacén')
 for(const id of ['equipo','capilla','almacen','imagen','enseres'])exigir(estadoBien(s,id)>=40,'Revisa el material en Taller y fondos')
 for(const id of [...p.pasos,'cruz-guia'])exigir(s.inventory.find(a=>a.id===id)?.condition>=55,'Repara el trono o la cruz de guía antes de salir')
}
function iniciar(s,borrador){
 comprobar(s,borrador)
 const {ruta,fecha,numero,pasos,turnos,jefe,apoyo,filas,banda,intervalo,paradas}=borrador
 const p={id:s.nextId++,ruta,fecha,numero,pasos,turnos,jefe,apoyo,filas,banda,intervalo,paradas}
 const m=s.hermandad,c=s.ciudad
 p.velAnterior=c.vel;c.vel=1
 avanzar(s,fecha-ahora(s))
 p.averia=estadoBien(s,'equipo')<65
 const equipo=m.socios.filter(a=>turnos.flat().includes(a.id))
 const exp=media(equipo.map(experiencia))
 Object.assign(p,{fase:'reunión',tiempo:0,metros:0,turno:0,fatiga:[0,0],relevos:0,espera:0,
  ritmo:1,escala:1,curso:0,riesgo:0,coordinacion:Math.round(exp),coste:precio(s,p),incidencias:[],resueltas:[],ausencias:[],cargaron:[true,false]})
 s.ledger.push({id:'salida'+p.id,year:s.year,week:s.week,amount:-p.coste,category:'procesiones'})
 m.salida=p;m.plan=null
}
function cerrar(s,p,exito){
 const m=s.hermandad,ids=inscritos(p),debut=p.relevos>0
 const puntos=exito?Math.max(-2,3+Number(debut)+Number(p.banda.length>0)-p.riesgo): -4
 const desgaste=(exito?3:1)+(m.poliza===s.year?0:p.riesgo)
 for(const id of ['ropa','equipo','enseres','imagen','bordado','corona','capilla','almacen','cirios','flores']){
  const n=estadoBien(s,id)
  ;(m.bienes??={})[id]=limitar(n-(['flores','cirios'].includes(id)?25:desgaste))
 }
 for(const a of m.socios)if(ids.includes(a.id)){
  a.actos++;a.animo=limitar(a.animo+puntos)
  a.ultimaSalida=p.id
  if(p.turnos.some((t,i)=>p.cargaron[i]&&t.includes(a.id)))a.cargas=(a.cargas||0)+1
 }
 for(const a of s.inventory)if([...p.pasos,'cruz-guia'].includes(a.id))a.condition=limitar(a.condition-desgaste)
 s.satisfaction=limitar(s.satisfaction+puntos)
 m.reputacion=limitar((m.reputacion??50)+puntos)
 s.xp+=exito?25+5*Number(debut):0;s.level=Math.min(100,1+Math.floor(s.xp/100))
 const detalle={id:p.id,fecha:p.fecha,ruta:p.ruta,exito,puntos,desgaste,asistentes:ids,coste:p.coste,relevos:p.relevos,metros:Math.round(p.metros),incidencias:p.incidencias,ausencias:p.ausencias,pasos:p.pasos}
 ;(m.salidas??=[]).unshift(detalle)
 m.avisos.unshift({id:s.nextId++,fecha:ahora(s),tipo:'Procesiones',texto:(exito?'Recogida':'Suspensión')+' · '+ids.length+' asistentes · '+p.relevos+' relevos',leido:false})
 s.ciudad.vel=p.velAnterior;m.salida=null
}
export function orden(prev,c){
 const s=structuredClone(prev),m=s.hermandad,p=m.salida
 if(!p)exigir(!m.traslado,'Espera a que termine el traslado del patrimonio')
 if(c.op==='programar'){
  exigir(!p&&!m.convocada);comprobar(s,c.plan,false,true)
  m.convocada={plan:structuredClone(c.plan),importe:precio(s,c.plan)}
  m.avisos.unshift({id:s.nextId++,fecha:ahora(s),tipo:'Procesiones',texto:'Salida programada · abre Procesiones en la semana elegida',leido:false})
 }else if(c.op==='cancelar'){
  exigir(m.convocada&&!p);m.convocada=null
 }else if(c.op==='convocar'){
  exigir(m.convocada&&!p)
  const {plan}=m.convocada
  exigir(plan.fecha>=ahora(s)-90,'Se ha pasado la hora. Cancela y elige una nueva convocatoria.')
  plan.fecha=Math.max(plan.fecha,Math.ceil(ahora(s)))
  m.convocada=null;iniciar(s,plan)
 }else if(c.op==='iniciar'){
  exigir(!m.convocada,'Cancela o utiliza la convocatoria pendiente')
  exigir(!p,'Ya hay una salida en curso');iniciar(s,structuredClone(c.plan))
 }else{
  exigir(p,'No hay salida en curso')
  const parada=p.fase==='parada'
  switch(c.op){
   case 'ritmo':exigir([.7,1,1.3].includes(c.valor));p.ritmo=c.valor;break
   case 'escala':exigir([1,4,12].includes(c.valor));p.escala=c.valor;break
   case 'parar':exigir(p.fase==='marcha');p.fase='parada';p.motivo='Alto voluntario';break
   case 'seguir':
    exigir(parada&&!p.falta,'Sustituye primero al ausente')
    exigir(p.fatiga[p.turno]<85,'Descansa o cambia de turno')
    if(p.motivo==='Avería · revisión de equipo')exigir(p.espera>=5,'Espera 5 segundos para revisar el equipo')
    if(p.motivo==='Lluvia'&&p.espera<8)p.riesgo+=2
    p.fase='marcha';p.motivo=null;p.espera=0;break
   case 'relevo':
    exigir(['marcha','parada'].includes(p.fase)&&!p.falta&&p.fatiga[1-p.turno]<70&&p.metros>0&&p.metros-p.curso>10,'Espera 10 m entre relevos y comprueba la reserva')
    if(p.motivo==='Lluvia'&&p.espera<8)p.riesgo+=2
    p.fase='relevo';p.curso=p.metros;p.espera=0;break
   case 'suplir':{
    exigir(parada&&p.falta)
    const t=p.turnos[p.turno],i=t.indexOf(p.falta),ant=p.falta
    exigir(i>=0&&candidatos(s,p,1).some(a=>a.id===c.valor)&&!p.ausencias.includes(c.valor))
    t[i]=c.valor;comprobar(s,p,true);p.ausencias.push(ant);p.falta=null;p.motivo='Sustitución completada';break
   }
   case 'cerrar':exigir(p.fase==='llegada');cerrar(s,p,true);break
   case 'suspender':exigir(p.fase!=='llegada');cerrar(s,p,false);break
   default:throw Error('Orden desconocida')
  }
 }
 s.revision++;s.log.push({type:'salida',op:c.op,year:s.year,week:s.week})
 return s
}
export function validarSalida(s){
 const m=s.hermandad,p=m.salida
 if(m.salidas!==undefined)exigir(Array.isArray(m.salidas)&&new Set(m.salidas.map(a=>a.id)).size===m.salidas.length&&m.salidas.every(a=>
  Object.hasOwn(rutas,a.ruta)&&Number.isSafeInteger(a.fecha)&&Array.isArray(a.asistentes)&&s.ledger.some(t=>t.id==='salida'+a.id&&t.amount===-a.coste)))
 if(m.convocada){
  const {plan,importe}=m.convocada
  exigir(!p&&Number.isSafeInteger(importe)&&importe>0&&Number.isSafeInteger(plan.fecha)&&Object.hasOwn(rutas,plan.ruta))
  exigir(inscritos(plan).every(Number.isSafeInteger))
 }
 if(!p)return
 comprobar(s,p,true)
 exigir(!m.salidas?.some(a=>a.id===p.id)&&s.ledger.some(t=>t.id==='salida'+p.id&&t.amount===-p.coste)&&p.coste>0)
 exigir(['reunión','formación','marcha','parada','relevo','llegada'].includes(p.fase)&&[0,1].includes(p.turno)&&[1,4,12].includes(p.escala)&&[.7,1,1.3].includes(p.ritmo))
 exigir(p.fatiga.length===2&&p.fatiga.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&Number.isFinite(p.metros)&&p.metros>=0&&p.metros<=rutas[p.ruta].largo+.01)
 exigir([p.tiempo,p.espera,p.curso,p.relevos,p.riesgo,p.coordinacion].every(n=>Number.isFinite(n)&&n>=0)&&[p.incidencias,p.resueltas,p.ausencias,p.cargaron].every(Array.isArray))
 exigir([0,1,4,12].includes(p.velAnterior)&&(!p.falta||p.turnos[p.turno].includes(p.falta)))
}
// Tiempo de representación independiente del rendimiento gráfico. Subpasos para no saltar paradas.
export function simular(p,dt,lluvia){
 const ruta=rutas[p.ruta]
 for(let queda=dt*p.escala;queda>1e-8;){
  const h=Math.min(.1,queda);queda-=h
  if(p.fase==='llegada')break
  p.tiempo+=h
  if(p.fase==='reunión'||p.fase==='formación'){
   p.fase=p.tiempo<4?'reunión':p.tiempo<8?'formación':'marcha';continue
  }
  if(p.fase!=='marcha'){
   p.espera+=h
   p.fatiga=p.fatiga.map(x=>limitar(x-h*1.6))
   if(p.fase==='relevo'&&p.espera>=5){
    p.turno=1-p.turno;p.cargaron[p.turno]=true;p.relevos++;p.espera=0;p.fase='marcha';p.motivo=null
   }
   continue
  }
  const i=indice(p),t=ruta.tramos[i],antes=p.metros
  const lento=ruta.puerta!==null&&Math.abs(p.metros-ruta.puerta)<9
  const avance=h*3.65*p.ritmo*(lento?.44:1)*(1-p.fatiga[p.turno]*.0025)*(1-lluvia*.15)
  p.metros=Math.min(ruta.largo,p.metros+avance)
  p.fatiga[p.turno]=limitar(p.fatiga[p.turno]+avance*(.22-p.coordinacion*.001)*p.ritmo)
  p.fatiga[1-p.turno]=limitar(p.fatiga[1-p.turno]-h*.55)
  function alto(motivo){
   p.fase='parada';p.motivo=motivo;p.espera=0;p.incidencias.push(motivo)
  }
  if(p.metros>=ruta.largo){p.fase='llegada';break}
  if(p.averia&&p.metros>40&&!p.resueltas.includes('averia')){
   p.resueltas.push('averia');p.riesgo++;alto('Avería · revisión de equipo')
  }else if(lluvia>=.52&&p.metros>18&&!p.resueltas.includes('agua')){
   p.resueltas.push('agua');alto('Lluvia')
  }else if(p.coordinacion<47&&p.metros>ruta.largo*.28&&!p.resueltas.includes('baja')){
   p.resueltas.push('baja');p.falta=p.turnos[p.turno][0];alto('Baja de portador')
  }else if(p.fatiga[p.turno]>=90){alto('Fatiga alta');p.riesgo++}
  else if(antes<t.hasta&&p.metros>=t.hasta&&p.paradas[i])alto('Parada programada')
 }
}
