// Qué se puede hacer con cada cosa de Viveiro. Una sola lista para el mundo y para los paneles; cada opción llama a un sistema que ya existe.
import {vinculo} from '../relaciones3611.mjs'
import {opciones as trato} from '../mundo393/social.mjs'
import {solicitarVisita} from '../mundo393/permisos.mjs'
import {oferta} from '../mundo393/negocios.mjs'
import {PARENTESCOS} from '../salto/interior/familia45.mjs'
import {perfil35,traducir35} from '../observatorio35.js'
import {ICONO_LUGAR} from './iconos50.js'
const ICONO_TRATO={saludar:'mano',presentar:'persona',hablar:'hablar',preguntar:'info',invitar:'andar','adiós':'salir'}
const GL={saludar:'Saudar',presentar:'Presentarme',hablar:'Conversar',preguntar:'Preguntar polo seu día',invitar:'Convidar a pasar un anaco','adiós':'Despedirme'}
const metros=(m,t)=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1).replace('.',',')+' km'
export function crearOpciones({A,t,game,cola,encola,ctx,abrir,aspecto,mapa}){
 const V=()=>game.vida,gente=()=>V().contexto.gente,u=()=>A.u(),m=()=>A.m()
 const localiza=(x,z)=>{if(A.pie())game.ui50.vista('iso');V().localizar(x,z,15)}
 const donde=n=>n.dentro==='casa'?t('En su casa','Na súa casa'):n.dentro?t('En un edificio','Nun edificio'):traducir35(t,n.social?'conversando':n.estado||n.plan)
 const relacion=n=>{const f=u().familia45?.miembros.find(f=>f.n===n.id);return f?PARENTESCOS[f.par]:vinculo(u(),n)}
 function persona(n){
  const v=u().relaciones[n.id]?.valor??0,c=m().contactos[n.id],fam=u().familia45?.miembros.some(f=>f.n===n.id),lejos=!n.dentro&&A.distancia(n.a.punto)
  const no=id=>n.conductor?t('Está conduciendo','Está a conducir'):n.dentro?donde(n):id==='presentar'&&(c?.presentado||fam)?t('Ya os conocéis','Xa vos coñecedes'):id==='invitar'&&n.edad<18?t('No disponible','Non dispoñible'):id==='invitar'&&v<24?t('Os conocéis poco todavía','Coñecédesvos pouco aínda'):null
  const nombre=n.nombre?.split(' ')[0]||t('esta persona','esta persoa')
  const S=ctx.estado().hermandad.socios.find(a=>a.vecino===n.id)
  return {titulo:n.nombre||t('Vecino','Veciño'),detalle:[relacion(n),n.dentro?donde(n):t('a ','a ')+metros(lejos)].join(', '),retrato:{nombre:n.nombre,id:n.id,img:l=>ctx.fotoDe?.(n,l)},opciones:[
   ...['saludar','hablar','presentar','preguntar','invitar'].map(id=>({texto:t(trato[id][0],GL[id]),icono:ICONO_TRATO[id],no:no(id),pista:!no(id)&&lejos>4&&id==='saludar'?t('Irá hasta donde está','Irá ata onde está'):null,fn:()=>encola({t:'persona',p:n.id,a:id,r:t(trato[id][0],GL[id])+': '+nombre})})),
   !fam&&n.edad>=18&&(v>=10||c)&&{texto:t('Invitar a casa','Convidar á casa'),icono:'casa',no:!A.mundo.enCasa()?t('Invítale desde tu casa','Convídao desde a túa casa'):u().invitado?t('Ya esperas visita','Xa agardas visita'):A.reloj().hora<9||A.reloj().hora>=21?t('De 9 a 21 h','De 9 a 21 h'):null,fn:()=>{if(gente().invitar(n,u().hogar)){u().invitado=n.id;ctx.noticia(t('Invitación aceptada. Viene a pie.','Invitación aceptada. Vén a pé.'));ctx.persistir()}else ctx.noticia(t('Ahora no puede venir.','Agora non pode vir.'),'error')}},
   !fam&&n.edad>=18&&n.hogar&&v>=32&&{texto:t('Pedir visitar su casa','Pedir visitar a súa casa'),icono:'entrar',fn:()=>{const e=solicitarVisita(u(),n,A.reloj());ctx.noticia(e||t('Te invita a su casa durante 24 horas.','Convídate á súa casa durante 24 horas.'),e?'error':'');ctx.persistir()}},
   fam&&n.dentro==='casa'&&n.hogar===u().hogar&&{texto:t('Ir a casa','Ir á casa'),icono:'casa',fn:()=>encola({t:'ir',l:'casa',r:t('Mi vivienda','A miña vivenda')})},
   !A.pie()&&!n.dentro&&{texto:t('Seguir con la cámara','Seguir coa cámara'),icono:'camara',fn:()=>V().visor.enfocar(n)},
   {texto:t('Ver su ficha','Ver a súa ficha'),icono:'info',fn:()=>ctx.ficha(n)},
   S&&{texto:t('Ver en el registro de cofrades','Ver no rexistro de cofrades'),icono:'acta',fn:()=>ctx.gestion('registro')}]}
 }
 // Quien desfila, toca o mira un acto sale del propio acto: no tiene vida ni ficha, y el menú no lo disimula.
 function figurante(n,p){
  const acto=n.nombre==='Cofrade'?t('Cofrade del cortejo','Cofrade do cortexo'):n.nombre==='Ensayo'?t('Cofrade en el ensayo','Cofrade no ensaio'):t('Persona de paso','Persoa de paso')
  return {titulo:acto,detalle:n.nombre?t('Está en un acto: ahora no puede pararse','Está nun acto: agora non pode pararse'):t('Hoy no se queda en Viveiro','Hoxe non queda en Viveiro'),opciones:[
   n.nombre&&{texto:t('Ver el acto en curso','Ver o acto en curso'),icono:'agenda',fn:()=>ctx.gestion(n.nombre==='Ensayo'?'cofradias':'plan')},
   ...(p?suelo(p).opciones:[])]}
 }
 function vehiculo(n){
  const mio=n.id==='coche41'||n.propio,g=V().piloto45?.g,quieto=['aparcado','detenido'].includes(g?.modo)
  if(mio)return {titulo:t('Tu coche','O teu coche'),detalle:g?.modo==='aparcado'?t('Aparcado','Aparcado'):g?.modo==='detenido'?t('Esperándote','Agardándote'):t('Circulando','Circulando'),opciones:[
   {texto:t('Ir y subir','Ir e subir'),icono:'coche',no:quieto?null:t('Está circulando','Está a circular'),pista:t('El destino se elige dentro','O destino escóllese dentro'),fn:()=>encola({t:'coche',r:t('Subir al coche','Subir ao coche')})},
   {texto:t('Que venga a buscarme','Que veña buscarme'),icono:'ir',no:A.mundo.enCasa()?t('Sal a la calle','Sae á rúa'):null,fn:()=>{const e=V().piloto45.recoger(A.pos());ctx.noticia(e||t('El coche viene a buscarte','O coche vén buscarte'),e?'error':'')}},
   {texto:t('Que aparque solo','Que aparque só'),icono:'lugar',no:g?.modo==='detenido'?null:t('Ya está aparcado','Xa está aparcado'),fn:()=>{V().piloto45.baja();ctx.noticia(t('El coche busca aparcamiento','O coche busca aparcadoiro'))}}]}
  const f=perfil35(n,t)
  return {titulo:f.nombre,detalle:String(f.datos[0][1])+(f.datos[1][1]!=='—'?t(', va a ',', vai a ')+f.datos[1][1]:''),opciones:[
   {texto:t('Seguir con la cámara','Seguir coa cámara'),icono:'camara',fn:()=>V().visor.enfocar(n)},
   {texto:t('Ver su ficha','Ver a súa ficha'),icono:'info',fn:()=>ctx.ficha(n)}]}
 }
 const abre=(l,c)=>{const q=A.horario(l);return c||(q?t('Abierto hasta las ','Aberto ata as ')+q[1]+' h':t('Abierto','Aberto'))}
 const irA=l=>({texto:t('Ir andando','Ir andando'),icono:'andar',pista:metros(A.distancia(l)),fn:()=>encola({t:'ir',l:l.id,r:l.nombre})})
 function comercio(l){
  const c=A.cerrado(l),vende=!!oferta[l.uso]
  return {titulo:l.nombre,detalle:abre(l,c),opciones:[
   {texto:t('Entrar','Entrar'),icono:'entrar',no:c||null,pista:t('Irá andando y entrará a pie','Irá andando e entrará a pé'),fn:()=>encola({t:'entrar',l:l.id,r:t('Entrar en ','Entrar en ')+l.nombre})},
   vende&&{texto:t('Ver productos y precios','Ver produtos e prezos'),icono:ICONO_LUGAR[l.uso]??'tienda',fn:()=>abrir('comercio',l)},
   vende&&{texto:t('Trabajar un turno','Traballar unha quenda'),icono:'trabajo',no:c||null,pista:t('30 min, 14,50 €','30 min, 14,50 €'),fn:()=>encola({t:'entrar',l:l.id,luego:'trabajar',r:t('Turno en ','Quenda en ')+l.nombre})},
   l.uso==='museo'&&{texto:t('Ver el patrimonio','Ver o patrimonio'),icono:'acta',fn:()=>ctx.gestion('assets')},
   irA(l)]}
 }
 const hacer=(a,texto,icono,o={})=>({texto,icono,fn:()=>encola({t:'tarea',a,r:texto}),...o})
 function casa(){
  const dentro=A.mundo.enCasa(),sin=u().provisiones?null:t('La despensa está vacía','A despensa está baleira')
  return {titulo:t('Mi vivienda','A miña vivenda'),detalle:t('Despensa: ','Despensa: ')+u().provisiones+(u().provisiones===1?t(' ración',' ración'):t(' raciones',' racións')),opciones:[
   dentro?{texto:t('Salir a la calle','Saír á rúa'),icono:'salir',fn:()=>A.pie()?A.mundo.salir():V().personal.puerta(false)}:{texto:t('Entrar','Entrar'),icono:'entrar',pista:metros(A.distancia(A.lugar('casa'))),fn:()=>encola({t:'entrar',l:A.lugar('casa').id,r:t('Entrar en casa','Entrar na casa')})},
   hacer('descanso',t('Descansar','Descansar'),'silla'),hacer('comer',t('Comer','Comer'),'comer',{no:sin}),hacer('dormir',t('Dormir','Durmir'),'cama'),hacer('aseo',t('Asearse','Asearse'),'agua'),
   (u().bolsa>0||u().provisiones>0)&&{texto:u().bolsa?t('Guardar la compra','Gardar a compra'):t('Coger una ración','Coller unha ración'),icono:'bolsa',no:dentro&&u().enCasa?null:t('Cuando estés en casa','Cando esteas na casa'),fn:()=>{const e=V().personal.hacer('guardar');if(e)ctx.noticia(e,'error')}},
   {texto:t('Ver la vivienda','Ver a vivenda'),icono:'casa',fn:()=>abrir('vivienda')}]}
 }
 const tejado=id=>{const r=game.tejados.find(r=>r.id===id);if(!r||A.pie())return null;const ab=game.tejadoAbierto(id);return {texto:ab?t('Poner el tejado','Poñer o tellado'):t('Ver el interior sin tejado','Ver o interior sen tellado'),icono:'ojo',fn:()=>game.tejado(id)}}
 function capilla(){
  const l=A.lugar('cap')
  return {titulo:t('Capilla de la Misericordia','Capela da Misericordia'),detalle:t('Sede de la Cofradía','Sede da Confraría'),opciones:[
   hacer('culto',t('Visita y oración','Visita e oración'),'vela',{fn:()=>encola({t:'tarea',a:'culto',l:'cap',r:t('Oración en la capilla','Oración na capela')})}),
   irA(l),tejado('capilla'),
   {texto:t('Gestionar la Cofradía','Xestionar a Confraría'),icono:'iglesia',fn:()=>ctx.gestion('centro')},
   {texto:t('Convocar una actividad','Convocar unha actividade'),icono:'agenda',fn:()=>ctx.gestion('citas')},
   {texto:t('Sacristía y preparación de cultos','Sancristía e preparación de cultos'),icono:'acta',fn:()=>ctx.gestion('sacristia')}]}
 }
 const sede=(id,nombre,det)=>({titulo:nombre,detalle:det,opciones:[
  {texto:t('Abrir su despacho','Abrir o seu despacho'),icono:'iglesia',fn:()=>ctx.gestion(id)},
  {texto:t('Junta de Gobierno','Xunta de Goberno'),icono:'acta',fn:()=>ctx.gestion('junta')},
  {texto:t('Ir andando','Ir andando'),icono:'andar',fn:()=>encola({t:'ir',l:'cap',r:t('Atrio de la capilla','Adro da capela')})}]})
 // Hitos numerados de lugares.mjs → lugar de la vida diaria y tejado desmontable
 const HITO={1:'puente',2:'carlos-v',3:'plaza',4:'sm',5:'sf',8:'teatro'}
 function hito(i,nombre,p){
  // Los códigos de cuadrícula del plano de trabajo no son lugares para el jugador: se trata como cualquier otro punto
  if(i>11)return p?punto(p):null
  const k=HITO[i],l=k&&A.lugar(k),s=['sm','sf'].includes(k)?'culto':k==='plaza'?'plaza':null,r=game.tejados.find(r=>r.landmark===i)
  return {titulo:nombre,detalle:l?metros(A.distancia(l)):null,opciones:[
   s&&hacer(s,s==='culto'?t('Visita y oración','Visita e oración'):t('Contemplar la plaza','Contemplar a praza'),s==='culto'?'vela':'ojo',{no:A.mundo.cerrado(k)||null,fn:()=>encola({t:'tarea',a:s,l:k,r:nombre})}),
   aqui(p),l&&irA(l),r&&tejado(r.id),
   {texto:t('Sobre este lugar','Sobre este lugar'),icono:'info',fn:()=>ctx.sitio(i)}]}
 }
 const acera=p=>{const red=V().contexto.red,g=V().mando50.actor.nodo.grupo;return p&&p.objeto!=='Landro'?red.cerca(p.x,p.z,4,p.y,g)??red.cerca(p.x,p.z,4,null,g):null}
 const aqui=p=>{const q=acera(p);return q&&{texto:t('Ir aquí','Ir aquí'),icono:'lugar',pista:metros(A.distancia(p)),fn:()=>encola({t:'ir',n:q.id,r:t('Ir al punto marcado','Ir ao punto marcado')})}}
 function suelo(p){
  const agua=p.objeto==='Landro'
  return {titulo:V().lugar50?.(p.x,p.z)||t('Este punto','Este punto'),detalle:null,opciones:[
   aqui(p)??{texto:t('Ir aquí','Ir aquí'),icono:'lugar',no:agua?t('Es agua','É auga'):t('No hay acera hasta aquí','Non hai beirarrúa ata aquí')},
   {texto:t('Centrar la cámara aquí','Centrar a cámara aquí'),icono:'centrar',fn:()=>V().localizar(p.x,p.z,17)},
   {texto:t('Abrir el plano','Abrir o plano'),icono:'mapa',fn:mapa}]}
 }
 /** Lo que hay bajo un punto del mundo: la puerta con nombre más próxima o el suelo. */
 function punto(p){
  let l=null,d=9;for(const q of A.lugares()){if(q.uso==='hito')continue;const k=Math.hypot(q.x-p.x,q.z-p.z);if(k<d){d=k;l=q}}
  const alto=p.y-(V().suelo50?.(p.x,p.z)??p.y)>.6
  if(l&&(alto||d<2.2))return l.uso==='casa'?casa():l.uso==='capilla'?capilla():comercio(l)
  return suelo(p)
 }
 function yo(){
  const b=m().bolsa,c=Object.keys(b).find(k=>['Menú','Bocadillo','Pan'].includes(k)&&b[k]>0)
  return {titulo:u().nombre,detalle:u().animo+', '+A.ahora().nombre.toLowerCase(),retrato:{nombre:u().nombre,img:ctx.fotoMia()},opciones:[
   {texto:t('Mi perfil','O meu perfil'),icono:'persona',fn:()=>abrir('perfil')},
   u().bolsa>0?hacer('merienda',t('Comer una ración','Comer unha ración'),'pan'):c&&{texto:t('Comer: ','Comer: ')+c.toLowerCase(),icono:'pan',fn:()=>ctx.usar(c)},
   b.Agua>0&&{texto:t('Beber agua','Beber auga'),icono:'botella',fn:()=>ctx.usar('Agua')},
   !A.mundo.enCasa()&&{texto:t('Ir a casa','Ir á casa'),icono:'casa',fn:()=>encola({t:'ir',l:'casa',r:t('Mi vivienda','A miña vivenda')})},
   !A.pie()&&{texto:t('Explorar a pie','Explorar a pé'),icono:'pie',fn:()=>game.ui50.vista('tercera')},
   {texto:t('Cambiar de aspecto','Cambiar de aspecto'),icono:'ropa',fn:aspecto},
   cola.L.length>0&&{texto:t('Cancelar todo','Cancelar todo'),icono:'cerrar',fn:()=>cola.vaciar()}]}
 }
 return {persona,figurante,vehiculo,comercio,casa,capilla,sede,hito,punto,yo,relacion,donde,metros,localiza,abre}
}
