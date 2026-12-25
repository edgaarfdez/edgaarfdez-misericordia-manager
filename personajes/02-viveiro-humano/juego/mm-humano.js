// Viveiro Humano 2.0 · persona completa sobre la biblioteca 1.0 (three.js r180): capas con máscara, mirada, cara, eventos, direcciones y pies al terreno.
// Solo dibuja y avisa. Qué hace cada uno, por qué y cuándo lo decide el juego.
import * as T from 'three'
import {Individuo,ikDos} from '../../01-movimiento-humano/juego/mm-animacion.js'
import {Cara,CARA_DE_CLIP} from './cara.js'
export {Biblioteca,Multitud,vestuario,ARMARIO,TALLAS} from '../../01-movimiento-humano/juego/mm-animacion.js'
export {Cara,EMOCIONES,CARA_DE_CLIP} from './cara.js'
/** Familias de clips: las cuatro primeras son de la 1.0. */
export const FAMILIAS=['desplazamiento','vida','social','religiosa','movimiento','posturas','gestos','cotidiano','transporte','deporte','culto']
/** Cuánto manda una capa sobre cada hueso. Lo que no aparece sigue con el movimiento de base. */
const BRAZO=l=>({[`clavicle_${l}`]:1,[`upperarm_${l}`]:1,[`giro_brazo_${l}`]:1,[`lowerarm_${l}`]:1,[`giro_antebrazo_${l}`]:1,[`hand_${l}`]:1,[`indice_01_${l}`]:1,[`indice_02_${l}`]:1,[`dedos_01_${l}`]:1,[`dedos_02_${l}`]:1,[`pulgar_${l}`]:1,[`pulgar_02_${l}`]:1})
export const MASCARAS={
 superior:{spine_01:.25,spine_02:.6,spine_03:.9,neck_01:.85,head:.85,objeto:1,...BRAZO('l'),...BRAZO('r')},
 brazos:{spine_03:.35,objeto:1,...BRAZO('l'),...BRAZO('r')},brazo_izq:BRAZO('l'),brazo_der:BRAZO('r'),cabeza:{neck_01:1,head:1}}
/** Quién interrumpe a quién. Un clip solo cede ante otro de prioridad igual o mayor (o cuando termina). */
export const PRIORIDAD={espera:0,marcha:1,gesto:2,interaccion:3,accion:4,reaccion:5,forzado:9}
export const PRIORIDAD_DE_FAMILIA={desplazamiento:1,movimiento:1,posturas:0,gestos:2,social:2,vida:3,cotidiano:3,transporte:3,deporte:4,religiosa:3,culto:3}
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),Y=new T.Vector3(0,1,0),lim=(x,a,b)=>Math.min(b,Math.max(a,x)),corto=a=>Math.atan2(Math.sin(a),Math.cos(a))
function giraMundo(h,q){h.parent.getWorldQuaternion(q3);h.quaternion.premultiply(q3.clone().invert().multiply(q).multiply(q3));h.updateMatrixWorld(true)}

