// Paneles de la vida del protagonista. Todos leen los datos de la partida; ninguno guarda estado propio aparte de la pestaña abierta.
import {h,pon,boton,cara,barra,euros} from './dom50.js'
import {ico,ICONO_COSA,ICONO_LUGAR} from './iconos50.js'
import {SITIOS,tareas} from './tareas50.mjs'
import {claves} from '../necesidades3611.mjs'
import {consumo} from '../mundo393/vida.mjs'
import {precios,oferta,caja} from '../mundo393/negocios.mjs'
import {empadronar,editar as editarFamiliar,rutina,PARENTESCOS,CUARTOS} from '../salto/interior/familia45.mjs'
import {formato,etapas,tareas as actosPublicos} from '../ciudad34.mjs'
import {ahora as minutoReal,reserva,actos} from '../hermandad37.mjs'
import {balance} from '../engine.mjs'
import {events} from '../simulation.mjs'
import {estancia} from '../hogar3611.js'
const GLN={Saciedad:'Saciedade',Energía:'Enerxía',Higiene:'Hixiene',Diversión:'Diversión',Social:'Social',Comodidad:'Comodidade',Hidratación:'Hidratación'}
const tono=v=>v<27?'mal':v<59?'flojo':'bien'
const dura=m=>m>=60?(m/60).toFixed(m%60?1:0).replace('.',',')+' h':m+' min'
const sin=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export function crearPaneles({raiz,t,A,ops,ctx,game,encola,cola,menu,aspecto,alCambiar}){
 const caja50=h('aside',{class:'panel50',role:'region',hidden:true});raiz.append(caja50)
 let activo='',dato=null,cuerpo=null,pest={},vivos=[],alSalir=null,sello=''
 const V=()=>game.vida,u=()=>A.u(),m=()=>A.m(),G=()=>V().contexto.gente
 const estado=ctx.estado
 const seccion=(tit,...x)=>h('section',{class:'sec50'},tit&&h('h3',{},tit),...x)
 const nada=(x,...b)=>h('div',{class:'nada50'},h('p',{},x),...b)
 const vivo=(e,f)=>{vivos.push([e,f]);pon(e,f());return e}
 const fila=(a,b,c='')=>h('div',{class:'fila50 '+c},h('span',{},a),h('b',{},b))
 const renueva=()=>activo&&abrir(activo,dato,true)
 // Tarjeta de persona: pulsarla abre el mismo menú que tocarla en la calle
 function tarjeta(n,{sub,valor,img}={}){
  const e=h('button',{type:'button',class:'persona50'},cara({nombre:n.nombre,id:n.id,img:img??(f=>ctx.fotoDe(n,f))}),h('span',{class:'quien50'},h('b',{},n.nombre),h('small',{},sub)),valor!=null&&barra(valor,{min:-60,max:100,tono:valor<0?'mal':valor>=32?'bien':'calma'}))
  e.onclick=ev=>{const r=e.getBoundingClientRect();menu({x:r.left-8,y:r.top+30},ops.persona(n))};return e
 }
 const PANEL={
  perfil:{icono:'persona',titulo:()=>t('Mi perfil','O meu perfil'),pestanas:()=>[['yo',t('Sobre mí','Sobre min')],['animo',t('Bienestar','Benestar')],['saber',t('Habilidades','Habilidades')],['diario',t('Diario','Diario')]],
   pinta(c,p){
    const w=u(),P=estado().presidente
    if(p==='yo'){
     const foto=cara({nombre:w.nombre,img:ctx.fotoMia()},'enorme')
     c.append(h('div',{class:'hero50'},foto,h('div',{},h('h3',{},w.nombre),h('p',{},t('Preside la Cofradía de la Misericordia','Preside a Confraría da Misericordia')),vivo(h('p',{class:'suave50'}),()=>w.animo+', '+A.ahora().nombre.toLowerCase()))))
     const nom=h('input',{type:'text',value:P.nombre||'',maxLength:32,placeholder:'Presidente',data:{id:'nombre33'}}),edad=h('input',{type:'number',value:String(P.edad),min:'18',max:'100',step:'1',inputmode:'numeric'})
     const sel=(op,v,fn)=>{const s=h('select',{},op.map(([k,n])=>h('option',{value:k},n)));s.value=v;s.onchange=()=>{fn(s.value);ctx.persistir()};return s}
     c.append(h('div',{class:'campos50'},h('label',{},t('Nombre','Nome'),nom),h('label',{},t('Edad','Idade'),edad),
      h('label',{},t('Carácter','Carácter'),sel([['Sociable',t('Sociable','Sociable')],['Deportista',t('Deportista','Deportista')],['Reservado',t('Reservado','Reservado')]],w.rasgo,v=>w.rasgo=v)),
      h('label',{},t('Afición','Afección'),sel([['paseo',t('Pasear','Pasear')],['deporte',t('Ejercicio','Exercicio')],['culto',t('Culto','Culto')],['comer',t('Cocina','Cociña')],['charla',t('Charlar','Parolar')]],String(w.preferencia).toLowerCase(),v=>w.preferencia=v))),
      h('p',{class:'suave50'},t('El protagonista no envejece: la edad solo cambia si la editas tú.','O protagonista non envellece: a idade só cambia se a editas ti.')),
      h('div',{class:'botones50'},boton(t('Guardar','Gardar'),'guardar',()=>{ctx.editar(nom.value.trim(),Number(edad.value));renueva()},{id:'perfil33',clase:'cta'}),boton(t('Cambiar de aspecto','Cambiar de aspecto'),'ropa',aspecto,{id:'aspecto50'})))
    }else if(p==='animo'){
     c.append(h('p',{class:'suave50'},t('El bienestar solo cambia el ánimo. Atenderlo es voluntario: no hay castigos.','O benestar só cambia o ánimo. Atendelo é voluntario: non hai castigos.')))
     const g=h('div',{class:'bienestar50'})
     for(const k of [...claves,'Hidratación']){
      const val=()=>Math.round(k==='Hidratación'?m().agua:w.necesidades[k]),b=barra(val(),{tono:tono(val())}),n=h('b')
      vivos.push([n,()=>{const v=val();b.pon(v);b.className='barra50 '+tono(v);return v}]);pon(n,val());g.append(h('div',{},h('span',{},t(k,GLN[k])),n,b))}
     c.append(g,h('div',{class:'botones50'},boton(t('Elegir una actividad','Escoller unha actividade'),'tareas',()=>abrir('actividades'))))
    }else if(p==='saber'){
     const H=Object.entries(w.habilidades),max=Math.max(100,...H.map(([,v])=>v))
     const de={Atletismo:t('Caminar, correr y hacer ejercicio','Camiñar, correr e facer exercicio'),Cocina:t('Cocinar y comer en casa','Cociñar e comer na casa'),Oratoria:t('Conversar y asistir a talleres','Conversar e asistir a obradoiros'),Organización:t('Trabajar, comprar y participar en actos','Traballar, mercar e participar en actos')}
     c.append(...H.map(([k,v])=>h('div',{class:'saber50'},h('div',{},h('b',{},k),h('span',{},Math.floor(v)+' '+t('puntos','puntos'))),barra(v,{max}),h('small',{},de[k]??''))))
    }else c.append(w.historial.length?h('ol',{class:'diario50'},[...w.historial].reverse().map(([min,x])=>h('li',{},x))):nada(t('Aquí aparecerá lo que vayas haciendo.','Aquí aparecerá o que vaias facendo.')))
   }},
  familia:{icono:'familia',titulo:()=>t('Familia','Familia'),pinta(c){
    const w=u(),casa=G().viviendas.find(v=>v.id===w.hogar)
    if(!w.familia45?.miembros.length&&G().gente.length>=30)empadronar(G().gente,w,casa,(w.nombre||'').split(' ').slice(1).join(' ')),ctx.persistir()
    const F=w.familia45?.miembros??[];if(!F.length)return c.append(nada(t('Tu familia llegará a casa en cuanto Viveiro tenga más vecinos.','A túa familia chegará á casa en canto Viveiro teña máis veciños.')))
    for(const f of F){
     const n=G().gente.find(n=>n.id===f.n);if(!n)continue
     const haz=()=>{const j=A.reloj();return n.dentro==='casa'&&n.hogar===w.hogar?t('En casa','Na casa')+': '+rutina(f.par,j.hora,Math.floor(+j.fecha/864e5),j.festivo).n.toLowerCase():ops.donde(n)}
     const sub=h('small');vivo(sub,()=>PARENTESCOS[f.par]+', '+f.edad+' '+t('años','anos')+'. '+haz())
     const foto=cara({nombre:f.nombre,id:f.n,img:ctx.retratos.familiar(f,s=>foto.pinta(s))},'media')
     const b=h('button',{type:'button',class:'persona50 alta'},foto,h('span',{class:'quien50'},h('b',{},f.nombre),sub),barra(w.relaciones[f.n]?.valor??0,{min:-60,tono:'bien'}))
     b.onclick=()=>{const r=b.getBoundingClientRect(),o=ops.persona(n);o.retrato.img=ctx.retratos.familiar(f);o.opciones.push({texto:t('Editar sus datos','Editar os seus datos'),icono:'editar',fn:()=>abrir('familiar',f)});menu({x:r.left-8,y:r.top+30},o)};c.append(b)
    }
    c.append(h('p',{class:'suave50'},t('Viven contigo y siguen su propia rutina: trabajan, estudian y vuelven a comer. Personajes ficticios.','Viven contigo e seguen a súa propia rutina: traballan, estudan e volven xantar. Personaxes ficticios.')),h('div',{class:'botones50'},boton(t('Ver la vivienda','Ver a vivenda'),'casa',()=>abrir('vivienda'))))
   }},
  familiar:{icono:'familia',titulo:()=>dato.nombre,vuelve:'familia',pinta(c){
    const f=dato,nom=h('input',{type:'text',value:f.nombre,maxLength:48}),ed=h('input',{type:'number',value:String(f.edad),min:'3',max:'95'}),par=h('select',{},Object.entries(PARENTESCOS).map(([k,n])=>h('option',{value:k},n)));par.value=f.par
    c.append(h('div',{class:'campos50'},h('label',{},t('Nombre','Nome'),nom),h('label',{},t('Edad','Idade'),ed),h('label',{},t('Parentesco','Parentesco'),par)),h('p',{class:'suave50'},t('Duerme en: ','Durme en: ')+(CUARTOS[f.par]??'').toLowerCase()+'. '+t('La ropa y el rostro se cambian hablando con cada uno en casa.','A roupa e o rostro cámbianse falando con cada un na casa.')),
     h('div',{class:'botones50'},boton(t('Guardar','Gardar'),'guardar',()=>{if(!nom.value.trim())return ctx.noticia(t('Escribe un nombre','Escribe un nome'),'error');editarFamiliar(G().gente,u(),f.n,{nombre:nom.value.trim(),edad:ed.value,par:par.value});ctx.persistir();ctx.noticia(t('Datos guardados','Datos gardados'));abrir('familia')},{clase:'cta'})))
   }},
  relaciones:{icono:'relaciones',titulo:()=>t('Relaciones','Relacións'),pestanas:()=>[['todos',t('Conocidos','Coñecidos')],['cerca',t('Cerca ahora','Preto agora')]],pinta(c,p){
    const w=u()
    if(p==='cerca'){
     const pos=A.pos(),L=(A.pie()&&game.tercera.mundo.dentro?game.tercera.mundo.dentro.presentes?.()??[]:V().cercanos(pos,45).map(([n])=>n)).filter(n=>!n.conductor).slice(0,14)
     if(!L.length)return c.append(nada(t('No hay nadie a menos de 45 metros.','Non hai ninguén a menos de 45 metros.'),boton(t('Ir a la Praza Maior','Ir á Praza Maior'),'andar',()=>encola({t:'ir',l:'plaza',r:'Praza Maior'}))))
     return c.append(...L.map(n=>tarjeta(n,{sub:ops.relacion(n)+', '+ops.metros(A.distancia(n.a.punto))+'. '+ops.donde(n)})))
    }
    const ids=Object.keys(w.relaciones).map(Number),L=ids.map(id=>G().gente.find(n=>n.id===id)).filter(Boolean).sort((a,b)=>w.relaciones[b.id].valor-w.relaciones[a.id].valor)
    if(!L.length)return c.append(nada(t('Todavía no conoces a nadie. Toca a cualquier persona en la calle para saludarla.','Aínda non coñeces a ninguén. Toca a calquera persoa na rúa para saudala.'),boton(t('Ver quién está cerca','Ver quen está preto'),'buscar',()=>{pest.relaciones='cerca';renueva()})))
    const q=h('input',{type:'search',placeholder:t('Buscar por nombre','Buscar por nome'),'aria-label':t('Buscar por nombre','Buscar por nome')}),lis=h('div'),pinta=()=>{const x=sin(q.value),R=L.filter(n=>sin(n.nombre).includes(x));lis.replaceChildren(...R.slice(0,60).map(n=>tarjeta(n,{sub:ops.relacion(n)+'. '+ops.donde(n),valor:w.relaciones[n.id].valor})));if(!R.length)lis.append(nada(t('Nadie con ese nombre.','Ninguén con ese nome.')))};q.oninput=pinta;pinta()
    if(L.length>6)c.append(q);c.append(lis)
   }},
  inventario:{icono:'mochila',titulo:()=>t('Inventario','Inventario'),pinta(c){
    const w=u(),B=m().bolsa,L=Object.entries(B).filter(([,n])=>n>0);if(w.bolsa)L.push(['Ración',w.bolsa])
    const det=h('div',{class:'detalle50'}),reja=h('div',{class:'reja50'})
    const efecto=id=>id==='Ración'?'+37 '+t('Saciedad','Saciedade').toLowerCase():consumo[id]?[...Object.entries(consumo[id][0]).map(([k,v])=>'+'+v+' '+t(k,GLN[k]).toLowerCase()),consumo[id][1]&&'+'+consumo[id][1]+' '+t('hidratación','hidratación')].filter(Boolean).join(', '):t('Para reciclar: déjalos en una papelera de la calle.','Para reciclar: déixaos nunha papeleira da rúa.')
    const elige=(b,id,n)=>{reja.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const usa=id==='Ración'||!!consumo[id];det.replaceChildren(h('div',{},h('b',{},id),h('small',{},efecto(id))),usa&&boton(['Agua','Café'].includes(id)?t('Beber','Beber'):['Jabón','Revista'].includes(id)?t('Usar','Usar'):t('Comer','Comer'),ICONO_COSA[id],()=>{id==='Ración'?encola({t:'tarea',a:'merienda',r:t('Comer una ración','Comer unha ración')}):ctx.usar(id);renueva()},{clase:'cta',id:'usar50'})||'')}
    for(const [id,n] of L){const b=h('button',{type:'button',class:'hueco50','aria-pressed':'false'},ico(ICONO_COSA[id]??'paquete'),h('span',{},id),h('b',{},n));b.onclick=()=>elige(b,id,n);reja.append(b)}
    for(let i=L.length;i<8;i++)reja.append(h('span',{class:'hueco50 vacio','aria-hidden':'true'}))
    c.append(h('h3',{},t('Mochila','Mochila')),reja,det);if(L.length)reja.querySelector('button').click();else det.append(h('p',{class:'suave50'},t('La mochila está vacía. En los comercios puedes comprar comida y bebida.','A mochila está baleira. Nos comercios podes mercar comida e bebida.')))
    const casa=A.mundo.enCasa()&&w.enCasa
    c.append(seccion(t('Despensa de casa','Despensa da casa'),fila(t('Raciones guardadas','Racións gardadas'),w.provisiones),h('div',{class:'botones50'},boton(w.bolsa?t('Guardar la compra','Gardar a compra'):t('Coger una ración','Coller unha ración'),'bolsa',()=>{const e=V().personal.hacer('guardar');if(e)ctx.noticia(e,'error');renueva()},{no:casa?w.bolsa||w.provisiones?null:t('La despensa está vacía','A despensa está baleira'):t('Cuando estés en casa','Cando esteas na casa')}),boton(t('Comprar provisiones','Mercar provisións'),'andar',()=>encola({t:'tarea',a:'compra',r:t('Comprar en el mercado','Mercar no mercado')}),{no:A.mundo.cerrado('mercado')||null}))))
   }},
  vivienda:{icono:'casa',titulo:()=>t('Vivienda','Vivenda'),pinta(c){
    const w=u(),dentro=A.mundo.enCasa(),l=A.lugar('casa')
    c.append(h('div',{class:'hero50 casa50'},h('span',{class:'sello50'},ico('casa')),h('div',{},h('h3',{},t('Casa de la Misericordia','Casa da Misericordia')),h('p',{},t('Junto a la capilla, en A Misericordia','Xunto á capela, na Misericordia')),h('p',{class:'suave50'},dentro?t('Estás en casa','Estás na casa'):t('A ','A ')+ops.metros(A.distancia(l))+t(' de aquí',' de aquí')))))
    if(w.enCasa&&!A.pie()){const host=h('div',{class:'estancia50'});c.append(host);try{alSalir=estancia(host,id=>{if(id==='guardar'){const e=V().personal.hacer(id);if(e)ctx.noticia(e,'error');renueva()}else if(SITIOS[id])encola({t:'tarea',a:id,r:t(tareas[id][0],SITIOS[id].gl)})});host.append(h('small',{},t('Toca un mueble para usarlo','Toca un moble para usalo')))}catch{host.remove()}}
    const sinDesp=w.provisiones?null:t('La despensa está vacía','A despensa está baleira')
    c.append(h('div',{class:'rapidas50'},[['descanso','silla'],['comer','comer',sinDesp],['dormir','cama'],['aseo','agua']].map(([a,i,no])=>boton(t(tareas[a][0],SITIOS[a].gl),i,()=>encola({t:'tarea',a,r:t(tareas[a][0],SITIOS[a].gl)}),{no,id:'casa-'+a}))))
    const F=w.familia45?.miembros??[],casa=G().gente.filter(n=>n.dentro==='casa'&&n.hogar===w.hogar),vis=G().gente.filter(n=>n.dentro==='visita'&&n.acceso===w.hogar)
    c.append(seccion(t('Quién está','Quen está'),casa.length||vis.length?h('div',{class:'quienes50'},[...casa,...vis].map(n=>{const f=F.find(f=>f.n===n.id);return h('span',{},cara({nombre:n.nombre,id:n.id,img:f?(l=>ctx.retratos.familiar(f,l)):null}),n.nombre.split(' ')[0]+(vis.includes(n)?' ('+t('de visita','de visita')+')':''))})):h('p',{class:'suave50'},t('No hay nadie más en casa ahora.','Non hai ninguén máis na casa agora.'))),
     seccion(t('Despensa','Despensa'),fila(t('Raciones','Racións'),w.provisiones)),
     h('div',{class:'botones50'},dentro?boton(t('Salir a la calle','Saír á rúa'),'salir',()=>{A.pie()?A.mundo.salir():V().personal.puerta(false);cerrar()}):boton(t('Entrar en casa','Entrar na casa'),'entrar',()=>encola({t:'entrar',l:l.id,r:t('Entrar en casa','Entrar na casa')}),{clase:'cta'}),!A.pie()&&boton(t('Ver en el mapa','Ver no mapa'),'centrar',()=>{cerrar();ops.localiza(l.x,l.z)}),boton(t('Familia','Familia'),'familia',()=>abrir('familia'))))
   }},
  economia:{icono:'cartera',titulo:()=>t('Trabajo y economía','Traballo e economía'),pestanas:()=>[['mio',t('Mi dinero','O meu diñeiro')],['empleo',t('Trabajo','Traballo')],['cofradia',t('Cofradía','Confraría')]],pinta(c,p){
    const s=estado()
    if(p==='mio'){
     c.append(h('div',{class:'cifra50'},h('small',{},t('Disponible','Dispoñible')),vivo(h('strong'),()=>euros(m().dinero))))
     const L=Object.entries(m().locales).filter(([,a])=>a.ventas>0).sort((a,b)=>b[1].ventas-a[1].ventas).slice(0,6)
     c.append(seccion(t('Lo que has gastado','O que gastaches'),L.length?L.map(([id,a])=>fila(A.lugar(id)?.nombre??t('Comercio','Comercio'),euros(a.ventas))):h('p',{class:'suave50'},t('Todavía no has comprado nada en los comercios.','Aínda non mercaches nada nos comercios.'))),
      seccion(t('Precios de referencia','Prezos de referencia'),h('div',{class:'dos50'},Object.entries(precios).map(([k,v])=>fila(k,euros(v))))),
      h('p',{class:'suave50'},t('Tu dinero y la tesorería de la Cofradía son cuentas separadas.','O teu diñeiro e a tesouraría da Confraría son contas separadas.')))
    }else if(p==='empleo'){
     c.append(h('p',{},t('Un turno dura 30 minutos y paga 14,50 €. Irás andando hasta el local y trabajarás en el mostrador.','Unha quenda dura 30 minutos e paga 14,50 €. Irás andando ata o local e traballarás no mostrador.')))
     const L=A.lugares().filter(l=>oferta[l.uso]).map(l=>({l,d:A.distancia(l),c:A.cerrado(l)})).sort((a,b)=>!!a.c-!!b.c||a.d-b.d).slice(0,8)
     for(const {l,d,c:x} of L)c.append(h('div',{class:'oferta50'+(x?' no':'')},ico(ICONO_LUGAR[l.uso]),h('span',{class:'quien50'},h('b',{},l.nombre),h('small',{},x||ops.metros(d))),boton(t('Trabajar','Traballar'),null,()=>encola({t:'entrar',l:l.id,luego:'trabajar',r:t('Turno en ','Quenda en ')+l.nombre}),{no:x?' ':null})))
    }else{
     const libre=balance(s)-reserva(s),Y=s.ledger.filter(a=>a.year===s.year&&a.category!=='opening'),sum=f=>Y.filter(f).reduce((n,a)=>n+a.amount,0)
     c.append(h('div',{class:'cifra50 granate'},h('small',{},t('Caja de la Cofradía','Caixa da Confraría')),h('strong',{},ctx.value(balance(s)))),fila(t('Comprometido','Comprometido'),ctx.value(reserva(s))),fila(t('Libre para gastar','Libre para gastar'),ctx.value(libre)),fila(t('Ingresos de ','Ingresos de ')+s.year,ctx.value(sum(a=>a.amount>0))),fila(t('Gastos de ','Gastos de ')+s.year,ctx.value(-sum(a=>a.amount<0))),s.arrears>0&&fila(t('Pagos pendientes','Pagamentos pendentes'),ctx.value(s.arrears),'mal'),
      h('div',{class:'botones50'},boton(t('Abrir la tesorería','Abrir a tesouraría'),'dinero',()=>ctx.gestion('money'),{clase:'cta granate'}),boton(t('Informe económico','Informe económico'),'acta',()=>ctx.gestion('cuentas'))))
    }
   }},
  agenda:{icono:'agenda',titulo:()=>t('Agenda','Axenda'),pestanas:()=>[['hoy',t('Hoy','Hoxe')],['cofradia',t('Cofradía','Confraría')],['notas',t('Recordatorios','Recordatorios')]],pinta(c,p){
    const s=estado(),j=A.reloj(),t0=minutoReal(s),hoy0=t0-j.min
    if(p==='hoy'){
     const ev=V().ui.datos().evento,L=(j.conjunta?[{min:j.agenda[0].inicio,n:t('Encuentro de cofradías','Encontro de confrarías'),d:'Praza Maior. '+t('Participan ','Participan ')+j.agenda.length,l:'plaza',on:j.agenda[0].activa,fin:j.min>=j.agenda[0].inicio+60}]:j.agenda.map(a=>({min:a.inicio,n:a.nombre,d:t(...actosPublicos[a.tarea])+', '+(A.lugar(a.sitio)?.nombre??a.sitio),l:a.sitio,on:a.activa,fin:j.min>=a.inicio+60})))
     if(j.cita!==null)L.push({min:j.cita%1440,n:t('Ensayo del Rosario','Ensaio do Rosario'),d:ev?.activa?t(...etapas[ev.etapa]):'Santa María, Praza Maior',rosario:true,on:!!ev?.activa,fin:!!ev&&!ev.activa})
     for(const a of s.hermandad.citas)if(!a.fin&&a.fecha>=hoy0&&a.fecha<hoy0+1440)L.push({min:a.fecha-hoy0,n:actos[a.tipo]?.[0]??t('Encargo','Encarga'),d:a.lugar+', '+t('de tu Cofradía','da túa Confraría'),propia:true})
     L.sort((a,b)=>a.min-b.min)
     const ol=h('ol',{class:'hoy50'});let puesto=false
     for(const a of L){if(!puesto&&a.min>j.min){puesto=true;ol.append(h('li',{class:'ahora'},h('time',{},formato(j.min)),h('span',{},t('Ahora','Agora'))))}
      ol.append(h('li',{class:(a.on?'on ':'')+(a.fin?'fin ':'')+(a.propia?'propia':'')},h('time',{},formato(a.min)),h('span',{class:'quien50'},h('b',{},a.n),h('small',{},a.d)),a.rosario?boton(t('Ver','Ver'),null,()=>{cerrar();ctx.gestion('cofradias')}):a.l&&!a.fin&&boton(t('Ir','Ir'),null,()=>encola({t:'ir',l:a.l,r:A.lugar(a.l)?.nombre??a.n}))))}
     if(!puesto)ol.append(h('li',{class:'ahora'},h('time',{},formato(j.min)),h('span',{},t('Ahora','Agora'))))
     c.append(ol)
    }else if(p==='cofradia'){
     const E=events(s.year).filter(e=>e.week>=s.week),C=s.hermandad.citas.filter(a=>!a.fin).sort((a,b)=>a.fecha-b.fecha)
     c.append(fila(t('Semana','Semana'),s.week+' / 52'),seccion(t('Actos del año','Actos do ano'),E.length?E.map(e=>h('div',{class:'oferta50'},ico('farol'),h('span',{class:'quien50'},h('b',{},ctx.txt(e.name)),h('small',{},ctx.date(e.date)+', '+(s.prepared.includes(e.id)?t('preparado','preparado'):t('sin preparar','sen preparar')))),!s.prepared.includes(e.id)&&boton(t('Preparar','Preparar'),null,()=>ctx.gestion('agenda')))):h('p',{class:'suave50'},t('No quedan actos este año.','Non quedan actos este ano.'))),
      seccion(t('Actividades convocadas','Actividades convocadas'),C.length?C.slice(0,8).map(a=>fila(new Date(a.fecha*60000).toLocaleString(t('es-ES','gl-ES'),{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),actos[a.tipo]?.[0]??t('Encargo','Encarga'))):h('p',{class:'suave50'},t('No hay nada convocado.','Non hai nada convocado.'))),
      h('div',{class:'botones50'},boton(t('Convocar una actividad','Convocar unha actividade'),'mas',()=>ctx.gestion('citas'),{clase:'cta granate'}),boton(t('Calendario completo','Calendario completo'),'agenda',()=>ctx.gestion('agenda'))))
    }else{
     const P=m().planes,reloj=G().reloj
     c.append(h('p',{},t('Te avisaremos cuando pase el tiempo que elijas.','Avisarémoste cando pase o tempo que escollas.')))
     P.forEach((q,i)=>c.append(h('div',{class:'oferta50'},ico('agenda'),h('span',{class:'quien50'},h('b',{},q.nombre),h('small',{},t('En ','En ')+Math.max(0,Math.ceil(q.fin-reloj))+' min')),boton(t('Quitar','Quitar'),null,()=>{m().planes.splice(i,1);ctx.persistir();renueva()}))))
     const txt=h('input',{type:'text',maxLength:40,placeholder:t('Qué quieres recordar','Que queres lembrar'),'aria-label':t('Recordatorio','Recordatorio')}),en=h('select',{'aria-label':t('Cuándo','Cando')},[[15,'15 min'],[30,'30 min'],[60,'1 h'],[180,'3 h'],[720,'12 h']].map(([v,n])=>h('option',{value:String(v)},t('En ','En ')+n)));en.value='30'
     const pone=()=>{const n=txt.value.trim();if(!n)return txt.focus();if(P.length>=12)return ctx.noticia(t('Hay demasiados recordatorios','Hai demasiados recordatorios'),'error');P.push({nombre:n,fin:reloj+ +en.value});ctx.persistir();renueva()};txt.onkeydown=e=>{if(e.key==='Enter')pone()}
     c.append(h('div',{class:'nuevo50'},txt,en,boton(t('Añadir','Engadir'),'mas',pone,{clase:'cta'})))
    }
   }},
  actividades:{icono:'tareas',titulo:()=>t('Actividades','Actividades'),pinta(c){
    const en=id=>{const s=SITIOS[id],w=u();if(id==='merienda')return {d:t('Donde estés','Onde esteas'),no:w.bolsa?null:t('No llevas raciones','Non levas racións')};const l=s.lugar.map(k=>({k,no:A.mundo.cerrado(k)})).sort((a,b)=>!!a.no-!!b.no)[0],q=A.lugar(l.k);return {d:l.k==='casa'&&A.mundo.enCasa()?t('Aquí mismo','Aquí mesmo'):(q?.nombre??'')+(q?t(', a ',', a ')+ops.metros(A.distancia(q)):''),no:l.no||(id==='comer'&&!w.provisiones?t('La despensa está vacía','A despensa está baleira'):null)}}
    const ef=id=>Object.entries(tareas[id][2]).filter(([,v])=>v>0).map(([k])=>t(k,GLN[k]).toLowerCase()).join(', ')
    const una=id=>{const {d,no}=en(id),n=t(tareas[id][0],SITIOS[id].gl);return h('div',{class:'oferta50'+(no?' no':'')},ico(SITIOS[id].icono),h('span',{class:'quien50'},h('b',{},n),h('small',{},no||d+'. '+t('Dura ','Dura ')+dura(tareas[id][1])),!no&&h('small',{class:'mejora50'},t('Mejora ','Mellora ')+ef(id))),boton(t('Hacer','Facer'),null,()=>encola({t:'tarea',a:id,r:n}),{no:no?' ':null,id:'act-'+id}))}
    c.append(seccion(t('En casa','Na casa'),['descanso','comer','dormir','aseo'].map(una)),seccion(t('Por Viveiro','Por Viveiro'),['culto','compra','deporte','plaza','merienda'].map(una)),
     seccion(t('Con la Cofradía','Coa Confraría'),h('div',{class:'oferta50'},ico('agenda'),h('span',{class:'quien50'},h('b',{},t('Convocar una actividad','Convocar unha actividade')),h('small',{},t('Cultos, ensayos, formación y convivencia','Cultos, ensaios, formación e convivencia'))),boton(t('Abrir','Abrir'),null,()=>ctx.gestion('citas'))),h('div',{class:'oferta50'},ico('farol'),h('span',{class:'quien50'},h('b',{},t('Organizar una procesión','Organizar unha procesión')),h('small',{},t('Recorrido, portadores y fecha','Percorrido, portadores e data'))),boton(t('Abrir','Abrir'),null,()=>ctx.gestion('plan')))),
     !A.pie()&&h('p',{class:'suave50'},t('En la vista a pie hay más: montar en bicicleta, coger el autobús o usar los muebles de casa con la tecla E.','Na vista a pé hai máis: montar en bicicleta, coller o autobús ou usar os mobles da casa coa tecla E.')))
   }},
  comercio:{icono:'tienda',titulo:()=>dato.nombre,pinta(c){
    const l=dato,x=A.cerrado(l),k=caja(u(),l,A.reloj()),aqui=m().interior===l.id
    c.append(h('p',{class:x?'mal':'bien'},ops.abre(l,x)),h('div',{class:'cifra50 corta'},h('small',{},t('Llevas encima','Levas enriba')),h('strong',{},euros(m().dinero))))
    for(const id of oferta[l.uso]){const n=k.stock[id]??6,no=x||(n<1?t('Agotado por hoy','Esgotado por hoxe'):m().dinero<precios[id]?t('No te llega el dinero','Non che chega o diñeiro'):null)
     c.append(h('div',{class:'oferta50'+(no?' no':'')},ico(ICONO_COSA[id]??'paquete'),h('span',{class:'quien50'},h('b',{},id),h('small',{},no||n+' '+t('disponibles','dispoñibles'))),h('b',{class:'precio50'},euros(precios[id])),boton(t('Comprar','Mercar'),null,()=>{if(aqui&&A.pie()){const e=game.tercera.mundo.api50.negocio('comprar',id);if(e)ctx.noticia(e,'error');renueva()}else encola({t:'entrar',l:l.id,luego:'comprar',a:id,r:t('Comprar ','Mercar ')+id.toLowerCase()+' en '+l.nombre})},{no:no?' ':null})))}
    if(!aqui)c.append(h('p',{class:'suave50'},t('Para comprar, irás andando hasta el local y lo recogerás en el mostrador.','Para mercar, irás andando ata o local e recollerálo no mostrador.')))
   }},
  avisos:{icono:'campana',titulo:()=>t('Notificaciones','Notificacións'),pestanas:()=>[['cofradia',t('Cofradía','Confraría')],['vida',t('Últimos mensajes','Últimas mensaxes')]],pinta(c,p){
    const s=estado()
    if(p==='vida'){const L=ctx.historial();return c.append(L.length?h('ol',{class:'diario50'},[...L].reverse().map(x=>h('li',{class:x.tipo},x.texto))):nada(t('Aún no hay mensajes en esta sesión.','Aínda non hai mensaxes nesta sesión.')))}
    const L=s.hermandad.avisos;if(!L.length)return c.append(nada(t('La Cofradía no tiene avisos.','A Confraría non ten avisos.')))
    c.append(...L.slice(0,12).map(a=>h('div',{class:'aviso50'+(a.leido?'':' nuevo')},h('b',{},a.tipo),h('p',{},a.texto),h('small',{},new Date(a.fecha*60000).toLocaleString(t('es-ES','gl-ES'),{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})))),h('div',{class:'botones50'},L.some(a=>!a.leido)&&boton(t('Marcar como leídas','Marcar como lidas'),'listo',()=>{ctx.command({type:'gestion',op:'leer'});renueva()}),boton(t('Ver todas','Ver todas'),'acta',()=>ctx.gestion('avisos'))))
   }}
 }
 function limpia(){alSalir?.();alSalir=null;vivos=[]}
 function abrir(id,d=null,mismo=false){
  const P=PANEL[id];if(!P)return
  const y=mismo?cuerpo?.scrollTop??0:0,foco=mismo&&caja50.contains(document.activeElement)?document.activeElement.dataset.id:null
  limpia();activo=id;dato=d;const T=P.pestanas?.(),p=T&&(T.some(([k])=>k===pest[id])?pest[id]:T[0][0])
  cuerpo=h('div',{class:'cuerpo50',tabindex:'-1'})
  const tabs=T&&h('div',{class:'pestanas50',role:'tablist'},T.map(([k,n])=>{const b=h('button',{type:'button',role:'tab','aria-selected':String(k===p),data:{id:'pes-'+k}},n);b.onclick=()=>{pest[id]=k;abrir(id,dato,true);cuerpo.scrollTop=0;caja50.querySelector('[data-id="pes-'+k+'"]')?.focus({preventScroll:true})};return b}))
  if(tabs)tabs.onkeydown=e=>{const i=T.findIndex(([k])=>k===p),n={ArrowRight:1,ArrowLeft:-1}[e.key];if(n){e.preventDefault();e.stopPropagation();tabs.children[(i+n+T.length)%T.length].click()}}
  caja50.replaceChildren(h('header',{},P.vuelve&&boton(t('Volver','Volver'),'sigue',()=>abrir(P.vuelve),{solo:true,clase:'vuelve50'}),ico(P.icono),h('h2',{},P.titulo()),boton(t('Cerrar','Pechar'),'cerrar',()=>cerrar(),{solo:true,id:'cerrar50',tecla:'Esc'})),...(tabs?[tabs]:[]),cuerpo)
  caja50.setAttribute('aria-label',P.titulo());P.pinta(cuerpo,p)
  caja50.hidden=false;cuerpo.scrollTop=y;sello=huella();if(foco)caja50.querySelector('[data-id="'+foco+'"]')?.focus({preventScroll:true});else if(!mismo){document.exitPointerLock?.();caja50.querySelector('header button:last-child')?.focus({preventScroll:true})}
  if(!mismo)alCambiar(id)
 }
 function cerrar(){if(!activo)return;limpia();activo='';caja50.hidden=true;caja50.replaceChildren();alCambiar('')}
 // Lo que obliga a rehacer el panel abierto (además de las cifras, que se actualizan solas)
 function huella(){const w=u(),s=estado();return [w.enCasa,m().interior,w.bolsa,w.provisiones,JSON.stringify(m().bolsa),Object.keys(w.relaciones).length,w.historial.length,w.historial.at(-1)?.[0],m().planes.length,s.revision,s.hermandad.avisos.length,activo==='relaciones'||activo==='agenda'||activo==='actividades'||activo==='economia'?Math.floor(s.ciudad.min/10):0].join('|')}
 function refresca(){
  if(!activo)return
  for(const [e,f] of vivos)pon(e,f())
  const k=huella();if(k===sello)return;if(caja50.contains(document.activeElement)&&/INPUT|SELECT/.test(document.activeElement.tagName))return;abrir(activo,dato,true)
 }
 return {abrir,cerrar,refresca,tiene:id=>!!PANEL[id],get activo(){return activo},get caja(){return caja50}}
}
