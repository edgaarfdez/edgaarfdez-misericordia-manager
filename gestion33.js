import {asuntos,cargos,propuesta} from './junta33.mjs'
import {events,play} from './simulation.mjs'
import {reserva} from './hermandad37.mjs'
import {balance} from './engine.mjs'
export function textos(t){
 return {
  presidente:t('Presidente','Presidente'),instalaciones:t('Instalaciones','Instalacións'),
  casa:t('Casa de Hermandad','Casa de Irmandade'),sacristia:'Sacristía',
  ensayo:t('Local de ensayos','Local de ensaios'),junta:t('Junta de Gobierno','Xunta de Goberno'),
  actas:'Actas',persona:t('Encuentro','Encontro'),presidencia:'Presidencia',secretaria:'Secretaría',
  tesoreria:t('Tesorería','Tesouraría'),vocalia:'Vocalía',vecino:t('Vecino','Veciño'),
  comerciante:'Comerciante',visitante:'Visitante',turista:'Turista',cofrade:'Cofrade',
  campana:t('Campaña de captación','Campaña de captación'),cruz:t('Conservar la cruz de guía','Conservar a cruz de guía'),
  culto:t('Preparar el próximo acto','Preparar o próximo acto')
 }
}
export function gestionar(id,{s,t,txt,title,el,panel,h,p,row,action,go,field,value,game,open,persona,command,close,editar}){
 const L=textos(t),j=s.junta,a=j.pendiente,P=s.presidente
 const semana=t('Semana','Semana')+' '+s.week+' · '+s.year
 function ficha(leyenda,titulo,detalle){
  let card=el(panel,'section',null,'ficha33')
  el(card,'small',leyenda);el(card,'strong',titulo)
  if(detalle)el(card,'div',detalle)
 }
 function centrar(x,z,v=17,posterior=false){
  action(t('Localizar en el mapa','Localizar no mapa'),()=>{close();game.vida.localizar(x,z,v,posterior)},'edificio-mapa')
 }
 function ir(){
  action(t('Ir al atrio de la capilla','Ir ao adro da capela'),()=>{close();game.iniciarPaseo(t,0)},'ir-atrio')
 }
 function junta(){
  action(a?t('Reanudar la reunión','Retomar a reunión'):L.junta,()=>open('junta'),'abrir-junta',true)
 }
 function participantes(){
  h('Participantes')
  p([L.presidencia+' · '+(P.nombre||t('Tú','Ti')),...cargos.slice(1).map(k=>L[k])].join('  /  '))
 }
 const asunto=(k,c)=>k==='culto'&&c?txt(events(s.year).find(e=>e.id===c.id).name):L[k]
 const efecto=(k,c)=>k==='campana'?t('100 € · +2 cofrades y +1 de satisfacción','100 € · +2 cofrades e +1 de satisfacción'):
  k==='cruz'?t('50 € · hasta +10 de estado y +5 XP','50 € · ata +10 de estado e +5 XP'):
  value(events(s.year).find(e=>e.id===c.id).cost)+t(' · reservar la preparación',' · reservar a preparación')
 switch(id){
  case 'presidente':{
   ficha(semana,P.nombre||L.presidente,game.vida.enRuta?t('En camino','En camiño'):t('Disponible','Dispoñible'))
   action(t('Localizar y caminar','Localizar e camiñar'),()=>{close();game.iniciarPaseo(t)},'caminar',true)
   action(t('Mi vida y vivienda','A miña vida e vivenda'),()=>{close();game.vida.personal.abrir()},'personal11',true)
   junta();go('agenda');go('actas')
   h(t('Perfil de la partida','Perfil da partida'))
   const nombre=field(t('Nombre del personaje','Nome do personaxe'),P.nombre,'text')
   nombre.maxLength=32;nombre.placeholder='Presidente';nombre.dataset.id='nombre33'
   const edad=field(t('Edad','Idade'),P.edad);edad.min=18;edad.max=100;edad.step=1
   action(t('Guardar perfil','Gardar perfil'),()=>editar(nombre.value.trim(),Number(edad.value)),'perfil33')
   break
  }
  case 'persona':{
   const asociado=s.hermandad.socios.find(a=>a.vecino===persona?.id)
   if(asociado)row('Cofrade #'+asociado.id,asociado.actos+' actos')
   if(!persona)break
   const rol=persona.rol
   if(persona.a)game.vida.visor.ficha(persona,{h,row,action,close})
   else ficha(t('Personaje de la partida','Personaxe da partida'),L[rol],persona.v?t('De paseo','De paseo'):t('En pausa','En pausa'))
   if(persona.sitio)row('Visita',({cap:t('Capilla','Capela'),sm:'Santa María',sf:'San Francisco',mercado:'Mercado'})[persona.sitio])
   if(rol==='secretaria'){
    p(a?t('El orden del día está listo para revisar.','A orde do día está lista para revisar.'):t('Podemos preparar la próxima convocatoria.','Podemos preparar a próxima convocatoria.'))
    junta();go('actas')
   }else if(rol==='cofrade'){
    row('Cofrades',s.members);row('Satisfacción',s.satisfaction+' %');go('people');junta()
   }else{
    p(t('Consulta con este personaje la agenda de la Cofradía.','Consulta con este personaxe a axenda da Confraría.'))
    const e=events(s.year).find(e=>e.week>=s.week)
    if(e)row(txt(e.name),'S'+e.week)
    go('agenda');go('place')
   }
   break
  }
  case 'instalaciones':
   h(semana)
   for(const k of ['place','casa','sacristia','ensayo'])go(k)
   junta();break
  case 'casa':
   ficha(semana,t('Gobierno y acuerdos','Goberno e acordos'),a?t('Reunión convocada','Reunión convocada'):j.actas.length+' '+t('actas registradas','actas rexistradas'))
   junta();go('actas');go('people');centrar(.9,-12.58,22,true)
   p(t('La casa y el ensayo comparten volumen en el mapa. Acceso interior sin verificar.','A casa e o ensaio comparten volume no mapa. Acceso interior sen verificar.'))
   go('ensayo');go('agenda');break
  case 'ensayo':
   ficha(semana,t('Música y preparación','Música e preparación'),t('Presupuesto de bandas','Orzamento de bandas')+' · '+value(s.budget.bandas))
   p(t('Consulta el calendario y ajusta la partida de bandas desde Economía.','Consulta o calendario e axusta a partida de bandas desde Economía.'))
   go('money');go('agenda');centrar(.9,-12.58,22,true);go('casa');break
  case 'sacristia':
   ficha(semana,t('Preparación de cultos','Preparación de cultos'),s.prepared.length+' / '+events(s.year).length)
   go('agenda');go('assets');centrar(7,0,20);ir();break
  case 'actas':
   if(!j.actas.length)p(t('Aún no se ha firmado ningún acuerdo.','Aínda non se asinou ningún acordo.'))
   for(const [i,b] of [...j.actas].reverse().entries()){
    ficha('N.º '+(j.actas.length-i)+'  /  '+b.cierre+' · S'+b.semana,L.junta,value(b.saldo)+'  ·  +'+b.xp+' XP  ·  +'+b.socios+' cofrades')
    row('Satisfacción',(b.animo>=0?'+':'')+b.animo)
    for(const [n,k] of b.orden.entries())row(asunto(k,b.acciones[n]),b.votos[k]?t('Aprobado','Aprobado'):t('Aplazado','Adiado'))
    p(b.cargos.map(k=>L[k]).join(' · '))
   }
   junta();break
  case 'junta':{
   if(!a){
    ficha(semana,L.casa,t('Elige los asuntos que quieres presentar.','Escolle os asuntos que queres presentar.'))
    h(t('Orden del día','Orde do día'))
    const orden=new Set()
    for(const k of asuntos){
     const c=propuesta(s,k)
     if(!c)continue
     const b=action(asunto(k,c),()=>{
      if(orden.has(k))orden.delete(k);else orden.add(k)
      b.setAttribute('aria-pressed',String(orden.has(k)));conv.disabled=!orden.size
     },'tema-'+k)
     b.classList.add('tema33');b.setAttribute('aria-pressed','false')
     el(b,'small',efecto(k,c))
    }
    const conv=action(t('Convocar reunión','Convocar reunión'),()=>command({type:'convocar',orden:[...orden],revision:s.revision}),'convocar33',true)
    conv.disabled=true
    participantes();go('actas');break
   }
   const i=a.orden.findIndex(k=>!(k in a.votos))
   if(i>=0){
    const k=a.orden[i],c=a.acciones[i]
    ficha(t('Punto ','Punto ')+(i+1)+' / '+a.orden.length,asunto(k,c),efecto(k,c))
    row(t('Caja disponible','Caixa dispoñible'),value(balance(s)))
    const libre=balance(s)-reserva(s)
    const importe=k==='campana'?10000:k==='cruz'?5000:events(s.year).find(e=>e.id===c.id)?.cost
    row(L.tesoreria,libre<importe?'Saldo insuficiente':libre-importe<9000?'Riesgo de atrasos':'Fondos disponibles')
    row(L.vocalia,k==='campana'?(s.satisfaction<60?'Priorizar atención interna':'Captar dos socios'):k==='cruz'?'Conservar el original':'Preparar el calendario')
    const votar=si=>command({type:'votar',id:a.id,asunto:k,si})
    action('Aprobar',()=>votar(true),'aprobar33',true)
    action(t('Aplazar','Adiar'),()=>votar(false),'aplazar33')
   }else{
    let next
    try{next=play(s,{type:'firmar',id:a.id})}catch{}
    if(next){
     ficha(t('Resumen de acuerdos','Resumo de acordos'),value(balance(next)-balance(s)),t('Caja tras la firma','Caixa tras a sinatura')+' · '+value(balance(next)))
     row('Cofrades',s.members+' → '+next.members);row('XP',s.xp+' → '+next.xp)
    }else p(t('Revisa el saldo o aplaza los asuntos que ya no están disponibles.','Revisa o saldo ou adía os asuntos que xa non están dispoñibles.'))
    action(t('Firmar y guardar acta','Asinar e gardar acta'),()=>command({type:'firmar',id:a.id}),'firmar33',true).disabled=!next
   }
   h(t('Orden del día','Orde do día'))
   for(const [n,k] of a.orden.entries()){
    if(k in a.votos)action((a.votos[k]?'✓ ':'– ')+asunto(k,a.acciones[n])+' · '+t('Cambiar','Cambiar'),()=>command({type:'votar',id:a.id,asunto:k,si:!a.votos[k]}),'cambiar-'+k)
    else row(asunto(k,a.acciones[n]),n===i?'●':'…')
   }
   participantes()
   p(t('Los acuerdos se aplican una sola vez al firmar.','Os acordos aplícanse unha soa vez ao asinar.'))
   action(t('Cancelar convocatoria','Cancelar convocatoria'),()=>command({type:'desconvocar',id:a.id}),'desconvocar33')
   go('actas');break
  }
 }
}