export class Humano extends Individuo{
 /** R: talla cargada. modelo: escena propia con el mismo esqueleto (protagonista, conjunto…); si falta, el cuerpo de la 1.0. */
 constructor(R,{modelo,semilla=Math.random()*1e6,...o}={}){
  super(modelo?{...R,modelos:{...R.modelos,propio:modelo}}:R,{...o,lod:modelo?'propio':o.lod??1})
  this.capas=[];this.oyentes={};this.cara=new Cara(this.malla,semilla);if(!this.cara.tiene)this.cara=null;this.ojeada={y:0,p:0,k:0};this.objetivo=null;this.prio=0;this.pies={l:0,r:0};this.reposo={};for(const n in this.huesos)this.reposo[n]=this.huesos[n].quaternion.clone();this.L=Object.values(this.huesos).filter(h=>h.isBone&&h.name!=='Root').map(h=>({h,q:h.quaternion.clone(),p:h.position.clone(),mq:h.quaternion.clone(),mp:h.position.clone(),dq:new T.Quaternion(),dp:new T.Vector3()}));this.inercia=null}
 /** Añade una cabeza (rostro) al cuerpo: comparte huesos, así que se mueve con él. */
 ponCabeza(escena){const H=this.huesos;const L=[];escena.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});for(const o of L){const m=o.clone();m.bind(new T.Skeleton(o.skeleton.bones.map(b=>H[b.name]),o.skeleton.boneInverses),o.bindMatrix);m.frustumCulled=false;this.malla.add(m)}this.cara=new Cara(this.malla);if(!this.cara.tiene)this.cara=null;return this}
 al(tipo,f){(this.oyentes[tipo]??=[]).push(f);return this}
 emite(tipo,d){for(const f of this.oyentes[tipo]||[])f(d,this)}
 tiene(n){return !!this.R.clips[n]}
 /** Clip de cuerpo entero. Devuelve false si lo que está sonando tiene más prioridad. */
 pon(nombre,o={}){
  const f=this.R.fichas[nombre];if(!f){if(o.siFalta&&o.siFalta!==nombre)return this.pon(o.siFalta,{...o,siFalta:null});throw Error(`La talla ${this.R.talla} no tiene el clip ${nombre}`)}
  const p=PRIORIDAD[o.prioridad]??o.prioridad??PRIORIDAD_DE_FAMILIA[f.familia]??1;if(this.nombre&&p<this.prio&&!this.acabado&&!this.ficha.ciclo)return false
  if(nombre!==this.nombre||!f.ciclo){this.tEv=o.inicio??-1e-6;this.prio=p}
  const antes=this.accion,mismo=nombre===this.nombre&&f.ciclo,d=o.fundido??.3;super.pon(nombre,{...o,fundido:0});if(antes&&!mismo)this.inercia=d>0?{t:0,d,nueva:true}:null;if(this.cara&&this.cara.auto!==false)this.cara.siente(CARA_DE_CLIP[nombre]||this.animo||'neutra');return this}
 /** Estado de ánimo de fondo: el que queda cuando el clip no trae el suyo. */
 siente(e,k=1){this.animo=e;this.cara?.siente(e,k);return this}
 /** Gesto por encima de lo que esté haciendo: andar y hablar, sentarse y saludar… zona: ver MASCARAS. */
 gesto(nombre,{zona='superior',fundido=.28,ritmo=1,veces,peso=1,prioridad=0}={}){
  const c=this.R.clips[nombre],f=this.R.fichas[nombre];if(!c)throw Error('Sin clip '+nombre);const M=MASCARAS[zona],viva=this.capas.find(k=>k.zona===zona&&!k.sale);if(viva){if(viva.nombre===nombre&&f.ciclo)return viva;if(viva.prioridad>prioridad&&!viva.ciclo)return null;viva.sale=fundido}
  const P=[];for(const t of c.tracks){const [h,p]=t.name.split('.');if(p==='quaternion'&&M[h]&&this.huesos[h])P.push([this.huesos[h],t.createInterpolant(),M[h],0]);else if(p==='position'&&h==='objeto'&&M.objeto&&this.huesos.objeto)P.push([this.huesos.objeto,t.createInterpolant(),1,1])}
  const k={nombre,zona,P,t:0,w:0,dur:f.duracion_s,ciclo:f.ciclo,ritmo,peso,entra:fundido,sale:0,quedan:veces??(f.ciclo?Infinity:1),ficha:f,prioridad};this.capas.push(k);if(this.cara&&this.cara.auto!==false&&CARA_DE_CLIP[nombre])this.cara.siente(CARA_DE_CLIP[nombre]);return k}
 sueltaGesto(zona,fundido=.28){for(const k of this.capas)if(!zona||k.zona===zona)k.sale||=fundido;return this}
 get gesticula(){return this.capas.some(k=>!k.sale)}
 /** Mira a un punto del mundo (Vector3) o a otro Humano; null deja la mirada libre. */
 mira(q){this.objetivo=q;if(!q)this.cara?.vaga();return this}
