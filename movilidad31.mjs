// Grafo de preparación, sin estado de partida. Coordenadas de suelo en metros.
// Los segmentos descartados se conservan para inspección, nunca se conectan por proximidad.
import {arboles44} from './cero/arboles44.mjs'
import {celda,distanciaTramo} from './atlas31.mjs'
const pie=new Set(['footway','pedestrian','steps','path'])
// Misma regla par/impar, sin crear un cierre por cada punto.
function dentro(x,z,p){
 let r=false
 for(let i=0;i<p.length;i++){
  const a=p[i],u=p[(i+1)%p.length]
  if((z<a[1])!==(z<u[1])&&x<a[0]+(u[0]-a[0])*(z-a[1])/(u[1]-a[1]))r=!r
 }
 return r
}
// La ría se consulta en cada paso del ciudadano. Un segmento sólo
// puede contribuir al rayo horizontal si abarca la ordenada del punto.
export function agua38(p){
 const bandas=new Map()
 for(let i=0;i<p.length;i++){
  const [a,b]=p[i],[u,v]=p[(i+1)%p.length]
  if(b===v)continue
  for(let k=Math.floor(Math.min(b,v)/8);k<=Math.floor(Math.max(b,v)/8);k++){
   if(!bandas.has(k))bandas.set(k,[])
   bandas.get(k).push({a,b,u,v})
  }
 }
 return (x,z)=>{
  let r=false
  const aristas=bandas.get(Math.floor(z/8))
  if(aristas)for(const e of aristas)
   if((z<e.b)!==(z<e.v)&&x<e.a+(e.u-e.a)*(z-e.b)/(e.v-e.b))r=!r
  return r
 }
}
const redondea=x=>Math.round(x*1000)/1000
const clave=(x,z,n)=>n+':'+Math.round(1000*x)+':'+Math.round(1000*z)
const casilla=(x,z)=>Math.floor(x/16)+1024*Math.floor(z/16)
// Filtrado exacto por envolvente antes de calcular distancias a los bordes.
export function huella38(p){
 const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
 const x0=Math.min(...xs)-.29,x1=Math.max(...xs)+.29
 const z0=Math.min(...zs)-.29,z1=Math.max(...zs)+.29
 const lados=p.map((a,i)=>{
  const b=p[(i+1)%p.length]
  return {a,b,x0:Math.min(a[0],b[0])-.29,x1:Math.max(a[0],b[0])+.29,
   z0:Math.min(a[1],b[1])-.29,z1:Math.max(a[1],b[1])+.29}
 })
 return (x,z)=>{
  if(x<x0||x>x1||z<z0||z>z1)return false
  if(dentro(x,z,p))return true
  for(const l of lados)if(x>=l.x0&&x<=l.x1&&z>=l.z0&&z<=l.z1&&distanciaTramo(x,z,l.a,l.b)<.28)return true
  return false
 }
}
export function movilidad({data,extra,planta,transitable,terreno,puente,pasos,SM,SF}){
 const agua=agua38(data.sea)
 const obstaculos=new Map(),edificios=new Map(),nodos=new Map(),aristas=[],rechazos=[],vehiculos=[]
 function indexar(p,test,r){
  const u=p.map(q=>q[0]),v=p.map(q=>q[1])
  for(let i=Math.floor((Math.min(...u)-r)/16);i<=Math.floor((Math.max(...u)+r)/16);i++)
  for(let j=Math.floor((Math.min(...v)-r)/16);j<=Math.floor((Math.max(...v)+r)/16);j++){
   const k=i+1024*j
   if(!obstaculos.has(k))obstaculos.set(k,[])
   obstaculos.get(k).push(test)
  }
 }
 for(const [id,p] of [...data.buildings,...extra.models,['186001860',planta['186001860']]]){
  if(p.length<3)continue
  edificios.set('ed:'+id,p)
  const invadeHuella=huella38(p)
  // La huella 151332587 incluye el arco. Dejar libre solo el eje de María
  // Sarmiento comprobado con la geometría de Porta_Carlos_V, sin abrir los machones.
  indexar(p,(x,z)=>{
   if(id==='151332587'&&Math.abs(x+70.76+.086*(z-519.36))<.82)return false
   return invadeHuella(x,z)
  },.3)
 }
 for(const [u,v,r] of [...data.items.map(([,t,x,z])=>[x,z,t==='bench'?1.25:.49]),...arboles44(data.trees).map(([x,z])=>[x,z,.48])])
  indexar([[u,v]],(x,z)=>(x-u)**2+(z-v)**2<r*r,r)
 function bloqueo(x,z,nivel){
  if(!celda(x,z))return 'límite'
  if(nivel==='calle'&&agua(x,z))return 'agua'
  if(obstaculos.get(casilla(x,z))?.some(test=>test(x,z)))return 'obstáculo'
  return null
 }
 function camino(id,t,w,pts,nivel='calle'){
  const pos=(x,z)=>{
   const bajo=nivel==='inferior'
   const d=transitable(x,z,bajo?'inferior':'superior')
   const y=nivel==='tablero'?puente(x,z)+.198:d.y+(bajo||d.superficie.startsWith('Rampa')?0:.078)
   return {id:clave(x,z,nivel),x,z,y:redondea(y),celda:celda(x,z),nivel}
  }
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(u-x,v-z)
   if(l<.01)continue
   const pasos=Math.ceil(l/2)
   let a=pos(x,z)
   for(let j=1;j<=pasos;j++){
    const b=pos(x+(u-x)*j/pasos,z+(v-z)*j/pasos)
    let causa
    for(let k=0;k<=5&&!causa;k++)causa=bloqueo(a.x+(b.x-a.x)*k/5,a.z+(b.z-a.z)*k/5,nivel)
    const pendiente=Math.abs(b.y-a.y)*pasos/l
    if(t!=='steps'&&pendiente>.25)causa='pendiente'
    const tipo=nivel==='inferior'&&(a.x< -70.4||a.x>=-61)?'rampa':t
    if(causa)rechazos.push({id,causa,a:a.id,b:b.id})
    else{
     for(const q of [a,b])if(!nodos.has(q.id))nodos.set(q.id,{...q,salidas:[]})
     const longitud=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)
     const e={id,tipo,ancho:w,a:a.id,b:b.id,longitud,pendiente}
     nodos.get(a.id).salidas.push([b.id,longitud,tipo])
     nodos.get(b.id).salidas.push([a.id,longitud,tipo])
     aristas.push(e)
    }
    a=b
   }
  }
 }
 // Ejes OSM sobre el tablero y el paso inferior se ajustan a las secciones reales del modelo.
 const sustituidos=new Set(['561891597','561891598','561891599','561891600','1539737958','1539737959','1539737960'])
 const bajo=(x,z)=>x>=-130.2&&x<=-31&&z>=478.6&&z<=496.2
 for(const [id,t,w,p] of data.roads){
  if(!pie.has(t)){if(id!=='220427296')vehiculos.push({id,t,w,p});continue}
  if(sustituidos.has(id))continue
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j]
   if(bajo(...a)||bajo(...b))continue
   const tipo=pasos.some(([x,z])=>Math.min(Math.hypot(a[0]-x,a[1]-z),Math.hypot(b[0]-x,b[1]-z))<.05)?'paso':t
   camino(id,tipo,w,[a,b])
  }
 }
 // Pasos interiores en el pavimento acotado por city.plaza. Deben pasar
 // también el barrido de obstáculos de la escena antes de poder usarse.
 for(const [i,p] of [
  [[-72.35,552.35],[-63,559],[-54,570],[-51,575]],
  [[-51,575],[-42,580],[-31.245,571.66]],
  [[-51,575],[-62,582],[-74.29,592.24]],
  [[-51,575],[-45,565],[-30.38,548.62]]
 ].entries())camino('plaza:'+i,'plaza',1.2,p)
 for(const s of [-1,1]){
  const acera=data.bridge.map(([x,z],i,p)=>{
   const [a,c]=p[Math.max(0,i-1)],[u,v]=p[Math.min(i+1,p.length-1)]
   const k=s*4.96/Math.hypot(u-a,v-c)
   // En el corte exacto del primer triángulo el rayo pierde la losa por
   // redondeo a float32. Apoyar la primera muestra 2 cm dentro del paño.
   return [x+k*(v-c),z-k*(u-a)+(i===0&&s===1?.02:0)]
  })
  const id=s===1?'561891597':'561891598'
  camino(id,'acera',1.62,acera,'tablero')
  // Solo cuatro encuentros explícitos de las aceras con sus prolongaciones
  // cartografiadas. No empalmar por distancia una acera y la rampa inferior.
  for(const [a,extremo,codigo] of [
   [acera[0],s===1?[-52.65,303.93]:[-61.5,302.34],s===1?'561891599':'561891600'],
   [acera.at(-1),s===1?[-59.65,498.4]:[-72.38,497.86],s===1?'268013241':'253775977']]){
   const A=nodos.get(clave(...a,'tablero')),B=nodos.get(clave(...extremo,'calle'))
   if(!A||!B)continue
   // Prolongar el eje hasta superar el retorno del pretil. No cruzar
   // en diagonal el vacío sobre la pista ni el extremo de la baranda.
   const via=A.z>480?(s===1?[[-60.93,492.55],[-60.52,494.27]]:[[-70.94,495.65],[-71.15,497.15]]):[]
   const lista=[A,...via.map(([x,z])=>({id:clave(x,z,'tablero'),nivel:'tablero',celda:celda(x,z),x,z,
    y:redondea(terreno(x,z)+.078+.12*Math.min(1,(501-z)/10)),salidas:[]})),B]
   for(let j=1;j<lista.length;j++){
    const a=lista[j-1],b=lista[j],l=Math.hypot(a.x-b.x,a.z-b.z),pendiente=Math.abs(a.y-b.y)/l
    const tipo=b===B?'enlace':'acera'
    if(pendiente>.15||Array.from({length:25},(_,i)=>i/24).some(t=>bloqueo(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,'tablero')))continue
    for(const n of [a,b])nodos.set(n.id,n)
    const longitud=Math.hypot(l,b.y-a.y)
    aristas.push({id:codigo,tipo,ancho:1.62,a:a.id,b:b.id,longitud,pendiente})
    a.salidas.push([b.id,longitud,tipo]);b.salidas.push([a.id,longitud,tipo])
   }
  }
 }
 camino('paso:Landro','tunel',3,[[-130.19,488.45],[-72,488.45],[-70.4,488.45],[-61,488.45],[-59,488.45],[-31.36,488.45]],'inferior')
 // Dijkstra solo bajo demanda. Sin teletransporte entre componentes ni plantas.
 function ruta(origen,fin,sinEscaleras=false){
  if(!nodos.has(origen)||!nodos.has(fin))return null
  const d=new Map([[origen,0]]),prev=new Map(),cola=new Set([origen])
  while(cola.size){
   let a
   for(const k of cola)if(a===undefined||d.get(k)<d.get(a))a=k
   if(a===fin){
    const camino=[]
    for(let k=a;k;k=prev.get(k))camino.push(k)
    return {metros:d.get(a),camino:camino.reverse()}
   }
   cola.delete(a)
   for(const [b,l,t] of nodos.get(a).salidas){
    if(sinEscaleras&&t==='steps')continue
    if((d.get(b)??Infinity)>d.get(a)+l){prev.set(b,a);d.set(b,d.get(a)+l);cola.add(b)}
   }
  }
  return null
 }
 const portales=[['186001860',0,9.57,'capilla'],['151228821',SM.X0,SM.Z0,'santa-maria'],['151229065',SF.X0,SF.Z0,null]]
 .map(([id,x,z,interior])=>({edificio:'ed:'+id,x,z,interior,habilitado:false}))
 return {nodos,aristas,vehiculos,edificios,portales,rechazos,ruta,bloqueo}
}
