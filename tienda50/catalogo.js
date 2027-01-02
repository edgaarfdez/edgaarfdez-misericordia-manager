import {balance,CATALOG} from '../engine.mjs'
import {reserva} from '../hermandad37.mjs'
import {precios,oferta,caja,euros} from '../mundo393/negocios.mjs'
import {consumo,tareas} from '../mundo393/vida.mjs'

const fotos={Agua:'agua',Pan:'pan',Café:'cafe',Bocadillo:'bocadillo',Jabón:'jabon',Revista:'revista',Menú:'menu',Provisiones:'provisiones',Entrada:'entrada',Taller:'taller'}
const tipos={candles:'Iluminación',robe:'Vestuario',lantern:'Iluminación',flowers:'Ornamentación',tunicas8:'Vestuario',Agua:'Bebidas',Pan:'Alimentos',Café:'Bebidas',Bocadillo:'Alimentos',Jabón:'Cuidado',Revista:'Lectura',Menú:'Alimentos',Provisiones:'Despensa',Entrada:'Cine',Taller:'Formación'}
const gl={Iluminación:'Iluminación',Cuidado:'Coidado',Alimentos:'Alimentos',Agua:'Auga',Bocadillo:'Bocadillo',Jabón:'Xabón',Taller:'Obradoiro',Higiene:'Hixiene',Saciedad:'Saciedade',Energía:'Enerxía',Diversión:'Diversión'}
const nodo=(tag,clase,texto)=>{
 const n=document.createElement(tag);n.className=clase
 if(texto!=null)n.textContent=texto
 return n
}
export function foto(id){
 const i=nodo('img','producto50')
 i.loading='lazy'
 i.alt='';i.decoding='async'
 i.src=document.getElementById('objeto-'+(fotos[id]||id)).textContent
 return i
}
function boton(clase,txt,fn){
 const b=nodo('button',clase,txt);b.type='button';b.onclick=fn;return b
}
function escaparate(panel,t,cuenta,saldo,nota,productos,volver){
 const grupo=nodo('div','tienda50'),cab=nodo('div','saldo50'),lista=nodo('div','bienes50')
 cab.append(nodo('span','',cuenta),nodo('strong','',saldo))
 grupo.append(cab,nodo('div','info50',nota),lista)
 const texto=s=>t(s,gl[s]??s)
 for(const p of productos){
  const titulo=texto(p.nombre),tipo=texto(tipos[p.id]),estado=p.no||p.estado
  const tarjeta=boton('articulo50'+(p.no?' bloqueado50':''),null,()=>{
   if(document.querySelector('dialog.compra50'))return
   const d=nodo('dialog','compra50'),c=nodo('div','ficha50'),pie=nodo('div','acciones50')
   d.setAttribute('aria-label',titulo)
   const atr=boton('atras50',t('Volver','Volver'),()=>d.close())
   const ok=boton('pagar50',p.accion+' · '+p.precio,()=>{
    if(!d.open||ok.disabled)return
    if(!grupo.isConnected){d.close();return}
    ok.disabled=true;d.close();p.comprar()
   })
   ok.disabled=!!p.no
   pie.append(atr,ok)
   c.append(nodo('small','tipo50',tipo),nodo('h2','',titulo),nodo('p','',p.detalle),
    nodo('strong',p.no?'motivo50':'',estado),nodo('p','',cuenta+' · '+saldo))
   if(p.concepto)c.append(nodo('small','',['robe','lantern','tunicas8'].includes(p.id)?t('Modelo provisional del museo del juego','Modelo provisional do museo do xogo'):t('Ilustración genérica del juego','Ilustración xenérica do xogo')))
   d.append(foto(p.id),c,pie);document.body.append(d)
   d.onkeydown=e=>{e.stopPropagation();if(e.repeat)e.preventDefault()}
   d.onclose=()=>d.remove();d.showModal();atr.focus()
   // El mundo puede renovar el panel durante una compra.
   if(typeof MutationObserver!=='undefined'){
    const cambios=new MutationObserver(()=>{if(!grupo.isConnected)d.close()})
    cambios.observe(panel.parentElement??panel,{childList:true,subtree:true})
    d.addEventListener('close',()=>cambios.disconnect(),{once:true})
   }
  })
  tarjeta.dataset.id='ver-'+p.id
  const ficha=nodo('span','datos50')
  ficha.append(nodo('small','tipo50',tipo),nodo('b','',titulo),nodo('strong','',p.precio),nodo('span','estado50',estado))
  tarjeta.append(foto(p.id),ficha);lista.append(tarjeta)
 }
 if(volver)grupo.append(boton('salirTienda50',t('Volver al juego','Volver ao xogo'),volver))
 panel.append(grupo)
}
export function patrimonio(panel,s,t,value,modo,comprar,volver){
 const saldo=balance(s)-reserva(s),pedidos=s.hermandad.citas.filter(a=>a.pedido&&!a.fin)
 const libres=24-s.inventory.length-pedidos.length,lote=modo==='taller',encargo=modo==='pedidos'
 const items=lote?[{id:'tunicas8',name:t('Lote de ocho túnicas','Lote de oito túnicas'),price:34000}]:CATALOG
 const nota=lote?t('Vestuario procesional','Vestiario procesional'):libres+t(' plazas libres · ',' prazas libres · ')+(encargo?t('Reserva con entrega en sacristía','Reserva con entrega na sancristía'):t('Compra al contado','Compra ao contado'))
 escaparate(panel,t,t('Caja libre','Caixa libre'),value(saldo),nota,items.map(({id,name,price})=>{
  const n=lote?s.hermandad.compras??0:s.inventory.filter(a=>a.name===name).length
  const espera=pedidos.filter(a=>a.tipo===id).length
  const estado=lote?n+t(' de 8 lotes',' de 8 lotes'):n+t(' en almacén',' no almacén')+(espera?' · '+espera+t(' en camino',' en camiño'):'')
  return {id,nombre:name.split(' / ')[0],precio:value(price),concepto:true,estado,
   no:(lote?n>=8:libres<=0)?t('Almacén completo','Almacén cheo'):!lote&&s.arrears?t('Pagos pendientes','Pagamentos pendentes'):saldo<price?t('Saldo insuficiente','Saldo insuficiente'):'',
   detalle:lote?t('Suma ocho túnicas al vestuario. Se compra el lote completo.','Engade oito túnicas ao vestiario. Mércase o lote completo.'):encargo?t('Reservas el importe y una plaza. Se cobra al recibirlo en la sacristía en ','Reservas o importe e unha praza. Cóbrase ao recibilo na sancristía en ')+(id==='robe'?7:2)+' días.':t('Añade una unidad al almacén de Patrimonio con un estado de conservación del 100 %.','Engade unha unidade ao almacén de Patrimonio cun estado de conservación do 100 %.'),
   accion:encargo?t('Encargar','Encargar'):t('Comprar','Mercar'),comprar:()=>comprar(id)}
 }),volver)
}
export function comercio(panel,u,l,j,cerrado,t,remoto,comprar,volver){
 const m=u.mundo,a=caja(u,l,j)
 escaparate(panel,t,t('Saldo personal','Saldo persoal'),euros(m.dinero),remoto?t('Irás al mostrador. Se cobra al llegar.','Irás ao mostrador. Cóbrase ao chegar.'):l.nombre,oferta[l.uso].map(id=>{
  const n=a.stock[id]??6,precio=precios[id],actividad={Entrada:'sesión',Taller:'clase'}[id],uso=consumo[id]
  const detalle=uso?t('Úsalo desde el inventario. ','Úsao desde o inventario. ')+[...Object.entries(uso[0]).map(([k,v])=>t(k,gl[k]??k)+' +'+v),uso[1]&&'Hidratación +'+uso[1]].filter(Boolean).join(' · '):actividad?t('Inicia la actividad al pagar. Duración de ','Inicia a actividade ao pagar. Duración de ')+tareas[actividad][1]+' min.':t('Añade tres raciones a la despensa de casa.','Engade tres racións á despensa da casa.')
  return {id,nombre:id,precio:euros(precio),detalle,estado:n+t(' disponibles',' dispoñibles')+(uso?' · '+(m.bolsa[id]||0)+t(' en mochila',' na mochila'):''),
   no:cerrado||(!n?t('Agotado por hoy','Esgotado por hoxe'):precio>m.dinero?'Saldo insuficiente':!remoto&&(m.actividad||actividad&&(u.tarea||u.puerta))?t('Actividad en curso','Actividade en curso'):''),
   accion:remoto?t('Ir a comprar','Ir mercar'):t('Comprar','Mercar'),comprar:()=>comprar(id)}
 }),volver)
}
