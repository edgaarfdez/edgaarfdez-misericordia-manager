// Cola de acciones del protagonista. Sin DOM ni three.js: toda la relación con el mundo pasa por «mundo» (ver adaptador50.js).
// Cada entrada es un dato plano y se guarda con la partida: {id,t,a?,l?,p?,n?,r,f?}
//  t: 'tarea' (a) · 'ir' (l o n) · 'persona' (p,a) · 'entrar' (l, luego?) · 'coche'
//  f: fase. nada → «ruta» (de camino) → «hace» (en marcha). «mano»: el jugador ha retomado el control. «espera»: falta que actúe él.
import {SITIOS,tareas} from './tareas50.mjs'
export const MAXIMO=8,INTENTOS=3
const TIPOS=['tarea','ir','persona','entrar','coche']
const valida=q=>q&&TIPOS.includes(q.t)&&typeof q.r==='string'&&q.r.length<=80&&(q.t!=='tarea'||SITIOS[q.a])&&(q.t!=='persona'||Number.isSafeInteger(q.p))&&(q.t!=='entrar'||typeof q.l==='string')
/** Lee la cola guardada y descarta lo que no se entienda. Nunca lanza: una cola rota no puede impedir abrir la partida. */
export function sanear(c){
 const L=Array.isArray(c?.L)?c.L.filter(valida).slice(0,MAXIMO):[]
 let n=Number.isSafeInteger(c?.n)&&c.n>=0?c.n:0
 for(const q of L){delete q.f;delete q.i;delete q.v;q.id=++n}   // al volver a la partida se reanuda desde donde esté el protagonista
 return {n,L}
}
export function crearCola({datos,mundo,aviso=()=>{},cambio=()=>{}}){
 const d=datos,L=d.L
 const quita=q=>{const i=L.indexOf(q);if(i>=0){L.splice(i,1);cambio()}}
 const fase=(q,f)=>{if(q.f!==f){q.f=f;cambio()}}
 function poner(q,{primero=false}={}){
  if(!valida(q))return 'Acción no disponible'
  if(L.length>=MAXIMO)return 'La cola está llena'
  const u=L.at(-1);if(u&&u.t===q.t&&u.a===q.a&&u.l===q.l&&u.p===q.p&&u.n===q.n&&u.luego===q.luego)return ''   // doble clic
  q.id=++d.n;primero&&L.length?L.splice(1,0,q):L.push(q);cambio();return ''
 }
 function cancelar(id){
  const i=L.findIndex(q=>q.id===id);if(i<0)return false
  const q=L[i];if(i===0&&q.f)mundo.para(q);L.splice(i,1);cambio();return true
 }
 function vaciar(){if(L[0]?.f)mundo.para(L[0]);L.length=0;cambio()}
 function mover(id,paso){
  const i=L.findIndex(q=>q.id===id),j=i+paso,min=L[0]?.f?1:0
  if(i<min||j<min||j>=L.length)return false
  ;[L[i],L[j]]=[L[j],L[i]];cambio();return true
 }
 const falla=(q,texto)=>{quita(q);aviso(q.r+': '+texto,'error')}
 // Lleva al protagonista a un sitio. true cuando ha llegado; false mientras va o si se ha descartado.
 function llegar(q,destino){
  if(mundo.cerca(destino)){q.i=0;return true}
  // Al cambiar de vista el camino se retoma solo; si es el jugador quien coge los mandos, se respeta
  const v=!!mundo.pie();if(q.f&&q.v!=null&&q.v!==v){q.f=undefined;q.i=0;mundo.para({r:q.r})}
  if(mundo.andando()){fase(q,'ruta');q.v=v;return false}
  if(q.f==='ruta'&&mundo.manual()){fase(q,'mano');return false}
  if(q.f==='mano')return false
  if((q.i=(q.i??0)+1)>INTENTOS){falla(q,'no se puede llegar');return false}
  const e=mundo.ir(destino);if(e){falla(q,e);return false}
  q.v=v;fase(q,'ruta');return false
 }
 function enCasa(q){
  if(mundo.enCasa())return true
  if(mundo.pie()){if(!llegar(q,{l:'casa'}))return false;fase(q,'ruta');mundo.entrar('casa');return false}
  if(mundo.cerca({l:'casa'})){mundo.puerta(true);fase(q,'ruta');return false}
  llegar(q,{l:'casa'});return false
 }
 // Las puertas y el coche se usan a pie de calle: desde la vista de gestión se baja al llegar y se termina el camino andando
 const bajar=q=>{q.i=0;q.f=undefined;mundo.aPie();cambio()}
 const PASO={
  tarea(q){
   const s=SITIOS[q.a],casa=s.lugar?.[0]==='casa'
   if(q.f==='hace'){if(!mundo.haciendo(q.a))quita(q);return}
   if(mundo.pie()&&mundo.haciendo(q.a)){fase(q,'hace');return}   // lo ha empezado el jugador con sus manos
   if(casa){
    if(!enCasa(q))return
    if(mundo.pie()){fase(q,'espera');return}
   }else{
    if(mundo.enCasa()){mundo.pie()?mundo.salir():mundo.puerta(false);fase(q,'ruta');return}
    if(s.lugar){
     q.l&&s.lugar.includes(q.l)||(q.l=mundo.elige(s.lugar))
     if(!q.l)return falla(q,'ahora está cerrado')
     if(!llegar(q,{l:q.l}))return
     const c=mundo.cerrado(q.l);if(c)return falla(q,c)
     if(mundo.pie()&&q.l==='cap'){fase(q,'espera');return}
    }
   }
   const e=mundo.empezar(q.a);if(e)return falla(q,e)
   fase(q,'hace')
  },
  ir(q){
   if(mundo.enCasa()&&q.l!=='casa'){mundo.pie()?mundo.salir():mundo.puerta(false);fase(q,'ruta');return}
   if(llegar(q,q.n?{n:q.n}:{l:q.l})){quita(q);aviso('Has llegado: '+q.r,'llegada')}
  },
  persona(q){
   const e=mundo.persona(q.p);if(!e)return falla(q,'no se encuentra')
   if(mundo.enCasa()&&!e.cerca){mundo.pie()?mundo.salir():mundo.puerta(false);fase(q,'ruta');return}
   if(e.cerca){const r=mundo.tratar(q.p,q.a);quita(q);aviso(r,'habla',q.p);return}
   if(e.dentro)return falla(q,'ha entrado en un edificio')
   mundo.llama?.(q.p)
   q.desde??=mundo.reloj();if(mundo.reloj()-q.desde>45)return falla(q,'se ha alejado')
   // La persona se mueve: se rehace el camino cuando se acaba o cuando ya no lleva hasta ella
   if(!mundo.andando()||q.meta!==e.nodo&&mundo.reloj()-(q.rehecho??-9)>2){
    if(q.f==='ruta'&&mundo.manual()){fase(q,'mano');return}
    if(q.f==='mano')return
    q.meta=e.nodo;q.rehecho=mundo.reloj();const m=mundo.ir({n:e.nodo});if(m)return falla(q,m);fase(q,'ruta')
   }
  },
  entrar(q){
   if(mundo.dentroDe(q.l)){const e=q.luego?mundo.dentro(q):'';quita(q);if(e)aviso(q.r+': '+e,'error');return}
   if(q.f==='hace'){if(!mundo.abriendo()&&(q.i=(q.i??0)+1)>24)falla(q,'no se ha podido abrir la puerta');return}
   if(mundo.enCasa()){mundo.pie()?mundo.salir():mundo.puerta(false);fase(q,'ruta');return}
   const c=mundo.cerrado(q.l);if(c)return falla(q,c)
   if(!llegar(q,{l:q.l}))return
   if(!mundo.pie())return bajar(q)
   q.i=0;mundo.entrar(q.l);fase(q,'hace')
  },
  coche(q){
   if(mundo.alVolante()){quita(q);return}
   if(q.f==='hace'){if((q.i=(q.i??0)+1)>40)falla(q,'no se ha podido abrir la puerta');return}
   if(mundo.enCasa()){mundo.pie()?mundo.salir():mundo.puerta(false);fase(q,'ruta');return}
   if(!mundo.cocheListo())return falla(q,'el coche está circulando')
   if(!llegar(q,{coche:true}))return
   if(!mundo.pie())return bajar(q)
   q.i=0;mundo.subir();fase(q,'hace')
  }
 }
 /** Un paso de la cola. Se llama unas cuatro veces por segundo; no hace nada si no hay nada pendiente. */
 function paso(){
  const q=L[0];if(!q||!mundo.listo())return
  if(mundo.ocupado()&&q.f!=='hace'&&!(q.t==='tarea'&&mundo.haciendo(q.a)))return   // termina primero lo que esté haciendo
  PASO[q.t](q)
 }
 const seguir=()=>{const q=L[0];if(q?.f==='mano'){q.f=undefined;q.i=0;cambio()}}
 return {L,poner,cancelar,vaciar,mover,paso,seguir,get actual(){return L[0]??null}}
}
export const minutos=a=>tareas[a]?.[1]??0
