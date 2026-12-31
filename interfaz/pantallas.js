// Se montan únicamente al abrir una pantalla. Los controles originales conservan sus acciones.
const crear=(padre,tag,clase,txt='')=>{
  const e=document.createElement(tag);e.className=clase;e.textContent=txt;padre.append(e);return e
}
const atajo=(n,id)=>n.querySelector('[data-id="'+id+'"]')
const trazos={
 nueva:'M4 20V8l8-5 8 5v12H4Zm5 0v-6a3 3 0 016 0v6M12 6v5M9.5 8.5h5',
 libre:'M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3zM4 4l3 3m10 10 3 3',
 mercado:'M3 9l2-6h14l2 6M3 9q2 6 6 0 3 6 6 0 4 6 6 0M5 12v9h14v-9M9 21v-6h6v6',
 patrimonio:'M4 10l8-6 8 6M6 9l1 11h10l1-11M4 20h16M12 4V1M12 17q-4 0 0-6 4 6 0 6Z',
 centro:'M2 21h20M4 21V10l5-3v14m6 0V7l5 3v11M9 7l3-4 3 4m-6 6h6m-5 8v-4h4v4M12 1v3',
 agenda:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-9 8h2m2 0h2m2 0h2'
}
function simbolo(b,k){
  const svg=b?.querySelector('svg')
  if(!svg||!trazos[k])return
  const p=document.createElementNS(svg.namespaceURI,'path')
  p.setAttribute('d',trazos[k]);svg.replaceChildren(p)
}
export function portada(menu,s,t){
  const zona=crear(menu,'div','jugar'),extra=crear(menu,'div','ayuda'),pie=crear(menu,'div','pie')
  const primario=s?'continue':'new'
  for(const id of [primario,'libre',s?'new':'continue','saves']){
    const b=atajo(menu,id);zona.append(b)
    if(id===primario){
      const linea=crear(b,'div','principal')
      linea.append(b.querySelector('span'))
      crear(linea,'small','',s?[s.presidente.nombre,'S'+s.week+' · '+s.year].filter(Boolean).join('   /   '):t('Preside la cofradía','Preside a confraría'))
      crear(b,'i','flecha','→')
    }
    if(id==='libre')crear(b,'small','',t('Explorar a pie','Explorar a pé'))
  }
  for(const id of ['prefs','tutorial','records','book'])extra.append(atajo(menu,id))
  for(const id of ['info','back'])pie.append(atajo(menu,id))
  simbolo(atajo(menu,'new'),'nueva');simbolo(atajo(menu,'libre'),'libre')
}
export function cabecera(nav){
  for(const [k,v] of Object.entries({shop:'mercado',centro:'centro',assets:'patrimonio',agenda:'agenda'})){
    simbolo(atajo(nav,k),v)
  }
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.classList.contains('active')))
}
let anterior=''
export function enfocar(panel,id){
  if(panel.hidden)anterior=document.activeElement?.dataset.id||''
  panel.setAttribute('role','region')
  panel.setAttribute('aria-labelledby','titulo-area')
  queueMicrotask(()=>{
    if(panel.hidden||panel.dataset.area!==id)return
    const titulo=panel.querySelector('h2')
    titulo.id='titulo-area'
    const grupo=panel.querySelector('.tabs37')
    if(grupo){
      const b=grupo.querySelector('.actual37')
      if(b){b.setAttribute('aria-current','page');grupo.scrollLeft=Math.max(0,b.offsetLeft-grupo.offsetLeft-30)}
    }
    titulo.tabIndex=-1;titulo.focus({preventScroll:true})
  })
}
export function devolver(){
  if(anterior)atajo(document,anterior)?.focus({preventScroll:true})
  anterior=''
}
export function teclado(){
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(document.querySelector('dialog.pago[open]')){
      e.stopImmediatePropagation()
      if(e.repeat)e.preventDefault()
      return
    }
    if(e.key==='Escape'&&!document.body.classList.contains('explora41')){
      const vida=document.querySelector('#vida11:not([hidden])')
      if(vida&&vida.offsetWidth){e.stopImmediatePropagation();vida.querySelector('[data-id=vida-cerrar]')?.click();return}
    }
    if(e.key==='Escape'&&e.target.closest?.('.ficha393')){
      e.stopImmediatePropagation();e.preventDefault()
      e.target.closest('.ficha393').querySelector('.cerrar393').click()
      return
    }
    const b=e.target.closest?.('button')
    if(e.repeat&&b&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();return}
    const zona=b?.closest('.ayuda,.jugar,.pie,nav,.tabs37,.tarjetas,.gente,.fila,#acciones33,#camera')
    if(!zona||!/^Arrow/.test(e.key))return
    const todos=[...zona.querySelectorAll('button:enabled')].filter(k=>k.offsetWidth)
    const columnas=zona.matches('.gente')?4:zona.matches('.tarjetas,.ayuda')?2:1
    let salto=/Up|Down/.test(e.key)?columnas:1
    if(/Up|Left/.test(e.key))salto=-salto
    const destino=todos[(todos.indexOf(b)+salto+todos.length*4)%todos.length]
    if(destino){e.preventDefault();e.stopImmediatePropagation();destino.focus()}
  },true)
}

// Saltos a las secciones reales, incluidos los ajustes que añade el perfil personalizado.
export function ajustes(panel,t){
  const titulo=panel.querySelector('h2')
  const saltos=crear(panel,'div','secciones')
  titulo.after(saltos)
  for(const [nombre,ancla] of [[t('General','Xeral'),'label'],[t('Gráficos','Gráficos'),'[data-id=perfil38]'],[t('Cámara','Cámara'),'[data-id=camara38]'],[t('Sonido','Son'),'h3']]){
    const destino=panel.querySelector(ancla)
    if(!destino)continue
    const b=crear(saltos,'button','',nombre)
    b.onclick=()=>{
      const zona=destino.closest('label')||destino
      panel.scrollTop+=zona.getBoundingClientRect().top-saltos.getBoundingClientRect().bottom-8
      const control=zona.querySelector('input,select')||zona.nextElementSibling?.querySelector('input')
      control?.focus({preventScroll:true})
    }
  }
}