/** Cambio de clip por inercia: entra el nuevo entero y la diferencia con la postura que había se apaga sola. Aguanta que se cambie de idea a medio cambio. */
 funde(dt){
  for(const b of this.L){b.mq.copy(b.h.quaternion);b.mp.copy(b.h.position)}
  const I=this.inercia;if(I){if(I.nueva){I.nueva=false;for(const b of this.L){b.dq.copy(b.h.quaternion).invert().premultiply(b.q);if(b.dq.w<0)b.dq.set(-b.dq.x,-b.dq.y,-b.dq.z,-b.dq.w);b.dp.copy(b.p).sub(b.h.position)}}
   I.t+=dt;const u=Math.min(1,I.t/I.d),w=1-u*u*u*(u*(6*u-15)+10);if(u>=1)this.inercia=null;else for(const b of this.L){b.h.quaternion.premultiply(q1.identity().slerp(b.dq,w));b.h.position.addScaledVector(b.dp,w)}}
  for(const b of this.L){b.q.copy(b.h.quaternion);b.p.copy(b.h.position)}}
 avanza(dt,mueve=true){
  for(const b of this.L){b.h.quaternion.copy(b.mq);b.h.position.copy(b.mp)}   // el mezclador solo escribe lo que cambia: se le devuelve su propia postura antes de seguir
  const t0=this.accion.time;const r=super.avanza(dt,mueve),f=this.ficha;this.funde(dt)
  if(f.rumbo&&f.velocidad_m_s&&!this.R.raices[this.nombre]){const a=this.grupo.rotation.y+f.rumbo*Math.PI/180,d=f.velocidad_m_s*dt*this.ritmo;const x=Math.sin(a)*d,z=Math.cos(a)*d;if(mueve){this.grupo.position.x+=x-r.x;this.grupo.position.z+=z-r.z}r.x=x;r.z=z}
  this.eventos(t0,this.accion.time,f);this.aplicaCapas(dt);this.miraYa(dt);this.cara?.avanza(dt);return r}
 eventos(a,b,f){
  const D=f.duracion_s,da=x=>f.ciclo?(b>=a?x>a&&x<=b:x>a||x<=b):x>(this.tEv??a)&&x<=b;for(const [l,k] of [['l','izq'],['r','der']])for(const x of f.pisadas_s?.[k]||[])if(da(x%D))this.emite('pisada',{lado:l,clip:this.nombre,velocidad:(f.velocidad_m_s||1)*this.ritmo})
  for(const [x,n] of f.eventos||[])if(da(x))this.emite('evento',{nombre:n,clip:this.nombre});for(const x of f.golpes_s||[])if(da(Math.max(x,1e-4)))this.emite('evento',{nombre:'palma',clip:this.nombre});if(!f.ciclo&&b>=D-1e-3&&a<D-1e-3)this.emite('fin',{clip:this.nombre});this.tEv=null}
 aplicaCapas(dt){
  for(const k of this.capas){const a=k.t;k.t+=dt*k.ritmo;if(k.t>=k.dur){if(k.ciclo&&--k.quedan>0)k.t%=k.dur;else if(!k.ciclo&&--k.quedan>0)k.t=0;else{k.t=k.dur-1e-4;k.sale||=.25}}else if(!k.ciclo&&k.quedan<=1&&k.t>k.dur-.25)k.sale||=.25
   for(const [x,n] of k.ficha.eventos||[])if(x>a&&x<=k.t)this.emite('evento',{nombre:n,clip:k.nombre})
   k.w=k.sale?Math.max(0,k.w-dt/k.sale):Math.min(1,k.w+dt/k.entra);const w=k.w*k.w*(3-2*k.w)*k.peso;for(const [h,i,m,pos] of k.P){const e=i.evaluate(k.t);if(pos)h.position.lerp(v1.fromArray(e),w);else h.quaternion.slerp(q1.fromArray(e),w*m)}}
  if(this.capas.some(k=>k.sale&&k.w<=0)){this.capas=this.capas.filter(k=>!(k.sale&&k.w<=0));if(!this.capas.length&&this.cara&&this.cara.auto!==false)this.cara.siente(CARA_DE_CLIP[this.nombre]||this.animo||'neutra')}}
 miraYa(dt){
  const o=this.ojeada,H=this.huesos;let ty=0,tp=0,quiere=0;this.grupo.updateMatrixWorld(true)
  if(this.objetivo){const p=this.objetivo.huesos?this.objetivo.huesos.head.getWorldPosition(v2).add(v3.set(0,.07,0)):v2.copy(this.objetivo);H.head.getWorldPosition(v1);v1.y+=.07;p.sub(v1);const d=Math.hypot(p.x,p.z);ty=corto(Math.atan2(p.x,p.z)-this.grupo.rotation.y);tp=Math.atan2(p.y,d);quiere=Math.abs(ty)<1.92&&d>.12?1:0}
  o.k+=(quiere-o.k)*(1-Math.exp(-4.5*dt));if(quiere){o.y+=(ty-o.y)*(1-Math.exp(-6.5*dt));o.p+=(tp-o.p)*(1-Math.exp(-6.5*dt))}
  if(o.k<.01){if(!this.objetivo)this.cara?.vaga();return}
  // cuánto gira ya la cabeza por el clip, y lo que falta hasta el objetivo
  H.head.getWorldQuaternion(q1);v3.set(0,0,1).applyQuaternion(q1);const hy=corto(Math.atan2(v3.x,v3.z)-this.grupo.rotation.y),hp=Math.asin(lim(v3.y,-1,1)),y=lim(o.y,-1.22,1.22),p=lim(o.p,-.6,.6),dy=corto(y-hy)*o.k*.86,dp=(p-hp)*o.k*.8,g=this.grupo.rotation.y
  const eje=v1.set(Math.cos(g+hy),0,-Math.sin(g+hy)).clone();for(const [h,m] of [['spine_03',.16],['neck_01',.36],['head',.48]]){if(!H[h])continue;giraMundo(H[h],q2.setFromAxisAngle(Y,dy*m));giraMundo(H[h],q2.setFromAxisAngle(eje,-dp*m))}
  if(this.cara){H.head.getWorldQuaternion(q1);v3.set(0,0,1).applyQuaternion(q1);const cy=corto(Math.atan2(v3.x,v3.z)-g),cp=Math.asin(lim(v3.y,-1,1));if(quiere)this.cara.mira(corto(ty-cy),tp-cp);else this.cara.vaga()}}
 /** Pies al terreno, con la planta inclinada según la pendiente y la pelvis siguiendo al pie más bajo. altura(x,z) → cota o null. */
 pisa(altura,dt=1/60,max=.34){
  this.grupo.updateMatrixWorld(true);const H=this.huesos,y0=this.grupo.position.y,E=this.grupo.scale.y,k=1-Math.exp(-16*dt),n={};let baja=0
  for(const l of 'lr'){const F=H['foot_'+l];F.getWorldPosition(v1);const h=altura(v1.x,v1.z);this.pies[l]+=((h==null?0:lim(h-y0,-max,max))-this.pies[l])*k;baja=Math.min(baja,this.pies[l]);const s=.11,g=this.grupo.rotation.y,a=altura(v1.x+Math.sin(g)*s,v1.z+Math.cos(g)*s),b=altura(v1.x-Math.sin(g)*s,v1.z-Math.cos(g)*s);n[l]=a==null||b==null||Math.abs(a-b)>.12?0:Math.atan2(a-b,2*s)}
  this.baja=(this.baja??0)+(baja-(this.baja??0))*k;H.pelvis.position.y+=this.baja/E;this.grupo.updateMatrixWorld(true);const g=this.grupo.rotation.y,eje=new T.Vector3(Math.cos(g),0,-Math.sin(g))
  for(const l of 'lr'){const F=H['foot_'+l];F.getWorldPosition(v1);F.getWorldQuaternion(q1);const Q=q1.clone();v1.y+=this.pies[l]-this.baja;ikDos(H['thigh_'+l],H['calf_'+l],F,v1);F.parent.getWorldQuaternion(q2);const alto=lim(1-(v1.y-y0-this.pies[l]-.10*E)/.10,0,1);Q.premultiply(q3.setFromAxisAngle(eje,-lim(n[l],-.42,.42)*alto));F.quaternion.copy(q2.invert().multiply(Q));F.updateMatrixWorld(true)}}
 /** Si un hueso queda con un valor imposible (dato roto, fundido entre extremos), vuelve a la postura de reposo en vez de deformar la malla. */
 vigila(){let mal=0;for(const n in this.huesos){const q=this.huesos[n].quaternion;if(!Number.isFinite(q.x+q.y+q.z+q.w)||Math.abs(q.lengthSq()-1)>.05){q.copy(this.reposo[n]);mal++}}if(mal&&!this.ficha?.ciclo)super.pon('espera',{fundido:.2});return mal}
}

