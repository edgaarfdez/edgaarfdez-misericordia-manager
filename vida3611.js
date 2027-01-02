import {acceso} from './mundo393/permisos.mjs'
import {pasoVida,iniciar} from './mundo393/vida.mjs'
import {domicilio} from './propiedades3611.mjs'
import {iniciales,evolucion,sumar,animo,claves} from './necesidades3611.mjs'
import {anotar,encuentro} from './relaciones3611.mjs'
import {tareas} from './interfaz50/tareas50.mjs'
import {ui50} from './interfaz50/enlace50.js'
import {abierto} from './ciudad34.mjs'

// Recogida exterior en la acera conectada a 9,72 m del acceso este. El umbral pertenece a una isla del grafo.
const rutas=[
 ['mercado','Mercado · recogida exterior',87.789,528.025,'compra'],['cap','Misericordia',-1.49,13.55,'culto'],
 ['sm','Santa María',-87.75,673.18,'culto'],['sf','San Francisco',74.1,605.55,'culto'],
 ['jardin','Noriega Varela',-179,499,'deporte'],['plaza','Praza Maior',-51,575,'plaza']
]
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function vidaPersonal({estado,actor,gente,red,ir,seleccionar,persistir,wake,noticia}){
 const casa=gente.viviendas.find(v=>v.id===domicilio)
 const u=estado().ciudad.personal??={id:0,hogar:domicilio,familia:'P',necesidades:iniciales(),animo:'Tranquilo',
  historial:[],relaciones:{},rasgo:'Sociable',preferencia:'Paseo',habilidades:{Atletismo:0,Cocina:0,Oratoria:0,Organización:0},
  nombre:estado().presidente.nombre||'Presidente',provisiones:3,bolsa:1,enCasa:false,ropa:0,pelo:0}
 // Las entregas intermedias usaban otro edificio. Conservar progreso y posición de calle.
 if(u.hogar!==domicilio){u.hogar=domicilio;u.enCasa=false;u.fraccion=0;u.puerta=null;u.tarea=null}
 iniciar(u)
 if(u.mundo.interior&&u.mundo.interior[0]==='c'&&u.mundo.interior!=='c'+domicilio&&u.hogar===domicilio&&!u.mundo.invitacion)u.mundo.interior=u.mundo.pos=null
 const lugares=rutas.map(([id,nombre,x,z,accion])=>({id,nombre,accion,q:red.cerca(x,z,4,null,actor.nodo.grupo)})).filter(l=>l.q)
 const ubicar=()=>lugares.find(l=>d(actor.punto,l.q)<4)
 const social=()=>gente.gente.filter(n=>!n.dentro&&!n.espera&&n.fase==='viaje'&&!(n.citaJugador>gente.reloj)&&d(n.a.punto,actor.punto)<3.8)
 // La interfaz vive en interfaz50/. Aquí solo queda la simulación del protagonista.
 let actual
 const decir=noticia
 function guardar(){estado().ciudad.personal=u;persistir()}
 /** Empieza una actividad. Devuelve '' o el motivo por el que no se puede. */
 function hacer(id){
  if(u.tarea||u.mundo?.actividad||actor.cola.length||u.puerta)return 'Ya tienes una actividad en curso'
  if(id==='guardar'){
   if(!u.enCasa)return 'Solo en casa'
   if(u.bolsa){u.provisiones+=u.bolsa;u.bolsa=0;decir('Compra guardada en la despensa.')}
   else if(u.provisiones){u.bolsa++;u.provisiones--;decir('Llevas una ración.')}
   else return 'No hay provisiones'
   guardar();return ''
  }
  if(!tareas[id])return 'No disponible'
  if(['dormir','comer','descanso','aseo'].includes(id)!==u.enCasa)return u.enCasa?'Sal de casa primero':'Solo en casa'
  if(id==='merienda'&&!u.bolsa)return 'No llevas raciones'
  if(id==='compra'&&u.bolsa>5)return 'No queda espacio en la mochila'
  if(id==='comer'&&!u.provisiones)return 'La despensa está vacía'
  const [nombre,min]=tareas[id]
  u.tarea={id,nombre,resto:min,total:min}
  guardar();wake();return ''
 }
 function interrumpir(){if(!u.tarea)return;u.tarea=null;decir('Actividad interrumpida.');guardar();wake()}
 function puerta(entrando){
  if(actor.cola.length||u.puerta||entrando&&actor.nodo.id!==casa.q.id)return   // por identificador: la vivienda guarda su propia copia del nodo
  u.puerta=entrando?'Entrada':'Salida'
  u.enCasa=false;guardar();wake()
 }
 // Sitios de la actividad diaria: motivo por el que no se puede usar ahora, o ''
 function cerrado(id){
  const j=actual;if(!j||id==='casa')return ''
  if(id==='cap')return acceso({uso:'capilla'},j,u)
  return ['mercado','sm','sf'].includes(id)&&!abierto(id,j)?'Cerrado a esta hora':''
 }
 function completar(){
  const {id,nombre}=u.tarea,[,,efecto,habilidad]=tareas[id]
  if(id==='comer')u.provisiones--
  if(id==='compra')u.bolsa+=3
  if(id==='merienda')u.bolsa--
  if(u.preferencia===id)sumar(u,{'Diversión':12})
  if(id==='charla'&&u.rasgo==='Sociable')sumar(u,{Social:9})
  if(id==='deporte'&&u.rasgo==='Deportista')sumar(u,{'Energía':9})
  if(habilidad)u.habilidades[habilidad]+=u.animo==='Motivado'?12:10
  sumar(u,efecto);anotar(u,gente.reloj,nombre)
  u.tarea=null;decir(nombre+' · completado');u.animo=animo(u,gente.reloj)
 }
 function paso(h,j,v,corre){
  actual=j
  u.nombre=estado().presidente.nombre||'Presidente'
  u.v=v;u.corre=corre;u.actividad=v?'paseo':null
  u.delta=(u.delta??0)+h
  if(u.delta>=.5){evolucion(u,u.delta,gente.reloj,u.enCasa?0:j.lluvia);u.delta=0}
  if(v&&u.preferencia==='paseo')u.necesidades.Diversión=Math.min(100,u.necesidades.Diversión+h*.035)
  if(v)u.habilidades.Atletismo+=h*v*(corre?.09:.025)
  pasoVida(u,h,gente.reloj)
  if(u.tarea&&(u.tarea.resto-=h)<=0)completar()
  if(u.puerta){
   u.fraccion=Math.min(1,Math.max(0,(u.fraccion||0)+(u.puerta==='Entrada'?1:-1)*h/casa.d))
   if(u.fraccion===1||u.fraccion===0){
    u.enCasa=u.fraccion===1;u.puerta=null;anotar(u,gente.reloj,u.enCasa?'Entrada en casa':'Salida a la calle')
   }
  }
  const enCasa=u.enCasa||u.mundo?.interior==='c'+u.hogar
  if(u.invitado||enCasa&&u.delta===0)for(const n of gente.gente){
   if(n.dentro==='visita'&&n.acceso===u.hogar){
    if(enCasa&&n.recibido!==n.viajes){encuentro(u,n,gente.reloj,19);n.recibido=n.viajes;decir(n.nombre+' ha llegado.')}
    if(!enCasa)n.espera=0
    if(n.id===u.invitado)u.invitado=null
   }
  }
  if(!actor.cola.length)u.destino=null
 }
 return {u,casa,lugares,hacer,interrumpir,puerta,cerrado,ubicar,
  abrir(){ui50.abrir?.('perfil')},paso,
  get jornada(){return actual},
  get libre(){return !u.mundo?.actividad&&!u.puerta&&!u.enCasa&&!u.tarea},
  get orientacion(){return Math.atan2(casa.x-casa.q.x,casa.z-casa.q.z)+(u.puerta==='Salida'?Math.PI:0)},
  get posicion(){const t=u.fraccion||0,p=actor.punto;return {x:p.x+(casa.x-p.x)*t,y:p.y,z:p.z+(casa.z-p.z)*t}},
  guardar(){estado().ciudad.personal=u},destruir(){}}
}
