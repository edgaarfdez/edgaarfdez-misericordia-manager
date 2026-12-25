// Locomoción del protagonista (0.39). Sustituye el cambio entre clips sueltos por una marcha continua:
//  · Mezcla por velocidad: paseo, andar, deprisa, trote, carrera y esprint suenan a la vez, igualados por el apoyo de cada
//    pie, y se reparten el peso según la velocidad real. La cadencia sale de la zancada: el paso siempre cuadra con el avance.
//  · Pies clavados: mientras un pie apoya se queda donde pisó (IK); al parar o girar en el sitio, los pies dan pasitos.
//  · Peso: inclinación por aceleración y curva, amortiguación al caer, respiración y cansancio.
// Los clips son los de personajes/01 y 02 (capturas CMU y propios). Aquí no hay datos ni código de otros juegos.
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Humano,marcha} from './mm-humano.js'
import {ikDos} from './mm-animacion.js'
const MUESTRAS=64,TAU=Math.PI*2,lim=(v,a,b)=>v<a?a:v>b?b:v,suave=(k,dt)=>1-Math.exp(-k*dt),corto=a=>Math.atan2(Math.sin(a),Math.cos(a)),liso=u=>u*u*(3-2*u)
const LLANO=['andar_c','andar','andar_deprisa','trote','correr','esprint'],CUESTAS=['cuesta_arriba_fuerte','cuesta_arriba','cuesta_abajo','cuesta_abajo_fuerte'],ESCALERAS=['subir_escaleras','subir_escaleras_rapido','bajar_escaleras','bajar_escaleras_rapido']
const v=new T.Vector3(),v2=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),Y=new T.Vector3(0,1,0),eje=new T.Vector3()
function giraMundo(h,g){h.parent.getWorldQuaternion(q3);h.quaternion.premultiply(q3.clone().invert().multiply(g).multiply(q3));h.updateMatrixWorld(true)}

/** Mide un clip de marcha sobre el propio esqueleto: cuándo apoya cada pie, cuánto dura el apoyo y cuánto avanza de verdad. */
export function analizar(R,nombre,cuerpo){
 const c=R.clips[nombre],D=c.duration,H=cuerpo.H,pistas=c.tracks.map(t=>{const [h,p]=t.name.split('.');return [H[h],p,t.createInterpolant()]}).filter(p=>p[0])
 const P={l:[],r:[]},n=MUESTRAS
 for(let i=0;i<n;i++){const t=i/n*D;for(const [h,p,s] of pistas)h[p].fromArray(s.evaluate(t));cuerpo.m.updateMatrixWorld(true);H.pelvis.getWorldPosition(v2);for(const l of 'lr'){H['ball_'+l].getWorldPosition(v);const b=v.clone();H['foot_'+l].getWorldPosition(v);P[l].push({z:(b.z+v.z)/2-v2.z,b:b.y,f:v.y,bz:b.z,fz:v.z})}}
 const pico=l=>P[l].reduce((a,p,i)=>p.z>P[l][a].z?i:a,0)/n*D,tL=pico('l'),tR=pico('r'),dLR=((tR-tL)%D+D)%D
 const crudo={},vs=[]
 for(const l of 'lr'){const mb=Math.min(...P[l].map(p=>p.b)),mf=Math.min(...P[l].map(p=>p.f)),C=crudo[l]=new Float32Array(n)
  for(let i=0;i<n;i++){const a=P[l][i],b=P[l][(i+1)%n],bajoB=a.b-mb<.028,bajoF=a.f-mf<.028,vz=-(bajoB?b.bz-a.bz:b.fz-a.fz)*n/D;if((bajoB||bajoF)&&vz>.05){C[i]=1;vs.push(vz)}}}
 vs.sort((a,b)=>a-b);const ficha=R.fichas[nombre].velocidad_m_s||1,vel=vs.length>6?(ficha>3.6?Math.max(ficha,vs[vs.length>>1]):vs[vs.length>>1]):ficha   // en el esprint el pie apenas apoya: manda la ficha
 const e={nombre,D,tL,dLR,vel,zancada:vel*D,pistas:c.tracks.map(t=>{const [h,p]=t.name.split('.');return [h,p==='quaternion',t.createInterpolant()]}),l:new Float32Array(n),r:new Float32Array(n)}
 // El apoyo se guarda en fase común (0 = el pie izquierdo llega delante; 0,5 = el derecho)
 for(const l of 'lr')for(let i=0;i<n;i++)e[l][i]=crudo[l][Math.floor(tiempo(e,i/n)/D*n)%n]
 return e
}
/** Fase común → segundos del clip. Cada media zancada se estira por separado: los dos pies coinciden entre clips. */
export function tiempo(e,f){f-=Math.floor(f);const t=f<.5?e.tL+f*2*e.dLR:e.tL+e.dLR+(f-.5)*2*(e.D-e.dLR);return t%e.D}
/** Reparto de pesos por velocidad entre los dos clips vecinos. Devuelve [[clip,peso]…] que suma 1. */
export function reparto(L,vel){
 if(vel<=L[0].vel)return [[L[0],1]];const u=L[L.length-1];if(vel>=u.vel)return [[u,1]]
 const k=L.findIndex(e=>e.vel>vel),a=L[k-1],b=L[k],w=liso((vel-a.vel)/(b.vel-a.vel));return [[a,1-w],[b,w]]
}

