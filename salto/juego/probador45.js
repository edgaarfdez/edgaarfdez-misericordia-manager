// Elección y aspecto del protagonista. Se dibuja con el mismo motor, piel, pelo y telas que en la partida: lo que se ve es lo que se juega.
import * as T from 'three'
import {persona45,PROTAGONISTAS,ROSTROS,ROPAS,datosDe} from '../gente/persona45.js'
import {PEINADOS45} from '../gente/reparto45.mjs'
import {luzPersona,ilumina,sombra} from '../interior/gente45.js'
import {enlace45} from '../enlace45.js'
import {minis45} from './minis45.js'
const CSS=`#probador45{position:fixed;inset:0 0 0 auto;z-index:58;width:min(440px,100vw);padding:26px 26px 20px;overflow:auto;box-sizing:border-box;color:#ede8dc;font:400 14px/1.45 system-ui,sans-serif;background:linear-gradient(90deg,rgba(17,20,23,.0),rgba(17,20,23,.86) 9%,rgba(17,20,23,.95) 24%);padding-left:58px}
#probador45 h2{background:none;color:inherit;padding:0;font:600 24px/1.15 Georgia,serif;margin:0 0 4px}#probador45 p{margin:0 0 16px;opacity:.72}#probador45 h3{font:600 12px/1 system-ui;letter-spacing:.04em;margin:18px 0 9px;color:#d9b571}
#probador45 .gente{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#probador45 .gente button{padding:0;aspect-ratio:3/4;border:0;border-radius:9px;overflow:hidden;background:#2b3135;cursor:pointer;position:relative;color:#ede8dc;box-shadow:0 0 0 1px rgba(255,255,255,.10)}
#probador45 .gente img{width:100%;height:100%;object-fit:cover;display:block}#probador45 .gente span{position:absolute;inset:auto 0 0 0;font-size:11px;line-height:1.15;padding:14px 5px 5px;background:linear-gradient(transparent,rgba(0,0,0,.78))}#probador45 [aria-pressed=true]{box-shadow:0 0 0 2px #d9b571!important}
#probador45 .fila{display:flex;gap:7px;flex-wrap:wrap}#probador45 .fila button{min-width:38px;height:34px;border:0;border-radius:8px;background:#2b3135;color:inherit;font:inherit;font-size:13px;padding:0 11px;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.10)}#probador45 .color button{width:30px;min-width:30px;height:30px;padding:0;border-radius:50%}
#probador45 label{display:block;font-size:13px;margin:0 0 10px}#probador45 input[type=text]{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px 11px;border:0;border-radius:8px;background:#24292d;color:#fff;font:inherit;box-shadow:0 0 0 1px rgba(255,255,255,.14)}#probador45 input[type=range]{width:100%;accent-color:#d9b571}
#probador45 .fin{position:sticky;bottom:-20px;display:flex;gap:9px;margin:20px -26px -20px -58px;padding:14px 26px 18px 58px;background:rgba(17,20,23,.97)}#probador45 .fin button{flex:1;height:44px;border:0;border-radius:9px;font:600 15px system-ui;cursor:pointer;background:#2b3135;color:#ede8dc}#probador45 .fin .si{flex:2;background:#d9b571;color:#1c1a15}#probador45 button:focus-visible,#probador45 input:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (max-width:700px){#probador45{inset:auto 0 0 0;width:auto;height:56vh;padding:16px 16px 14px;background:rgba(17,20,23,.94)}#probador45 .fin{margin:14px -16px -14px;padding:10px 16px 14px;bottom:-14px}}`
const ROPA=['#f1ece0','#8b9aa3','#33465a','#27333a','#5b7486','#6e2f34','#7b5b3c','#4d5a44','#1d1d1f'],PANT=['#22262b','#3a4048','#51483d','#2c3b4f','#7c7366','#8d8a80'],PELO=['#17120f','#33231a','#5a3b24','#8a6338','#a8a39b','#6b2f1c']
/** Abre el probador. fin(aceptado, aspecto) al cerrar. */
export function probador45(u,{inicial=false,fin}){
 if(!document.getElementById('css-probador45')){const s=document.createElement('style');s.id='css-probador45';s.textContent=CSS;document.head.append(s)}
 const [n0,...a0]=(u.nombre||'').split(' ');let a={base:'p1',altura:1,complexion:1,...u.aspecto45},nombre=n0==='Presidente'?'':n0,apellidos=a0.join(' '),vivo=true,persona=null,pide=0,giro=.35,arr=null,t=0,cerca=0,cercaV=0
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.05,30),L=luzPersona(),s={ad:new T.Vector3(.50,.50,.52),an:new T.Vector3(),bd:new T.Vector3(.20,.18,.16),bn:new T.Vector3()},uno=new T.Vector3(1,1,1),cero=new T.Vector3(),pie=sombra()
 const fondo=new T.Mesh(new T.SphereGeometry(9,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){vec3 n=normalize(v);float a=smoothstep(-.35,.5,n.y);vec3 c=mix(vec3(.105,.098,.088),vec3(.052,.062,.070),a);c+=vec3(.085,.074,.055)*exp(-dot(n.xy-vec2(-.05,.06),n.xy-vec2(-.05,.06))*7.);gl_FragColor=vec4(c,1.);}'}))
 const disco=new T.Mesh(new T.CircleGeometry(1.5,64).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float r=length(v)*2.;gl_FragColor=vec4(vec3(.135,.125,.108),(1.-smoothstep(.35,1.,r))*.9);}'}))
 scene.add(fondo,disco,pie);L.U.i45K.value.set(-.55,.62,.75).normalize()
 async function pon(){const k=++pide,d=datosDe({aspecto45:a});try{const q=await persona45(d);if(!vivo||k!==pide){q.destruye();return}if(persona){persona.grupo.removeFromParent();persona.destruye()}persona=q;L.poner(q.malla);scene.add(q.grupo);viste()}catch(e){console.warn('Probador:',e)}}
 const viste=()=>{if(persona)persona.grupo.scale.set(a.altura*a.complexion,a.altura,a.altura*a.complexion)}
 const ui=document.createElement('section');ui.id='probador45';ui.setAttribute('aria-label','Protagonista');document.body.append(ui);document.exitPointerLock?.()
 const mk=(p,g,x,c)=>{const e=document.createElement(g);if(x!=null)e.textContent=x;if(c)e.className=c;p.append(e);return e}
 function pinta(){
  const y=ui.scrollTop;ui.replaceChildren();mk(ui,'h2',inicial?'¿Quién preside la Cofradía?':'Tu aspecto');mk(ui,'p',inicial?'Elige a tu protagonista. Luego podrás cambiarlo en el armario de casa.':'Los cambios se guardan con la partida.')
  const nom=(rot,v,f,mx)=>{const l=mk(ui,'label',rot),i=mk(l,'input');i.type='text';i.value=v;i.maxLength=mx;i.autocomplete='off';i.oninput=()=>f(i.value)};nom('Nombre',nombre,v=>nombre=v,20);nom('Apellidos',apellidos,v=>apellidos=v,32)
  const g=mk(ui,'div',null,'gente');for(const p of PROTAGONISTAS){const b=mk(g,'button');b.type='button';b.setAttribute('aria-pressed',String(a.base===p.id));b.title=p.nombre;if(minis45[p.id]){const i=mk(b,'img');i.alt='';i.src=minis45[p.id]}mk(b,'span',p.nombre);b.onclick=()=>{a={base:p.id,altura:a.altura,complexion:a.complexion};pinta();pon()}}
  const d=datosDe({aspecto45:a}),fila=(rot,L,act,f,c='fila')=>{mk(ui,'h3',rot);const q=mk(ui,'div',null,c);L.forEach(([v,n,col])=>{const b=mk(q,'button',n);b.type='button';b.setAttribute('aria-pressed',String(v===act));if(col){b.style.background=col;b.setAttribute('aria-label',rot+' '+col)}b.onclick=()=>{f(v);pinta();pon()}})}
  // El personaje propio conserva su rostro; ropa, peinado y colores se eligen igual que en los demás
  if(!d.propio||a.cara)fila('Rostro',ROSTROS[d.talla].map((v,i)=>[v,String(i+1)]),d.cara,v=>{a.cara=v;delete a.peinado;cerca=1})
  fila('Peinado',PEINADOS45[d.talla],d.peinado,v=>{a.peinado=v;cerca=1});fila('Conjunto',ROPAS[d.talla].map((v,i)=>[v,String(i+1)]),d.ropa??(d.propio?'01':null),v=>{a.ropa=v;cerca=0})
  fila('Color de arriba',ROPA.map(c=>[c,'',c]),d.arriba,v=>a.arriba=v,'fila color');fila('Color de abajo',PANT.map(c=>[c,'',c]),d.abajo,v=>a.abajo=v,'fila color');fila('Color del pelo',PELO.map(c=>[c,'',c]),d.pelo,v=>{a.pelo=v;cerca=1},'fila color')
  fila('Gafas',[['no','Sin gafas'],['vista','De vista'],['sol','De sol']],d.gafas??'no',v=>{a.gafas=v;cerca=1})
  for(const [k,rot,min,max] of [['altura','Altura',.92,1.08],['complexion','Complexión',.9,1.14]]){mk(ui,'h3',rot);const i=mk(ui,'input');i.type='range';i.min=min;i.max=max;i.step=.01;i.value=a[k];i.setAttribute('aria-label',rot);i.oninput=()=>{a[k]=+i.value;cerca=0;viste()}}
  const f=mk(ui,'div',null,'fin');if(!inicial){const b=mk(f,'button','Cancelar');b.onclick=()=>cierra(false)}const ok=mk(f,'button',inicial?'Empezar':'Guardar','si');ok.dataset.id='probador-ok';ok.onclick=()=>cierra(true);ui.scrollTop=y
 }
 function cierra(si){if(!vivo)return;vivo=false;ui.remove();removeEventListener('pointerdown',baja);removeEventListener('pointermove',mueve);removeEventListener('pointerup',sube);removeEventListener('wheel',rueda);persona?.destruye();L.libera();fondo.geometry.dispose();fondo.material.dispose();disco.geometry.dispose();disco.material.dispose()
  const limpio=(nombre.trim()+' '+apellidos.trim()).trim().slice(0,52);fin(si,si?{aspecto:a,nombre:limpio}:null)}
 const baja=e=>{if(!ui.contains(e.target))arr=e.clientX},mueve=e=>{if(arr!=null){giro+=(e.clientX-arr)*.009;arr=e.clientX}},sube=()=>arr=null,rueda=e=>{if(!ui.contains(e.target))cerca=e.deltaY<0?1:0}
 addEventListener('pointerdown',baja);addEventListener('pointermove',mueve);addEventListener('pointerup',sube);addEventListener('wheel',rueda,{passive:true});pinta();pon()
 return {cierra,get lista(){return !!persona},get persona(){return persona},poner(o){Object.assign(a,o.a);if(o.giro!=null)giro=o.giro;if(o.cerca!=null)cerca=cercaV=o.cerca;pinta();return pon()},
  pintar(renderer,dt,aspect){t+=dt;cercaV+=(cerca-cercaV)*(1-Math.exp(-5*dt));if(persona){persona.grupo.position.set(0,0,0);persona.grupo.rotation.y=giro;persona.marcha39quieto(dt);persona.avanza(dt,false)}
   ilumina(L,s,uno,cero);const movil=innerWidth<=700,k=cercaV,y=(.93*(1-k)+1.60*k)*a.altura,d=4.9*(1-k)+1.75*k;cam.aspect=aspect;cam.fov=26;const an=Math.tan(13*Math.PI/180)*d*aspect,dx=movil?0:an*Math.min(.62,440/innerWidth),dy=movil?-.42*(1-k)-.18*k:0;cam.position.set(dx,y+dy+.05,d);cam.lookAt(dx,y+dy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   if(enlace45.post)enlace45.post.pintar(scene,cam,{exp:1.25,night:0,metros:8});else renderer.render(scene,cam)}}
}