/** Marcha según lo que pide el juego. dir: ángulo del movimiento respecto a donde mira el cuerpo (0 = al frente, + a su izquierda). Devuelve el clip elegido. */
export function marcha(p,{v=0,dir=0,rampa=0,escalera=false,agachado=false,estilo='andar',cansado=false,enSuelo=true,dt=1/60}={}){
 const s=p.loco??={quieto:0,sig:4,aire:0};const pon=(n,o)=>{if(p.nombre!==n&&p.tiene(n))return p.pon(n,{prioridad:'marcha',...o})!==false;return p.nombre===n}
 if(!enSuelo){s.aire+=dt;if(s.aire>.12)pon('salto_aire',{fundido:.14,prioridad:'accion'});return p.nombre}
 if(s.aire){const fuerte=s.aire>.62;s.aire=0;if(fuerte)pon('aterrizar_fuerte',{fundido:.06,prioridad:'accion'});else if(v<.4)pon('salto_aterriza',{fundido:.07,prioridad:'accion'})}
 if(p.prio>=PRIORIDAD.accion&&!p.acabado&&v<.4&&!p.ficha.ciclo)return p.nombre
 if(v<.12){
  if(agachado){pon(p.nombre==='agacharse'&&!p.acabado?'agacharse':p.nombre==='agachado'||p.nombre==='agacharse'?'agachado':'agacharse',{fundido:.18});return p.nombre}
  if(p.nombre==='agachado'||p.nombre==='andar_agachado'){pon('incorporarse_agachado',{fundido:.15});return p.nombre}
  if(p.nombre==='incorporarse_agachado'&&!p.acabado)return p.nombre
  const f=p.ficha,esMarcha=!f||f.velocidad_m_s||f.raiz||p.acabado;if(esMarcha){pon(cansado?'recuperar_aliento':'espera',{fundido:.26});s.quieto=0;s.sig=5+Math.random()*7;p.ritmo=1}
  else if((s.quieto+=dt)>s.sig&&/^espera|^recuperar_aliento/.test(p.nombre)){s.quieto=0;s.sig=7+Math.random()*9;const L=['espera','espera_b','espera_c','espera_un_bolsillo','espera_brazos_cruzados','espera_cadera'].filter(n=>n!==p.nombre&&p.tiene(n));if(L.length)pon(L[Math.random()*L.length|0],{fundido:.6})}
  return p.nombre}
 let c;const a=Math.abs(corto(dir)),l=dir>0?'izq':'der',de=(n,x)=>p.nombre===n?x-.18:x
 if(agachado&&p.tiene('andar_agachado'))c='andar_agachado'
 else if(escalera&&v<2.1)c=(rampa>0?'subir':'bajar')+'_escaleras'+(v>1.05&&p.tiene('subir_escaleras_rapido')?'_rapido':'')
 else if(a>2.55)c='andar_atras';else if(a>1.95)c='diagonal_atras_'+l;else if(a>1.12)c='lateral_'+l;else if(a>.42&&v<1.9)c='diagonal_'+l
 else if(v>=de('esprint',4.05)&&p.tiene('esprint'))c='esprint';else if(v>=de('correr',2.85))c='correr';else if(v>=de('trote',2.28)&&p.tiene('trote'))c='trote';else if(v>=de('andar_deprisa',1.78))c='andar_deprisa'
 else c=rampa>.07?(rampa>.14?'cuesta_arriba_fuerte':'cuesta_arriba'):rampa<-.07?(rampa<-.14?'cuesta_abajo_fuerte':'cuesta_abajo'):cansado?'andar_cansado':estilo
 if(!p.tiene(c))c='andar';pon(c,{fundido:.22});p.ritmo=lim(v/((p.ficha.velocidad_m_s||1.3)*p.grupo.scale.y),.6,1.65);return p.nombre}

