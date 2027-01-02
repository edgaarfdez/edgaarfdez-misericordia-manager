// Menú principal: portada, nueva partida, cargar, controles y salida. Va en el guion del menú, así que no puede arrastrar el mundo.
import {copias} from '../store.js'
import {balance} from '../engine.mjs'
import {formato} from '../ciudad34.mjs'
const APP='https://misericordia-viveiro-app-edgar.spunky-clove-1511.chatgpt.site/'
/** Una línea que dice dónde se quedó la partida. */
export const resumen=(s,t,{date,value})=>{const d=new Date(Date.UTC(s.year,0,1+7*(s.week-1)+Math.floor(s.ciudad.min/1440)));return date(+d)+' '+s.year+', '+formato(s.ciudad.min%1440)+t('. Caja: ','. Caixa: ')+value(balance(s))}
export function pintarMenu(menu,{t,el,button,estado,bloqueado,abrir,entrar,iconos:I,formatos}){
 menu.replaceChildren()
 const s=estado(),marca=el(menu,'div',null,'marca50');el(marca,'i',null,'escudo34')
 const h=el(marca,'h1','Misericordia');el(h,'span','Manager')
 const L=el(menu,'nav',null,'opciones50');L.setAttribute('aria-label',t('Menú principal','Menú principal'))
 const op=(texto,icono,fn,id,no,nota)=>{const b=button(L,texto,icono,fn,id);b.removeAttribute('title');if(nota)el(b,'small',nota);b.disabled=!!no;return b}
 if(s)op(t('Continuar partida','Continuar partida'),I.Play,()=>entrar(),'continue',false,resumen(s,t,formatos)).classList.add('principal50')
 const n=op(t('Nueva partida','Nova partida'),I.Plus,()=>abrir('new'),'new',bloqueado);if(!s)n.classList.add('principal50')
 op(t('Cargar partida','Cargar partida'),I.Save,()=>abrir('saves'),'saves')
 op(t('Configuración','Configuración'),I.Settings,()=>abrir('prefs'),'prefs')
 op(t('Controles','Controis'),I.Gamepad2,()=>abrir('controles'),'controles')
 op(t('Salir','Saír'),I.LogOut,()=>abrir('salir'),'salir')
 if(bloqueado)el(menu,'p',t('No se puede leer la partida guardada. No se ha sobrescrito: prueba a recuperar una copia en Cargar partida.','Non se pode ler a partida gardada. Non se sobrescribiu: proba a recuperar unha copia en Cargar partida.'),'alerta50')
 const X=el(menu,'div',null,'extras50');for(const [id,x] of [['tutorial',t('Tutorial','Titorial')],['records',t('Logros','Logros')],['book',t('Enciclopedia cofrade','Enciclopedia confrade')],['info',t('Créditos','Créditos')]])button(X,x,null,()=>abrir(id),id).removeAttribute('title')
}
/** Nueva partida: nombre, por dónde se empieza y qué pasa con la carrera que ya hubiera. */
export function pintarNueva({t,el,panel,p,field,action,estado,empezar,cerrar,prefs}){
 const nombre=field(t('¿Cómo se llama tu protagonista?','Como se chama o teu protagonista?'),'','text');nombre.maxLength=32;nombre.placeholder='Presidente';nombre.dataset.id='nombre50'
 const g=el(panel,'fieldset',null,'modos50');el(g,'legend',t('¿Por dónde empiezas?','Por onde empezas?'));let modo=prefs.camara38==='iso'||prefs.camara38==='persp'?'iso':'tercera'
 const B=[['tercera',t('A pie por Viveiro','A pé por Viveiro'),t('Caminas, hablas, conduces y entras en los edificios.','Camiñas, falas, conduces e entras nos edificios.')],['iso',t('Desde la vista de gestión','Desde a vista de xestión'),t('Ves la villa desde arriba y planificas tu día y el de la Cofradía.','Ves a vila desde arriba e planificas o teu día e o da Confraría.')]].map(([k,a,b])=>{const x=el(g,'button',null,'');x.type='button';x.dataset.id='modo-'+k;el(x,'b',a);el(x,'small',b);x.onclick=()=>{modo=k;marca()};return [k,x]})
 const marca=()=>B.forEach(([k,x])=>x.setAttribute('aria-pressed',String(k===modo)));marca()
 p(t('Puedes cambiar de una vista a otra en cualquier momento con la tecla V.','Podes cambiar dunha vista a outra en calquera momento coa tecla V.'))
 if(estado())p(t('Tu partida actual quedará guardada como «carrera anterior» en Cargar partida.','A túa partida actual quedará gardada como «carreira anterior» en Cargar partida.'))
 action(t('Empezar','Empezar'),()=>empezar({nombre:nombre.value.trim(),modo}),'empezar',true)
}
export function pintarCargar({t,el,panel,h,p,action,field,estado,cargar,continuar,descargar,importar,formatos,notify}){
 const L=copias(),N={'':t('Partida actual','Partida actual'),'.backup':t('Copia automática','Copia automática'),'.previous':t('Carrera anterior','Carreira anterior')}
 if(!L.length)p(t('Todavía no hay ninguna partida en este navegador.','Aínda non hai ningunha partida neste navegador.'))
 let arma=null
 for(const {clave,s} of L){
  const c=el(panel,'section',null,'partida50');el(c,'strong',N[clave]);if(!s){el(c,'p',t('Esta copia está dañada y no se puede abrir.','Esta copia está danada e non se pode abrir.'));continue}
  el(c,'span',(s.presidente.nombre||'Presidente')+'. '+resumen(s,t,formatos));el(c,'small',s.members+' cofrades, '+t('semana ','semana ')+s.week)
  const b=el(c,'button',clave?t('Cargar','Cargar'):t('Continuar','Continuar'),clave?'':'cta');b.dataset.id=clave?'cargar'+clave:'resume'
  b.onclick=()=>{if(!clave)return continuar();if(estado()&&arma!==clave){arma=clave;b.textContent=t('Confirmar: sustituye a la actual','Confirmar: substitúe á actual');b.classList.add('cta');return}cargar(s)}
 }
 h(t('Copia en un archivo','Copia nun ficheiro'))
 if(estado())action(t('Descargar mi partida','Descargar a miña partida'),descargar,'export')
 const f=field(t('Abrir una partida descargada (.json)','Abrir unha partida descargada (.json)'),'','file');f.accept='.json';f.dataset.id='importar'
 f.onchange=()=>{const a=f.files[0];if(a)importar(a)}
 p(t('La partida se guarda sola en este navegador. Si cambias de archivo del juego o borras los datos, usa la copia descargada.','A partida gárdase soa neste navegador. Se cambias de ficheiro do xogo ou borras os datos, usa a copia descargada.'))
}
export function pintarControles({t,el,panel,h,p}){
 const bloque=(tit,L)=>{h(tit);const d=el(panel,'dl',null,'teclas50');for(const [k,x] of L){const a=el(d,'dt');for(const q of k.split(' '))el(a,'kbd',q);el(d,'dd',x)}}
 bloque(t('En las dos vistas','Nas dúas vistas'),[['V',t('Cambiar entre gestión y a pie','Cambiar entre xestión e a pé')],['M',t('Plano de Viveiro','Plano de Viveiro')],['B F L',t('Perfil, familia y relaciones','Perfil, familia e relacións')],['I K O',t('Inventario, vivienda y economía','Inventario, vivenda e economía')],['J U N',t('Agenda, actividades y notificaciones','Axenda, actividades e notificacións')],['P',t('Despacho de la Cofradía','Despacho da Confraría')],['0 1 2 3',t('Pausa y velocidad del tiempo','Pausa e velocidade do tempo')],['Esc',t('Cerrar lo que esté abierto','Pechar o que estea aberto')],['F3',t('Panel de rendimiento','Panel de rendemento')]])
 bloque(t('A pie','A pé'),[['W A S D',t('Caminar (también con las flechas)','Camiñar (tamén coas frechas)')],[t('Ratón','Rato'),t('Mirar. Haz clic para capturar el puntero','Mirar. Fai clic para capturar o punteiro')],[t('Rueda','Roda'),t('Acercar o alejar la cámara','Achegar ou afastar a cámara')],['Mayús',t('Correr; mantener para esprintar','Correr; manter para esprintar')],['E',t('Interactuar: hablar, abrir, subir al coche, usar','Interactuar: falar, abrir, subir ao coche, usar')],['Q',t('Salir del edificio','Saír do edificio')],['Tab',t('Abrir el menú de vida','Abrir o menú de vida')],['T',t('Llamar a tu coche','Chamar o teu coche')],['G',t('Gestos','Xestos')],['Espacio',t('Saltar; en el coche, saltar el trayecto','Saltar; no coche, saltar o traxecto')],['X Z C R',t('Agacharse, pasear despacio, cámara detrás y correr siempre','Agacharse, pasear amodo, cámara detrás e correr sempre')]])
 bloque(t('Vista de gestión','Vista de xestión'),[['Clic',t('Abrir el menú de lo que toques: personas, coches, edificios o el suelo','Abrir o menú do que toques: persoas, coches, edificios ou o chan')],['Arrastrar',t('Mover el mapa (también con las flechas)','Mover o mapa (tamén coas frechas)')],[t('Rueda','Roda'),t('Zoom (también + y −)','Zoom (tamén + e −)')],['Q E',t('Girar la cámara','Xirar a cámara')]])
 h(t('Mando y pantalla táctil','Mando e pantalla táctil'))
 p(t('Con mando: palanca izquierda para andar, derecha para mirar, gatillo para correr, A para interactuar, X para saltar e Y para cambiar de vista.','Con mando: panca esquerda para andar, dereita para mirar, gatillo para correr, A para interactuar, X para saltar e Y para cambiar de vista.'))
 p(t('En pantalla táctil: arrastra a la izquierda para andar y a la derecha para mirar.','En pantalla táctil: arrastra á esquerda para andar e á dereita para mirar.'))
}
export function pintarSalir({t,p,action,panel,el,estado,guardar,cerrar}){
 p(estado()?t('Tu partida está guardada en este navegador.','A túa partida está gardada neste navegador.'):t('No hay ninguna partida en curso.','Non hai ningunha partida en curso.'))
 action(t('Salir del juego','Saír do xogo'),()=>{
  if(estado()&&!guardar())return
  window.close()
  // El navegador solo deja cerrar las ventanas que abrió el propio juego: si sigue aquí, se dice
  setTimeout(()=>{if(!window.closed){panel.querySelectorAll(':scope>:not(h2)').forEach(e=>e.remove());p(t('El navegador no permite que el juego cierre esta pestaña. Ya puedes cerrarla tú: todo está guardado.','O navegador non permite que o xogo peche esta lapela. Xa podes pechala ti: todo está gardado.'));action(t('Volver al menú','Volver ao menú'),cerrar,'volver-menu',true)}},150)
 },'salir-si',true)
 action(t('Ir a la app oficial de la Cofradía','Ir á app oficial da Confraría'),()=>location.assign(APP),'back')
 action(t('Seguir jugando','Seguir xogando'),cerrar,'salir-no')
}
