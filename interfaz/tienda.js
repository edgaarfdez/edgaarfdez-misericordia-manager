import productos from './productos.json' with {type:'json'}
const catalogo=new Map(productos.map(p=>[p.clave,p]))
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
function crear(p,t,clase,texto){
  const e=document.createElement(t)
  if(clase)e.className=clase
  if(texto!=null)e.textContent=texto
  p.append(e)
  return e
}
export function ilustrar(p,clave){
  const id=catalogo.get(clave)?.id??clave, bloque=document.getElementById('arte-'+id)
  if(!bloque)return
  const i=crear(p,'img','lamina')
  i.alt='';i.decoding='async';i.loading='lazy';i.src=bloque.textContent
  p.prepend(i)
}
function boton(p,clase,titulo,fn){
  const b=crear(p,'button',clase,titulo)
  b.type='button';b.onclick=fn
  return b
}
export function confirmar({nombre,precio,accion,cuenta,despues,aceptar,clave}){
  if(document.querySelector('dialog.pago'))return
  const dlg=crear(document.body,'dialog','pago')
  dlg.setAttribute('aria-label',accion+' · '+nombre)
  if(clave)ilustrar(dlg,clave)
  crear(dlg,'small','rotulo',cuenta)
  crear(dlg,'h2','',nombre)
  if(precio)crear(dlg,'strong','importe',precio)
  crear(dlg,'p','',despues)
  const fila=crear(dlg,'div','botonera')
  const cancelar=boton(fila,'','Cancelar',()=>dlg.close())
  const ok=boton(fila,'cta','Confirmar '+accion,()=>{
    if(!dlg.open||ok.disabled)return
    ok.disabled=true;dlg.close();aceptar()
  })
  ok.dataset.id='confirmar-compra'
  dlg.addEventListener('keydown',e=>{e.stopPropagation();if(e.repeat)e.preventDefault()})
  dlg.onclose=()=>dlg.remove()
  dlg.showModal();cancelar.focus()
}
// La tienda presenta una instantánea. El dominio vuelve a comprobar la operación al confirmar.
export function tienda(panel,{tipo,cuenta,saldo,dinero,articulos,encargo=false,subtitulo,comprar}){
  const local=tipo!=='cofradia', verbo=encargo?'Encargar':'Comprar'
  const vista=crear(panel,'section','mercado')
  vista.dataset.tipo=tipo
  const cab=crear(vista,'div','resumenCaja')
  crear(cab,'span','',subtitulo)
  const caja=crear(cab,'div')
  crear(caja,'small','rotulo',cuenta)
  crear(caja,'b','',dinero(saldo))
  const barra=crear(vista,'div','filtros')
  const bus=crear(barra,'input');bus.type='search';bus.placeholder='Buscar…';bus.setAttribute('aria-label','Buscar en el catálogo')
  function filtro(nombre,opciones){
    const select=crear(barra,'select')
    select.setAttribute('aria-label',nombre)
    for(const o of opciones)crear(select,'option','',o)
    select.onchange=pintar;return select
  }
  const lista=articulos.map(a=>({...catalogo.get(a.clave),...a}))
  const cat=filtro('Categoría',['Todas',...new Set(lista.map(a=>a.categoria))])
  const orden=filtro('Ordenar',['Destacados','Precio ↑','Precio ↓','Nombre'])
  const filtroStock=crear(barra,'label','solo')
  const stock=crear(filtroStock,'input');stock.type='checkbox';filtroStock.append('Disponibles')
  bus.oninput=stock.onchange=pintar
  const columnas=crear(vista,'div','columnas'), tarjetas=crear(columnas,'div','tarjetas'), ficha=crear(columnas,'div','producto')
  ficha.setAttribute('aria-live','polite')
  let elegido
  function mostrar(item,b){
    elegido=item.id
    for(const t of tarjetas.children)t.setAttribute('aria-pressed',String(t===b))
    ficha.replaceChildren()
    const vitrina=crear(ficha,'div','vitrina')
    ilustrar(vitrina,item.clave)
    crear(ficha,'small','rotulo',item.categoria+' · Concepto 2D')
    crear(ficha,'h3','',item.nombre)
    crear(ficha,'p','',item.detalle)
    crear(ficha,'div','tenencia',item.propiedad)
    const precio=dinero(item.precio)
    const comprarBtn=boton(ficha,'cta',verbo+' · '+precio,()=>confirmar({
      nombre:item.nombre,clave:item.clave,precio,cuenta,accion:encargo?'encargo':'compra',
      despues:(encargo?'Disponible tras reservar':'Saldo tras la compra')+' · '+dinero(saldo-item.precio)+(encargo?' · Entrega en sacristía en '+item.plazo:''),
      aceptar:()=>{if(vista.isConnected&&!panel.hidden)comprar(item.clave)}
    }))
    comprarBtn.disabled=!!item.error
    comprarBtn.dataset.id=(local?'local-':encargo?'encargo-':'buy-')+item.clave
    if(item.error)crear(ficha,'p','problema',item.error)
  }
  function pintar(){
    const q=normal(bus.value)
    const visibles=lista.filter(a=>(!cat.selectedIndex||a.categoria===cat.value)&&(!stock.checked||!a.error)&&normal(a.nombre+' '+a.categoria).includes(q))
    if(orden.selectedIndex)visibles.sort((a,b)=>orden.selectedIndex===3?a.nombre.localeCompare(b.nombre,'es'):(a.precio-b.precio)*(orden.selectedIndex===1?1:-1))
    tarjetas.replaceChildren();ficha.replaceChildren()
    if(!visibles.length){
      crear(tarjetas,'p','vacio','Sin artículos para estos filtros.')
      boton(tarjetas,'limpiar','Quitar filtros',()=>{bus.value='';cat.selectedIndex=0;stock.checked=false;pintar();bus.focus()})
      return
    }
    const sel=visibles.find(a=>a.id===elegido)??visibles[0]
    for(const a of visibles){
      const b=boton(tarjetas,'articulo','',()=>mostrar(a,b))
      b.dataset.producto=a.id
      ilustrar(b,a.clave)
      crear(b,'strong','',a.nombre)
      crear(b,'span','',dinero(a.precio))
      crear(b,'small',a.error?'problema':'',a.error||a.plazo||'Disponible')
    }
    mostrar(sel,tarjetas.children[visibles.indexOf(sel)])
  }
  pintar()
}
export function mercado(panel,s,articulos,libre,dinero,comprar,encargo=false){
  const reservados=s.hermandad.citas.filter(a=>a.pedido&&!a.fin)
  const plazas=24-s.inventory.length-reservados.length
  tienda(panel,{tipo:'cofradia',cuenta:'Caja libre',saldo:libre,dinero,encargo,comprar,
    subtitulo:encargo?'Entrega en sacristía · Se reserva el importe':'Almacén · '+plazas+' plazas libres',
    articulos:articulos.map(a=>({
      clave:a.id,precio:a.price,plazo:encargo?(a.id==='robe'?'7 días':'2 días'):'',
      propiedad:'En almacén · '+s.inventory.filter(o=>o.name===a.name).length+'   /   En camino · '+reservados.filter(o=>o.tipo===a.id).length,
      error:plazas<=0?'Almacén completo':s.arrears?'Pagos pendientes':libre<a.price?'Saldo insuficiente':''
    }))
  })
}
