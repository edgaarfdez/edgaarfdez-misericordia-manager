// Utilidades mínimas de DOM. Solo se escribe en la página cuando un valor cambia de verdad.
import {ico} from './iconos50.js'
export function h(tag,at={},...hijos){
 const e=document.createElement(tag)
 for(const [k,v] of Object.entries(at)){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(k==='data')Object.assign(e.dataset,v);else if(k in e&&k!=='list'&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v)}
 e.append(...hijos.flat().filter(x=>x!=null&&x!==false));return e
}
export const pon=(e,v)=>{v=String(v??'');if(e.textContent!==v)e.textContent=v}
export const clase=(e,c,si)=>{if(e.classList.contains(c)!==!!si)e.classList.toggle(c,!!si)}
export const atr=(e,k,v)=>{if(e.getAttribute(k)!==String(v))e.setAttribute(k,v)}
/** Botón con icono. Con «solo», el texto queda para lectores de pantalla y como ayuda al pasar el ratón. */
export function boton(texto,icono,fn,{id,solo,clase:c='',tecla,no}={}){
 const b=h('button',{type:'button',class:c,title:solo||tecla?texto+(tecla?' ('+tecla+')':''):null,'aria-label':solo?texto:null,data:id?{id}:null},icono&&ico(icono),!solo&&h('span',{},texto))
 b.onclick=fn
 if(no){b.setAttribute('aria-disabled','true');b.title=no;b.onclick=null;b.append(h('small',{class:'porque50'},no))}
 return b
}
export const iniciales=n=>(n||'?').split(/\s+/).slice(0,2).map(p=>p[0]).join('').toUpperCase()
/** Retrato redondeado: la imagen si la hay (o una función que la da ahora o la entrega luego); si no, iniciales sobre un color estable para cada persona. */
export function cara({nombre,img,id=0},c=''){
 const e=h('span',{class:'cara50 '+c,style:'--tono:'+(id*47%360),'aria-hidden':'true'});e.pinta=src=>{e.replaceChildren(src?h('img',{src,alt:'',draggable:'false'}):iniciales(nombre))};e.pinta(typeof img==='function'?img(s=>e.pinta(s)):img);return e
}
export const barra=(v,{min=0,max=100,tono}={})=>{const i=h('i'),e=h('span',{class:'barra50'+(tono?' '+tono:'')},i);e.pon=x=>{const k=Math.max(0,Math.min(1,(x-min)/(max-min)));const s=k.toFixed(3);if(i.dataset.k!==s){i.dataset.k=s;i.style.transform='scaleX('+s+')'}};e.pon(v);return e}
export const euros=c=>{const [a,b]=(Math.abs(c)/100).toFixed(2).split('.');return (c<0?'−':'')+a.replace(/\B(?=(\d{3})+$)/g,'.')+(b==='00'?'':','+b)+' €'}
