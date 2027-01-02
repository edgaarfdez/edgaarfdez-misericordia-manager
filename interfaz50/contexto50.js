// Menú contextual: aparece junto a lo que se ha tocado y solo ofrece lo que se puede hacer. Lo que ahora no es posible sale apagado, con su motivo.
import {h,cara} from './dom50.js'
import {ico} from './iconos50.js'
export function crearMenu(raiz){
 let caja=null,foco=null
 const fuera=e=>{if(caja&&!caja.contains(e.target))cerrar()}
 function cerrar(){if(!caja)return;const c=caja;caja=null;removeEventListener('pointerdown',fuera,true);removeEventListener('keydown',tecla,true);c.remove();if(foco?.isConnected)foco.focus({preventScroll:true});foco=null}
 function tecla(e){
  const L=[...caja.querySelectorAll('button')],i=L.indexOf(document.activeElement)
  if(e.code==='Escape')cerrar()
  else if(['ArrowDown','ArrowUp'].includes(e.code))L[(i+(e.code==='ArrowDown'?1:-1)+L.length)%L.length]?.focus()
  else if(/^Digit[1-9]$/.test(e.code))L[+e.code[5]-1]?.click()
  else return
  e.preventDefault();e.stopImmediatePropagation()
 }
 /** opciones: [{texto,icono,fn,no?,pista?,clase?}] */
 function abrir({x,y,titulo,detalle,retrato,opciones}){
  cerrar();const L=opciones.filter(Boolean);if(!L.length)return
  foco=document.activeElement===document.body?null:document.activeElement
  caja=h('section',{class:'contexto50',role:'menu','aria-label':titulo},
   h('header',{},retrato&&cara(retrato),h('div',{},h('b',{},titulo),detalle&&h('small',{},detalle))),
   L.map(o=>{const b=h('button',{type:'button',role:'menuitem',class:o.clase,'aria-disabled':o.no?'true':null},ico(o.icono),h('span',{},o.texto,(o.no||o.pista)&&h('small',{},o.no||o.pista)));b.onclick=()=>{if(o.no)return;cerrar();o.fn()};return b}))
  raiz.append(caja)
  // Junto al punto tocado, siempre entera dentro de la pantalla
  const r=caja.getBoundingClientRect(),m=12,lado=x+22+r.width>innerWidth-m?-1:1
  caja.style.left=Math.max(m,Math.min(innerWidth-r.width-m,lado>0?x+18:x-18-r.width))+'px'
  caja.style.top=Math.max(m,Math.min(innerHeight-r.height-m,y-46))+'px'
  caja.style.transformOrigin=(lado>0?'0':'100%')+' 46px'
  addEventListener('pointerdown',fuera,true);addEventListener('keydown',tecla,true)
  caja.querySelector('button:not([aria-disabled])')?.focus({preventScroll:true})
 }
 return {abrir,cerrar,get abierto(){return !!caja}}
}
