import {vinculo} from './relaciones3611.mjs'
// La ficha se alimenta de las mismas entidades que recorre la cámara.
const glosario={
 jubilación:'xubilación',encuentro:'encontro',camino:'camiño',cortejo:'cortexo',estudios:'estudos',
 transporte:'transporte',hostelería:'hostalaría',terraza:'terraza',conduciendo:'conducindo',
 esperando:'agardando',estacionar:'estacionar',saliendo:'saíndo',aparcando:'aparcando',detenido:'detido',
 servicio:'servizo',urgente:'urxente',incorporación:'incorporación',maniobra:'manobra',esperar:'agardar',
 al:'ao',dejar:'deixar',paso:'paso',fuera:'fóra',del:'do',coche:'coche',
 niño:'neno',niña:'nena',adulto:'adulto',mayor:'maior',jubilado:'xubilado',jubilada:'xubilada',
 vecino:'veciño',vecina:'veciña',deportista:'deportista',estudiante:'estudante',escolar:'escolar',
 comercio:'comercio',trabajo:'traballo',regreso:'volta',compras:'compras',descanso:'descanso',
 carrera:'carreira',paseo:'paseo',casa:'casa',domicilio:'domicilio',reunión:'reunión',
 corriendo:'correndo',caminando:'camiñando',visita:'visita',conversando:'conversando',
 'a pie':'a pé','A pie':'A pé',capilla:'capela',cap:'Capela',sm:'Santa María',sf:'San Francisco',
 'Capilla de la Misericordia':'Capela da Misericordia',mercado:'mercado',plaza:'praza',entrada:'entrada',
 salida:'saída',espera:'agarda',puente:'ponte',aparcado:'estacionado',marcha:'marcha',
 peatón:'peón',bomberos:'bombeiros',reparto:'repartición',mantenimiento:'mantemento',tráfico:'tráfico',
 'de paso':'de paso',cola:'cola',conductor:'condutor',recados:'recados',hogar:'fogar'
}
export function traducir35(t,v){
 const s=String(v??'—')
 return t(s,glosario[s]||s.replace(/[\p{L}]+/gu,w=>glosario[w.toLowerCase()]||w))
}
export function perfil35(n,t){
 const trad=v=>traducir35(t,v)
 if(n.a)return {
  nombre:n.nombre||trad(n.rol),id:'N'+n.id,
  datos:[[t('Edad','Idade'),n.edad],[t('Ocupación','Ocupación'),trad(n.ocupacion)],
   [t('Actividad','Actividade'),n.social?'Conversando':trad(n.plan)],
   ['Destino',trad(n.destino)],['Transporte',trad(n.medio||'a pie')],['Estado',trad(n.estado)],
   [t('Después','Despois'),trad(n.proxima)],
   ...(n.necesidades?[
    ['Carácter',n.rasgo+' · '+n.preferencia],['Ánimo',n.animo],
    ['Hogar',n.hogar+' · '+n.familia],['Energía',Math.round(n.necesidades.Energía)+' / 100'],
    ...(n.ia?[[t('Motivo','Motivo'),n.ia.motivo],[t('Disponible','Dispoñible'),(n.ia.saldo/100).toFixed(2).replace('.',',')+' €'],[t('Compañía','Compaña'),n.interlocutor?'N'+n.interlocutor:'—']]:[]),
    ['Relaciones',Object.keys(n.relaciones).length],['Último recuerdo',n.historial.at(-1)?.[1]||'—']
   ]:[])]}
 return {nombre:trad(n.tipo),id:'V'+n.id,datos:[
  ['Estado',trad(n.estado)],['Destino',trad(n.destino)],[t('Velocidad','Velocidade'),(n.v*3.6).toFixed(1)+' km/h'],
  [t('Viaje','Viaxe'),trad(n.viaje)],[t('Estacionamiento','Estacionamento'),n.plaza?.id??n.plaza??'—'],
  [t('Circulación','Circulación'),trad(n.motivo)],[t('Después','Despois'),trad(n.siguiente)]]}
}
export function observatorio({t,goal,wake,contacto,soltar,trafico,gente,config}){
 const box=document.createElement('section')
 box.id='observatorio35';box.hidden=true
 const info=document.createElement('button'),fin=document.createElement('button')
 info.dataset.id='ver35';fin.dataset.id='soltar35'
 fin.textContent='×';fin.setAttribute('aria-label',t('Dejar de seguir','Deixar de seguir'))
 box.append(info,fin);document.querySelector('#play').append(box)
 let sujeto,proximo=0,seleccion
 const mostrar=n=>{seleccion=n;contacto(n.a?'persona':'vehiculo',n)}
 info.onclick=()=>mostrar(sujeto)
 function parar(){sujeto=null;box.hidden=true}
 fin.onclick=parar
 function enfocar(n){
  soltar();sujeto=n;box.hidden=false
  Object.assign(goal,{elev:.85,v:n.a?8.7:14,a:-.49});proximo=0
  actualizar(performance.now());wake()
 }
 function actualizar(ahora){
  if(sujeto){
   const p=sujeto.a?.punto||sujeto.p
   if(!p||(!sujeto.a&&!trafico.autos.includes(sujeto)&&!trafico.parking?.lista.includes(sujeto)))parar()
   else Object.assign(goal,{x:p.x,y:p.y+.92,z:p.z})
  }
  if(ahora<proximo)return
  proximo=ahora+180
  if(sujeto){
   const f=perfil35(sujeto,t)
   info.textContent=f.nombre+'  ·  '+(sujeto.a?traducir35(t,sujeto.social?'conversando':sujeto.estado):f.datos[2][1])
  }
  const link=document.querySelector('[data-id="seguir35"]')
  if(seleccion&&link){
   const f=perfil35(seleccion,t)
   document.querySelectorAll('[data-dato35]').forEach((el,i)=>{el.textContent=f.datos[i][1]})
   if(!seleccion.a&&!trafico.autos.includes(seleccion)){link.disabled=true;link.textContent=t('Ha salido del mapa','Saíu do mapa')}
  }
 }
 function ficha(n,{h,row,action,close}){
  seleccion=n
  const f=perfil35(n,t)
  h(f.nombre+' · '+f.id)
  for(const [k,v] of f.datos)row(k,v).dataset.dato35=''
  if(n.necesidades){
   const b=gente.gente[n.pareja-1]
   if(b)row(vinculo(n,b),b.nombre)
   for(const id of Object.keys(n.relaciones).slice(-3)){
    const persona=gente.gente[id-1]
    row(persona?vinculo(n,persona):'Presidencia', (persona?.nombre??'Tú')+' · '+n.relaciones[id].valor)
   }
  }
  action(t('Seguir con la cámara','Seguir coa cámara'),()=>{close();enfocar(n)},'seguir35',true)
 }
 function panel({h,row,action,field,p}){
  const calle=gente.gente.filter(n=>!n.dentro)
  h(t('En la calle','Na rúa'))
  row(t('Peatones · residentes','Peóns · residentes'),calle.length+' / '+gente.gente.length)
  const d=gente.datos()
  row(t('En casa','Na casa'),d.enCasa)
  row(t('Conversaciones iniciadas','Conversas iniciadas'),d.conversaciones)
  row(t('Vehículos en marcha','Vehículos en marcha'),trafico.autos.filter(a=>a.v>.05).length)
  row(t('En espera más de 3 s','En espera máis de 3 s'),d.bloqueados)
  row(t('Salidas del mapa','Saídas do mapa'),trafico.salidas)
  p(t('Toca una persona o un vehículo en el mapa, o elige aquí a quién seguir.','Toca unha persoa ou un vehículo no mapa, ou escolle aquí a quen seguir.'))
  function selector(label,lista,id){
   if(!lista.length)return
   const sel=field(label,'','select',[['',t('Elegir…','Escoller…')],...lista.map((n,i)=>{
    const f=perfil35(n,t)
    return [i,f.id+' · '+f.nombre+' · '+traducir35(t,n.a?(n.social?'conversando':n.plan):n.destino)]
   })])
   sel.dataset.id=id
   sel.onchange=()=>{if(sel.value!=='')mostrar(lista[+sel.value])}
  }
  selector(t('Ciudadanos','Cidadáns'),[...calle,...gente.gente.filter(n=>n.dentro)],'vecino35')
  selector(t('Vehículos','Vehículos'),[...trafico.autos],'auto35')
  const casos=[
   ['charla',t('Conversación','Conversa'),calle.find(n=>n.social)],
   ['familia','Familia',calle.find(n=>n.edad<13&&n.grupo)],
   ['deporte','Footing',calle.find(n=>n.corre)],
   ['asiento',t('Descanso','Descanso'),calle.find(n=>n.sentado!=null&&n.sentado!==false)],
   ['bici',t('Dos ruedas','Dúas rodas'),trafico.autos.find(a=>/moto|bicicleta/.test(a.tipo))],
   ['urgencia',t('Emergencias','Emerxencias'),trafico.autos.find(a=>a.urgente)],
   ['plaza',t('Aparcamiento','Aparcadoiro'),trafico.autos.find(a=>a.i===2)]]
  for(const [id,nombre,n] of casos)if(n)action(nombre+'  ›  '+perfil35(n,t).nombre,()=>mostrar(n),'caso-'+id)
 }
 return {parar,actualizar,mostrar,ficha,panel,enfocar,destruir:()=>box.remove(),get sigue(){return sujeto?.id}}
}
