// Plano de Viveiro para elegir destino: edificios y calles reales del proyecto, recorrido del coche y lugares con nombre.
import datos from '../../mapa368.mjs'
import {en,LARGO} from '../coche/circuito45.mjs'
const CSS=`#mapa45{position:fixed;inset:0;z-index:57;display:grid;grid-template-columns:1fr minmax(260px,330px);background:#dfe3df;color:#20262a;font:400 14px/1.4 system-ui,sans-serif}#mapa45 canvas{position:relative;inset:auto;grid-column:1;grid-row:1;min-width:0;min-height:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}#mapa45 canvas:active{cursor:grabbing}
#mapa45 .lado45{position:relative;z-index:1;grid-column:2;display:flex;flex-direction:column;background:#161c20;color:#ede8dc;padding:20px 18px;overflow:auto;box-sizing:border-box}#mapa45 h2{background:none;color:inherit;padding:0;font:600 22px/1.2 Georgia,serif;margin:0 0 4px}#mapa45 p{margin:0 0 14px;opacity:.72;font-size:13px}#mapa45 .lista{display:flex;flex-direction:column;gap:2px;margin:0 -8px}
#mapa45 .lista button{display:flex;justify-content:space-between;gap:12px;align-items:baseline;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:9px 8px;border-radius:8px;cursor:pointer}#mapa45 .lista button small{opacity:.62;white-space:nowrap;font-variant-numeric:tabular-nums}#mapa45 .lista button:hover,#mapa45 .lista button:focus-visible,#mapa45 .lista [aria-pressed=true]{background:#28343a;outline:0}
#mapa45 .fin{margin-top:auto;padding-top:14px;display:grid;gap:8px;position:sticky;bottom:-20px;background:#161c20;padding-bottom:20px;margin-bottom:-20px}#mapa45 .fin button{height:44px;border:0;border-radius:9px;font:600 15px system-ui;cursor:pointer;background:#2b353a;color:#ede8dc}#mapa45 .fin .si{background:#d9b571;color:#1c1a15}#mapa45 .fin .si:disabled{opacity:.4;cursor:default}#mapa45 button:focus-visible{outline:2px solid #fff;outline-offset:1px}
@media (max-width:760px){#mapa45{grid-template-columns:1fr;grid-template-rows:1fr minmax(210px,46vh)}#mapa45 .lado45{grid-column:1;padding:14px 14px}}`
let abierto=null
export const mapaAbierto=()=>!!abierto
export const cerrarMapa=()=>abierto?.cierra()
/** lugares: [{id,nombre,x,z}] · yo, coche: {x,z} · modo: 'coche' | 'pie' · elegir(lugar). */
export function abrirMapa({lugares,yo,coche,plan,elegir,alCerrar,titulo='¿A dónde vamos?',boton='Ir en coche'}){
 cerrarMapa();if(!document.getElementById('css-mapa45')){const s=document.createElement('style');s.id='css-mapa45';s.textContent=CSS;document.head.append(s)}
 document.exitPointerLock?.();const raiz=document.createElement('section');raiz.id='mapa45';raiz.setAttribute('role','dialog');raiz.setAttribute('aria-label',titulo);const cv=document.createElement('canvas'),lado=document.createElement('div');lado.className='lado45';raiz.append(cv,lado);document.body.append(raiz)
 const mk=(p,g,x,c)=>{const e=document.createElement(g);if(x!=null)e.textContent=x;if(c)e.className=c;p.append(e);return e}
 let sel=null,k=1,cx=20,cz=290,arr=null,sucio=true,vivo=true;const c=cv.getContext('2d'),L=lugares.map(l=>({...l,d:Math.hypot(l.x-yo.x,l.z-yo.z)})).sort((a,b)=>a.d-b.d)
 mk(lado,'h2',titulo);const p=mk(lado,'p','Elige un lugar de la lista o toca cualquier punto del plano.'),lista=mk(lado,'div',null,'lista'),bot=L.map(l=>{const b=mk(lista,'button');b.type='button';mk(b,'span',l.nombre);mk(b,'small',l.d<1000?Math.round(l.d/10)*10+' m':(l.d/1000).toFixed(1).replace('.',',')+' km');b.onclick=()=>pon(l);b.ondblclick=()=>va();return b})
 const fin=mk(lado,'div',null,'fin'),si=mk(fin,'button',boton,'si'),no=mk(fin,'button','Volver');si.dataset.id='mapa45-ir';si.disabled=true;si.onclick=()=>va();no.onclick=()=>cierra()
 function pon(l){sel=l;bot.forEach((b,i)=>b.setAttribute('aria-pressed',String(L[i]===l)));si.disabled=false;const q=plan?.(l);p.textContent=l.nombre+(q?' · '+q:'');const X=(l.x-cx)*k,Z=(l.z-cz)*k;if(Math.abs(X)>cv.clientWidth*.42||Math.abs(Z)>cv.clientHeight*.42){cx=l.x;cz=l.z}sucio=true}
 function va(){if(!sel)return;const l=sel;cierra();elegir(l)}
 function cierra(){if(!vivo)return;vivo=false;abierto=null;removeEventListener('keydown',tecla,true);raiz.remove();alCerrar?.()}
 const pt=(x,z)=>[cv.clientWidth/2+(x-cx)*k,cv.clientHeight/2+(z-cz)*k],anchos={primary:8.3,primary_link:6.9,tertiary:7,tertiary_link:5,residential:5.4,unclassified:5,living_street:4.6,service:3.8,pedestrian:3.6,footway:1.5,steps:1.8,path:1.3}
 function traza(P){P.forEach((q,i)=>{const [x,y]=pt(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y)})}
 function dibuja(){
  if(!vivo)return;requestAnimationFrame(dibuja);const dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);sucio=true}if(!sucio)return;sucio=false;c.setTransform(dpr,0,0,dpr,0,0)
  c.fillStyle='#a9c6cf';c.fillRect(0,0,w,h);c.fillStyle='#e6e7e1';for(const a of datos.land){c.beginPath();traza(a);c.fill()}
  c.lineCap=c.lineJoin='round';for(const [,t,an,P] of datos.roads){const g=anchos[t]??an;if(g*k<.6)continue;c.strokeStyle=['footway','steps','path'].includes(t)?'#d5d3c8':'#ffffff';c.lineWidth=Math.max(.7,g*k);c.beginPath();traza(P);c.stroke()}
  c.fillStyle='#c9c1b2';c.beginPath();for(const b of datos.buildings){const q=pt(b[2],b[3]);if(q[0]<-80||q[1]<-80||q[0]>w+80||q[1]>h+80)continue;traza(b[1]);c.closePath()}c.fill()
  c.strokeStyle='rgba(58,109,122,.75)';c.lineWidth=Math.max(1.6,1.3*k);c.beginPath();for(let S=0;S<=LARGO;S+=5){const q=en(S),[x,y]=pt(q.x,q.z);S?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()
  c.font='600 12px system-ui,sans-serif';c.textBaseline='middle';const cajas=[];for(const l of [...L].sort((a,b)=>(b===sel)-(a===sel))){const [x,y]=pt(l.x,l.z);c.beginPath();c.arc(x,y,l===sel?8:5,0,7);c.fillStyle=l===sel?'#8c5a12':'#2d5560';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();const t=c.measureText(l.nombre).width,r=[x+10,y-9,t+8,18];if(l===sel||!cajas.some(q=>r[0]<q[0]+q[2]&&q[0]<r[0]+r[2]&&r[1]<q[1]+q[3]&&q[1]<r[1]+r[3])){cajas.push(r);c.lineWidth=3.5;c.strokeStyle='rgba(255,255,255,.92)';c.strokeText(l.nombre,x+11,y);c.fillStyle='#20262a';c.fillText(l.nombre,x+11,y)}}
  if(sel?.libre){const [x,y]=pt(sel.x,sel.z);c.beginPath();c.arc(x,y,8,0,7);c.fillStyle='#8c5a12';c.fill();c.stroke()}
  const marca=(q,color,letra)=>{const [x,y]=pt(q.x,q.z);c.beginPath();c.arc(x,y,9,0,7);c.fillStyle=color;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.textAlign='center';c.fillText(letra,x,y+.5);c.textAlign='left'};if(coche)marca(coche,'#1f4e8c','C');marca(yo,'#a33b2c','T')
 }
 const ajusta=()=>{k=Math.min(cv.clientWidth/430,cv.clientHeight/640)||1;sucio=true};ajusta()
 const zoom=(f,x,y)=>{const X=cx+(x-cv.clientWidth/2)/k,Z=cz+(y-cv.clientHeight/2)/k;k=Math.min(9,Math.max(.5,k*f));cx=X-(x-cv.clientWidth/2)/k;cz=Z-(y-cv.clientHeight/2)/k;sucio=true}
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)},{passive:false});cv.addEventListener('pointerdown',e=>{arr={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!arr)return;const dx=e.clientX-arr.x,dy=e.clientY-arr.y;arr.m+=Math.abs(dx)+Math.abs(dy);cx-=dx/k;cz-=dy/k;arr.x=e.clientX;arr.y=e.clientY;sucio=true})
 cv.addEventListener('pointerup',e=>{const a=arr;arr=null;if(!a||a.m>6)return;const x=cx+(e.offsetX-cv.clientWidth/2)/k,z=cz+(e.offsetY-cv.clientHeight/2)/k;let m=16/k,r=null;for(const l of L){const d=Math.hypot(l.x-x,l.z-z);if(d<m){m=d;r=l}}pon(r??{id:null,libre:true,nombre:'Punto del plano',x,z})})
 const tecla=e=>{if(e.code==='Escape'||e.code==='KeyM'){cierra();e.preventDefault()}else if(e.code==='Enter'&&sel&&document.activeElement?.tagName!=='BUTTON')va();if(!['Tab','Enter','Space'].includes(e.code))e.stopImmediatePropagation()};addEventListener('keydown',tecla,true);bot[0]?.focus();dibuja();abierto={cierra,pon,va,lugares:L};return abierto
}
