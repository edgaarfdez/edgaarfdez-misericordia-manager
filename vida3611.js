import {domicilio} from './propiedades3611.mjs'
import {iniciales,evolucion,sumar,animo,claves} from './necesidades3611.mjs'
import {anotar,vinculo,encuentro} from './relaciones3611.mjs'
import {estancia} from './hogar3611.js'
import {abierto,formato} from './ciudad34.mjs'

const tareas={
 dormir:['Dormir',360,{'Energía':95,Comodidad:55}],
 descanso:['Descansar',26,{'Energía':27,Comodidad:32,'Diversión':9}],
 comer:['Comer',18,{Saciedad:54,Comodidad:9},'Cocina'],
 aseo:['Asearse',12,{Higiene:65,Comodidad:12}],
}
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function vidaPersonal({estado,actor,gente,red,ir,seleccionar,persistir,wake,noticia}){
 const casa=gente.viviendas.find(v=>v.id===domicilio)
 const u=estado().ciudad.personal??={id:0,hogar:domicilio,familia:'P',necesidades:iniciales(),animo:'Tranquilo',
  historial:[],relaciones:{},rasgo:'Sociable',preferencia:'Paseo',habilidades:{Atletismo:0,Cocina:0,Oratoria:0,Organización:0},
  nombre:estado().presidente.nombre||'Presidente',provisiones:3,bolsa:1,enCasa:false,ropa:0,pelo:0}
 const panel=document.createElement('section')
 panel.id='vida11';panel.hidden=true;panel.setAttribute('aria-label','Vida personal')
 document.body.append(panel)
 function el(root,tag,str,cl){
  const n=document.createElement(tag);root.append(n);n.textContent=str??'';if(cl)n.className=cl;return n
 }
 function boton(p,id,label,fn){
  const b=el(p,'button',label);b.dataset.id='vida-'+id;b.onclick=()=>{fn();refrescar();wake()};return b
 }
 const cab=el(panel,'div','','cab11'),retrato=el(cab,'div','','retrato11'),texto=el(cab,'div'),titulo=el(texto,'strong'),detalle=el(texto,'small')
 boton(cab,'cerrar','×',()=>panel.hidden=true).setAttribute('aria-label','Cerrar vida personal')
 const necesidades=el(panel,'div','','barras11')
 const barras=claves.map(k=>{
  const label=el(necesidades,'label',k),v=el(label,'b'),barra=el(label,'meter')
  barra.min=0;barra.max=100;barra.low=27;barra.high=59;barra.optimum=100;return {k,v,barra}
 })
 const casaUI=el(panel,'div','','casa11'),info=el(panel,'p'),acciones=el(panel,'div','','act11')
 const nota=el(panel,'output');nota.setAttribute('aria-live','polite')
 const extra=el(panel,'details');el(extra,'summary','Habilidades y diario')
 const lista=el(extra,'div')
 let interior=null,ultima=-1,actual,clave='',ultimaNota=0
 function decir(s){nota.textContent=s;ultimaNota=gente.reloj}
 function guardar(){estado().ciudad.personal=u;persistir()}
 function acc(id,label,fn){return boton(acciones,id,label,fn)}
 function hacer(id){
  if(u.tarea||actor.cola.length||u.puerta)return
  if(id==='guardar'){
   if(!u.enCasa)return
   if(u.bolsa){u.provisiones+=u.bolsa;u.bolsa=0;decir('Compra guardada en la despensa.')}
   else if(u.provisiones){u.bolsa++;u.provisiones--;decir('Llevas una ración.')}
   else decir('No hay provisiones.')
  }else{
   if(!u.enCasa)return
   if(id==='comer'&&!u.provisiones){decir('Guarda tu compra o visita el mercado.');return}
   const [nombre,min]=tareas[id]
   u.tarea={id,nombre,resto:min,total:min}
   decir(nombre+' · '+min+' min')
  }
  guardar();refrescar()
 }
 function viajar(q){
  if(!q||!red.ruta(actor.nodo.id,q.id)){decir('Sin ruta disponible.');return}
  seleccionar();ir(q);u.destino=q.id
  decir('Ruta marcada. Puedes cerrar esta ficha durante el trayecto.')
 }
 function puerta(entrando){
  if(actor.cola.length||actor.nodo!==casa.q)return
  u.puerta=entrando?'Entrada':'Salida'
  u.enCasa=false;guardar()
 }
 function completar(){
  const {id,nombre}=u.tarea,[,,efecto,habilidad]=tareas[id]
  if(id==='comer')u.provisiones--
  if(habilidad)u.habilidades[habilidad]+=u.animo==='Motivado'?12:10
  sumar(u,efecto);anotar(u,gente.reloj,nombre)
  u.tarea=null;decir(nombre+' · completado');u.animo=animo(u,gente.reloj)
 }
 function refrescar(force=false){
  if(panel.hidden)return
  const j=actual
  const act=u.tarea?u.tarea.nombre+' · '+Math.ceil(u.tarea.resto)+' min':u.puerta||(actor.cola.length?'En camino':u.enCasa?'En casa':'En Viveiro')
  titulo.textContent=u.nombre;detalle.textContent=u.animo+' · '+act
  retrato.textContent=u.nombre[0].toUpperCase()
  for(const {k,v,barra} of barras){const x=Math.round(u.necesidades[k]);v.textContent=x;barra.value=x}
  if(u.enCasa&&!interior)interior=estancia(casaUI,hacer)
  if(!u.enCasa&&interior){interior();interior=null}
  const enPortal=actor.nodo===casa.q&&!actor.cola.length
  info.textContent=u.enCasa?'Despensa · '+u.provisiones+'   /   Mochila · '+u.bolsa:enPortal?'Portal de tu vivienda':('Tu casa · '+Math.round(d(actor.punto,casa.q))+' m en línea recta')
  if(gente.reloj-ultimaNota>40)nota.textContent=''
  const key=[act,enPortal,u.bolsa,u.provisiones].join()
  if(key===clave&&!force)return
  clave=key;acciones.replaceChildren();lista.replaceChildren()
  if(u.tarea)acc('cancelar','Interrumpir',()=>{u.tarea=null;decir('Actividad interrumpida.');guardar()})
  else if(u.enCasa){
   for(const [id,[nombre,min]] of Object.entries(tareas))acc(id,nombre+' · '+min+' min',()=>hacer(id))
   acc('guardar',u.bolsa?'Guardar compra':'Coger ración',()=>hacer('guardar'))
   acc('salir','Salir de casa',()=>puerta(false))
  }else if(!u.puerta&&!actor.cola.length){
   if(enPortal)acc('entrar','Entrar en casa',()=>puerta(true))
   else acc('casa','Ir a casa',()=>viajar(casa.q))
  }
  for(const [k,v] of Object.entries(u.habilidades))el(lista,'p',k+' · '+Math.floor(v)+' XP')
  for(const [,s] of [...u.historial].reverse())el(lista,'small',s)
 }
 function paso(h,j,v,corre){
  actual=j
  u.nombre=estado().presidente.nombre||'Presidente'
  u.v=v;u.corre=corre;u.actividad=v?'paseo':null
  u.delta=(u.delta??0)+h
  if(u.delta>=.5){evolucion(u,u.delta,gente.reloj,u.enCasa?0:j.lluvia);u.delta=0}
  if(v)u.habilidades.Atletismo+=h*v*(corre?.09:.025)
  if(u.tarea&&(u.tarea.resto-=h)<=0)completar()
  if(u.puerta){
   u.fraccion=Math.min(1,Math.max(0,(u.fraccion||0)+(u.puerta==='Entrada'?1:-1)*h/casa.d))
   if(u.fraccion===1||u.fraccion===0){
    u.enCasa=u.fraccion===1;u.puerta=null;anotar(u,gente.reloj,u.enCasa?'Entrada en casa':'Salida a la calle')
   }
  }
  if(!actor.cola.length)u.destino=null
 }
 return {u,abrir(){panel.hidden=false;refrescar(true)},paso,refrescar,
  get libre(){return !u.puerta&&!u.enCasa&&!u.tarea},
  get posicion(){const t=u.fraccion||0,p=actor.punto;return {x:p.x+(casa.x-p.x)*t,y:p.y,z:p.z+(casa.z-p.z)*t}},
  guardar(){estado().ciudad.personal=u},
  actualizar(ms){if(ms-ultima>350||ultima<0){refrescar();ultima=ms}},
  destruir(){interior?.();panel.remove()}}
}
