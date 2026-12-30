// Acciones del protagonista con las animaciones de la biblioteca: rezo y misa en la capilla, ejercicio y juego en el parque, porte en el museo,
// bicicleta, trayecto en autobús y vida dentro del coche. Mueve el cuerpo; dónde puede estar lo siguen decidiendo tercera.js e interior45.js.
import * as T from 'three'
import {abrirRueda,ruedaAbierta} from '../salto/juego/rueda45.js'
import {vestir,HACER} from '../personajes/02-viveiro-humano/juego/utiles.js'
import {persona45} from '../salto/gente/persona45.js'
import {equipar} from '../grafico/global.js'
import {CAJAS} from '../capilla45/datos45.mjs'
import {PARQUE} from '../urbano25.js'
import {tareas} from '../mundo393/vida.mjs'
import {guion,FIJAS,PORTES,BALON,VIAJE_FIN,bancoCerca} from './guion46.mjs'
import {suma46} from './clips46.js'
import {crearJinetes} from './jinetes46.js'
import {enlace46} from './enlace46.js'
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=(k,dt)=>1-Math.exp(-k*dt),corto=a=>Math.atan2(Math.sin(a),Math.cos(a)),liso=x=>x*x*x*(x*(6*x-15)+10)
const BANCOS=CAJAS.filter(c=>c[1]===0&&c[4]===.97&&(c[0]===-2.8||c[0]===.16)),PASILLO=-.45
const v=new T.Vector3()
export function crearAcciones({grupo,pos,vida,mundo,jugador,aviso,col,alto}){
 let M=null,cargado=false,giroNuevo=null,velo=null
 const J=()=>jugador(),u=()=>vida()?.personal?.u
 const listo=async()=>{const j=J();if(!j)return false;if(!cargado||!j.tiene('genuflexion')){try{await suma46(j.R);cargado=true}catch(e){console.warn('Movimientos 0.46:',e);aviso('No se pudieron leer los movimientos');return false}}return J()===j}
 const con=f=>async(...a)=>{if(M)return;const ok=await listo();if(ok&&!M)f(...a)}
 // ---- Objetos en la mano -------------------------------------------------------------------------
 function viste(clip){const j=J(),f=j.R.fichas[clip],antes=new Set();j.grupo.traverse(o=>antes.add(o));const {asiento,contacto,barra,balon,...ficha}=f,mueve=vestir(j.grupo,j.malla,ficha),L=[];j.grupo.traverse(o=>{if(!antes.has(o)&&antes.has(o.parent))L.push(o)})
  for(const o of L)o.traverse(q=>{if(q.isMesh&&!mundo().dentro)equipar(q.material)});j.malla.userData.i45=false;return {L,mueve,quita(){for(const o of L){o.removeFromParent();o.traverse(q=>q.geometry?.dispose())}}}}
 function suelta(){const j=J();M?.objeto?.quita();M?.bola?.removeFromParent();M?.viaje?.destruir();M=null;if(j){j.prio=0;j.grupo.rotation.x=j.grupo.rotation.z=0;j.olvidaPies();j.pon('espera',{fundido:.35,prioridad:'forzado'});j.prio=0}}
 // ---- Sitio fijo ---------------------------------------------------------------------------------
 function fija(id,sitio){const F=FIJAS[id],j=J();j.sueltaGesto();M={tipo:'fija',id,F,g:guion(F),sitio,ruta:sitio?.ruta?[...sitio.ruta]:[],vuelta:sitio?.ruta?[...sitio.ruta].reverse().slice(1):[],t:0,suena:null}}
 const enBanco=con(id=>{const b=bancoCerca(pos,BANCOS);if(!b)return aviso('Acércate a un banco');const z=b.b[2]-.14,x=b.izq?-1.50:.58;fija(id,{x,z,g:Math.PI,ruta:[{x:PASILLO,z},{x,z}]})})
 const enAltar=con(id=>fija(id,{x:lim(pos.x,-.85,-.05),z:Math.max(pos.z,.05),g:Math.PI}))
 const aqui=con(id=>fija(id,null))
 // ---- Andar llevando algo ------------------------------------------------------------------------
 const porta=con(k=>{const j=J();M={tipo:'porte',k,trono:k.startsWith('trono'),objeto:viste(k+'_parado'),cola:k.startsWith('trono')?[k+'_levantar']:[],vel:j.R.fichas[k+'_andar'].velocidad_m_s}})
 // ---- Balón --------------------------------------------------------------------------------------
 const juega=con(()=>{const b=HACER.balon();b.traverse(o=>{if(o.isMesh){equipar(o.material);o.userData.noColision=true}});const g=J().grupo;b.position.set(g.position.x+Math.sin(g.rotation.y)*.5,pos.y+.11,g.position.z+Math.cos(g.rotation.y)*.5);grupo.add(b);M={tipo:'balon',bola:b,cola:[],vel:J().R.fichas.futbol_conducir.velocidad_m_s,mano:0};aviso('Muévete para conducir el balón · E para ver más')})
 // ---- Bicicleta ----------------------------------------------------------------------------------
 const pedalea=con(()=>{const o=viste('bici_pedalear');M={tipo:'bici',objeto:o,cola:['bici_montar'],s:0,vel:0,bielas:o.L.map(q=>q.getObjectByName('bielas')).find(Boolean),k:1.5708};aviso('Mayús · más deprisa   /   E · bajar de la bicicleta')})
 // ---- Autobús ------------------------------------------------------------------------------------
 let abriendo=false
 async function autobus(i){
  if(abriendo||M)return;abriendo=true;try{if(!await listo())return;const linea=vida().contexto.trafico.servicioBus;if(!linea||!u().mundo.actividad)return
   const {crearViaje}=await import('./bus46.js');if(!velo){velo=document.createElement('div');velo.style='position:fixed;inset:0;background:#11161a;pointer-events:none;opacity:0;z-index:4';document.body.append(velo)}
   const origen=pos.clone(),m={tipo:'bus',origen,siesta:null};m.viaje=await crearViaje({grupo,linea,i,jugador:J(),dormido:()=>{const h=vida().contexto.estado().ciudad.min/60%24;return m.siesta??(u().necesidades.Energía<40||h>=22.5||h<6.5)},fundido:o=>{velo.style.opacity=o}})
   if(!u().mundo.actividad||M){m.viaje.destruir();return}M=m;aviso('E · opciones del trayecto')}
  catch(e){console.warn('Trayecto:',e)}finally{abriendo=false}}
 // ---- Menús --------------------------------------------------------------------------------------
 const op=(id,icono,fn,no)=>({texto:FIJAS[id].n,icono,no,fn:()=>fn(id)})
 const enMisa=()=>{const s=vida().contexto.estado(),h=Date.UTC(s.year,0,1+7*(s.week-1))/60000+s.ciudad.min;return !!s.hermandad?.citas?.some(a=>a.tipo==='misa'&&h>=a.fecha-5&&h<a.fecha+60)}
 const MENU={
  altar(){const m=enMisa();abrirRueda({titulo:'Ante el altar',detalle:m?'Misa en curso':'',opciones:[op('rodillas','persona',enAltar),op('genuflexion','persona',enAltar),op('inclinacion','persona',enAltar),op('persignarse','mano',enAltar),op('contricion','corazon',enAltar),op('comulgar','mano',enAltar,m?null:'Solo durante una misa convocada en la capilla'),{texto:'Rezar de pie',icono:'persona',fn:()=>mundo().comenzar46('rezar')}]})},
  banco(){const m=enMisa();abrirRueda({titulo:'Bancos de la capilla',detalle:m?'Misa en curso':'',opciones:[op('banco_rezar','silla',enBanco),op('banco_misa','silla',enBanco),op('banco_pie','persona',enBanco),op('banco_rito','reloj',enBanco,m?null:'Solo durante una misa convocada en la capilla')]})},
  parque(){const n=nino();abrirRueda({titulo:'Parque',opciones:[{texto:'Fuerza',icono:'persona',pista:'Abdominales, flexiones, sentadillas',fn:()=>abrirRueda({titulo:'Fuerza',opciones:['abdominales','flexiones','sentadillas'].map(k=>op(k,'persona',aqui))})},op('tijera','persona',aqui),op('estirar','persona',aqui),{texto:'Jugar con el balón',icono:'punto',fn:juega},op('bailar','persona',aqui),op('musica','hablar',aqui),{texto:columpio.quien?'Terminar el columpio':n?'Columpio con '+n.nombre.split(' ')[0]:'Columpio',icono:'corazon',no:n?null:'No hay niños en la familia',fn:()=>columpio.quien?columpio.fin():columpio.ven(n)}]})},
  porte(){const L=k=>({texto:PORTES[k],icono:'mano',fn:()=>porta(k)});abrirRueda({titulo:'Taller de porte',detalle:'Material de práctica, no patrimonio',opciones:[{texto:'Cirio',icono:'mano',pista:'Se cambia de mano con E',fn:()=>porta('cirio_izq')},L('cruz'),L('farol'),L('estandarte'),{texto:'Percusión',icono:'mano',fn:()=>abrirRueda({titulo:'Percusión',opciones:['tambor','bombo','platillos'].map(L)})},{texto:'Viento',icono:'mano',fn:()=>abrirRueda({titulo:'Viento',opciones:['corneta','clarinete','gaita'].map(L)})},{texto:'Varal de trono',icono:'persona',pista:'Levantar, llevar y bajar',fn:()=>porta('trono_izq')}]})}}
 function actuar(){
  if(!M)return false;if(ruedaAbierta())return true
  if(M.tipo==='fija'){M.g.salir();return true}
  if(M.cola?.length)return true
  if(M.tipo==='bici'){M.cola.push('bici_desmontar');return true}
  if(M.tipo==='porte'){const otro=M.k.replace(/_(izq|der)$/,(_,l)=>l==='izq'?'_der':'_izq'),k=M.k;abrirRueda({titulo:PORTES[k],detalle:'Material de práctica',opciones:[otro!==k&&{texto:M.trono?'Cambiar de hombro':'Cambiar de mano',icono:'mano',fn(){if(M.trono)M.cola.push(k+'_bajar',{fin:()=>{suelta();porta(otro)}});else{suelta();porta(otro)}}},{texto:'Dejarlo',icono:'salir',fn(){if(M.trono)M.cola.push(k+'_bajar',{fin:suelta});else suelta()}}]});return true}
  if(M.tipo==='balon'){abrirRueda({titulo:'Balón',opciones:[...Object.entries(BALON).map(([k,b])=>({texto:b.n,icono:k==='gol'?'corazon':'punto',fn(){M.cola.push(...b.pasos)}})),{texto:'Guardar el balón',icono:'salir',fn:suelta}]});return true}
  if(M.tipo==='bus'){abrirRueda({titulo:'Línea 1',detalle:'Trayecto',opciones:[{texto:J().nombre==='autobus_dormido'?'Mirar por la ventanilla':'Echar una cabezada',icono:'ojo',no:/^autobus_(dormido|sentado)$/.test(J().nombre)?null:'Cuando vayas sentado',fn(){M.siesta=J().nombre!=='autobus_dormido'}},{texto:'Saltar el trayecto',icono:'avion',fn(){const a=u().mundo.actividad;if(a)a.resto=.01;acaba()}},{texto:'Bajar',icono:'salir',pista:'Vuelves a la parada',fn(){const o=M.origen;acaba();mundo().cancelar46();pos.copy(o)}}]});return true}
  return true}
 const acaba=()=>{const o=M.origen;suelta();if(o)pos.copy(o);giroNuevo=null}
 const ROT={fija:()=>M.g.fase==='sale'?'':M.F.bucle?'Terminar · '+M.F.n:M.F.n,porte:()=>PORTES[M.k]+' · opciones',balon:()=>'Balón · opciones',bici:()=>'Bajar de la bicicleta',bus:()=>'Opciones del trayecto'}
 // ---- Avance -------------------------------------------------------------------------------------
 function efecto(){const q=M.F.tarea;if(!q||M.hecho||M.t<tareas[q][1])return;M.hecho=true;mundo().efecto46(tareas[q][2],M.F.n+' · completado')}
 function pasoFija(dt,j){
  const s=M.sitio;if(M.g.fase!=='fin')M.t+=dt
  const hacia=q=>{const dx=q.x-pos.x,dz=q.z-pos.z,d=Math.hypot(dx,dz);if(d<.03){pos.x=q.x;pos.z=q.z;return true}const a=Math.atan2(dx,dz),r=corto(a-M.giro);M.giro=corto(M.giro+Math.sign(r)*Math.min(Math.abs(r),6*dt));const p=Math.min(d,Math.abs(r)>.6?0:.95*dt);pos.x+=dx/d*p;pos.z+=dz/d*p;M.anda=Math.abs(r)>.6?0:.95;return false}
  M.anda=0
  if(M.ruta.length){if(hacia(M.ruta[0]))M.ruta.shift();M.t=0;return M.giro}
  if(M.g.fase==='fin'){if(M.vuelta.length){if(hacia(M.vuelta[0]))M.vuelta.shift();return M.giro}suelta();return null}
  if(s){const k=suave(8,dt);pos.x+=(s.x-pos.x)*k;pos.z+=(s.z-pos.z)*k;const r=corto(s.g-M.giro);M.giro=corto(M.giro+r*k);if(Math.abs(r)>.35&&!M.suena){M.t=0;return M.giro}}
  if(M.suena!==M.g.clip||M.suena===null){M.suena=M.g.clip;j.pon(M.suena,{prioridad:'forzado',fundido:/^(abdominales|flexiones)$/.test(M.suena)||/^(abdominales|flexiones)$/.test(M.antes)?.75:.4});M.antes=M.suena}
  if(M.g.paso(dt,j.acabado)&&M.g.fase!=='fin'){if(M.g.clip===M.suena&&!j.ficha.ciclo)M.suena=null}
  efecto();return M.giro}
 const paso1=c=>typeof c==='string'?[c]:c
 function pasoLibre(dt,j,rapidez){
  // Una acción de la cola ocupa el cuerpo entero; al terminar vuelve a mandar la marcha
  while(M?.cola.length&&M.cola[0].fin){const f=M.cola[0].fin;M.cola.shift();f();if(!M)return}
  const c=M?.cola[0]
  if(c){const [clip,seg,bola]=paso1(c);if(!j.tiene(clip)){M.cola.shift();return}
   if(M.en!==c){if(M.tipo==='bici'&&clip==='bici_desmontar'&&rapidez>.35)return monta(dt,j,rapidez);M.en=c;M.tc=0;M.nb=bola;j.pon(clip,{prioridad:'forzado',fundido:.3})}
   M.tc+=dt;const f=j.ficha;if(seg?M.tc>=seg:!f.ciclo&&j.acabado){M.cola.shift();M.en=null;if(clip==='bici_desmontar')return suelta();if(!M.cola.length&&M.tipo!=='bici')M.espera=.1}
   if(M?.tipo==='bici')bielas(dt,j,0);return}
  if(M.tipo==='bici')return monta(dt,j,rapidez)
  const anda=rapidez>.1,clip=M.tipo==='balon'?anda?'futbol_conducir':'espera':M.k+(anda?'_andar':'_parado');if(j.nombre!==clip)j.pon(clip,{prioridad:'forzado',fundido:.35});j.ritmo=anda?lim(rapidez/(M.vel*j.grupo.scale.y),.45,1.35):1}
 function bielas(dt,j,v){M.s+=v*dt;const f=j.R.fichas.bici_pedalear,B=M.bielas;for(const o of M.objeto.L)o.traverse(q=>{if(q.name==='rueda')q.rotation.x=M.s/.335});if(B){const meta=j.nombre==='bici_pedalear'?j.accion.time/f.duracion_s*Math.PI*2:1.5708;M.k+=corto(meta-M.k)*suave(j.nombre==='bici_pedalear'?22:7,dt);B.rotation.x=M.k}}
 function monta(dt,j,v){const da=(v-(M.vel??0))/Math.max(dt,.001);M.vel=v;M.ac=(M.ac??0)+(da-(M.ac??0))*suave(4,dt);const clip=v<.3?'bici_parado':M.ac<-.35||M.pide<.05?'bici_rodar':'bici_pedalear';if(j.nombre!==clip&&(M.tm=(M.tm??0)+dt)>.18){M.tm=0;j.pon(clip,{prioridad:'forzado',fundido:.32})}j.ritmo=j.nombre==='bici_pedalear'?lim(v/4.1,.5,1.45):1;bielas(dt,j,v)}
 // El balón sigue la trayectoria capturada con cada clip; suelto, rueda hasta el pie
 function pasoBola(dt,j){const b=M.bola,f=j.ficha,g=j.grupo;g.updateMatrixWorld(true);const x0=b.position.x,z0=b.position.z
  if(M.nb==='fuera'&&M.en){v.set(0,.11,.5+4*Math.min(1,M.tc/.6));g.localToWorld(v);b.position.lerp(v,suave(16,dt))}
  else if(M.nb==='coge'&&M.en&&j.nombre==='recoger_suelo'){if(j.accion.time>f.duracion_s*.45){(j.malla.getObjectByName('ancla_mano_r')??j.huesos.hand_r).getWorldPosition(v);b.position.lerp(v,suave(14,dt))}else{v.set(0,.11,.42);g.localToWorld(v);b.position.lerp(v,suave(6,dt))}}
  else if(M.nb!=='quieto'||!M.en){const P=f.balon,i=j.accion.time*30,a=P?.[Math.min(P.length-1,Math.floor(i))],c=P?.[f.ciclo?(Math.floor(i)+1)%P.length:Math.min(P.length-1,Math.floor(i)+1)],w=i%1;if(a)v.set(a[0]+(c[0]-a[0])*w,a[1]+(c[1]-a[1])*w,a[2]+(c[2]-a[2])*w);else v.set(.02,.11,.42);g.localToWorld(v)
   const d=b.position.distanceTo(v),tope=a&&!f.velocidad_m_s?14:6.5;if(d>.9&&!(a&&!f.velocidad_m_s&&j.accion.time>.4))b.position.lerp(v,Math.min(1,tope*dt/d));else b.position.lerp(v,suave(a?34:12,dt))}
  const s=col.suelo(b.position.x,b.position.z,pos.y+.6);if(s!=null&&b.position.y<s+.11)b.position.y=s+.11
  const dx=b.position.x-x0,dz=b.position.z-z0,d=Math.hypot(dx,dz);if(d>1e-4){v.set(dz/d,0,-dx/d);b.rotateOnWorldAxis(v,d/.11)}}
 // ---- Con un niño de la familia ------------------------------------------------------------------
 const nino=()=>u()?.familia45?.miembros.find(m=>['hijo','hija'].includes(m.par)&&['nino','adolescente'].includes(m.talla)&&m.edad<13)??u()?.familia45?.miembros.find(m=>m.talla==='adolescente')
 const crea=async m=>{const p=await persona45({talla:m.talla,cara:m.cara,ropa:m.ropa},{semilla:m.n*31});await suma46(p.R);p.malla.traverse(o=>{for(const q of [].concat(o.material??[]))equipar(q);o.userData.noColision=true});return p}
 // Asiento del columpio: uno de los dos del parque se mueve. El otro sigue en el conjunto fijo.
 const columpio=(()=>{const c=Math.cos(PARQUE.a),s=Math.sin(PARQUE.a),pl=-7.2,pv=1.1,eje=new T.Group(),cu=new T.Group();eje.name='Columpio46';eje.position.set(PARQUE.x+c*pl-s*pv,0,PARQUE.z+s*pl+c*pv);eje.rotation.y=-PARQUE.a+Math.PI/2
  const caja=(w,h,d,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),equipar(new T.MeshStandardMaterial({color:col,roughness:.7})));m.userData.noColision=true;m.castShadow=true;return m},as=caja(.48,.05,.25,0x2f3a44);as.position.y=-1.905;cu.add(as);for(const e of [-.2,.2]){const k=caja(.02,1.9,.02,0x60666a);k.position.set(e,-.95,0);cu.add(k)}
  eje.add(cu);grupo.add(eje);const o={eje,cu,quien:null,p:null,t:0,amp:0,puesto:false,
   async ven(m){if(o.p||o.trae)return;o.trae=true;try{const p=await crea(m);o.p=p;o.quien=m;enlace46.ausentes.add(m.n);p.grupo.position.set(0,-2.33,.44);cu.add(p.grupo);p.pon('jugar_columpio',{prioridad:'forzado',fundido:0});o.t=0;aviso(m.nombre.split(' ')[0]+' se columpia contigo al lado');mundo().efecto46({Social:14,Diversión:14})}catch(e){console.warn('Columpio:',e)}finally{o.trae=false}},
   fin(){if(!o.p)return;enlace46.ausentes.delete(o.quien.n);o.p.destruye();o.p=null;o.quien=null},
   paso(dt){if(!o.puesto){o.puesto=true;eje.position.y=alto(eje.position.x,eje.position.z)+2.35}
    if(o.p){if(Math.hypot(pos.x-eje.position.x,pos.z-eje.position.z)>32)return o.fin();o.t+=dt;o.amp+=(.30-o.amp)*suave(.6,dt);const D=o.p.ficha.duracion_s;cu.rotation.x=-Math.sin(o.p.accion.time/D*Math.PI*2)*o.amp;o.p.avanza(dt,false)}else if(o.amp>.002){o.t+=dt;o.amp*=1-suave(.5,dt);cu.rotation.x=-Math.sin(o.t*2.24)*o.amp}}}
  return o})()
 const atras={p:null,quien:null,async sube(m){if(atras.p||atras.trae)return;atras.trae=true;try{const p=await crea(m);atras.p=p;atras.quien=m;enlace46.ausentes.add(m.n);grupo.add(p.grupo);p.pon('pasajero_nino',{prioridad:'forzado',fundido:0});aviso(m.nombre.split(' ')[0]+' viaja detrás')}catch(e){console.warn('Pasajero:',e)}finally{atras.trae=false}},baja(){if(!atras.p)return;enlace46.ausentes.delete(atras.quien.n);atras.p.destruye();atras.p=null;atras.quien=null}}
 // ---- Dentro del coche ---------------------------------------------------------------------------
 // Cada clip de conducción se capturó desde un punto distinto: se compara la pelvis para que el cuerpo no se mueva del asiento.
 const S={de:0,a:0,t:1,clip:null,mira:0,modo:null};const pelvis=(j,c)=>{const q=j.R.clips[c]?.tracks.find(q=>q.name==='pelvis.position');return q?[q.values[0],q.values[2]]:[0,0]}
 function enCoche(dt,j,{v,modo,intermitente,aviso:ced},coche){
  let c='copiloto';if(j.tiene('marcha_atras')){if(v<-.05)c='marcha_atras';else{if((modo!==S.modo&&['sale','carril','entra'].includes(modo))||intermitente&&!S.int)S.mira=j.R.fichas.mirar_retrovisor.duracion_s;S.int=!!intermitente;if((S.mira-=dt)>0)c='mirar_retrovisor'}}else if(!cargado)listo();S.modo=modo
  if(S.clip!==c||j.nombre!==c){const P=pelvis(j,c),B=pelvis(j,'copiloto');S.de0=S.clip&&j.nombre===S.clip?S.v??[0,0]:null;S.a=[B[0]-P[0],B[1]-P[1]];S.t=S.de0?0:1;S.clip=c;j.pon(c,{prioridad:'forzado',fundido:S.de0?.5:0})}
  S.t=Math.min(1,S.t+dt/.5);const k=liso(S.t),d=S.de0??S.a;S.v=[d[0]+(S.a[0]-d[0])*k,d[1]+(S.a[1]-d[1])*k]
  if(atras.p){const q=coche.punto(.36,-.72),e=coche.estado;atras.p.grupo.position.set(q.x,e.y+.10,q.z);atras.p.grupo.rotation.y=e.rumbo;atras.p.avanza(dt,false);atras.p.grupo.visible=true}
  return S.v}
 const jin=crearJinetes(grupo,e=>console.warn('Jinete:',e))
 return {
  get activa(){return !!M},get tipo(){return M?.tipo??null},get estado(){return M&&{tipo:M.tipo,id:M.id??M.k??null,clip:J()?.nombre,fase:M.g?.fase??null,cola:M.cola?.length??0}},
  menu:k=>MENU[k]?.(),pedalea,autobus,nino,columpio,atras,enCoche,jinetes:jin,listo,actuar,suelta,
  /** El cuerpo no se desplaza con las teclas. */
  get bloquea(){return !!M&&(M.tipo==='fija'||M.tipo==='bus'||!!M.cola?.length&&!(M.tipo==='bici'&&M.en==null))},
  mueve(){if(M?.tipo==='fija')M.g.salir()},
  /** Velocidad máxima, aceleración y giro mientras se lleva algo. */
  tope(meta,corre){if(!M||!M.vel&&M.tipo!=='bici')return meta;if(M.tipo==='bici'){M.pide=meta;return M.cola.length?0:meta?corre?4.9:3.6:0}return Math.min(meta?M.tipo==='balon'?corre?3.1:2.4:M.vel*1.12:0,meta||9)*J().grupo.scale.y},
  get bici(){return M?.tipo==='bici'},get impulso(){return M?.tipo==='balon'&&M.en&&M.en[0]==='futbol_celebrar_gol'?3.0:0},
  get rotulo(){return M?ROT[M.tipo]():null},
  /** Coloca el cuerpo. Devuelve el giro que manda la acción, o null si manda la marcha. */
  anima(dt,rapidez,giro){const j=J();if(!M||!j)return null;j.marcha39quieto(dt);let r=null
   if(M.tipo==='fija'){M.giro??=giro;r=pasoFija(dt,j);if(M&&M.anda!==undefined&&(M.ruta.length||M.g.fase==='fin')){const c=M.anda?'andar':'espera';if(j.nombre!==c)j.pon(c,{prioridad:'forzado',fundido:.25});j.ritmo=M.anda?lim(M.anda/(j.R.fichas.andar.velocidad_m_s||1.3),.5,1.2):1;M.suena=null}}
   else if(M.tipo==='bus'){const a=u().mundo.actividad;if(!a||a.id!=='viaje'){acaba();return null}
    r={bus:M.viaje.paso(dt),yaw:M.viaje.encuadre};a.resto=Math.min(5,5*(1-M.viaje.t/VIAJE_FIN)+.9);if(M.viaje.acabado){a.resto=.01;acaba();return null}pos.copy(M.viaje.p)}
   else pasoLibre(dt,j,rapidez)
   return r},
  despues(dt){const j=J();if(M?.tipo==='balon'&&j)pasoBola(dt,j)},
  get viaje(){return M?.viaje??null},
  cuadro(dt){columpio.paso(dt);jin.cuadro();if(M&&!J())M=null},
  corta(){if(M){const o=M.origen;suelta();if(o)pos.copy(o)}},
  ocultar(){this.corta();jin.ocultar();columpio.fin();atras.baja()},destruir(){this.ocultar();jin.destruir()}}
}
