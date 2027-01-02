import {consumibles} from '../mundo393/salas.js'
import {datos41} from './suelo41.js'
import {libre as crearLibre} from '../mundo393/libre.js'
import {gestos} from '../vida391/acciones.mjs'
import {giro as frenar391} from '../vida391/reglas.mjs'
import {crearCoche41} from '../conducir/coche41.mjs'
import {vias35} from '../trafico35.mjs'
// Exploración en tercera persona (0.39 α). El jugador camina libremente; la cámara va detrás, gira 360° y no
// atraviesa fachadas. La simulación sigue corriendo igual: aquí solo se mueve al presidente y se dibuja.
// Ver docs-misericordia-real/CAMARA-TERCERA-PERSONA.md
import * as T from 'three'
import {crearColision,ESCALON} from './colision.js'
import {AJUSTES41,LIMITES41} from './ajustes.js'
import {crearJugador} from './avatar/humanos.js'
import {enlace41} from './enlace.js'
import {mancha48} from '../humanidad48/gentio48.js'
import {persona45,datosDe} from '../salto/gente/persona45.js'
import {asientos41} from './entorno41.js'
import {enlace45} from '../salto/enlace45.js'
import {estado as cielo38,rumbo as sol38} from '../grafico/cielo.js'
import {sonido45,puerta45,sueloDe} from '../salto/juego/sonido45.js'
import {superficie} from '../suelo3612.mjs'
import {jornada} from '../ciudad34.mjs'
import {abrirRueda,ruedaAbierta} from '../salto/juego/rueda45.js'
import {crearAcciones} from '../acciones46/acciones46.js'
import {ui50} from '../interfaz50/enlace50.js'
import {abrirMapa,mapaAbierto,cerrarMapa} from '../salto/juego/mapa45.js'
const PASEO=.95,ANDAR=1.55,CORRER=3.5,ESPRINT=4.6,RADIO=.27,CAIDA=.65,ORILLA=-3.45,PITCH=[-.62,1.18]
// Gestos del jugador: rótulo, clip, si se hace solo con el cuerpo de arriba y cuántas veces
const GESTOS41=[['Saludar','Saudar','saludar_mano',1,1],['Señalar','Sinalar','senalar',1,1],['Asentir','Asentir','asentir',1,1],['Aplaudir','Aplaudir','aplaudir',1,2],['Encogerse de hombros','Encollerse de ombros','encogerse_hombros',1,1],['Hacer una foto','Facer unha foto','hacer_foto',1,1],['Santiguarse','Persignarse','santiguarse',1,1],['Rezar','Rezar','rezar_de_pie',0,0],['Celebrar','Celebrar','celebrar',0,0],...gestos],AGACHADO=.8
const TAU=Math.PI*2,lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=(k,dt)=>1-Math.exp(-k*dt),corto=a=>Math.atan2(Math.sin(a),Math.cos(a)),curva=t=>t*t*t*(t*(6*t-15)+10)
export function crearTercera({capilla,canvas,scene,wake,transitable,grupo,t=(a)=>a,puntos=[],prefs={},vida,alSalir,alAccion,textos}){
 const cam=new T.PerspectiveCamera(62,1,.06,14000);cam.userData.mitad=9
 const col=crearColision(scene,{fuera:()=>[vida()?.grupo,grupo]})
 const aj={...AJUSTES41};for(const k in aj)if(Number.isFinite(prefs['t41_'+k]))aj[k]=prefs['t41_'+k]
 const pos=new T.Vector3(),vel=new T.Vector2(),pivote=new T.Vector3(),teclas=new Set()
 let giroV=0,sostiene=0,esprinta=false,aliento=1,lento=false,escalon=0,choque=0,acel=0,lateral=0
 let pose393=null,util393
 let modo='no',giro=0,yaw=0,pitch=.2,dist=aj.distancia,libre=aj.distancia,sinTecho=0,trans=null,jugador=null,vecinos=null,cargando=false,pie=0,vy=0,siempre=false,fovExtra=0,rapidez=0,rampa=0,yAnt=0,cerca=null,agacha=false,alza=0,valza=0,aire=false,uso=null,entero=false,menuG=false,tieso=0,capturado=false,arrastre=null,tactil=false
 const toque={mov:null,mira:null,x:0,y:0,pinza:0},mando={x:0,y:0,rx:0,ry:0,correr:false,gas:0,antes:[]}
 // Coche propio: conducir/coche41.mjs. maniobra = puerta abriéndose al subir o bajar
 const coche=crearCoche41({col,vida,vias:vias35})
 let conduce=false,maniobra=null,sinMirar=9,golpe=0,pendiente45=null,dtCiudad=1
 // El coche va solo. La conducción a mano sigue en el código y se recupera con el ajuste t41_manual=1; no aparece en la interfaz.
 const manual=()=>prefs.t41_manual===1,piloto=()=>manual()?null:vida()?.piloto45
 // ---- Interfaz -------------------------------------------------------------------------------
 const ui=document.createElement('section');ui.id='tercera41';ui.hidden=true;ui.setAttribute('aria-label',t('Exploración a pie','Exploración a pé'))
 ui.innerHTML='<output class="lugar41" aria-live="polite"></output><button class="accion41" data-id="accion41" hidden></button><p class="ayuda41"></p><div class="palanca41" hidden><i></i></div><button class="correr41" data-id="correr41" hidden></button><button class="gesto41" data-id="gesto41" hidden></button><button class="salto41" data-id="salto41" hidden></button><div class="gestos41" role="menu" hidden></div><output class="velo41" hidden></output>'
 document.body.append(ui)
 const [lugar,accion,ayuda,palanca,bCorrer,bGesto,bSalto,rueda,velo]=ui.children
 bGesto.textContent=t('Gestos','Xestos');bGesto.onclick=()=>abreGestos(!menuG);bSalto.textContent=t('Saltar','Saltar');bSalto.onclick=()=>saltar()
 rueda.style.maxHeight='72vh';rueda.style.overflowY='auto'
 GESTOS41.forEach(([es,gl,c,arriba,n],i)=>{const b=document.createElement('button');b.setAttribute('role','menuitem');b.textContent=`${i+1} · ${t(es,gl)}`;b.onclick=()=>gesticula(i);rueda.append(b)})
 bCorrer.textContent=t('Correr','Correr');bCorrer.onclick=()=>{siempre=!siempre;bCorrer.setAttribute('aria-pressed',String(siempre))}
 accion.onclick=()=>actuar()
 const textoAyuda=()=>{ayuda.textContent=tactil?t('Arrastra a la izquierda para andar y a la derecha para mirar','Arrastra á esquerda para andar e á dereita para mirar'):t('WASD · andar   /   E · interactuar   /   M · destinos   /   Tab · menú de vida   /   T · traer mi coche   /   V · gestión   /   H · ayuda','WASD ou frechas: andar · Maiús: correr (manter: esprint) · Z: pasear · Espazo: saltar · X: agacharse · T: traer o meu coche · G: xestos · rato: mirar · roda: distancia · V: vista de xestión')}
 let borraAyuda=0
 function mostrarAyuda(){textoAyuda();ayuda.classList.add('visible');clearTimeout(borraAyuda);borraAyuda=setTimeout(()=>ayuda.classList.remove('visible'),9000)}
 // ---- Entrada --------------------------------------------------------------------------------
 const activo=()=>modo!=='no'&&!document.body.classList.contains('home')
 const escribe=e=>/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')
 const MAPA={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',ShiftLeft:'run',ShiftRight:'run'}
 function baja(e){
  if(!activo()||escribe(e)||e.ctrlKey||e.metaKey||e.altKey)return
  if(mapaAbierto())return
  if(conduce&&piloto()&&!maniobra&&!ruedaAbierta()){
   if(e.code==='KeyM'&&!e.repeat){elige45();e.preventDefault();e.stopImmediatePropagation();return}
   if(e.code==='Space'){if(!e.repeat)salta45();e.preventDefault();e.stopImmediatePropagation();return}
  }
  if(ruedaAbierta()&&mundo.tecla(e.code,e.repeat)){e.preventDefault();e.stopImmediatePropagation();return}
  if(!ui50.abrir&&(conduce||maniobra||uso||aire||A46.activa)&&['KeyI','KeyJ','KeyB','KeyM'].includes(e.code)){
   e.stopImmediatePropagation();mostrarAviso(conduce?'Baja del coche para usar el menú':'Termina el movimiento antes de abrir el menú');return
  }
  if(mundo.tecla(e.code,e.repeat)){e.preventDefault();e.stopImmediatePropagation();return}
  const k=MAPA[e.code]
  if(k){teclas.add(k);if(tactil){tactil=false;pintarTactil()}e.preventDefault();e.stopImmediatePropagation();wake();return}
  if(e.code==='KeyV'&&!e.repeat){e.stopImmediatePropagation();alSalir();return}
  if(e.code==='KeyC'&&!e.repeat){yaw=giro+Math.PI;e.stopImmediatePropagation();wake();return}
  if(e.code==='KeyR'&&!e.repeat){bCorrer.click();e.stopImmediatePropagation();return}
  if(e.code==='KeyE'&&!e.repeat){actuar();e.stopImmediatePropagation();return}
  if(A46.activa&&['KeyT','KeyG','KeyX','KeyZ','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.code==='KeyT'&&!e.repeat){traerCoche();e.stopImmediatePropagation();return}
  if(conduce&&e.code==='Space'){teclas.add('mano');e.preventDefault();e.stopImmediatePropagation();wake();return}
  if(conduce&&['KeyG','KeyX','KeyZ','KeyR'].includes(e.code)){e.stopImmediatePropagation();return}
  if(e.code==='KeyG'&&!e.repeat){abreGestos(!menuG);e.stopImmediatePropagation();return}
  if(menuG&&/^Digit[1-9]$/.test(e.code)){if(GESTOS41[e.code.slice(5)-1])gesticula(e.code.slice(5)-1);e.stopImmediatePropagation();return}
  if(menuG&&e.code==='Escape'){abreGestos(false);e.stopImmediatePropagation();return}
  if(e.code==='KeyZ'&&!e.repeat){lento=!lento;e.stopImmediatePropagation();wake();return}
  if(e.code==='KeyX'&&!e.repeat){agacha=!agacha;e.stopImmediatePropagation();wake();return}
  if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){if(!e.repeat)saltar();e.preventDefault();e.stopImmediatePropagation();return}
  if(e.code==='KeyH'&&!e.repeat){mostrarAyuda();e.stopImmediatePropagation();return}
  if(['KeyQ','Space','Enter'].includes(e.code)&&e.target===document.body)e.stopImmediatePropagation()
 }
 const sube=e=>{const k=e.code==='Space'?'mano':MAPA[e.code];if(k)teclas.delete(k)}
 const suelta=()=>{teclas.clear();arrastre=null;toque.mov=toque.mira=null;toque.x=toque.y=0;palanca.hidden=true}
 function mirar(dx,dy,k=.0024){sinMirar=0;if(mundo.dentro){mundo.mirar(dx*k*aj.sensibilidad,(aj.invertir?-1:1)*dy*k*aj.sensibilidad);wake();return}yaw=corto(yaw-dx*k*aj.sensibilidad);pitch=lim(pitch+(aj.invertir?-1:1)*dy*k*aj.sensibilidad,...PITCH);wake()}
 function raton(e){if(!activo())return;if(document.pointerLockElement===canvas)mirar(e.movementX,e.movementY)}
 const pide=()=>{if(aj.captura&&!tactil&&document.pointerLockElement!==canvas)try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}}
 addEventListener('keydown',baja,true);addEventListener('keyup',sube,true);addEventListener('blur',suelta);document.addEventListener('mousemove',raton)
 // El lienzo entrega aquí sus eventos mientras se explora (ver world.js)
 const punteros=new Map()
 const puntero={
  down(e){
   if(e.pointerType==='touch'){if(!tactil){tactil=true;pintarTactil()}
    punteros.set(e.pointerId,e)
    if(e.clientX<innerWidth*.42&&!toque.mov){toque.mov=e.pointerId;toque.ox=e.clientX;toque.oy=e.clientY;palanca.hidden=false;palanca.style.left=e.clientX+'px';palanca.style.top=e.clientY+'px';palanca.firstChild.style.transform=''}
    else if(!toque.mira)toque.mira=e.pointerId
    return}
   if(e.button===0||e.button===2){arrastre={x:e.clientX,y:e.clientY};pide()}
  },
  move(e){
   if(e.pointerType==='touch'){
    const a=punteros.get(e.pointerId);if(!a)return
    if(e.pointerId===toque.mov){const dx=e.clientX-toque.ox,dy=e.clientY-toque.oy,l=Math.hypot(dx,dy)||1,m=Math.min(1,l/54);toque.x=dx/l*m;toque.y=dy/l*m;palanca.firstChild.style.transform=`translate(${dx/l*m*40}px,${dy/l*m*40}px)`;wake()}
    else if(e.pointerId===toque.mira)mirar(e.clientX-a.clientX,e.clientY-a.clientY,.0052)
    punteros.set(e.pointerId,e);return}
   if(arrastre&&document.pointerLockElement!==canvas){mirar(e.clientX-arrastre.x,e.clientY-arrastre.y,.0042);arrastre={x:e.clientX,y:e.clientY}}
  },
  up(e){punteros.delete(e.pointerId);if(e.pointerId===toque.mov){toque.mov=null;toque.x=toque.y=0;palanca.hidden=true}if(e.pointerId===toque.mira)toque.mira=null;arrastre=null},
  wheel(e){if(mundo.dentro){mundo.acercar(Math.exp(lim(e.deltaY*.0012,-.3,.3)));wake();return}dist=lim(dist*Math.exp(lim(e.deltaY*.0012,-.3,.3)),...LIMITES41.distancia);aj.distancia=dist;guardarAjuste('distancia',dist);wake()}
 }
 let guardaT=0;const guardarAjuste=(k,v)=>{prefs['t41_'+k]=v;clearTimeout(guardaT);guardaT=setTimeout(()=>prefs.__guardar41?.(),600)}
 function pintarTactil(){bCorrer.hidden=bGesto.hidden=bSalto.hidden=!tactil;textoAyuda()}
 // Mando con distribución estándar: palanca izquierda anda, derecha mira, gatillo o B corre, A actúa, Y cambia de vista
 function leerMando(dt){
  const g=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected&&p.mapping==='standard');if(!g){mando.x=mando.y=mando.gas=0;mando.correr=false;return}
  const z=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84
  mando.x=z(g.axes[0]);mando.y=z(g.axes[1]);const rx=z(g.axes[2]),ry=z(g.axes[3])
  if(rx||ry)mirar(rx*Math.abs(rx)*1100*dt,ry*Math.abs(ry)*760*dt)
  mando.correr=g.buttons[7]?.value>.3||g.buttons[1]?.pressed;mando.gas=(g.buttons[7]?.value||0)-(g.buttons[6]?.value||0)
  const pulsa=i=>g.buttons[i]?.pressed&&!mando.antes[i]
  if(pulsa(0))actuar();if(pulsa(3))alSalir();if(pulsa(2)&&!conduce)saltar();if(pulsa(10)&&!conduce)agacha=!agacha
  mando.antes=g.buttons.map(b=>b.pressed)
 }
 // ---- Cuerpo: saltar, gestos y sentarse -------------------------------------------------------
 // El salto solo levanta el dibujo: las colisiones siguen en el suelo, así que no sirve para subirse a ningún sitio.
 function saltar(){if(A46.activa||conduce||mundo.dentro||!jugador||trans||uso||aire)return;agacha=false;aire=true;valza=2.9;alza=.001;entero=false;jugador.pon('salto_aire',{fundido:.12,prioridad:'accion'});wake()}
 function abreGestos(si){
  if(si&&A46.activa)return
  if(si)GESTOS41.forEach((g,i)=>{rueda.children[i].hidden=!jugador?.tiene(g[2])})
  menuG=si&&!uso;rueda.hidden=!menuG;if(menuG){document.exitPointerLock?.();suelta();if(!tactil)rueda.firstChild.focus()}else canvas.focus?.();wake()}
 function gesticula(i){abreGestos(false);const [,,c,arriba,n]=GESTOS41[i];if(!jugador||uso||aire||!jugador.tiene(c))return;agacha=false
  if(arriba)jugador.gesto(c,{veces:n});else{jugador.pon(c,{prioridad:'forzado',fundido:.35});jugador.prio=0;entero=true}wake()}
 function asiento(){let m=1.25,r=null;for(const q of asientos41){const c=Math.cos(q.a),s=Math.sin(q.a),dx=pos.x-q.x,dz=pos.z-q.z,l=lim(dx*c+dz*s,-.6,.6);let f=q.frente||(dx*-s+dz*c>0?[-s,c]:[s,-c]);const x=q.x+c*l+f[0]*.46,z=q.z+s*l+f[1]*.46,d=Math.hypot(x-pos.x,z-pos.z);if(d<m){m=d;r={x,z,g:Math.atan2(f[0],f[1])}}}return r}
 function sentarse(q){uso={...q,t:0,fase:0};agacha=false;entero=false;vel.set(0,0);jugador.sueltaGesto();wake()}
 // Devuelve true mientras el cuerpo está ocupado y no se anda
 function ocupado(dt,quiereAndar){
  if(!uso)return false
  uso.t+=dt;const k=suave(9,dt)
  if(uso.fase===2&&vida()?.personal?.u){const n=vida().personal.u.necesidades;n.Energía=Math.min(100,n.Energía+dt*.75)}
  if(uso.fase===0){pos.x+=(uso.x-pos.x)*k;pos.z+=(uso.z-pos.z)*k;giro=corto(giro+corto(uso.g-giro)*k);if(uso.t>.55){giro=uso.g;uso.fase=1;jugador.pon('sentarse',{prioridad:'forzado',fundido:.25})}}
  else if(uso.fase===1&&jugador.acabado){uso.fase=2;uso.t=0;jugador.pon('sentado_mirando',{prioridad:'forzado',fundido:.4})}
  else if(uso.fase===2){if(uso.t>14){uso.t=0;jugador.pon(jugador.nombre==='sentado_mirando'?'sentado_relajado':'sentado_mirando',{prioridad:'forzado',fundido:.8})}if(quiereAndar){uso.fase=3;jugador.pon('levantarse',{prioridad:'forzado',fundido:.25})}}
  else if(uso.fase===3&&jugador.acabado){uso=null;jugador.prio=0;return false}
  return true
 }
 // ---- Coche ----------------------------------------------------------------------------------
 const PUERTA=[-1.25,.25],DURA=1.65,ASIENTO45=Object.assign([-.952,-.01],{y:-.02})   // asiento del conductor: los clips llevan la pelvis 0,62 m a la derecha del origen
 function subir(){
  if(A46.activa)return
  if(!coche.junto(pos)||maniobra)return
  const q=coche.punto(...PUERTA),c=coche.estado
  const dx=q.x-pos.x,dz=q.z-pos.z,d=Math.hypot(dx,dz)
  if(d>2||d>.01&&col.rayo(pos.x,pos.y+.72,pos.z,dx/d,0,dz/d,d,true)<d){
   mostrarAviso('Acércate a la puerta del conductor');return
  }
  mundo.parar()
  puerta45('coche-abre');setTimeout(()=>puerta45('coche'),1250);maniobra={t:0,sube:true,x:q.x,z:q.z,g:c.rumbo}
  vida().contexto.estado().ciudad.alVolante=true;conduce=true;uso=null;aire=agacha=entero=false;alza=0;vel.set(0,0);rapidez=rampa=giroV=acel=lateral=0;abreGestos(false);suelta()
  cerca=null;accion.hidden=true;if(jugador){jugador.sueltaGesto();if(jugador.tiene('entrar_coche'))jugador.pon('entrar_coche',{prioridad:'forzado',fundido:.18,ritmo:2.77/DURA})}
  if(tactil)bCorrer.hidden=bGesto.hidden=bSalto.hidden=true
  if(piloto())mostrarAviso('El coche conduce solo   /   M · destino   /   E · opciones   /   Espacio · saltar el trayecto')
  else mostrarAviso(tactil?t('Palanca: arriba acelera, abajo frena y da marcha atrás','Panca: arriba acelera, abaixo frea e dá marcha atrás'):t('W · acelerar   /   S · frenar y marcha atrás   /   A D · girar   /   Espacio · freno de mano   /   E · bajar','W · acelerar   /   S · frear e marcha atrás   /   A D · xirar   /   Espazo · freo de man   /   E · baixar'))
  wake()
 }
 function bajar(ya=false){
  const P=piloto();if(!ya&&(P?!['aparcado','detenido'].includes(P.g.modo):Math.abs(coche.estado.v)>=1.2)){mostrarAviso(P?'El coche está en marcha: pídele que pare':'Frena antes de bajar');return false}
  const q=coche.salida()
  if(!q){accion.hidden=false;accion.textContent=t('No hay sitio para bajar','Non hai sitio para baixar');return false}
  const c=coche.estado;coche.parar();vida().contexto.estado().ciudad.alVolante=false;conduce=false;suelta();P?.baja()
  pos.set(q.x,q.y??c.y,q.z);pie=pos.y;vy=0;vel.set(0,0);rapidez=0;giro=Math.atan2(q.x-c.x,q.z-c.z);velo.hidden=true;accion.hidden=true;cerca=null
  if(!ya){puerta45('coche-abre');setTimeout(()=>puerta45('coche'),1250)}maniobra=ya?null:{t:0,sube:false};coche.dibujo.puerta=0;jugador?.olvidaPies();if(jugador){jugador.prio=0;if(jugador.tiene('salir_coche')&&!ya)jugador.pon('salir_coche',{prioridad:'forzado',fundido:.18,ritmo:2.57/DURA})}
  if(tactil)pintarTactil();vida()?.situar41(pos,giro,0);wake();return true
 }
 function traerCoche(){
  if(conduce||mundo.dentro||mundo.bloqueado||maniobra||uso||aire||A46.activa)return
  const P=piloto();if(P){const e=P.recoger(pos);mostrarAviso(e||'El coche viene a buscarte: '+(P.segundos<75?'menos de un minuto':'unos '+Math.round(P.segundos/60)+' min'));wake();return}
  if(coche.aparcar(pos)){vida()?.personal&&(calle='');mostrarAviso(t('Tu coche está aparcado al lado','O teu coche está aparcado ao lado'))}
  else mostrarAviso(t('No hay calzada libre cerca para traer el coche','Non hai calzada libre preto para traer o coche'))
  wake()
 }
 function mostrarAviso(texto){ayuda.textContent=texto;ayuda.classList.add('visible');clearTimeout(borraAyuda);borraAyuda=setTimeout(()=>ayuda.classList.remove('visible'),4000)}
 function animarPuerta(dt){
  if(!maniobra)return
  maniobra.t+=dt;if(coche.dibujo){coche.dibujo.puerta=maniobra.t<DURA?Math.sin(Math.PI*maniobra.t/DURA):0;coche.sincronizar()}
  if(maniobra.t>=DURA){maniobra=null;if(jugador){jugador.prio=0;jugador.pon('espera',{fundido:.25})}}
 }
 function manejar(x,y,dt){
  if(piloto())return viajar45(dt)
  if(!maniobra){
   const r=coche.conducir({avance:lim(mando.gas-y,-1,1),giro:x,mano:teclas.has('mano')},dt)
   if(r.golpe){golpe=Math.min(.4,r.golpe.fuerza/20)}
  }
  const c=coche.estado,v=c.v
  pos.set(c.x,c.y,c.z);pie=c.y;vy=0;giro=c.rumbo;vel.set(Math.sin(c.rumbo)*v,Math.cos(c.rumbo)*v);rapidez=0
  // La cámara vuelve detrás del coche si no se está mirando alrededor
  if((sinMirar+=dt)>1.2&&Math.abs(v)>.6)yaw=corto(yaw+corto(c.rumbo+Math.PI-yaw)*suave(2.6,dt))
  const kmh=Math.round(Math.abs(v)*3.6)+' km/h'+(v<-.1?' · R':'');velo.hidden=false;if(velo.textContent!==kmh)velo.textContent=kmh
  const parado=Math.abs(v)<1.2;accion.hidden=!parado||!!maniobra
  if(parado){const texto=(tactil?'':'E · ')+t('Bajar del coche','Baixar do coche');if(accion.textContent!==texto)accion.textContent=texto}
  vida()?.situar41?.(pos,giro,Math.abs(v))
 }
 // ---- Coche automático (salto/coche/piloto45.mjs) ------------------------------------------------
 const lugares45=()=>mundo.lugares45(),metros=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km',tiempo=s=>s<55?'menos de 1 min':Math.round(s/60)+' min'
 function elige45(fuera){const P=piloto();if(!P)return;suelta();const c=coche.estado
  abrirMapa({lugares:lugares45(),yo:{x:pos.x,z:pos.z},coche:c&&{x:c.x,z:c.z},plan(l){const q=P.plan(l);return q.plaza==='casa'?'aparca en casa':q.plaza?'aparca en el muelle':'te deja cerca y aparca solo'},elegir(l){if(fuera){pendiente45=l;subir()}else{const e=P.ir(l);mostrarAviso(e||'Vamos a '+l.nombre)}wake()},alCerrar:()=>{canvas.focus?.();wake()}})}
 function salta45(){const P=piloto();if(!conduce||!P?.g.fin||P.g.modo==='detenido')return;const s=P.saltar();if(!s)return;sombra45=1;vida().contexto.adelantar45?.(s);const q=P.pose();coche.desde(q);pos.set(q.x,q.y,q.z);col.preparar(q.x,q.z,true);iniciado=false;yaw=corto(q.rumbo+Math.PI);mostrarAviso('Trayecto saltado · '+tiempo(s))}
 function rueda45(){
  const P=piloto(),g=P.g,quieto=['aparcado','detenido'].includes(g.modo);suelta()
  if(conduce)return abrirRueda({titulo:g.destino?.nombre??'Coche',detalle:quieto?'Parado':metros(P.resta())+' · '+tiempo(P.segundos),opciones:[{texto:quieto?'Elegir destino':'Cambiar destino',icono:'mapa',fn:()=>elige45()},{texto:'Bajar',icono:'salir',no:quieto?null:'El coche está en marcha',fn:()=>bajar()},
   {texto:'Parar',icono:'parar',no:quieto?'Ya está parado':null,pista:'En el primer sitio permitido',fn(){const e=P.parar();mostrarAviso(e||'Parando')}},{texto:'Saltar trayecto',icono:'avion',no:quieto||!g.fin?'No hay viaje en curso':null,pista:'Pasa el tiempo del viaje',fn:salta45},{texto:'Ir a casa',icono:'casa',no:g.plaza==='casa'?'Ya estás en casa':null,fn(){const l=lugares45().find(l=>l.uso==='casa');P.ir(l);mostrarAviso('Vamos a casa')}},
   {texto:'Reanudar viaje',icono:'coche',no:g.modo==='detenido'&&g.destino?null:'No hay viaje detenido',fn(){const e=P.ir(g.destino);mostrarAviso(e||'Seguimos')}},nino46(quieto)]})
  abrirRueda({titulo:'Tu coche',detalle:g.modo==='aparcado'?'Aparcado':'Esperándote',opciones:[{texto:'Elegir destino',icono:'mapa',fn:()=>elige45(true)},{texto:'Ir a casa',icono:'casa',no:g.plaza==='casa'?'Ya está en casa':null,fn(){pendiente45=lugares45().find(l=>l.uso==='casa');subir()}},{texto:'Subir',icono:'coche',pista:'Decides el destino dentro',fn:()=>subir()},
   {texto:'Que aparque solo',icono:'parar',no:g.modo==='detenido'?null:'Ya está aparcado',fn(){P.baja();mostrarAviso('El coche busca aparcamiento')}},nino46(true),{texto:'Sacar la bicicleta',icono:'persona',pista:'Va plegada en el maletero',fn:()=>A46.pedalea()}]})
 }
 function nino46(quieto){mundo.familia46();const n=A46.nino();return n&&{texto:A46.atras.p?'Que se baje '+n.nombre.split(' ')[0]:'Llevar a '+n.nombre.split(' ')[0],icono:'corazon',no:quieto?null:'El coche está en marcha',fn:()=>A46.atras.p?A46.atras.baja():A46.atras.sube(n)}}
 let sombra45=0,cuerpo45=false
 function viajar45(dt){
  const P=piloto(),c=coche.estado,v=c.v
  if(!maniobra&&pendiente45){const l=pendiente45;pendiente45=null;const e=P.ir(l);mostrarAviso(e||'Vamos a '+l.nombre)}
  pos.set(c.x,c.y,c.z);pie=c.y;vy=0;giro=c.rumbo;vel.set(Math.sin(c.rumbo)*v,Math.cos(c.rumbo)*v);rapidez=0;P.g.pax=true
  if((sinMirar+=dt)>2.4&&v>.6)yaw=corto(yaw+corto(c.rumbo+Math.PI-yaw)*suave(1.5,dt))
  const quieto=['aparcado','detenido'].includes(P.g.modo),h=quieto?(P.g.modo==='aparcado'?'Aparcado':'Parado')+(P.g.destino&&P.g.modo==='detenido'?' · '+P.g.destino.nombre:''):Math.round(Math.abs(v)*3.6)+' km/h · '+(P.g.destino?.nombre??'')+' · '+metros(P.resta())+' · '+tiempo(P.segundos)+(P.aviso?' · '+P.aviso:'');velo.hidden=false;if(velo.textContent!==h)velo.textContent=h
  if(P.g.modo!==modo45){if(quieto&&modo45&&P.g.modo!=='sale'){mostrarAviso(P.g.modo==='aparcado'?'Has llegado · E para bajar':'Puedes bajar aquí · el coche aparcará solo')}modo45=P.g.modo}
  accion.hidden=!!maniobra||ruedaAbierta();const x=(tactil?'':'E · ')+(quieto?'Coche: destino, bajar…':'Opciones del viaje');if(accion.textContent!==x)accion.textContent=x
  vida()?.situar41?.(pos,giro,Math.abs(v))
 }
 let modo45=null
 function rodar45(dt){const P=piloto();if(!P)return;const n=Math.max(1,Math.ceil(dt/.05));if(!maniobra)for(let i=0;i<n;i++)P.paso(dt/n);const q=P.pose(dt);q.dt=dt;coche.desde(q);coche.dibujo.reposo=P.g.modo==='aparcado'}
 // ---- Interacción ----------------------------------------------------------------------------
 const mundo=crearLibre({bancos:datos41.bancos,vida,grupo,puntos,capilla,ui,suelta,accion,lugar,pos,acciones:()=>jugador?A46:null,
  sentar(q){if(jugador)sentarse({x:q.x,z:q.z,g:q.giro})},
  vestir(){jugador?.grupo.removeFromParent();jugador?.destruye();jugador=null;cargar()},
  gesto(c){if(jugador?.tiene(c))jugador.gesto(c,{veces:1});wake()},
  encara(g){giro=g;vida()?.situar41(pos,giro,0);wake()},
  viajar(q,fin=q){
   if(conduce&&!bajar(true))return
   col.preparar(q.x,q.z,true)
   const z0=q.y??transitable(q.x,q.z).y
   const y=col.suelo(q.x,q.z,z0+.8)??z0
   const libre=col.apartar(q.x,q.z,y,RADIO)
   pie=col.suelo(libre.x,libre.z,y+ESCALON)??y
   // Extender solo el tramo libre al portal, sin atravesar vallas ni desniveles.
   const n=Math.ceil(Math.hypot(fin.x-libre.x,fin.z-libre.z)/.1)
   const {x,z}=libre
   for(let i=1;fin!==q&&i<=n;i++){
    const a=x+(fin.x-x)*i/n,b=z+(fin.z-z)*i/n
    const h=col.suelo(a,b,pie+ESCALON)
    if(h===null||h<=ORILLA||h<pie-CAIDA)break
    const p=col.apartar(a,b,h,RADIO)
    if(Math.hypot(p.x-a,p.z-b)>.01||vida()?.estorbo?.(a,b,h))break
    libre.x=a;libre.z=b;pie=h
    if(Math.hypot(fin.x-a,fin.z-b)<.05)break
   }
   pos.set(libre.x,pie,libre.z);vel.set(0,0);rapidez=0;iniciado=false
   vida().situar41(pos,giro,0);wake()
  }})
 const A46=crearAcciones({grupo,pos,vida,mundo:()=>mundo,jugador:()=>jugador,aviso:mostrarAviso,col,alto:(x,z)=>transitable(x,z).y})
 function buscar(){
  if(uso){if(cerca){cerca=null;accion.hidden=true}return}
  let r=null,m=1e9
  for(const p of puntos){const d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<(p.radio||2.6)&&d<m){m=d;r={tipo:'punto',p}}}
  if(!r)for(const [n] of vida()?.cercanos?.(pos,1.9)||[]){r={tipo:'persona',n};break}
  if(!r&&jugador){const q=asiento();if(q)r={tipo:'asiento',q}}
  const clave=q=>q&&(q.p?.id||(q.n?'n'+q.n.id:'asiento'));if(clave(r)===clave(cerca)){if(r)cerca=r;return}
  cerca=r;accion.hidden=!r
  if(r)accion.textContent=(tactil?'':'E · ')+(r.q?t('Sentarse','Sentar'):r.p?t(...r.p.texto):t('Hablar con ','Falar con ')+(r.n.nombre?.split(' ')[0]||t('vecino','veciño')))
 }
 function actuar(){
  if(maniobra||ruedaAbierta()||mapaAbierto())return
  if(A46.activa){A46.actuar();return}
  if(conduce){piloto()?rueda45():bajar();return}
  if(cerca?.tipo==='coche'){if(!aire&&!uso)piloto()?rueda45():subir();return}
  if(!uso&&mundo.actuar())return;if(!cerca)return;if(cerca.tipo==='asiento'){if(!aire)sentarse(cerca.q);cerca=null;accion.hidden=true;return}
  if(cerca.tipo==='persona'&&jugador&&!aire){jugador.gesto('saludar_mano',{veces:1});jugador.siente('alegre',.8);tieso=3}
  document.exitPointerLock?.();suelta();alAccion(cerca)}
 let calle='';function rotular(){const n=textos?.(pos.x,pos.z)||'';if(n===calle)return;calle=n;lugar.textContent=n}
 // ---- Movimiento -----------------------------------------------------------------------------
 const cota=(x,z,y)=>{const s=col.suelo(x,z,y+ESCALON);return s===null&&!col.bloques.size?transitable(x,z).y+.078:s}
 function paso(h,dx,dz){
  // Un paso corto: aparta de los muros y solo avanza si hay suelo al otro lado
  const ok=(x,z)=>{const g=cota(x,z,pos.y);return g!==null&&g>pos.y-CAIDA&&g>ORILLA?g:null}
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
  for(let i=0;i<n;i++){
   let ax=dx/n,az=dz/n,hecho=false
   for(const [ux,uz] of [[ax,az],[ax,0],[0,az]]){
    if(!ux&&!uz)continue
    const q=col.apartar(pos.x+ux,pos.z+uz,pos.y,RADIO),g=ok(q.x,q.z)
    if(g===null)continue
    let c=vida()?.estorbo?.(q.x,q.z,pos.y);const h47=capilla?.fisica?.empuje?.(q.x,q.z,pos.y,ux,uz);if(h47)c=c?{x:c.x+h47.x,z:c.z+h47.z}:h47   // la hoja del portón de la capilla también es sólida
    if(c){q.x+=c.x;q.z+=c.z;const r=col.apartar(q.x,q.z,pos.y,RADIO);if(ok(r.x,r.z)===null)continue;q.x=r.x;q.z=r.z}
    pos.x=q.x;pos.z=q.z;pie=cota(pos.x,pos.z,pos.y)??g;pos.y=Math.max(pos.y,pie-ESCALON);hecho=true;break
   }
   if(!hecho)break
   // sube el escalón de inmediato para el siguiente tramo; el dibujo lo suaviza
   if(pie>pos.y)pos.y=pie
  }
 }
 function mover(dt){
  leerMando(dt)
  animarPuerta(dt)
  let x=(teclas.has('r')?1:0)-(teclas.has('l')?1:0)+toque.x+mando.x,y=(teclas.has('b')?1:0)-(teclas.has('f')?1:0)+toque.y+mando.y
  if(conduce){manejar(mundo.bloqueado?0:lim(x,-1,1),mundo.bloqueado?0:lim(y,-1,1),dt);return}
  if(maniobra){vel.set(0,0);rapidez=0;return}
  const via=!mundo.bloqueado&&!mundo.dentro&&mundo.guiar(dt,Math.hypot(x,y)>.05||aire||uso)
  if(via){
   const s=Math.sin(yaw),c=Math.cos(yaw)
   x=via.x*c-via.z*s;y=via.x*s+via.z*c
  }
  if(A46.bloquea){if(Math.hypot(x,y)>.3)A46.mueve();if(A46.impulso){const s=Math.sin(yaw),c=Math.cos(yaw),i=Math.sin(giro),k=Math.cos(giro);x=i*c-k*s;y=i*s+k*c}else x=y=0}
  const l=Math.hypot(x,y),m=Math.min(1,l);if(l>1){x/=l;y/=l}
  if(mundo.dentro||mundo.bloqueado){vel.set(0,0);rapidez=mundo.dentro?mundo.andar(x,y,dt,teclas.has('run')!==siempre||mando.correr):0;return}
  if(jugador&&ocupado(dt,m>.3)){vel.set(0,0);rapidez=rampa=giroV=acel=lateral=0;const g=cota(pos.x,pos.z,pos.y+.05);if(g!==null)pie=pos.y=g;vida()?.situar41?.(pos,giro,0);return}
  const quiere=l>.05,corre=(teclas.has('run')!==siempre||mando.correr)&&!agacha
  // Sostener la carrera pasa a esprint mientras quede aliento; se recupera andando o parado
  if(corre&&quiere&&rapidez>2.6)sostiene+=dt;else sostiene=0
  esprinta=corre&&sostiene>1.1&&(esprinta?aliento>.02:aliento>.3)
  aliento=lim(aliento+dt*(esprinta?-.085:corre&&quiere?.012:.07),0,1)
  let meta=m<.05?0:agacha?AGACHADO:corre?(esprinta?ESPRINT:CORRER)*Math.max(.7,m):lento||m<.5?PASEO:m<.85?ANDAR*.82:ANDAR
  // El terreno manda: en escaleras se acorta el paso y en cuesta arriba se va algo más despacio
  meta*=mundo.factor;if(A46.activa)meta=A46.impulso||A46.tope(meta,corre)
  if(escalon>.5)meta=Math.min(meta,corre?2.2:1.12);else if(rampa>.05)meta*=1-Math.min(.22,(rampa-.05)*.8)
  // adelante es alejarse de la cámara
  const s=Math.sin(yaw),c=Math.cos(yaw),wx=(x*c+y*s),wz=(-x*s+y*c)
  // Rumbo: el cuerpo gira hacia donde se pide, más deprisa cuanto más despacio va; al dar la vuelta frena, pivota y sale
  let dif=0
  if(quiere){
   dif=corto(Math.atan2(wx,wz)-giro);const tope=A46.bici?Math.min(2.4,.5+rapidez*.7):aire?2.5:rapidez>2.6?6.5:11,pide=lim(dif*11,-tope,tope)
   giroV+=(pide-giroV)*suave(26,dt);const g=giroV*dt;giro=corto(giro+(Math.abs(g)>Math.abs(dif)&&g*dif>0?dif:g))
  }else{giroV*=1-suave(20,dt);giro=corto(giro+giroV*dt)}
  const abre=Math.abs(dif),freno=frenar391(abre),hacia=giro+(A46.bici?0:lim(dif,-.75,.75)),mx=Math.sin(hacia)*meta*freno,mz=Math.cos(hacia)*meta*freno
  // Inercia: aceleración acotada. La respuesta empieza en el mismo fotograma; llegar a la velocidad plena lleva unas décimas
  const vx0=vel.x,vz0=vel.y,ex=mx-vel.x,ez=mz-vel.y,el=Math.hypot(ex,ez),amax=(aire?2:!quiere?(rapidez>2.6?9.5:7.5):abre>1.2?10:rapidez>2.4?6.2:6.8)*(A46.bici?quiere?.26:.42:1)*dt
  if(el>amax){vel.x+=ex/el*amax;vel.y+=ez/el*amax}else{vel.x=mx;vel.y=mz}
  const ax=pos.x,az=pos.z,ay=pos.y
  if(vel.lengthSq()>1e-6)paso(dt,vel.x*dt,vel.y*dt)
  // Quieto junto al portón mientras se abre: la hoja lo aparta con suavidad en vez de cruzarlo
  else{const e=capilla?.fisica?.empuje?.(pos.x,pos.z,pos.y);if(e){const l=Math.hypot(e.x,e.z)||1,m=Math.min(l,dt*1.1);paso(dt,e.x/l*m,e.z/l*m)}}
  // bajada: cae hasta el suelo
  const g=cota(pos.x,pos.z,pos.y+.05);if(g!==null){pie=g;if(pos.y>g+.002){vy-=9.8*dt;pos.y=Math.max(g,pos.y+vy*dt)}else{if(vy<-2.2)jugador?.aterriza(vy);pos.y=g;vy=0}}
  const real=dt?Math.hypot(pos.x-ax,pos.z-az)/dt:0,ido=vel.length();rapidez+=(Math.min(real,ESPRINT*1.1)-rapidez)*suave(24,dt)
  // Choque: si la pared se come casi toda la velocidad, el torso acusa el golpe y la inercia se pierde
  if(ido>1.9&&real<ido*.3&&!aire&&choque<=0){choque=.7;const k=Math.min(1,ido/4);jugador?.empuja(0,k,1);vel.multiplyScalar(.25)}else if(real<ido*.35)vel.multiplyScalar(1-suave(4,dt))
  choque-=dt
  // Pendiente medida por delante y por detrás del cuerpo: un bordillo suelto no cuenta como cuesta ni como escalera
  const fx=Math.sin(giro),fz=Math.cos(giro),h1=cota(pos.x+fx*.55,pos.z+fz*.55,pos.y+.4),h0=cota(pos.x-fx*.55,pos.z-fz*.55,pos.y+.4),hm=cota(pos.x+fx*.27,pos.z+fz*.27,pos.y+.3)
  const pend=h1===null||h0===null?0:(h1-h0)/1.1;rampa+=((real>.2?pend:0)-rampa)*suave(7,dt)
  const peldanos=Math.abs(pend)>.27&&hm!==null&&Math.abs(hm-pos.y-pend*.27)>.035;escalon+=((peldanos&&real>.15?1:0)-escalon)*suave(peldanos?7:2.6,dt)
  acel=dt?((vel.x-vx0)*fx+(vel.y-vz0)*fz)/dt:0;lateral=dt?((vel.x-vx0)*fz-(vel.y-vz0)*fx)/dt:0
  if(aire){valza-=9.8*dt;alza+=valza*dt;if(alza<=0){alza=0;aire=false;jugador?.aterriza(valza)}}
  if(real>.02||quiere||Math.abs(giroV)>.05)vida()?.situar41?.(pos,giro,rapidez)
 }
 // ---- Cámara ---------------------------------------------------------------------------------
 const miraA=new T.Vector3(),dir=new T.Vector3(),der=new T.Vector3(),ojo=new T.Vector3(),mira=new T.Vector3(),SOND=[[0,0],[.2,.12],[-.2,.12],[.2,-.12],[-.2,-.12]]
 let yCam=0,iniciado=false,umbral47=0,rodeo47=0
 function colocar(dt,aspect){
  yCam=iniciado?yCam+(pos.y-yCam)*suave(Math.abs(pos.y-yCam)>.6?30:11,dt):pos.y;iniciado=true
  const estrecho=aspect<1,e=lim(pitch,...PITCH)
  dir.set(Math.sin(yaw)*Math.cos(e),Math.sin(e),Math.cos(yaw)*Math.cos(e));der.set(Math.cos(yaw),0,-Math.sin(yaw))
  // pivote sobre el hombro; si hay un muro pegado al costado, se recoge hacia la cabeza
  const k47=conduce||mundo.dentro?0:capilla?.fisica?.umbral?.(pos)??0;umbral47+=(k47-umbral47)*suave(k47>umbral47?14:5,dt)
  const h=(conduce?0:estrecho?aj.hombro*.4:aj.hombro)*(1-umbral47),alto=conduce?1.5:aj.altura,hl=Math.max(0,col.rayo(pos.x,yCam+alto,pos.z,Math.sign(h)*der.x,0,Math.sign(h)*der.z,Math.abs(h)+.24)-.24)
  const px=pos.x+der.x*Math.sign(h)*Math.min(Math.abs(h),hl),pz=pos.z+der.z*Math.sign(h)*Math.min(Math.abs(h),hl)
  pivote.set(px,yCam+alto,pz)
  const pedida=lim(dist*(estrecho?1.18:1),...LIMITES41.distancia)+(conduce?3:0),abre47=1-.62*umbral47
  const mide=()=>{let r=pedida;for(let [a,b] of SOND){a*=abre47;b*=abre47;const q=col.rayo(pivote.x+der.x*a*.5,pivote.y+b*.5,pivote.z+der.z*a*.5,dir.x+der.x*a/pedida,dir.y+b/pedida,dir.z+der.z*a/pedida,pedida+.25);r=Math.min(r,q-.22)}return r}
  let r=mide()
  // En el portón de la capilla el muro queda pegado a la espalda: la cámara rodea lo justo para no perder al presidente. El mando no cambia
  if(umbral47>.3||Math.abs(rodeo47)>.01){
   const apunta=a=>{dir.set(Math.sin(yaw+a)*Math.cos(e),Math.sin(e),Math.cos(yaw+a)*Math.cos(e));der.set(Math.cos(yaw+a),0,-Math.sin(yaw+a))}
   let meta=0,mejor=r;if(r<1.25&&umbral47>.3)for(const a of [.22,-.22,.45,-.45,.7,-.7,.95,-.95,1.2,-1.2]){apunta(a);const q=mide()-Math.abs(a)*.25-(Math.sign(a)!==Math.sign(rodeo47)&&Math.abs(rodeo47)>.05?.25:0);if(q>mejor+.12){mejor=q;meta=a;if(q>1.25)break}}
   rodeo47+=(meta-rodeo47)*suave(meta?9:3.5,dt);apunta(rodeo47);r=mide()
  }
  r=Math.max(.32,r)
  if(r<libre){libre=r;sinTecho=.28}else if((sinTecho-=dt)<=0)libre+=Math.min(4*dt,(r-libre)*suave(4.2,dt))   // entra de golpe, sale con calma
  ojo.copy(pivote).addScaledVector(dir,libre)
  const g=transitable(ojo.x,ojo.z).y+.22;if(ojo.y<g&&g-ojo.y<2)ojo.y=g
  if(golpe>.005){golpe*=1-suave(6,dt);if(!prefs.reduce)ojo.y+=Math.sin(performance.now()*.06)*golpe*.3}
  fovExtra+=((conduce?Math.min(9,Math.abs(coche.estado.v)*.7):rapidez>4?6:rapidez>2.8?3.5:0)*(prefs.reduce?0:1)-fovExtra)*suave(3,dt)
  mira.copy(pivote).addScaledVector(dir,-6)
  return {fov:lim(aj.fov+(estrecho?10:0),45,96)+fovExtra}
 }
 const A={p:new T.Vector3(),m:new T.Vector3()}
 function aplicar(p,m,fov,aspect,near=.06){cam.position.copy(p);cam.fov=fov;cam.aspect=aspect;cam.near=near;cam.far=14000;cam.lookAt(m);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 // Pose de perspectiva muy alejada y cerrada que encuadra lo mismo que la isométrica
 const F0=9
 function poseIso(n,q){const e=Math.max(.22,n.elev),d=n.v*.5/Math.tan(F0*Math.PI/360);q.m.set(n.x,n.y,n.z);q.p.set(Math.sin(n.a)*Math.cos(e),Math.sin(e),Math.cos(n.a)*Math.cos(e)).multiplyScalar(d).add(q.m);return d}
 function fundido(k,iso,fov,aspect){
  // k: 0 = isométrica, 1 = tercera persona. La distancia se interpola en escala logarítmica y el campo de visión la acompaña
  const d0=poseIso(iso,A),d1=Math.max(.4,ojo.distanceTo(mira)),u=curva(k)
  const e0=Math.max(.22,iso.elev),a0=iso.a,a1=a0+corto(yaw-a0),e1=lim(pitch,...PITCH),a=a0+(a1-a0)*u,e=e0+(e1-e0)*u**3   // la elevación baja al final: la cámara llega por encima de los tejados
  const mx=T.MathUtils.lerp(iso.x,mira.x,u),my=T.MathUtils.lerp(iso.y,mira.y,u),mz=T.MathUtils.lerp(iso.z,mira.z,u)
  const f=Math.exp(T.MathUtils.lerp(Math.log(F0),Math.log(fov),u));let d=Math.exp(T.MathUtils.lerp(Math.log(d0),Math.log(d1),u))
  if(d<26&&u>.5)d=Math.max(d1,Math.min(d,col.rayo(mx,my,mz,Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e),d+.4)-.3))
  A.m.set(mx,my,mz);A.p.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(d).add(A.m)
  const g=transitable(A.p.x,A.p.z).y+.4;if(A.p.y<g)A.p.y=g
  aplicar(A.p,A.m,f,aspect,Math.max(.06,d*.02))
 }
 // ---- Ciclo ----------------------------------------------------------------------------------
 async function cargar(){
  if(jugador||cargando)return;cargando=true
  try{
   const yo=vida()?.personal?.u,d=datosDe(yo)
   try{if(d)jugador=await persona45(d)}catch(e){console.warn('Aspecto del protagonista:',e)}
   jugador??=await crearJugador(yo);util393=consumibles(jugador);jugador.grupo.name='Jugador41';jugador.mancha48=mancha48();jugador.grupo.add(jugador.mancha48);jugador.grupo.visible=false;grupo.add(jugador.grupo);wake()
   enlace41.pie=(x,z,y)=>col.suelo(x,z,y+.34)   // 0.48: los vecinos de cerca pisan el pavimento que se ve
   enlace41.adelante=true   // los vecinos los dibuja escena35 para las dos vistas
  }catch(e){console.error('Personaje en tercera persona:',e)}finally{cargando=false;wake()}
 }
 function entrar(iso,{reducido=false,donde}={}){
  const v=vida();if(!v)return false
  const p=donde||v.origen41();pos.set(p.x,p.y,p.z);col.preparar(pos.x,pos.z,true)
  let g=col.suelo(pos.x,pos.z,p.y+1.2);if(g===null)g=p.y;pos.y=g;pie=g;vy=0;vel.set(0,0);rapidez=rampa=0
  const q=col.apartar(pos.x,pos.z,pos.y,RADIO);if(col.suelo(q.x,q.z,pos.y+ESCALON)!==null){pos.x=q.x;pos.z=q.z}
  // Entra con el mismo rumbo que la vista de gestión; si detrás hay un muro, mira hacia donde ya miraba el personaje
  yaw=corto(iso.a);if(col.rayo(pos.x,pos.y+aj.altura,pos.z,Math.sin(yaw),.12,Math.cos(yaw),3)<1.9)yaw=corto((p.giro??giro)+Math.PI)
  giro=corto(yaw+Math.PI);pitch=.17;dist=aj.distancia;libre=dist;iniciado=false
  if(piloto()){coche.desde(piloto().pose());coche.dibujo.reposo=piloto().g.modo==='aparcado'}
  else if(!coche.estado&&!coche.recuperar())coche.aparcar(pos)
  else coche.sincronizar()
  const ciudad=v.contexto.estado().ciudad
  conduce=!!(ciudad.alVolante&&coche.estado&&(piloto()||coche.junto(pos))&&!v.personal.u.mundo.interior);if(piloto()){piloto().g.pax=conduce;if(conduce)pos.set(coche.estado.x,coche.estado.y,coche.estado.z)}
  ciudad.alVolante=conduce
  cargar();v.ocultar41(true);v.situar41(pos,giro,0);ui.hidden=false;mostrarAyuda();cerca=null;accion.hidden=true;calle='';pintarTactil();document.body.classList.add('explora41')
  mundo.activar();if(!v.personal.u.aspecto45&&!v.personal.u.mundo.interior&&!conduce&&!/captura|medir/.test(location.hash))mundo.aspecto(true);trans=reducido?null:{t:0,de:0,a:1,dur:1.35,iso:{...iso}};modo='si';wake();return true
 }
 function salir(iso,{reducido=false}={}){
  if(modo==='no')return
  A46.ocultar();cerrarMapa();if(conduce&&piloto()){vida().contexto.estado().ciudad.alVolante=true}
  else if(conduce&&!bajar(true)){
   // Sin salida segura la posición de gestión sigue al vehículo.
   coche.parar();vida().contexto.estado().ciudad.alVolante=true
  }
  maniobra=null;document.exitPointerLock?.();suelta();mundo.ocultar();ui.hidden=true;document.body.classList.remove('explora41')
  if(reducido){fin();return}
  trans={t:0,de:1,a:0,dur:1.1,iso};modo='saliendo';wake()
 }
 function fin(){modo='no';enlace45.ojo=1;trans=null;uso=null;conduce=false;maniobra=null;velo.hidden=true;aire=agacha=entero=false;alza=0;abreGestos(false);if(jugador)jugador.grupo.visible=false;vecinos?.ocultar();vida()?.ocultar41(false)}
 const pie45={x:1e9,z:0,p:0}
 const pend45=d=>{const q=d.p;if(!d.plano.enEsc(q.x,q.z))return {rampa:0,escalera:false};const k=.25,a=d.plano.pisa(q.x+Math.sin(q.giro)*k,q.z+Math.cos(q.giro)*k,q.planta),b=d.plano.pisa(q.x,q.z,q.planta);return {rampa:lim((a-b)/k,-.75,.75),escalera:true}}
 function fotograma(dt,aspect){
  dt=Math.min(.09,Math.max(0,dt))
  const pausa=document.body.classList.contains('home')
  if(modo==='si'&&!pausa){rodar45(dt*(vida()?.contexto.estado().ciudad.vel??1));mover(trans?0:dt)}
  A46.cuadro(dt,conduce)
  col.preparar(pos.x,pos.z,false,vel.x*.6,vel.y*.6)
  let {fov}=colocar(dt,aspect)
  if(jugador&&conduce){
   // Mientras abre la puerta está de pie junto a ella; después va sentado y se le ve por las ventanillas
   const antes=maniobra?.sube&&maniobra.t<DURA*.88,j=jugador.grupo,sentado=!antes&&!maniobra&&jugador.tiene('copiloto');j.visible=!!antes||sentado
   if(antes){j.position.set(maniobra.x,pos.y,maniobra.z);j.rotation.y=maniobra.g;jugador.avanza(dt,false);cuerpo45=false}
   else if(sentado){const c=coche.estado,q=coche.punto(...ASIENTO45);j.rotation.y=c.rumbo;if(!cuerpo45){cuerpo45=true;jugador.prio=0;jugador.olvidaPies();jugador.pon('copiloto',{prioridad:'forzado',fundido:0})}A46.enCoche(dt,jugador,{v:c.v,modo:piloto()?.g.modo,intermitente:c.intermitente},coche);j.position.set(q.x,c.y+ASIENTO45.y,q.z);jugador.mira(null);jugador.avanza(dt,false)}
  }else if(jugador){
   if(cuerpo45){cuerpo45=false;if(!maniobra){jugador.prio=0;jugador.pon('espera',{fundido:0})}}
   const j=jugador.grupo;j.visible=!(libre<.62&&!trans)
   j.position.set(pos.x,yCam+alza,pos.z);j.rotation.y=giro
   if(entero&&(rapidez>.25||aire||jugador.acabado)){entero=false;jugador.prio=0}
   const mio=A46.activa,pose=mio?null:mundo.pose
   if(mio){const r=A46.anima(dt,rapidez,giro);if(typeof r==='number')giro=r;else if(r?.bus!=null)yaw=corto(r.yaw??yaw+r.bus);j.position.set(pos.x,yCam,pos.z);j.rotation.y=giro;if(A46.tipo==='fija')j.position.y=yCam=pos.y;if(A46.bici)j.rotation.z=-lim(lateral*.05,-.2,.2);if(A46.viaje)A46.viaje.sitio(j)}
   if(pose!==pose393){
    pose393=pose
    jugador.prio=0
    if(pose&&jugador.tiene(pose)){jugador.sueltaGesto();jugador.pon(pose,{prioridad:'forzado',fundido:.3})}
   }
   if(mio);else if(!pose&&!uso&&!entero&&!maniobra)jugador.marcha39({v:rapidez,...mundo.en45?pend45(mundo.en45):{rampa,escalera:escalon>.5},agachado:agacha,enSuelo:!aire,acel,curva:lateral,cansancio:1-aliento,paseo:lento,dt})
   else jugador.marcha39quieto(dt)
   // mira a quien tiene cerca; al dejarlo atrás vuelve a mirar al frente
   const v=!mundo.dentro&&rapidez<2.2&&!entero?vida()?.cercanos?.(pos,2.6)?.[0]?.[0]:null;if(v){const q=v.a.punto;jugador.mira(miraA.set(q.x,q.y+(v.edad<13?1.15:1.56),q.z))}else jugador.mira(null)
   if(tieso>0&&(tieso-=dt)<=0)jugador.siente('neutra')
   jugador.avanza(dt,false);jugador.vigila();util393?.();if(mio)A46.despues(dt)
   const e45=mundo.en45;if(e45){const q=e45.p;if(Math.hypot(q.x-pie45.x,q.z-pie45.z)>.5||q.planta!==pie45.p)jugador.olvidaPies();pie45.x=q.x;pie45.z=q.z;pie45.p=q.planta}else pie45.x=1e9
   if(jugador.mancha48)jugador.mancha48.visible=!conduce&&!uso&&!entero&&!aire&&!maniobra
   if(A46.activa)jugador.olvidaPies()
   else if(e45&&!pose&&!entero){   // los pies se apoyan donde está el cuerpo dentro de la vivienda, no en la calle
    const q=e45.p;j.position.set(q.x,q.y,q.z);j.rotation.y=q.giro;jugador.apoya((x,z)=>e45.suelo(x,z),dt);j.position.set(pos.x,yCam+alza,pos.z);j.rotation.y=giro
   }
   else if(uso||entero||mundo.dentro)jugador.olvidaPies();else jugador.apoya((x,z)=>col.suelo(x,z,pos.y+.42),dt,{suelto:aire||agacha})
  }
  if(A46.viaje){A46.viaje.camara(yaw,pitch,ojo,mira);fov=74;if(jugador)jugador.grupo.visible=true}
  if(trans){
   trans.t+=dt/trans.dur;const k=lim(trans.t,0,1);fundido(trans.a?k:1-k,trans.iso,fov,aspect)
   if(trans.t>=1){trans=null;if(modo==='saliendo'){fin();return {camara:cam,acabada:true}}}
  }else aplicar(ojo,mira,fov,aspect,libre<1?.045:.08)
  if(modo==='si'){
   if(!mundo.dentro){if(calle===null)calle=' ';rotular()}else calle=null
   if(!conduce){if(!uso&&!aire&&!maniobra&&!mundo.bloqueado&&!mundo.dentro&&coche.junto(pos,.9)&&(!piloto()||['aparcado','detenido'].includes(piloto().g.modo))){mundo.paso(dt)
    cerca={tipo:'coche'};accion.hidden=ruedaAbierta();const texto=(tactil?'':'E · ')+(piloto()?'Tu coche':t('Conducir','Conducir'));if(accion.textContent!==texto)accion.textContent=texto}
   else{if(cerca?.tipo==='coche'){cerca=null;accion.hidden=true}
    if(!uso&&mundo.paso(dt))cerca=null
    else if(mundo.dentro){cerca=null;accion.hidden=true}
    else{if(!cerca)accion.hidden=true;buscar()}}}
   const r46=A46.rotulo;if(r46!==null){accion.hidden=!r46||ruedaAbierta();const x=(tactil?'':'E · ')+r46;if(accion.textContent!==x)accion.textContent=x}
  }
  if(modo==='si'){oir45(dt,pausa);ojo45(dt)}
  return {camara:cam,acabada:false}
 }
 // La vista se acostumbra a la sombra: se mira si el sol llega al jugador y a lo que tiene delante
 const sol45=new T.Vector3();let tOjo=0,metaOjo=1
 function ojo45(dt){
  if((tOjo-=dt)<0){tOjo=.35;metaOjo=1;const dia=1-cielo38.noche;if(!mundo.dentro&&dia>.4&&cielo38.alt>4){sol38(cielo38.az,cielo38.alt,sol45);let n=0;for(const d of [0,5,11]){const x=pos.x-Math.sin(yaw)*d,z=pos.z-Math.cos(yaw)*d;if(col.rayo(x,pos.y+1.5,z,sol45.x,sol45.y,sol45.z,46)<45)n++}metaOjo=1+[0,.12,.26,.42][n]*dia}}
  enlace45.ojo+=(metaOjo-enlace45.ojo)*suave(1.1,dt)
 }
 let cielo45=null,tCielo=0,cerca45=0,abierta45=0
 function oir45(dt,pausa){
  if((tCielo-=dt)<0){tCielo=.7;cielo45=jornada(vida().contexto.estado());cerca45=mundo.dentro?0:vida().cercanos(pos,9).filter(([n])=>n.social||n.interlocutor).length}
  const d=mundo.en45,q=d?.p,ab=d?d.abiertas:0;if(ab>abierta45)puerta45('interior');abierta45=ab
  sonido45(dt,{vol:(prefs.vol?.[2]??.22)*2.2,pausa,dentro:!!mundo.dentro,suelo:d?d.piso():mundo.dentro?'baldosa':sueloDe(superficie(pos.x,pos.z)),rapidez,escalera:d?d.plano.enEsc(q.x,q.z):escalon>.5,aire,coche:conduce&&!maniobra&&(!piloto()||piloto().g.modo!=='aparcado'||piloto().g.fin)?Math.abs(coche.estado.v):null,viento:cielo45.viento,lluvia:cielo45.lluvia,orilla:pos.z>60&&pos.z<500&&pos.x<30?.9:pos.z>420&&pos.z<520?.55:.18,gente:cerca45,fuego:d?.M.nom==='casa'&&q.planta===0?Math.max(0,1-Math.hypot(q.x-.6,-q.z-3)/7):0})
 }
 return {mundo,acciones:A46,interior393:(r,d,a)=>mundo.pintar(r,jugador,d,a),fotograma,entrar,salir,puntero,col,ajustes:aj,limites:LIMITES41,cam,
  ajustar(k,v){aj[k]=v;if(k==='distancia')dist=v;guardarAjuste(k,v);wake()},
  // 0.50 · subir al coche desde la cola de acciones: el último paso hasta la puerta lo da solo
  subir50(){const c=coche.estado;if(!c||conduce)return;const q=coche.punto(...PUERTA);if(Math.hypot(q.x-pos.x,q.z-pos.z)<6)this.poner({x:q.x,z:q.z});subir()},puerta50:()=>coche.estado?coche.punto(...PUERTA):null,get ocupado(){return !!(maniobra||uso||aire||trans||A46.activa)},
  subir,bajar,traerCoche,coche,elige45,salta45,get piloto(){return piloto()},get mapa(){return mapaAbierto()},get destino(){return mundo.destino},get conduce(){return conduce},get maniobra(){return !!maniobra},
  get modo(){return modo},get activa(){return modo!=='no'},get pos(){return pos},get yaw(){return yaw},get pitch(){return pitch},get giro(){return giro},get transicion(){return !!trans},
  get vecinos(){return modo==='si'||modo==='saliendo'?vecinos:null},get listo(){return !!jugador},get distancia(){return libre},get cerca(){return cerca},get jugador(){return jugador},get cuerpo(){return {rapidez,rampa,escalon,aliento,esprinta,w:jugador?.w,fase:jugador?.fase,clip:jugador?.nombre,capas:jugador?.capas.map(c=>c.nombre),alza,agacha,uso:uso?.fase??null}},saltar,gesticula,actuar,agacharse(v=!agacha){agacha=v},
  // Para pruebas y capturas: colocación directa y paso de simulación sin pintar
  poner(p){if(p.x!=null){pos.x=p.x;pos.z=p.z;col.preparar(pos.x,pos.z,true);pos.y=p.y??(col.suelo(p.x,p.z,(transitable(p.x,p.z).y)+1.2)??transitable(p.x,p.z).y);pie=pos.y;iniciado=false;vida()?.situar41(pos,giro,0)}
   if(p.yaw!=null)yaw=p.yaw;if(p.pitch!=null)pitch=p.pitch;if(p.giro!=null)giro=p.giro;if(p.dist!=null)dist=libre=p.dist;trans=null;if(p.x!=null){vel.set(0,0);rapidez=giroV=0;jugador?.olvidaPies()}wake()},
  andar(dx,dz,h=.05){const a=pos.x,b=pos.z;vel.set(dx,dz);col.preparar(pos.x,pos.z,true);paso(h,dx*h,dz*h);const g=cota(pos.x,pos.z,pos.y+.05);if(g!==null)pos.y=g;return Math.hypot(pos.x-a,pos.z-b)},
  destruir(){enlace41.pie=null;removeEventListener('keydown',baja,true);removeEventListener('keyup',sube,true);removeEventListener('blur',suelta);document.removeEventListener('mousemove',raton);ui.remove()}}
}
