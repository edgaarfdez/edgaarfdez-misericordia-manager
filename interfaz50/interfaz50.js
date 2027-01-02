// Interfaz de la partida: HUD, paneles, menús contextuales y cola de acciones, para la vista de gestión y para la de a pie.
// Se crea una vez por partida dentro del paquete del mundo; el menú de inicio (start.js) solo le pasa sus funciones en «ctx».
import {ui50} from './enlace50.js'
import {crearAdaptador} from './adaptador50.js'
import {crearCola,sanear} from './cola.mjs'
import {crearHud} from './hud50.js'
import {crearPaneles} from './paneles50.js'
import {crearMenu} from './contexto50.js'
import {crearOpciones} from './opciones50.js'
import {usar} from '../mundo393/vida.mjs'
import {abrirMapa,mapaAbierto} from '../salto/juego/mapa45.js'
import {ruedaAbierta} from '../salto/juego/rueda45.js'
const TECLAS={KeyB:'perfil',KeyF:'familia',KeyL:'relaciones',KeyI:'inventario',KeyK:'vivienda',KeyO:'economia',KeyJ:'agenda',KeyU:'actividades',KeyP:'centro',KeyN:'avisos',KeyM:'mapa'}
const VEL={Digit0:0,Digit1:1,Digit2:4,Digit3:12}
export function crearInterfaz(ctx){
 const {game,t,wake,canvas}=ctx,raiz=document.createElement('div');raiz.id='hud50';document.querySelector('#play').append(raiz)
 const vida=game.vida,A=crearAdaptador({game,estado:ctx.estado}),toque={x:innerWidth/2,y:innerHeight/2}
 const apunta=e=>{toque.x=e.clientX;toque.y=e.clientY};canvas.addEventListener('pointerup',apunta,true)
 const m=A.m(),datos=m.cola50=sanear(m.cola50)
 const aviso=(x,tipo,quien)=>ctx.noticia(x,tipo,quien)
 const cola=crearCola({datos,mundo:A.mundo,aviso,cambio:()=>{hud?.refresca();wake()}})
 const C={...ctx,retratos:game.retratos50,fotoMia:()=>game.retratos50.protagonista(A.u()),
  fotoDe(n,luego){const f=A.u().familia45?.miembros.find(f=>f.n===n.id);return f?game.retratos50.familiar(f,luego):null},
  gestion(id){paneles.cerrar();hud.despliega(false);ctx.gestion(id)},
  usar(id){
   if(A.pie()&&game.tercera?.mundo){if(game.tercera.conduce)return aviso(t('Baja antes del coche','Baixa antes do coche'),'error');return game.tercera.mundo.api50.consumir(id)}
   if(usar(A.u(),id)){aviso(id+t(' usado',' usado'));ctx.persistir()}
  }}
 const encola=q=>{const vacia=!cola.L.length,e=cola.poner(q);if(e)aviso(e,'error');else if(!vacia)aviso(t('En cola: ','Na cola: ')+q.r);ctx.persistir();cola.paso()}
 const aspecto=()=>{paneles.cerrar();if(!A.pie())ctx.vista('tercera');const T0=performance.now(),i=setInterval(()=>{const T=game.tercera;if(T?.modo==='si'&&!T.transicion&&T.listo){clearInterval(i);T.mundo.aspecto()}else if(performance.now()-T0>30000)clearInterval(i)},120)}
 // ---- Plano ------------------------------------------------------------------------------------
 const esencial=()=>{const visto={};return A.lugares().map(l=>({l,d:A.distancia(l)})).sort((a,b)=>a.d-b.d).filter(({l})=>['hito','casa','capilla','museo'].includes(l.uso)||(visto[l.uso]=(visto[l.uso]||0)+1)<=2).map(({l})=>({id:l.id,uso:l.uso,nombre:l.nombre,x:l.x,z:l.z}))}
 function mapa(){
  if(mapaAbierto())return
  if(A.pie()&&game.tercera?.conduce)return game.tercera.elige45()
  paneles.cerrar();menu.cerrar();const rapido=A.pie()&&!game.tercera.mundo.dentro
  const punto=l=>vida.contexto.red.cerca(l.x,l.z,25,null,vida.mando50.actor.nodo.grupo)
  abrirMapa({titulo:t('Plano de Viveiro','Plano de Viveiro'),boton:t('Ir andando','Ir andando'),lugares:esencial(),yo:{...{x:A.pos().x,z:A.pos().z}},coche:A.coche()&&{x:A.coche().x,z:A.coche().z},
   plan:l=>{if(l.libre)return punto(l)?t('te acercará a la acera más próxima','achegarate á beirarrúa máis próxima'):t('sin acceso a pie','sen acceso a pé');const q=A.lugar(l.id),c=A.cerrado(q);return c||(q.uso==='hito'?'':ops.abre(q,'').toLowerCase())},
   elegir(l){if(l.libre){const q=punto(l);q?encola({t:'ir',n:q.id,r:t('Ir al punto marcado','Ir ao punto marcado')}):aviso(t('No hay acceso a pie hasta ahí','Non hai acceso a pé ata aí'),'error')}else encola({t:'ir',l:l.id,r:l.nombre})},
   extra:rapido&&{texto:t('Viaje rápido, 2 €','Viaxe rápida, 2 €'),vale:l=>!l.libre&&A.lugar(l.id)?.uso!=='hito',fn:l=>game.tercera.mundo.api50.viajar(l.id)},alCerrar:()=>{canvas.focus?.();wake()}})
 }
 // ---- Piezas -----------------------------------------------------------------------------------
 const menu=crearMenu(raiz),abreMenu=(p,o)=>menu.abrir({...p,...o})
 const ops=crearOpciones({A,t,game,cola,encola,ctx:C,abrir:(id,d)=>abrir(id,d),aspecto,mapa})
 const alCambiar=id=>{hud.marca(id);raiz.classList.toggle('conpanel',!!id);wake()}
 const paneles=crearPaneles({raiz,t,A,ops,ctx:C,game,encola,cola,menu:abreMenu,aspecto,alCambiar})
 function abrir(id,d){if(id==='mapa')return mapa();if(!paneles.tiene(id))return C.gestion(id);ctx.cerrarGestion();paneles.abrir(id,d)}
 function alterna(id){if(id==='centro')return ctx.activo()&&ctx.esCofradia(ctx.activo())?ctx.cerrarGestion():C.gestion('centro');paneles.activo===id?paneles.cerrar():abrir(id)}
 const velocidad=v=>{const c=ctx.estado().ciudad;c.vel=v;ctx.persistir();hud.refresca();wake()}
 const camara={seguir(){const g=vida.mando50;g.seguir(!g.siguiendo);hud.refresca()},siguiendo:()=>vida.mando50.siguiendo,girar:()=>game.rotate()}
 const hud=crearHud({raiz,t,A,cola,ctx:C,abrir,alterna,vista:v=>{if((v==='tercera')!==A.pie())ctx.vista(v)},velocidad,mapa,camara})
 // Lo que toca el jugador en el mundo (gestión) abre su menú junto al puntero
 const muestra=o=>{if(!o)return;paneles.cerrar();ctx.cerrarGestion();menu.abrir({x:toque.x,y:toque.y,...o})}
 const mundo={persona:n=>muestra(ops.persona(n)),vehiculo:n=>muestra(ops.vehiculo(n)),presidente:()=>muestra(ops.yo()),capilla:()=>muestra(ops.capilla()),sacristia:()=>muestra(ops.sede('sacristia',t('Sacristía','Sancristía'),t('Preparación de cultos','Preparación de cultos'))),casa:()=>muestra(ops.sede('casa',t('Casa de Hermandad','Casa de Irmandade'),t('Gobierno, acuerdos y ensayos','Goberno, acordos e ensaios'))),hito:(i,n)=>muestra(ops.hito(i,n,vida.toque50)),suelo:p=>muestra(ops.punto(p)),figurante:n=>muestra(ops.figurante(n,vida.toque50))}
 // ---- Teclado ----------------------------------------------------------------------------------
 const escribe=e=>/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')
 function tecla(e){
  if(document.body.classList.contains('home')||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return
  if(mapaAbierto()||ruedaAbierta()||menu.abierto||game.tercera?.mundo?.probando)return
  if(e.code==='Escape'){
   if(paneles.activo)paneles.cerrar();else if(hud.desplegada)hud.despliega(false);else return
   canvas.focus?.();e.stopImmediatePropagation();return
  }
  if(escribe(e)||e.repeat||A.pie()&&game.tercera?.mundo?.api50.ficha)return
  if(e.code==='Tab'){if(A.pie()&&!raiz.contains(document.activeElement)){e.preventDefault();hud.despliega()}return}
  if(e.code in VEL){velocidad(VEL[e.code]);return}
  if(TECLAS[e.code]){TECLAS[e.code]==='mapa'?mapa():alterna(TECLAS[e.code]);e.preventDefault()}
 }
 addEventListener('keydown',tecla)
 // Un botón pulsado con el ratón no se queda con el foco: la barra espaciadora sigue siendo saltar y Enter no repite la acción
 const suelta=e=>{if(e.detail>0){const b=document.activeElement;if(b?.tagName==='BUTTON'&&raiz.contains(b))b.blur()}};raiz.addEventListener('click',suelta)
 // ---- Pulso: cuatro veces por segundo, y nada con la pestaña oculta o en el menú ---------------------
 let n=0;const pulso=setInterval(()=>{if(document.hidden||document.body.classList.contains('home'))return;cola.paso();hud.refresca();tema();if(++n%4===0)paneles.refresca()},250)
 // De noche los paneles se oscurecen con la villa (o siempre, o nunca: Configuración)
 function tema(){const p=ctx.prefs.tema50??'auto',v=p==='auto'?A.reloj().luz<.3?'noche':'dia':p;if(document.body.dataset.tema50!==v)document.body.dataset.tema50=v}
 Object.assign(ui50,{abrir:id=>{if(id==='mapa')mapa();else alterna(id)}})
 hud.refresca();tema()
 return {vida,cola,A,ops,mundo,abrir,alterna,mapa,hud,paneles,menu,velocidad,vista:v=>{if((v==='tercera')!==A.pie())ctx.vista(v)},
  pinta(){hud.refresca();tema();hud.marca(paneles.activo||(ctx.esCofradia(ctx.activo())?'centro':''));raiz.classList.toggle('congestion',!!ctx.activo())},
  cierra(){paneles.cerrar();menu.cerrar()},
  destruir(){clearInterval(pulso);removeEventListener('keydown',tecla);canvas.removeEventListener('pointerup',apunta,true);paneles.cerrar();raiz.remove();delete ui50.abrir}}
}
