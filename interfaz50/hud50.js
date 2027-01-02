// HUD de la partida. Se construye una vez; «refresca» se llama cuatro veces por segundo y solo toca lo que ha cambiado.
import {h,pon,clase,atr,boton,cara,euros} from './dom50.js'
import {ico} from './iconos50.js'
import {SITIOS} from './tareas50.mjs'
import {climas,formato,dias} from '../ciudad34.mjs'
const CIELO=['sol','nubes','bruma','orballo','lluvia','chaparron','tormenta']
const TONO={Feliz:'bien',Motivado:'bien',Tranquilo:'calma',Cansado:'flojo',Aburrido:'flojo',Triste:'mal',Estresado:'mal',Enfadado:'mal',Sediento:'flojo'}
const ICONO_COLA=q=>q.t==='tarea'?SITIOS[q.a].icono:q.t==='persona'?'hablar':q.t==='entrar'?(q.luego==='trabajar'?'trabajo':q.luego==='comprar'?'bolsa':'entrar'):q.t==='coche'?'coche':'andar'
export function crearHud({raiz,t,A,cola,ctx,abrir,alterna,vista,velocidad,mapa,camara}){
 // ---- Arriba: menú, vista y cámara ----------------------------------------------------------------
 const bMenu=boton(t('Menú principal','Menú principal'),'menu',()=>ctx.menu(),{id:'home',solo:true})
 const bIso=boton(t('Gestión','Xestión'),'mapa',()=>vista('iso'),{id:'vista-iso',tecla:'V'}),bPie=boton(t('A pie','A pé'),'pie',()=>vista('tercera'),{id:'explorar41',tecla:'V'})
 const bSigue=boton(t('Seguir al protagonista','Seguir ao protagonista'),'centrar',()=>camara.seguir(),{id:'focus',solo:true}),bGira=boton(t('Girar la cámara','Xirar a cámara'),'girar',()=>camara.girar(),{id:'rotate',solo:true,tecla:'Q, E'}),bMapa=boton(t('Plano de Viveiro','Plano de Viveiro'),'mapa',mapa,{id:'mapa50',solo:true,tecla:'M'}),bCapas=boton(t('Vista y capas','Vista e capas'),'capas',()=>ctx.gestion('layers'),{id:'layers',solo:true})
 const arriba=h('div',{class:'arriba50'},h('div',{class:'pieza50'},bMenu,h('div',{class:'vista50',role:'group','aria-label':t('Vista','Vista')},bIso,bPie)),h('div',{class:'pieza50 camara50'},bSigue,bGira,bMapa,bCapas))
 // ---- Protagonista --------------------------------------------------------------------------------
 const retrato=cara({nombre:'',img:null},'grande'),bYo=h('button',{type:'button',class:'yo50-cara',data:{id:'hud-presidente'},'aria-label':t('Mi perfil (B)','O meu perfil (B)'),title:t('Mi perfil (B)','O meu perfil (B)'),onclick:()=>alterna('perfil')},retrato)
 const nombre=h('strong'),animo=h('span',{class:'animo50'}),dinero=h('button',{type:'button',class:'dinero50',title:t('Economía (O)','Economía (O)'),onclick:()=>alterna('economia')},ico('dinero'),h('b'))
 const ahoraTxt=h('span'),ahoraMin=h('small'),ahoraBarra=h('i'),ahora=h('div',{class:'ahora50'},h('div',{},ahoraTxt,ahoraMin),h('span',{class:'progreso50'},ahoraBarra))
 const lista=h('ol',{class:'cola50','aria-label':t('Acciones pendientes','Accións pendentes')})
 const yo=h('section',{class:'yo50','aria-label':t('Protagonista','Protagonista')},bYo,h('div',{class:'yo50-datos'},h('div',{class:'yo50-nombre'},nombre,animo),ahora,dinero),lista)
 // ---- Tiempo --------------------------------------------------------------------------------------
 const hora=h('strong',{class:'hora50'}),dia=h('span'),cielo=h('span',{class:'cielo50'}),cieloTxt=h('span'),cieloIco=h('span');cielo.append(cieloIco,cieloTxt)
 const VEL=[[0,'pausa',t('Pausa','Pausa'),'0'],[1,'x1',t('Velocidad normal','Velocidade normal'),'1'],[4,'x4',t('Rápido','Rápido'),'2'],[12,'x12',t('Muy rápido','Moi rápido'),'3']]
 const bVel=VEL.map(([v,i,n,k])=>boton(n,i,()=>velocidad(v),{id:'vel-'+v,solo:true,tecla:k})),vel=h('div',{class:'vel50',role:'group','aria-label':t('Velocidad del tiempo','Velocidade do tempo')},bVel)
 const cerrarSemana=boton(t('Cerrar la semana','Pechar a semana'),'sigue',()=>ctx.command({type:'advance'}),{id:'next-hud',clase:'cta'});cerrarSemana.hidden=true
 const tiempo=h('section',{class:'tiempo50','aria-label':t('Fecha y hora','Data e hora')},h('div',{class:'reloj50'},hora,h('div',{},dia,cielo)),vel,cerrarSemana)
 // ---- Galería: la fila de cristales que abre los paneles ---------------------------------------------
 const PANELES=[['perfil','persona',t('Perfil','Perfil'),'B'],['familia','familia',t('Familia','Familia'),'F'],['relaciones','relaciones',t('Relaciones','Relacións'),'L'],['inventario','mochila',t('Inventario','Inventario'),'I'],['vivienda','casa',t('Vivienda','Vivenda'),'K'],['economia','cartera',t('Economía','Economía'),'O'],['agenda','agenda',t('Agenda','Axenda'),'J'],['actividades','tareas',t('Actividades','Actividades'),'U']]
 const cristal={};for(const [id,i,n,k] of PANELES){cristal[id]=boton(n,i,()=>alterna(id),{id:'hud-'+id,tecla:k});cristal[id].setAttribute('aria-expanded','false')}
 const cofradia=h('button',{type:'button',class:'cofradia50',title:t('Cofradía (P)','Confraría (P)'),data:{id:'centro'},onclick:()=>alterna('centro')},h('i',{class:'escudo34','aria-hidden':'true'}),h('span',{},t('Cofradía','Confraría')));cristal.centro=cofradia
 const galeria=h('nav',{class:'galeria50','aria-label':t('Paneles','Paneis')},Object.values(cristal))
 const bVida=boton(t('Menú de vida','Menú de vida'),'tareas',()=>despliega(),{id:'vida50',tecla:'Tab',clase:'vida50'})
 // ---- Avisos --------------------------------------------------------------------------------------
 const cuenta=h('b'),campana=h('button',{type:'button',class:'campana50',data:{id:'buzon37'},title:t('Notificaciones (N)','Notificacións (N)'),'aria-label':t('Notificaciones','Notificacións'),onclick:()=>alterna('avisos')},ico('campana'),cuenta)
 const izquierda=h('div',{class:'izquierda50'},yo,tiempo)
 raiz.append(arriba,campana,izquierda,galeria,bVida)
 // ---- Refresco ------------------------------------------------------------------------------------
 let selloCola='',selloDia='',img0=null
 function pintaCola(pie){
  const L=cola.L,k=pie+L.map(q=>q.id+(q.f??'')).join();if(k===selloCola)return;selloCola=k
  lista.replaceChildren(...L.map((q,i)=>{
   const nota=i===0&&{mano:t('Pulsa para seguir el camino','Preme para seguir o camiño'),espera:q.a==='culto'?t('Entra y acércate al altar','Entra e achégate ao altar'):t('Usa ','Usa ')+t(...(SITIOS[q.a]?.usa??['el objeto','o obxecto']))+' (E)',ruta:t('De camino','De camiño')}[q.f]
   const b=h('button',{type:'button',class:'paso50'+(i===0?' primero':''),title:i===0&&q.f==='mano'?t('Retomar','Retomar'):t('Quitar de la cola','Quitar da cola'),'aria-label':q.r+'. '+(i===0&&q.f==='mano'?t('Retomar','Retomar'):t('Quitar de la cola','Quitar da cola')),onclick:()=>i===0&&q.f==='mano'?cola.seguir():cola.cancelar(q.id)},ico(ICONO_COLA(q)),h('span',{},q.r,nota&&h('small',{},nota)),ico(i===0&&q.f==='mano'?'sigue':'cerrar','fin50'))
   return h('li',{},b)
  }))
  clase(yo,'concola',L.length>0)
 }
 function refresca(){
  const s=ctx.estado(),u=A.u(),j=A.reloj(),pie=A.pie(),c=s.ciudad
  pon(nombre,u.nombre);pon(animo,t(u.animo,({Tranquilo:'Tranquilo',Feliz:'Feliz',Cansado:'Canso',Aburrido:'Aburrido',Triste:'Triste',Estresado:'Estresado',Enfadado:'Anoxado',Motivado:'Motivado',Sediento:'Sedento'})[u.animo]??u.animo));atr(animo,'data-tono',TONO[u.animo]??'calma');atr(bYo,'data-tono',TONO[u.animo]??'calma')
  const img=ctx.fotoMia();if(img!==img0){img0=img;retrato.pinta(img)}
  pon(dinero.lastChild,euros(A.m().dinero))
  const a=A.ahora();pon(ahoraTxt,a.nombre);pon(ahoraMin,a.resto!=null?Math.ceil(a.resto)+' min':'');clase(ahora,'activa',a.resto!=null)
  const f=a.total?(1-a.resto/a.total).toFixed(2):'0';if(ahoraBarra.dataset.f!==f){ahoraBarra.dataset.f=f;ahoraBarra.style.transform='scaleX('+f+')'}
  pintaCola(pie)
  pon(hora,formato(j.min))
  const kd=[+j.fecha,j.clima,j.temp,j.luz<.3,ctx.prefs.gl].join('/');if(kd!==selloDia){selloDia=kd
   pon(dia,j.fecha.toLocaleDateString(t('es-ES','gl-ES'),{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}))
   cieloIco.replaceChildren(ico(j.luz<.3&&j.clima<2?'luna':CIELO[j.clima]));pon(cieloTxt,j.temp+'° '+t(...climas[j.clima]).toLowerCase())}
  VEL.forEach(([v],i)=>atr(bVel[i],'aria-pressed',c.vel===v))
  const fin=c.min>=dias(s)*1440-.01;if(cerrarSemana.hidden===fin){cerrarSemana.hidden=!fin;vel.hidden=fin}
  clase(tiempo,'parado',!c.vel)
  atr(bIso,'aria-pressed',!pie);atr(bPie,'aria-pressed',pie);atr(bSigue,'aria-pressed',camara.siguiendo())
  const n=s.hermandad.avisos.reduce((n,a)=>n+!a.leido,0);pon(cuenta,n>99?'99+':n||'');clase(campana,'hay',n>0)
  clase(cofradia,'aviso',!!s.junta?.pendiente||!!s.arrears)
 }
 function marca(id){for(const k in cristal){const si=k===id;clase(cristal[k],'abierto',si);atr(cristal[k],'aria-expanded',si)}}
 function despliega(si=!raiz.classList.contains('desplegada')){clase(raiz,'desplegada',si);atr(bVida,'aria-expanded',si);if(si){document.exitPointerLock?.();cristal.perfil.focus({preventScroll:true})}}
 return {refresca,marca,despliega,get desplegada(){return raiz.classList.contains('desplegada')},reinicia(){selloCola=selloDia='';img0=null}}
}
