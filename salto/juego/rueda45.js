// Menú circular de interacciones. Solo muestra acciones que existen y se pueden hacer ahora; lo que aún no está, sale apagado y lo dice.
const ICONO={hablar:'M4 5h16v11H9l-5 4z',mano:'M7 11V6a1.5 1.5 0 013 0v4-6a1.5 1.5 0 013 0v6-5a1.5 1.5 0 013 0v7-3a1.5 1.5 0 013 0v5a7 7 0 01-7 7h-1a7 7 0 01-6-4l-3-5a1.5 1.5 0 012.6-1.5z',casa:'M3 11l9-7 9 7v9H3z',coche:'M4 16v-4l2-5h12l2 5v4zm2 0v2m12-2v2M7 13h1m8 0h1',mapa:'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14',silla:'M6 4v9h12V4M6 13v7M18 13v7M6 16h12',cama:'M3 8v11M3 15h18v4M21 15v-3a3 3 0 00-3-3H8v6',ojo:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zm10-2a2 2 0 100 4 2 2 0 000-4z',corazon:'M12 20S4 14 4 9a4 4 0 018-1 4 4 0 018 1c0 5-8 11-8 11z',agua:'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',olla:'M4 10h16v6a4 4 0 01-4 4H8a4 4 0 01-4-4zM2 10h20M9 6h6',persona:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-5 4-7 8-7s8 2 8 7',reloj:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3 3',salir:'M10 4H4v16h6M14 8l4 4-4 4M8 12h10',punto:'M12 9a3 3 0 100 6 3 3 0 000-6z',editar:'M4 20l1-4L16 5l3 3L8 19z',avion:'M5 12h14M13 6l6 6-6 6',parar:'M6 6h12v12H6z'}
const CSS=`.con-rueda45 .accion41,.con-rueda45 .ayuda41{visibility:hidden}#rueda45{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:radial-gradient(circle at 50% 50%,rgba(10,13,16,.30),rgba(10,13,16,.58));font:500 14px/1.25 system-ui,sans-serif;color:#f3ede0;opacity:0;transition:opacity .13s}
#rueda45.si{opacity:1}#rueda45[hidden]{display:none}#rueda45 .aro{position:relative;width:min(76vmin,430px);aspect-ratio:1}
#rueda45 .eje{position:absolute;inset:31%;border-radius:50%;background:rgba(16,20,24,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px;box-shadow:0 0 0 1px rgba(214,178,112,.42)}
#rueda45 .eje b{font-size:15px;font-weight:650}#rueda45 .eje small{margin-top:4px;opacity:.72;font-size:12px}
#rueda45 button{position:absolute;left:50%;top:50%;width:118px;min-height:66px;margin:-33px 0 0 -59px;padding:8px 8px 7px;border:0;border-radius:14px;background:rgba(18,23,28,.92);color:inherit;font:inherit;font-size:13px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:0 0 0 1px rgba(255,255,255,.12);transition:transform .16s cubic-bezier(.2,.9,.3,1.2),background .12s}
#rueda45 button svg{width:20px;height:20px;fill:none;stroke:#d9b571;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#rueda45 button:hover,#rueda45 button:focus-visible{background:#2a3a3f;outline:2px solid #d9b571;outline-offset:1px}#rueda45 button[aria-disabled=true]{opacity:.46;cursor:default}#rueda45 button i{position:absolute;left:8px;top:6px;font:600 11px system-ui;opacity:.55}
@media (prefers-reduced-motion:reduce){#rueda45,#rueda45 button{transition:none}}`
let raiz,actual=null
function monta(){if(raiz)return;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);raiz=document.createElement('div');raiz.id='rueda45';raiz.hidden=true;raiz.setAttribute('role','menu');document.body.append(raiz);raiz.addEventListener('pointerdown',e=>{if(e.target===raiz)cerrarRueda()})}
export const ruedaAbierta=()=>!!actual
export function cerrarRueda(){if(!actual)return;const a=actual;actual=null;raiz.classList.remove('si');document.body.classList.remove('con-rueda45');raiz.hidden=true;raiz.replaceChildren();a.alCerrar?.()}
/** opciones: [{texto,icono,fn,no?}] · no: por qué no está disponible. Máximo ocho. */
export function abrirRueda({titulo,detalle='',opciones,alCerrar}){
 monta();if(actual)cerrarRueda();const L=opciones.filter(Boolean).slice(0,8);actual={L,alCerrar};raiz.replaceChildren();const aro=document.createElement('div');aro.className='aro';const eje=document.createElement('div');eje.className='eje';const b=document.createElement('b'),s=document.createElement('small');b.textContent=titulo;s.textContent=detalle;eje.append(b,s);aro.append(eje)
 L.forEach((o,i)=>{const e=document.createElement('button'),a=-Math.PI/2+i/L.length*Math.PI*2;e.type='button';e.setAttribute('role','menuitem');e.dataset.id='rueda-'+i;const n=document.createElement('i');n.textContent=i+1;const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',ICONO[o.icono]??ICONO.punto);v.append(p);const t=document.createElement('span');t.textContent=o.texto;e.append(n,v,t)
  const r=L.length>5?46:43;e.style.left=50+Math.cos(a)*r+'%';e.style.top=50+Math.sin(a)*r+'%';if(o.no)e.setAttribute('aria-disabled','true')
  const dice=()=>{b.textContent=o.texto;s.textContent=o.no??o.pista??detalle};e.onmouseenter=e.onfocus=dice;e.onclick=()=>pulsa(i);aro.append(e)})
 raiz.append(aro);raiz.hidden=false;document.exitPointerLock?.();requestAnimationFrame(()=>raiz.classList.add('si'));raiz.classList.add('si');document.body.classList.add('con-rueda45');aro.querySelector('button')?.focus({preventScroll:true});b.textContent=titulo;s.textContent=detalle
}
function pulsa(i){const o=actual?.L[i];if(!o||o.no)return;cerrarRueda();o.fn()}
/** Devuelve true si la tecla era para el menú. */
export function teclaRueda(k){
 if(!actual)return false;if(k==='Escape'||k==='KeyE'||k==='KeyQ'){cerrarRueda();return true}
 if(/^Digit[1-8]$/.test(k)){pulsa(+k[5]-1);return true}
 const L=[...raiz.querySelectorAll('button')],i=L.indexOf(document.activeElement);if(['KeyD','ArrowRight','KeyS','ArrowDown'].includes(k)){L[(i+1)%L.length]?.focus();return true}if(['KeyA','ArrowLeft','KeyW','ArrowUp'].includes(k)){L[(i-1+L.length)%L.length]?.focus();return true}
 return !['Enter','Space','Tab'].includes(k)
}
