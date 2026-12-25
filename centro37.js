import {ahora,reserva,actos,areas,puestos,proximaCuota} from './hermandad37.mjs'
import {balance,CATALOG} from './engine.mjs'
export const etiquetas=t=>({centro:t('Cofradía','Confraría'),registro:t('Registro','Rexistro'),cuentas:t('Informe económico','Informe económico'),pedidos:t('Encargos','Encargas'),citas:t('Actividades','Actividades'),asamblea:t('Asamblea','Asemblea'),plan:t('Procesiones','Procesións'),avisos:t('Notificaciones','Avisos')})
let elegido=1
export function centro(id,{s,t,p,h,el,panel,field,row,action,command,value,open,go,txt,title}){
 const m=s.hermandad,pendientes=m.citas.filter(a=>!a.fin).sort((a,b)=>a.fecha-b.fecha)
 const dia=n=>new Date(n*60000).toLocaleString(t('es-ES','gl-ES'),{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 const enviar=(op,datos={})=>command({type:'gestion',op,...datos})
 const nav=el(panel,'div',null,'tabs37')
 for(const k of Object.keys(etiquetas(t))){
  const b=el(nav,'button',title(k)+(k==='avisos'?' · '+m.avisos.filter(a=>!a.leido).length:''),k===id?'actual37':'')
  b.dataset.id='tab-'+k;b.onclick=()=>open(k)
 }
 const tarjeta=(padre,n,v)=>{const a=el(padre,'section',null,'dato37');el(a,'small',n);el(a,'strong',v)}
 const grupo=()=>el(panel,'div',null,'datos37')
 const lista=a=>a.map((v,i)=>[i,v])
 const nombre=a=>a.pedido?txt(CATALOG.find(b=>b.id===a.tipo).name):actos[a.tipo][0]
 const mostrar=a=>{row(dia(a.fecha)+' · '+nombre(a),a.fin?(a.pedido?'✓':a.asistencia+' asistentes'):value(a.coste));p(a.lugar+' · '+(Number.isInteger(a.responsable)?'#'+a.responsable:a.responsable)+(a.pedido?'':' · '+a.equipo.length+' convocados'))}
 const saldo=balance(s),libre=saldo-reserva(s)
 const year=s.ledger.filter(a=>a.year===s.year&&a.category!=='opening')
 const suma=arr=>arr.reduce((v,a)=>v+a.amount,0)
 const participantes=m.socios.filter(a=>a.actos).length
 const plan=m.plan
 const insumos=CATALOG.map(b=>[txt(b.name),s.inventory.filter(a=>a.name===b.name).length])
 const ensayos=m.citas.filter(a=>a.tipo==='ensayo'&&a.fin&&a.asistencia&&new Date(a.fecha*60000).getUTCFullYear()===s.year)
 switch(id){
 case 'centro':{
  const caja=grupo()
  tarjeta(caja,t('Disponible','Dispoñible'),value(libre))
  tarjeta(caja,'Comprometido',value(reserva(s)))
  tarjeta(caja,'Participación',participantes+' / '+s.members)
  tarjeta(caja,'Preparativos',s.prepared.length+' / 3')
  h(t('Próximos compromisos','Próximos compromisos'))
  if(!pendientes.length)p(t('Agenda libre. Programa una actividad o encarga material.','Axenda libre. Programa unha actividade ou encarga material.'))
  pendientes.slice(0,3).forEach(mostrar)
  if(s.arrears)row('Atrasos',value(s.arrears))
  row(t('Cuotas · semana 4','Cotas · semana 4'),s.week>4?'✓':value(s.members*s.fee))
  h(t('Objetivos','Obxectivos'))
  row('Semana · actividad',m.citas.some(a=>a.fin&&!a.pedido&&a.fecha>=ahora(s)-s.ciudad.min)?'✓':'Pendiente')
  row(s.year+' · Asamblea',m.acuerdos.some(a=>a.year===s.year&&a.aprobado)?'✓':'Pendiente')
  row('Patrimonio · ≥ 85 %',s.inventory.filter(a=>a.condition>=85).length+' / '+s.inventory.length)
  go('junta');go('instalaciones');go('assets')
  h(t('Relaciones','Relacións'))
  for(const [k,v] of Object.entries(m.relaciones))row(k,v+' / 100')
  p('Cultos, acción social y convivencia influyen según la asistencia.')
  break
 }
 case 'registro':{
  const bus=field(t('Buscar por nombre o número','Buscar por nome ou número'),'','search')
  const filtro=field('Función','*','select',[['*','Todas'],...lista(puestos)])
  const orden=field('Orden','id','select',[['id','Nº'],['nombre','A–Z'],['actos','Participación'],['edad','Edad']])
  const selector=field('Cofrade','','select'),ficha=el(panel,'section',null,'dato37')
  function ver(){
   elegido=Number(selector.value)
   const a=m.socios.find(a=>a.id===elegido)
   ficha.replaceChildren()
   if(!a){el(ficha,'strong','Sin resultados');return}
   el(ficha,'small','#'+a.id+' · '+puestos[a.puesto]+' · '+a.edad+' años · '+a.desde)
   el(ficha,'strong',a.nombre)
   el(ficha,'div',(a.pago===s.year?'Cuota abonada':'Próxima renovación · '+proximaCuota(s,a)+' S4')+' · '+a.actos+' actos · '+a.animo+' %')
   el(ficha,'div','Turno '+(a.turno+1)+' · '+m.citas.filter(c=>c.equipo.includes(a.id)).map(c=>nombre(c)+' '+dia(c.fecha)).join(' · '))
   rol.value=a.puesto
  }
  function filtrar(){
   const q=bus.value.trim().toLowerCase()
   selector.replaceChildren()
   const arr=m.socios.filter(a=>(filtro.value==='*'||a.puesto===+filtro.value)&&(a.nombre.toLowerCase().includes(q)||String(a.id).startsWith(q)))
   if(orden.value!=='id')arr.sort((a,b)=>orden.value==='nombre'?a.nombre.localeCompare(b.nombre):b[orden.value]-a[orden.value])
   for(const a of arr)el(selector,'option','#'+a.id+' · '+a.nombre).value=a.id
   if(arr.some(a=>a.id===elegido))selector.value=elegido
   ver()
  }
  const rol=field('Función',0,'select',lista(puestos))
  bus.oninput=filtro.onchange=orden.onchange=filtrar;selector.onchange=ver;filtrar()
  action('Asignar función',()=>enviar('puesto',{id:elegido,puesto:+rol.value}),'rol37')
  const area=field('Área','Cultos','select',areas.map(a=>[a,a]))
  action('Nombrar responsable',()=>enviar('cargo',{area:area.value,id:elegido}),'cargo37')
  action('Alta · perfil ficticio',()=>{elegido=m.serie+1;enviar('alta')},'alta37',true)
  action('Baja del registro',()=>{if(elegido&&confirm('¿Confirmar baja de #'+elegido+'?'))enviar('baja',{id:elegido})},'baja37')
  go('people');break
 }
 case 'cuentas':{
  const caja=grupo()
  tarjeta(caja,'Ingresos',value(suma(year.filter(a=>a.amount>0))))
  tarjeta(caja,'Gastos',value(-suma(year.filter(a=>a.amount<0))))
  tarjeta(caja,'Saldo',value(saldo));tarjeta(caja,'Tras compromisos',value(libre))
  h('Flujo semanal · '+s.year)
  const serie=Array.from({length:s.week},(_,i)=>suma(year.filter(a=>a.week===i+1)))
  const graf=el(panel,'div',null,'graf37'),max=Math.max(1,...serie.map(Math.abs))
  for(const [i,n] of serie.entries()){
   const b=el(graf,'i',null,n<0?'debe37':'')
   b.style.height=Math.max(2,Math.abs(n)*48/max)+'%';b.title='S'+(i+1)+' · '+value(n)
  }
  row('S'+s.week,value(serie.at(-1)))
  for(const a of s.history.slice(-3))row(a.year+' · cierre',value(a.total))
  go('money')
  const filtro=field('Categoría','*','select',[['*','Todas'],...[...new Set(s.ledger.map(a=>a.category))].map(a=>[a,a])])
  const movimientos=el(panel,'div')
  ;(filtro.onchange=()=>{
   movimientos.replaceChildren()
   for(const a of s.ledger.slice().reverse())if(filtro.value==='*'||a.category===filtro.value){
    const l=el(movimientos,'div',null,'row');el(l,'span',a.year+' · S'+a.week+' · '+a.category);el(l,'b',value(a.amount))
   }
  })()
  break
 }
 case 'pedidos':
  row('Disponible',value(libre))
  p('Talleres ficticios · entrega en sacristía. Se reserva el importe hasta la recepción.')
  for(const b of CATALOG)action(txt(b.name)+' · '+value(b.price)+' · '+(b.id==='robe'?7:2)+' días',()=>enviar('cita',{tipo:b.id}),'encargo-'+b.id)
  go('assets');m.citas.filter(a=>a.pedido).reverse().forEach(mostrar);break
 case 'citas':{
  const tipo=field('Actividad','culto','select',Object.entries(actos).map(([k,a])=>[k,a[0]+' · '+a[1]+' · '+value(a[2])]))
  const fecha=field('Fecha',new Date((ahora(s)+1440)*60000).toISOString().slice(0,10),'date')
  fecha.removeAttribute('min');fecha.step='1'
  const hora=field('Hora',18,'select',Array.from({length:14},(_,i)=>[8+i,(8+i)+':00']))
  action('Convocar y reservar',()=>enviar('cita',{tipo:tipo.value,fecha:fecha.valueAsNumber/60000+60*hora.value}),'conv37',true)
  go('agenda')
  const ventana=field('Vista','7','select',[[1,'24 h'],[7,'7 días'],[30,'30 días'],[365,'365 días'],[0,'Historial']])
  const tipoVista=field('Clase','*','select',[['*','Todas'],['pedido','Encargos'],...Object.entries(actos).map(([k,a])=>[k,a[0]])])
  const inicio=el(panel,'hr')
  ;(ventana.onchange=tipoVista.onchange=()=>{
   while(inicio.nextSibling)inicio.nextSibling.remove()
   const arr=(+ventana.value?pendientes.filter(a=>a.fecha<=ahora(s)+1440*ventana.value):m.citas.filter(a=>a.fin).reverse()).filter(a=>tipoVista.value==='*'||tipoVista.value===(a.pedido?'pedido':a.tipo))
   if(!arr.length)p('Sin actividades en este intervalo.')
   arr.forEach(mostrar)
  })();break
 }
 case 'asamblea':
  row('Cuentas · '+s.year,value(saldo))
  row('Presupuesto',value(Object.values(s.budget).reduce((a,b)=>a+b,0)))
  p('Regla simulada · mayoría simple anual. El voto depende del ánimo, la participación y la cobertura del presupuesto. Aprobación +2, rechazo −3 de satisfacción.')
  if(!m.acuerdos.some(a=>a.year===s.year))action('Presentar cuentas y votar',()=>enviar('asamblea'),'votar37',true)
  for(const a of m.acuerdos.slice().reverse())row(a.year+' · '+a.votos+' / '+a.censo,(a.aprobado?'✓ ':'✕ ')+value(a.total))
  go('money');go('junta');go('actas')
  h('Responsables')
  for(const a of areas)row(a,m.socios.find(b=>b.id===m.responsables[a])?.nombre||'Presidencia')
  go('registro');break
 case 'plan':{
  p('Plan de salida · simulación. La planificación no inicia el desfile.')
  const trono=field('Trono',plan?.trono||'trono-ecce','select',s.inventory.filter(a=>a.id.startsWith('trono-')).map(a=>[a.id,a.name]))
  const numero=field('Portadores',plan?.equipo.length||24),hora=field('Hora de salida',plan?.hora??22)
  action('Reservar turno',()=>enviar('plan',{trono:trono.value,numero:+numero.value,hora:+hora.value}),'plan37',true)
  if(plan)row(plan.year+' · '+plan.hora+':00',plan.equipo.filter(id=>m.socios.some(a=>a.id===id&&a.puesto===1)).length+' / '+plan.equipo.length)
  row('Ensayos realizados',ensayos.length)
  for(const [n,v] of insumos)row(n,v)
  go('registro');go('pedidos');go('citas');go('agenda');break
 }
 case 'avisos':{
  action('Marcar como leídas',()=>enviar('leer'),'leer37')
  const filtro=field('Categoría','*','select',[['*','Todas'],...[...new Set(m.avisos.map(a=>a.tipo))].map(k=>[k,k])])
  const avisos=el(panel,'section')
  ;(filtro.onchange=()=>{
   avisos.replaceChildren()
   for(const a of m.avisos)if(filtro.value==='*'||a.tipo===filtro.value)tarjeta(avisos,(a.leido?'✓ ':'● ')+dia(a.fecha)+' · '+a.tipo,a.texto)
   if(!avisos.children.length)el(avisos,'p','Sin novedades.')
  })();break
 }
 }
 el(panel,'p','Simulación · perfiles, normas y cuentas ficticios.','nota37')
}

