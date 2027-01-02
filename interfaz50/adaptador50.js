// Traduce las órdenes de la cola (cola.mjs) a lo que ya sabe hacer el juego, en la vista de gestión y a pie.
import {domicilio} from '../propiedades3611.mjs'
import {destinos,acceso,horarios} from '../mundo393/lugares.mjs'
import {horarioMuseo} from '../mundo393/permisos.mjs'
import {tratar} from '../mundo393/social.mjs'
import {tareas as tareasPie} from '../mundo393/vida.mjs'
import {puntos41} from '../mise41/puntos.js'
import {jornada} from '../ciudad34.mjs'
import {M} from '../fluido/medidor.js'
import {SITIOS} from './tareas50.mjs'
const CASA='c'+domicilio,hip=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Hitos de la villa sin puerta de juego. Mismas coordenadas que el plano del coche (libre.js, lugares45)
const HITOS=[['plaza','Praza Maior',-51,575],['jardin','Jardines de Noriega Varela',-179,499],['sm','Santa María do Campo',-87.75,673.18],['sf','San Francisco',74.1,605.55],['mercado','Mercado',87.789,528.025],['carlos-v','Porta de Carlos V',-70.8,516],['muelle','Aparcamiento del muelle',44,475],['teatro','Teatro Pastor Díaz',-1,650],['puente','Puente de la Misericordia',-66,470]]
const ORDEN=['casa','capilla','museo','hito','súper','panadería','café','bar','restaurante','tienda','farmacia','cine','estación','colegio','oficina']
export function crearAdaptador({game,estado}){
 const V=()=>game.vida,P=()=>V().personal,u=()=>P().u,m=()=>u().mundo,ter=()=>game.tercera,pie=()=>game.camara()==='tercera',libre=()=>ter()?.mundo,api=()=>libre()?.api50
 let jj,sello='';const reloj=()=>{const s=estado(),k=s.ciudad.min+'/'+s.week+'/'+s.year;if(k!==sello){sello=k;jj=jornada(s)}return jj}
 // ---- Lugares con nombre -----------------------------------------------------------------------
 let lista=null,de=null
 function lugares(){
  if(lista&&de===V())return lista
  de=V();const {gente}=V().contexto,casas=gente.viviendas.filter(v=>v.id===domicilio)
  lista=[...destinos(puntos41,casas,u()),...HITOS.map(([id,nombre,x,z])=>({id,uso:'hito',nombre,x,z,radio:4}))].sort((a,b)=>ORDEN.indexOf(a.uso)-ORDEN.indexOf(b.uso))
  for(const l of lista){if(l.uso==='capilla')l.vida='cap';if(l.uso==='hito')l.vida=l.id}
  return lista
 }
 const lugar=id=>id==='casa'?lugares().find(l=>l.uso==='casa'):id==='cap'?lugares().find(l=>l.uso==='capilla'):lugares().find(l=>l.id===id)
 const nodoDe=l=>{if(l.q50!==undefined)return l.q50;const {red}=V().contexto,a=V().mando50.actor;return l.q50=l.q??red.cerca(l.x,l.z,14,null,a.nodo.grupo)??null}
 const coche=()=>{const c=ter()?.coche?.estado;if(c&&pie())return c;const q=V().piloto45?.pose?.(0);return q&&Number.isFinite(q.x)?q:V().coche41?.()}
 // Destino {l|n|coche} como nodo de la red peatonal
 function nodo(d){
  const {red}=V().contexto,a=V().mando50.actor
  if(d.n)return red.nodos.get(d.n)
  if(d.coche){const c=coche();return c?red.cerca(c.x,c.z,16,null,a.nodo.grupo):null}
  const s=P().lugares.find(l=>l.id===d.l);if(s)return s.q
  const l=lugar(d.l);return l?nodoDe(l):null
 }
 const aPie=d=>{   // lo mismo, en el formato del guía a pie
  if(d.coche){const q=ter()?.puerta50?.()??coche();return q&&{nombre:'Tu coche',x:q.x,z:q.z,nodo:true,radio:3}}
  const l=d.l&&lugar(d.l);if(l&&l.uso!=='hito')return l.id
  const q=nodo(d);return q&&{nombre:l?.nombre??'Destino',x:q.x,z:q.z,nodo:true,radio:2.6}
 }
 const pos=()=>pie()&&ter()?ter().pos:V().mando50.actor.punto
 const mundo={
  listo:()=>!!V()&&!M.prueba&&!document.body.classList.contains('home')&&!(pie()&&(!ter()?.listo||ter().transicion||ter().maniobra||api()?.abriendo||libre()?.probando)),
  pie,reloj:()=>V().contexto.gente.reloj,
  aPie(){game.ui50?.vista('tercera')},
  ocupado(){const w=u();return !!(w.tarea||m()?.actividad||w.puerta||pie()&&ter()?.ocupado||V().mando50.actor.cola.length&&!mundo.propia)},
  haciendo(a){const w=u(),act=m()?.actividad;return w.tarea?.id===a||!!act&&!!SITIOS[a]?.pie?.includes(act.id)},
  enCasa(){return pie()?m()?.interior===CASA:!!u().enCasa},
  andando(){return pie()?!!ter().destino:V().mando50.actor.cola.length>0||!!u().puerta},
  manual:()=>pie()&&!ter().destino,
  cerca(d){
   if(pie()){const q=aPie(d);return !!q&&!libre().dentro&&api().cerca(q)}
   if(u().enCasa||u().puerta)return false
   const q=nodo(d),p=V().mando50.actor;return !!q&&!p.cola.length&&(p.nodo===q||Math.hypot(p.punto.x-q.x,p.punto.z-q.z)<1.2)
  },
  ir(d){
   mundo.propia=true
   if(pie()){if(ter().conduce)return 'baja del coche primero';const q=aPie(d);return q?api().ir(q):'sin acceso a pie'}
   const q=nodo(d);if(!q)return 'sin acceso a pie'
   if(!P().libre)return 'termina primero la actividad'
   const p=V().mando50.actor;if(!V().contexto.red.ruta(p.nodo.id,q.id))return 'no hay ruta a pie'
   V().mando50.ir(q);return ''
  },
  puerta:si=>P().puerta(si),salir:()=>api()?.salir(),
  entrar(l){const q=lugar(l);if(q)api().entrar(q.id)},
  dentroDe:l=>m()?.interior===lugar(l)?.id&&!!libre()?.dentro,abriendo:()=>!!api()?.abriendo,
  dentro:q=>api().negocio(q.luego,q.a),
  elige:L=>L.find(l=>!mundo.cerrado(l)),
  cerrado(l){
   if(['mercado','sm','sf','cap'].includes(l))return P().cerrado(l)
   const q=lugar(l);if(!q||q.uso==='hito'||q.uso==='casa')return ''
   return acceso(q,reloj(),u())
  },
  empezar(a){const e=P().hacer(a);if(!e&&pie()){const g={culto:'santiguarse',deporte:'celebrar',compra:'pagar',merienda:'comer_de_pie',plaza:'mirar_arriba'}[a];if(g&&ter().jugador?.tiene(g))ter().jugador.gesto(g,{veces:1})}return e},
  persona(id){
   const n=V().contexto.gente.gente.find(n=>n.id===id);if(!n)return null
   const q=n.a.punto,p=pos(),red=V().contexto.red
   return {n,dentro:!!n.dentro,nodo:n.nodo&&red.nodos.has(n.nodo)?n.nodo:red.cerca(q.x,q.z,5)?.id,cerca:!n.dentro&&hip(q,p)<(pie()?3.4:3.6)&&Math.abs(q.y-p.y)<2}
  },
  // Una seña: quien pasea a menos de 30 m se para un momento para que se le alcance. No afecta a quien trabaja, conduce o cruza
  llama(id){const e=mundo.persona(id),n=e?.n;if(n&&!n.dentro&&!n.conductor&&n.fase==='viaje'&&n.puerta==null&&!n.a?.cruce&&hip(n.a.punto,pos())<30)n.espera=Math.max(n.espera||0,1.5)},
  tratar(id,a){
   const e=mundo.persona(id),r=tratar(u(),e.n,a,V().contexto.gente.reloj)
   if(!pie())V().mando50.parar();else ter().jugador?.gesto?.('saludar_mano',{veces:1})
   V().contexto.persistir();return e.n.nombre+': «'+r.replace(/ · [^·]*$/,'')+'»'
  },
  alVolante:()=>!!ter()?.conduce,cocheListo:()=>['aparcado','detenido'].includes(V().piloto45?.g.modo),
  subir(){ter().subir50()},
  para(q){
   mundo.propia=false
   if(q.f==='hace')mundo.interrumpir()
   if(pie())libre()?.parar();else V().mando50.parar()
  },
  interrumpir(){if(u().tarea)P().interrumpir();if(m()?.actividad){if(pie())libre().cancelar46();else m().actividad=null}}
 }
 /** Qué está haciendo ahora mismo: {nombre, resto?, total?, clase} */
 function ahora(){
  const w=u(),a=m()?.actividad
  if(w.tarea)return {nombre:w.tarea.nombre,resto:w.tarea.resto,total:w.tarea.total,clase:'tarea'}
  if(a)return {nombre:tareasPie[a.id][0],resto:a.resto,total:tareasPie[a.id][1],clase:'tarea'}
  if(w.puerta)return {nombre:w.puerta==='Entrada'?'Entrando en casa':'Saliendo de casa',clase:'puerta'}
  const T=pie()&&ter()
  if(T?.conduce){const g=V().piloto45.g;return {nombre:['aparcado','detenido'].includes(g.modo)?'En el coche':'De viaje'+(g.destino?' a '+g.destino.nombre:''),clase:'coche'}}
  if(T&&libre().dentro)return {nombre:libre().dentro.l.nombre,clase:'dentro'}
  if(T?.destino){const l=lugar(T.destino);return {nombre:'Caminando'+(l?' hacia '+l.nombre:''),clase:'ruta'}}
  if(V().mando50.actor.cola.length)return {nombre:'Caminando',clase:'ruta'}
  if(w.enCasa)return {nombre:'En casa',clase:'dentro'}
  return {nombre:'En la calle',clase:'libre'}
 }
 const horario=l=>{const h=l.uso==='museo'?horarioMuseo(u()):horarios[l.uso];return !h||h[1]-h[0]>=24?null:h}
 return {mundo,lugares,lugar,nodoDe,coche,pos,ahora,reloj,pie,horario,cerrado:l=>mundo.cerrado(l.id),distancia:q=>hip(pos(),q),u,m}
}