/** Conversación entre dos o más Humanos quietos: se orientan, se miran y hablan por turnos. El juego la crea, la avanza y la termina. */
export class Charla{
 constructor(gente,{tono='normal',frases}={}){this.g=gente;this.tono=tono;this.frases=frases;this.turno=0;this.t=0;this.v=0;const c=new T.Vector3();for(const p of gente)c.add(p.grupo.position);c.divideScalar(gente.length);this.c=c;this.toca()}
 toca(){const n=this.g.length,h=this.g[this.turno%n],D={normal:['conversar_a','conversar_b','conversar_c','conversar_d','conversar_e','conversar_f'],viva:['conversar_viva','conversar_b','conversar_e'],enfado:['discutir','discutir_b']}[this.tono].filter(c=>h.tiene(c)),E=['escuchar_a','escuchar_b','escuchar_c','escuchar_manos_atras','espera_bolsillos'],fr=this.frases?.[this.v]
  this.g.forEach((p,i)=>{const o=this.g[(this.turno+1)%n];if(p===h){p.pon(D[Math.random()*D.length|0],{fundido:.4,prioridad:'interaccion'});p.mira(o);p.cara?.dice(fr||RELLENO[Math.random()*RELLENO.length|0]);if(this.tono==='enfado')p.cara?.siente('enfado')}else{const L=E.filter(c=>p.tiene(c));p.pon(L[(i*3+this.turno)%L.length],{fundido:.5,prioridad:'interaccion'});p.mira(h);p.cara?.calla()}})
  this.dur=fr?Math.max(2.2,fr.length*.085+.6):2.8+Math.random()*3.2;this.t=0}
 avanza(dt){for(const p of this.g){const a=Math.atan2(this.c.x-p.grupo.position.x,this.c.z-p.grupo.position.z);p.grupo.rotation.y+=corto(a-p.grupo.rotation.y)*(1-Math.exp(-5*dt))}if((this.t+=dt)>this.dur){this.turno++;this.v++;if(this.frases&&this.v>=this.frases.length)return false;this.toca()}return true}
 termina(){for(const p of this.g){p.mira(null);p.cara?.calla();p.pon('espera',{fundido:.4,prioridad:'forzado'});p.prio=0}}
}
const RELLENO=['Pois mira, onte estiven alí e non había ninguén.','¿Y qué te dijo?, porque a mí me contó otra cosa.','Ya, pero mañana dan lluvia otra vez.','Home, claro, iso xa o sabía eu.','Nos vemos luego en la plaza, a la hora de siempre.']
