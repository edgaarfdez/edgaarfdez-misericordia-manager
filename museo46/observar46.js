// Observar una pieza de cerca: la cámara gira a su alrededor y al lado se lee la cartela. Ratón, dedo, flechas o mando.
import {FICHAS46} from './colocacion46.mjs'
const CSS=`#cartela46{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:58;width:min(370px,calc(100vw - 36px));max-height:calc(100vh - 110px);overflow:auto;box-sizing:border-box;padding:16px 18px 14px;background:rgba(16,19,22,.93);color:#f1ebdd;border-right:3px solid #b08d4e;font:400 14px/1.42 system-ui,sans-serif}
#cartela46 h2{margin:0;padding:0;border:0;background:none;font:600 20px/1.2 Georgia,serif}#cartela46 .fecha{margin:4px 0 10px;color:#d9b571}#cartela46 p{margin:0 0 9px}#cartela46 .estado{padding:7px 9px;background:rgba(217,181,113,.13);color:#f3dfb4}#cartela46 small{display:block;opacity:.74;font-size:12px;line-height:1.4}
#cartela46 button{margin-top:11px;padding:8px 13px;min-height:36px;border:1px solid rgba(217,181,113,.6);background:transparent;color:inherit;font:inherit;cursor:pointer}#cartela46 button:hover,#cartela46 button:focus-visible{background:#2a3a3f;outline:2px solid #d9b571;outline-offset:1px}
.observa46 .accion41,.observa46 .ayuda41,.observa46 .salir393{visibility:hidden}@media (max-width:640px){#cartela46{max-height:38vh;font-size:13px}#cartela46 h2{font-size:17px}}`
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=(k,dt)=>1-Math.exp(-k*dt)
export function observador46(P46){
 let pieza=null,a=0,e=.1,d=2,A=0,E=.1,D=2,alto=0,H=0,caja=null,mano=0,alCerrar=null
 const gira=v=>{if(pieza.sala!=='galeria'||pieza.id==='corona')return v;const f=pieza.giro*Math.PI/180;return lim(v,f-1.25,f+1.25)}   // contra la pared no hay vuelta completa
 function pinta(p){
  if(!caja){if(!document.getElementById('css46')){const s=document.createElement('style');s.id='css46';s.textContent=CSS;document.head.append(s)}caja=document.createElement('section');caja.id='cartela46';caja.setAttribute('role','dialog');document.body.append(caja)}
  const f=FICHAS46[p.id],m=(t,x,c)=>{if(!x)return;const o=document.createElement(t);o.textContent=x;if(c)o.className=c;caja.append(o);return o};caja.replaceChildren();caja.setAttribute('aria-label',f.n)
  m('h2',f.n);m('p',f.d,'fecha');m('p',f.t);m('p',f.e,'estado');if(f.s)m('small','Sin documentar o aproximado: '+f.s.replace(/^./,c=>c.toLowerCase()));m('small','Fuentes: '+f.f.join('; ')+'.')
  const b=m('button','Dejar de observar');b.dataset.id='cerrar46';b.onclick=()=>o.cerrar();document.body.classList.add('observa46');b.focus({preventScroll:true})
 }
 const o={get activo(){return !!pieza},get pieza(){return pieza},
  abrir(id,fin){const p=P46.ver(id);if(!p||!P46.existe(p))return false;pieza=p;alCerrar=fin;[D,E]=p.cerca;A=p.giro*Math.PI/180+.35;E=.1;H=0;a=A-.5;e=.22;d=D*1.35;alto=0;pinta(p);P46.espera(id);return true},
  cerrar(){if(!pieza)return;pieza=null;caja?.remove();caja=null;document.body.classList.remove('observa46');alCerrar?.();alCerrar=null},
  mirar(x,y){A=gira(A-x*1.1);E=lim(E+y*.9,-.35,1.15);mano=4},acercar(k){D=lim(D*k,pieza.cerca[1],pieza.cerca[0]*1.25)},
  /** Teclas mientras se observa. Devuelve true si era para esto. */
  tecla(k){if(!pieza)return false;if(['Escape','KeyE','KeyQ'].includes(k)){o.cerrar();return true}const g={KeyA:[.16,0],ArrowLeft:[.16,0],KeyD:[-.16,0],ArrowRight:[-.16,0]}[k];if(g){A=gira(A+g[0]);mano=4;return true}
   if(k==='KeyW'||k==='ArrowUp'){H=lim(H+.12,-pieza.mira*.75,pieza.mira*.9);mano=4;return true}if(k==='KeyS'||k==='ArrowDown'){H=lim(H-.12,-pieza.mira*.75,pieza.mira*.9);mano=4;return true}if(k==='KeyR'||k==='NumpadAdd'){o.acercar(.88);return true}if(k==='KeyF'||k==='NumpadSubtract'){o.acercar(1.13);return true}return !['Tab','Enter','Space'].includes(k)},
  camara(cam,dt,aspect,sala,J,q){
   const c=pieza.centro,S=/^tronos/.test(sala.id)?{x0:6.5,x1:19.14,y0:.3,y1:26.3,h:6.05}:sala;mano-=dt;const s=suave(6,dt);a+=(A-a)*s;e+=(E-e)*s;d+=(D-d)*s;alto+=(H-alto)*s
   const y=c.y+alto,dx=Math.sin(a)*Math.cos(e),dy=Math.sin(e),dz=Math.cos(a)*Math.cos(e);let r=d
   // Las paredes cortan el giro; la propia peana y sus postes, no
   for(const [o0,v,x0,x1] of [[c.x,dx,S.x0+.3,S.x1-.3],[c.z,dz,-S.y1+.3,-S.y0-.3],[y,dy,.18,S.h-.35]]){if(v>1e-4)r=Math.min(r,(x1-o0)/v);else if(v<-1e-4)r=Math.min(r,(x0-o0)/v)}r=Math.max(.28,r)
   cam.position.set(c.x+dx*r,y+dy*r,c.z+dz*r);cam.lookAt(c.x,y,c.z);cam.aspect=aspect;cam.fov=aspect<1?58:44;cam.updateProjectionMatrix()
   // La cartela tapa la derecha: la pieza se desplaza hacia el hueco libre
   if(aspect>1.1)cam.projectionMatrix.elements[8]=.26;else cam.projectionMatrix.elements[9]=-.30;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()
   const l=Math.hypot(q.x-cam.position.x,q.z-cam.position.z),en=((q.x-cam.position.x)*-dx+(q.z-cam.position.z)*-dz);J.visible=!(l<1.4||en>0&&en<r+.3)
  }}
 return o
}