/** Mide una vez las marchas de una talla, clip a clip. */
export function* medirPaso(R){
 if(R.paso39)return
 const m=clone(R.modelos[1]),H={};m.traverse(x=>{if(x.isBone)H[x.name]=x});const cuerpo={m,H},llano=[],extra={}
 for(const n of LLANO)if(R.clips[n]){llano.push(analizar(R,n,cuerpo));yield}
 for(const n of [...CUESTAS,...ESCALERAS])if(R.clips[n]){extra[n]=analizar(R,n,cuerpo);yield}
 R.paso39={llano:llano.sort((a,b)=>a.vel-b.vel),extra}
}

export class Caminante extends Humano{
 constructor(R,o){
  super(R,o)
  if(!R.paso39)for(const _ of medirPaso(R));
  // El paseo tranquilo es otra captura, con otro braceo: solo entra cuando se pasea a propósito, no al arrancar a andar
  this.calma=R.paso39.llano;this.llano=this.calma.filter(e=>e.nombre!=='andar_c');this.extra=R.paso39.extra;this.sereno=0
  this.fase=.22;this.w=0;this.vMezcla=0;this.mezcla39=[];this.vel=0;this.contacto={l:1,r:1}
  this.pie={};for(const l of 'lr')this.pie[l]={fijo:false,x:0,z:0,g:0,dx:0,dz:0,dg:0,paso:null,h:0,n:0,visto:false}
  this.incl={a:0,l:0};this.muelle={y:0,v:0};this.golpe={x:0,z:0,vx:0,vz:0};this.bajada=0;this.aliento=0;this.pulso=0;this.escal=0;this.cuesta=0;this.cierre=0
  this.acum={};for(const b of this.L)this.acum[b.h.name]={q:new T.Quaternion(),p:new T.Vector3(),hay:false,pos:false}
 }
 /** Órdenes de este fotograma. acel y curva: aceleración hacia delante y lateral (m/s²) en ejes del cuerpo. */
 marcha39({v:vel=0,rampa=0,escalera=false,agachado=false,enSuelo=true,acel=0,curva=0,cansancio=0,paseo=false,dt=1/60}){
  this.dt39=dt;this.vel=vel
  // Lo que no es marcha (reposo, agacharse, aire, gestos de cuerpo entero) sigue siendo un clip con sus prioridades
  const mio=!agachado&&enSuelo
  if(mio){
   if(vel<.12||this.w<.02)marcha(this,{v:0,agachado:false,enSuelo,dt,cansado:cansancio>.75})
   else if(!/^espera|^recuperar/.test(this.nombre)&&(this.prio<4||this.acabado||this.ficha.ciclo)){this.pon('espera',{fundido:.18,prioridad:'forzado'});this.prio=0}
  }else marcha(this,{v:vel,rampa,escalera:false,agachado,enSuelo,dt})
  const minimo=this.llano[0].vel*.92,meta=mio?lim(vel/minimo,0,1):0
  this.w+=(meta-this.w)*suave(enSuelo?(meta<this.w?13:15):14,dt);if(this.w<.004&&!meta)this.w=0
  this.escal+=((escalera&&vel>.3?Math.sign(rampa):0)-this.escal)*suave(6,dt);this.cuesta+=(lim(rampa,-.3,.3)-this.cuesta)*suave(5,dt)
  // Mezcla: llano por velocidad; al andar, parte del peso pasa a los clips de cuesta o de escalera
  // El reparto sigue a la velocidad con un ligero retraso: dos capturas con distinto braceo no se relevan de golpe
  this.vMezcla=this.w<.05?vel:this.vMezcla+(vel-this.vMezcla)*suave(5.5,dt)
  this.sereno+=((paseo?1:0)-this.sereno)*suave(3,dt)
  const A0=reparto(this.llano,Math.max(this.vMezcla,this.llano[0].vel)),M=this.sereno<.01?A0:[...A0.map(([e,w])=>[e,w*(1-this.sereno)]),...reparto(this.calma,this.vMezcla).map(([e,w])=>[e,w*this.sereno])],E=this.extra,s=Math.abs(this.escal),anda=lim((2.1-vel)/.5,0,1)
  let k=anda*(1-s)*lim((Math.abs(this.cuesta)-.045)/.14,0,1);const sube=this.cuesta>0,fuerte=lim((Math.abs(this.cuesta)-.09)/.12,0,1),c1=E[sube?'cuesta_arriba':'cuesta_abajo'],c2=E[sube?'cuesta_arriba_fuerte':'cuesta_abajo_fuerte'];if(!c1||!c2)k=0
  const L=[];for(const [e,w] of M)L.push([e,w*(1-k)*(1-s)]);if(k>0)L.push([c1,k*(1-fuerte)],[c2,k*fuerte])
  if(s>.01){const d=this.escal>0?'subir':'bajar',a=E[d+'_escaleras'],b=E[d+'_escaleras_rapido']??a;if(a){const r=lim((vel-.55)/.5,0,1);L.push([a,s*(1-r)],[b,s*r])}else L[0][1]+=s}
  this.mezcla39=L.filter(x=>x[1]>.002)
  // Zancada mezclada: con el cuerpo casi parado los pasos son proporcionalmente más cortos y la cadencia se mantiene
  let z=0,wt=0;for(const [e,w] of this.mezcla39){z+=e.zancada*w;wt+=w}z=z/wt*this.grupo.scale.y
  const amplitud=Math.max(.3,this.w)
  if(meta>0||this.w>.05)this.fase+=lim(vel/(z*amplitud),0,2.6)*dt
  else this.fase=.22+(this.fase%1>.5?.5:0)   // el próximo paso sale del pie que quedó libre
  this.fase%=1
  let cl=0,cr=0;const i=Math.floor(this.fase*MUESTRAS)%MUESTRAS;for(const [e,w] of this.mezcla39){cl+=e.l[i]*w/wt;cr+=e.r[i]*w/wt}
  const pisa=(l,c)=>{const a=this.contacto[l];this.contacto[l]=c;if(a<.5&&c>=.5&&this.w>.3&&enSuelo)this.emite('pisada',{lado:l,clip:'marcha',velocidad:vel})}
  pisa('l',cl);pisa('r',cr)
  // Peso del cuerpo
  const I=this.incl;I.a+=(lim(acel*.028+(vel>2.4?(vel-2.4)*.012:0)-lim(rampa,-.3,.3)*-.12,-.16,.2)-I.a)*suave(9,dt);I.l+=(lim(curva*.05,-.2,.2)-I.l)*suave(8,dt)
  this.aliento+=(cansancio-this.aliento)*suave(.8,dt);this.pulso+=dt*(1.45+this.aliento*3.1)
  const m=this.muelle,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let j=0;j<n;j++){m.v+=(-190*m.y-22*m.v)*h;m.y+=m.v*h;const g=this.golpe;g.vx+=(-120*g.x-15*g.vx)*h;g.vz+=(-120*g.z-15*g.vz)*h;g.x+=g.vx*h;g.z+=g.vz*h}
 }
 /** Con el cuerpo ocupado (sentarse, gestos de cuerpo entero) la marcha se apaga y manda el clip. */
 marcha39quieto(dt){this.vel=0;this.dt39=dt;this.w=Math.max(0,this.w-dt*6);this.incl.a*=1-suave(9,dt);this.incl.l*=1-suave(9,dt)}
 /** Caída amortiguada: las rodillas ceden según la velocidad de llegada (m/s). */
 aterriza(vy){this.muelle.v-=lim(Math.abs(vy)*.62,0,2.6)}
 /** Reacción del torso a un golpe: dirección del empuje en ejes del cuerpo. */
 empuja(x,z,f=1){this.golpe.vx+=x*f*2.4;this.golpe.vz+=z*f*2.4}
 funde(dt){
  for(const b of this.L){b.mq.copy(b.h.quaternion);b.mp.copy(b.h.position)}
  if(this.w>0&&this.mezcla39.length)this.mezclar()
  const I=this.inercia;if(I){if(I.nueva){I.nueva=false;for(const b of this.L){b.dq.copy(b.h.quaternion).invert().premultiply(b.q);if(b.dq.w<0)b.dq.set(-b.dq.x,-b.dq.y,-b.dq.z,-b.dq.w);b.dp.copy(b.p).sub(b.h.position)}}
   I.t+=dt;const u=Math.min(1,I.t/I.d),w=1-u*u*u*(u*(6*u-15)+10);if(u>=1)this.inercia=null;else for(const b of this.L){b.h.quaternion.premultiply(q.identity().slerp(b.dq,w));b.h.position.addScaledVector(b.dp,w)}}
  for(const b of this.L){b.q.copy(b.h.quaternion);b.p.copy(b.h.position)}
 }
 mezclar(){
  const A=this.acum;for(const k in A)A[k].hay=A[k].pos=false;let s=0
  for(const [e,w] of this.mezcla39){s+=w;const t=tiempo(e,this.fase),u=w/s
   for(const [h,giro,i] of e.pistas){const a=A[h];if(!a)continue;const r=i.evaluate(t)
    if(giro){q.fromArray(r);if(a.hay)a.q.slerp(q,u);else{a.q.copy(q);a.hay=true}}else{v.fromArray(r);if(a.pos)a.p.lerp(v,u);else{a.p.copy(v);a.pos=true}}}}
  const w=liso(this.w);for(const b of this.L){const a=A[b.h.name];if(a.hay)b.h.quaternion.slerp(a.q,w);if(a.pos)b.h.position.lerp(a.p,w)}
 }
 /** Pies en el suelo de verdad. altura(x,z) → cota o null. Se llama después de avanza(). */
 apoya(altura,dt=1/60,{suelto=false}={}){
  const H=this.huesos,G=this.grupo,y0=G.position.y,E=G.scale.y,g=G.rotation.y,sg=Math.sin(g),cg=Math.cos(g),marchando=this.w>.12||this.vel>.15
  G.updateMatrixWorld(true)
  // Inclinación del cuerpo alrededor de la cadera; la cabeza compensa y sigue mirando al frente
  const I=this.incl,go=this.golpe,resp=Math.sin(this.pulso)*(.008+.022*this.aliento)
  const ade=I.a+go.z*.9,lat=I.l+go.x*.9
  if(Math.abs(ade)+Math.abs(lat)>.001){
   q2.setFromAxisAngle(eje.set(cg,0,-sg),ade).multiply(q.setFromAxisAngle(v2.set(sg,0,cg),-lat));giraMundo(H.pelvis,q.identity().slerp(q2,.55));giraMundo(H.spine_02,q.identity().slerp(q2,.45));giraMundo(H.neck_01,q.identity().slerp(q2.invert(),.7))}
  giraMundo(H.spine_03,q.setFromAxisAngle(eje.set(cg,0,-sg),-resp));for(const l of 'lr'){const c=H['clavicle_'+l];if(c)c.position.y+=resp*.12}
  const S={};let baja=0
  for(const l of 'lr'){
   const P=this.pie[l],F=H['foot_'+l],B=H['ball_'+l];F.getWorldPosition(v);B.getWorldPosition(v2);const ax=v.x,ay=v.y,az=v.z,bx=v2.x,bz=v2.z,gp=g   // el giro del pie se mide con el del cuerpo: con el talón levantado, la planta no da un rumbo fiable
   if(!P.visto){P.visto=true;P.fijo=false;P.dx=P.dz=P.dg=0}
   if(suelto){P.fijo=false;P.paso=null;P.dx*=1-suave(14,dt);P.dz*=1-suave(14,dt);P.dg*=1-suave(14,dt)}
   else if(marchando){
    if(P.paso){P.paso=null;P.fijo=false}
    if(this.contacto[l]>=.5){
     if(!P.fijo&&!P.roto){P.fijo=true;P.x=bx+P.dx;P.z=bz+P.dz;P.g=gp+P.dg}
     if(P.fijo){P.dx=P.x-bx;P.dz=P.z-bz;P.dg=lim(corto(P.g-gp),-.8,.8);if(Math.hypot(P.dx,P.dz)>.3+.03*Math.min(4,this.vel)){P.fijo=false;P.roto=true}}   // el cuerpo se ha ido demasiado lejos: se suelta y el pie vuelve suave a su sitio
    }else P.fijo=P.roto=false
    if(!P.fijo){const k=1-suave(this.vel>2.4?20:15,dt);P.dx*=k;P.dz*=k;P.dg*=k}
   }else{
    // Parado: los dos pies están clavados. Si el cuerpo gira o la postura los pide en otro sitio, se da un paso, de uno en uno
    if(!P.fijo){P.fijo=true;P.x=bx+P.dx;P.z=bz+P.dz;P.g=gp+P.dg;P.h0=Math.max(0,this.alto?.[l]??0)}
    const O=this.pie[l==='l'?'r':'l'],d=Math.hypot(P.x-bx,P.z-bz),dg=corto(gp-P.g)
    if(!P.paso&&!O.paso&&(d>.075||Math.abs(dg)>.42||P.h0>.02)&&d+Math.abs(dg)*.2>=Math.hypot(O.x-(O.bx??O.x),O.z-(O.bz??O.z))-.02)P.paso={t:0,d:lim(.2+d*.35,.2,.36),x:P.x,z:P.z,g:P.g,a:.045+Math.min(.07,d*.22+Math.abs(dg)*.05),h:P.h0}
    if(P.paso){const p=P.paso;p.t+=dt/p.d;const u=Math.min(1,p.t),s=liso(u);P.x=p.x+(bx-p.x)*s;P.z=p.z+(bz-p.z)*s;P.g=p.g+corto(gp-p.g)*s;P.alza=Math.sin(u*Math.PI)**2*p.a+p.h*(1-s);if(u>=1){P.paso=null;P.alza=0;P.h0=0}}else P.alza=P.h0||0
    P.dx=P.x-bx;P.dz=P.z-bz;P.dg=corto(P.g-gp)
   }
   if(marchando||suelto)P.alza=0;P.bx=bx;P.bz=bz
   // Suelo bajo la puntera y bajo el talón: cota e inclinación de la planta
   const X=bx+P.dx,Z=bz+P.dz,fx=Math.sin(gp+P.dg),fz=Math.cos(gp+P.dg),h1=altura(X,Z),h0=altura(X-fx*.17,Z-fz*.17);const k=suave(P.fijo?24:marchando?10:18,dt)
   const plano=h1==null||h0==null||Math.abs(h1-h0)>.13,h=h1==null&&h0==null?0:Math.max(h1??-9,h0??-9)-y0
   P.h+=(lim(h,-.36,.36)-P.h)*k;P.n+=((plano?0:Math.atan2(h1-h0,.17))-P.n)*k
   baja=Math.min(baja,P.h);S[l]={ax,ay,az,P,F,gp}
  }
  // La cadera baja con el pie más bajo, cede al caer y no estira nunca la pierna más de lo que da
  this.bajada+=(baja-this.bajada)*suave(14,dt);let cad=this.bajada+lim(this.muelle.y,-.24,.04)
  H.pelvis.position.y+=cad/E;H.pelvis.updateMatrixWorld(true)
  const O={};let falta=0
  for(const l of 'lr'){const {ax,ay,az,P,gp}=S[l];
   // El tobillo gira alrededor de la puntera fijada
   const c=Math.cos(P.dg),s=Math.sin(P.dg),rx=ax-P.bx,rz=az-P.bz,o=O[l]=new T.Vector3(P.bx+P.dx+rx*c+rz*s,ay+P.h+(P.alza||0),P.bz+P.dz-rx*s+rz*c)
   const M=H['thigh_'+l].getWorldPosition(v),K=H['calf_'+l].getWorldPosition(v2),largo=(M.distanceTo(K)+K.distanceTo(S[l].F.getWorldPosition(new T.Vector3())))*.996,hor=Math.hypot(o.x-M.x,o.z-M.z)
   if(hor<largo){const y=M.y-o.y,max=Math.sqrt(largo*largo-hor*hor);if(this.contacto[l]>.5||!marchando)falta=Math.max(falta,y-max)}}
  falta=Math.min(falta,.12);this.cierre+=(falta-this.cierre)*suave(falta>this.cierre?30:9,dt);if(this.cierre>.0005){H.pelvis.position.y-=this.cierre/E;H.pelvis.updateMatrixWorld(true)}
  this.alto={}
  for(const l of 'lr'){const {F,P}=S[l],Q=F.getWorldQuaternion(q).clone();ikDos(H['thigh_'+l],H['calf_'+l],F,O[l])
   const alto=lim(1-(O[l].y-y0-P.h-.1*E)/.1,0,1);if(P.dg)Q.premultiply(q2.setFromAxisAngle(Y,P.dg));Q.premultiply(q2.setFromAxisAngle(eje.set(cg,0,-sg),-lim(P.n,-.45,.45)*alto))
   F.parent.getWorldQuaternion(q2);F.quaternion.copy(q2.invert().multiply(Q));F.updateMatrixWorld(true);this.alto[l]=Math.max(0,O[l].y-y0-P.h-.09*E)}
 }
 olvidaPies(){for(const l of 'lr'){const P=this.pie[l];P.visto=false;P.paso=null;P.h=P.n=0;P.alza=0}this.bajada=this.cierre=0}
}
