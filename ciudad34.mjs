import {procesar37} from './hermandad37.mjs'
import {easter} from './engine.mjs'
import {fase} from './trafico34.mjs'
// Libro de mano de la Xunta de Cofradías 2026, pp. 5–22 y 34–35.
// Los lugares son puntos de actividad documentada, no domicilios sociales.
export const entidades=[
 ['Ilustre y Venerable Cofradía del Santísimo Rosario','sm','Santo Entierro · Encuentro de Resurrección'],
 ['Venerable Orden Tercera Franciscana','sf','Ecce-Homo · Soledad'],
 ['Cofradía del Santísimo Cristo de la Piedad','sf','Procesión de la Pasión'],
 ['Hermandad del Prendimiento','sf','Prendimiento · Pasión'],
 ['Real Hermandad de las Siete Palabras','sf','Vía Crucis de Hombres · Resurrección'],
 ['Hermandad de Mujeres de la Santa Cruz','sf','Vía Crucis de Mujeres · Pasión'],
 ['Cofradía O Nazareno dos de Fóra','sf','Colaboración en el Prendimiento']
]
export const sedes=[
 ['cap','Capilla de la Misericordia','Capela da Misericordia',-1.5,10,5.8],
 ['casa','Casa de Hermandad','Casa de Irmandade',2,-13,7],
 ['sm','Santa María do Campo','Santa María do Campo',-88,677,21],
 ['sf','San Francisco','San Francisco',74,605,13],
 ['plaza','Praza Maior','Praza Maior',-51,575,5],
 ['jardin','Xardíns de Noriega Varela','Xardíns de Noriega Varela',-179,499,3],
 ['mercado','Mercado','Mercado',67,542,6],
 ['biblioteca','Biblioteca','Biblioteca',-19,576,9],
 ['concello','Concello','Concello',-55,598,10],
 ['puente','Ponte da Misericordia','Ponte da Misericordia',-65,400,4]
]
export const climas=[['Despejado','Despexado','☀'],['Nubes','Nubes','☁'],['Bruma','Brétema','≋'],['Llovizna','Orballo','☂'],['Lluvia','Choiva','☂'],['Lluvia intensa','Choiva intensa','☂'],['Tormenta','Treboada','ϟ']]
export const tareas=[['Culto','Culto'],['Ensayo','Ensaio'],['Reunión','Reunión'],['Preparativos','Preparativos'],['Encuentro','Encontro']]
export const etapas=[['Convocatoria','Convocatoria'],['Preparativos','Preparativos'],['Formación','Formación'],['Salida','Saída'],['En marcha','En marcha'],['Parada','Parada'],['Llegada','Chegada'],['Finalizada','Rematada']]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const formato=n=>[Math.floor(n/60)%24,Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':')
export function dias(s){return s.week===52?(Date.UTC(s.year+1,0,1)-Date.UTC(s.year,0,1))/86400000-357:7}
function inicial(s){
 return {min:720,vel:1,clima:-1,semana:s.year*100+s.week,ensayo:null,ultimo:-1,ejecutadas:[],
  grupos:entidades.map((_,i)=>({socios:85+(i*37)%120,caja:2300+130*i,estado:92,reputacion:52+i,relacion:50,actos:0,turno:0}))}
}
export function migrar(s){
 const c=s.ciudad??=inicial(s)
 if(c.semana!==s.year*100+s.week){
  c.min=540;c.ejecutadas=[];c.ensayo=null;c.ultimo=-1;c.semana=s.year*100+s.week;c.vel=1
 }
 c.ejecutadas??=[]
 const entero=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 if(!(Array.isArray(c.ejecutadas)&&c.ejecutadas.length<=63&&c.ejecutadas.every(n=>entero(n,62))&&Number.isFinite(c.min)&&c.min>=0&&c.min<dias(s)*1440&&[0,1,4,12].includes(c.vel)&&entero(c.clima+1,7)
 &&(c.ensayo===null||entero(c.ensayo,12960))&&entero(c.ultimo+1,9)&&Array.isArray(c.grupos)&&c.grupos.length===7
 &&c.grupos.every(g=>['socios','caja','estado','reputacion','relacion','actos','turno'].every(k=>entero(g[k],k==='turno'?3:1e9)))))throw Error('Ciudad inválida')
 return c
}
function reunion(g,i,d,conjunta){
 const gasto=36+i*3,ingreso=Math.floor(g.socios*.36)
 g.caja+=ingreso
 if(g.caja>=gasto){
  g.caja-=gasto;g.actos++;g.reputacion=Math.min(100,g.reputacion+1)
  if(g.actos%3===0)g.socios++
  if(conjunta)g.relacion=Math.min(100,g.relacion+2)
  g.estado=clamp(g.estado+(g.actos%4===0?4:-1),0,100)
 }else g.reputacion=Math.max(0,g.reputacion-1)
 g.turno=(g.turno+1)%4
}
export function jornada(s){
 const c=s.ciudad,d=Math.floor(c.min/1440),min=c.min%1440
 const fecha=new Date(Date.UTC(s.year,0,1+7*(s.week-1)+d))
 const mes=fecha.getUTCMonth(),sem=fecha.getUTCDay(),hora=min/60
 const pascua=(easter(s.year)-fecha)/86400000,santa=pascua>=0&&pascua<=7
 const verano=mes>=5&&mes<=7,navidad=mes===11||mes===0&&fecha.getUTCDate()<=6
 const conjunta=sem===6||santa
 const agenda=entidades.map(([nombre,sitio,acto],i)=>{
  const inicio=conjunta?1080:600+(i*83+fecha.getUTCDate()*13)%540
  return {nombre,sitio:conjunta?'plaza':sitio,acto,inicio,activa:min>=inicio&&min<inicio+60,tarea:conjunta?4:(fecha.getUTCDate()+i)%4}
 })
 const auto=santa||sem===6||s.week===1&&d===0
 const cita=c.ensayo??(auto?d*1440+730:null)
 const clima=c.clima>=0?c.clima:[0,1,0,verano?0:3,2,1,verano?1:4,0,5,1,6,0][(fecha.getUTCDate()*7+mes*3+Math.floor(hora/3))%12]
 const lluvia=[0,0,0,.2,.52,.86,1][clima],nubes=[.06,.56,.67,.63,.77,.91,1][clima]
 const solar=Math.cos((mes-6)*Math.PI/6)
 const luz=clamp((Math.cos((hora-14)*Math.PI/12)+solar*.22+.05)*4+.46,0,1)
 const temp=Math.round(13+solar*4+Math.cos((hora-15)*Math.PI/12)*3-lluvia*2)
 return {d,fecha,min,hora,agenda,conjunta,verano,navidad,santa,festivo:sem===0||sem===6||santa,
  cita,clima,lluvia,nubes,luz,temp,estacion:Math.floor(((mes+1)%12)/3),viento:.15+nubes*.55+lluvia*.3,
  luzVial:fase(c.min),fin:c.min>=dias(s)*1440-.01}
}
export function avanzar(s,delta){
 const c=s.ciudad,prev=c.min
 c.min=Math.min(dias(s)*1440-.005,prev+delta*c.vel)
 const j=jornada(s)
 if(s.hermandad?.citas.length)procesar37(s)
 if(j.fin)c.vel=0
 if(j.d!==Math.floor(prev/1440)&&c.ensayo!==null&&c.min-c.ensayo>400)c.ensayo=null
 for(let d=Math.floor(prev/1440);d<=j.d;d++){
  const dia=d===j.d?j:jornada({...s,ciudad:{...c,min:d*1440}})
  dia.agenda.map((a,i)=>({a,i})).sort((x,y)=>x.a.inicio-y.a.inicio).forEach(({a,i})=>{
   const h=d*1440+a.inicio+60
   const id=d*7+i
   if(prev<h&&c.min>=h&&!c.ejecutadas.includes(id)){
    reunion(c.grupos[i],i,d,dia.conjunta);c.ejecutadas.push(id)
   }
  })
 }
 return j
}
// Resolver las citas aún pendientes antes de cerrar manualmente la semana económica.
export function cerrarSemana(s){
 const c=s.ciudad,v=c.vel;c.vel=1
 while(c.min<dias(s)*1440-.01)avanzar(s,Math.min(30,1440-c.min%1440))
 c.vel=v
}
export function recorrido(red){
 const ids=['calle:-87725:673175','calle:-51000:575000','calle:-70680:519365','calle:-72380:497860']
 const puntos=[];let largo=0,plaza=0
 for(let i=1;i<ids.length;i++){
  const tramo=red.ruta(ids[i-1],ids[i])
  if(!tramo)return null
  for(const id of tramo.camino.slice(i===1?0:1)){
   const {x,y,z}=red.nodos.get(id),p=puntos.at(-1)
   if(p)largo+=Math.hypot(x-p.x,z-p.z,y-p.y)
   puntos.push({x,y,z,s:largo})
  }
  if(i===1)plaza=largo
 }
 function en(s,lado=0){
  s=clamp(s,0,largo)
  let i=1
  while(i<puntos.length-1&&puntos[i].s<s)i++
  const a=puntos[i-1],b=puntos[i],u=(s-a.s)/(b.s-a.s)
  const giro=Math.atan2(b.x-a.x,b.z-a.z)
  // Separarse de la fábrica de Carlos V en el giro hacia la Travesía.
  lado-=.91*clamp((s-196.65)/1.8,0,1)*clamp((204.8-s)/2.8,0,1)
  return {x:a.x+(b.x-a.x)*u+lado*Math.cos(giro),y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u-lado*Math.sin(giro),giro}
 }
 return {en,largo,plaza,puntos}
}
export function procesion(s,j,ruta){
 if(!ruta||j.cita===null)return null
 const t=s.ciudad.min-j.cita
 if(t<0)return null
 const pausa=11,vel=.94,alto=(ruta.plaza-18)/vel+22
 const metros=18+Math.max(0,t-22-clamp(t-alto,0,pausa))*vel
 const etapa=t<5?0:t<12?1:t<22?2:metros<32?3:t>=alto&&t<alto+pausa?5:metros<ruta.largo?4:metros<ruta.largo+25?6:7
 const activa=etapa<7
 return {etapa,metros,plaza:ruta.plaza,t,activa,parada:etapa===5,corte:activa&&metros>ruta.plaza-45,
  foco:ruta.en(metros-9),fraccion:clamp(metros/ruta.largo,0,1)}
}

import {acceso} from './mundo393/permisos.mjs'
export function abierto(id,j){
 if(id==='cap'||id==='museo')return !acceso({uso:id==='cap'?'capilla':id},j)
 const h=j.hora,d=j.fecha.getUTCDay()
 if(id==='mercado')return d!==0&&h>=8&&h<15
 if(id==='biblioteca')return d!==0&&h>=10&&h<20
 if(id==='concello')return d>0&&d<6&&h>=9&&h<14
 return h>=8&&h<21
}

