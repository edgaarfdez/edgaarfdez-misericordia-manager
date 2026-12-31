// Quién hay dentro: el jugador sentado o acostado, la familia con su rutina, las visitas y el público del museo.
import * as T from 'three'
import {persona45} from '../gente/persona45.js'
import {rutina,CUARTOS} from './familia45.mjs'
import {Ropa47,Durmiente47,pie47} from './dormir47.js'
const corto=a=>Math.atan2(Math.sin(a),Math.cos(a)),suave=(k,dt)=>1-Math.exp(-k*dt)
const DELANTE={sofa:.40,butaca:.36,silla:.40,oficina:.40,taburete:.30,banco:.38}
// --- Luz de interior sobre personas: ambiente de arriba y de abajo de la sonda, y una luz principal suave que da volumen ---
export function luzPersona(p){
 const U={i45A:{value:new T.Vector3()},i45B:{value:new T.Vector3()},i45K:{value:new T.Vector3(.35,.75,.55).normalize()},i45C:{value:new T.Vector3()}},copia=new Map()
 const hazlo=m=>{if(copia.has(m))return copia.get(m);const q=m.clone();q.name=m.name;q.defines={...m.defines};for(const k of ['GRAFICO38','FAROLES38','MUESTRAS38'])delete q.defines[k];q.userData={...m.userData,g38:true};const f=m.onBeforeCompile,k=m.customProgramCacheKey
  q.onBeforeCompile=(s,r)=>{f?.call(m,s,r);Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 i45A,i45B,i45K,i45C;\nvoid main() {').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 n45=(vec4(geometryNormal,0.)*viewMatrix).xyz;vec3 k45=normalize((viewMatrix*vec4(i45K,0.)).xyz);
   #ifdef STANDARD
    vec3 d45=material.diffuseColor;float ro45=max(.09,material.roughness);
   #else
    vec3 d45=diffuseColor.rgb;float ro45=.7;
   #endif
   reflectedLight.indirectDiffuse+=d45*mix(i45B,i45A,.5+.5*n45.y);float w45=clamp((dot(geometryNormal,k45)+.35)/1.35,0.,1.);reflectedLight.directDiffuse+=d45*i45C*w45*w45;
   vec3 h45=normalize(k45+geometryViewDir);float a45=ro45*ro45,nh45=clamp(dot(geometryNormal,h45),0.,1.),q45=nh45*nh45*(a45*a45-1.)+1.;reflectedLight.directSpecular+=i45C*w45*.045*min(8.,a45*a45/(q45*q45));}`)};q.customProgramCacheKey=()=>(k?k.call(m):'')+'|i45';copia.set(m,q);return q}
 return {U,copia,poner(malla){malla.traverse(o=>{if(o.isMesh&&!o.userData.fuera45){o.userData.fuera45=o.material;o.material=hazlo(o.material)}})},quitar(malla){malla.traverse(o=>{if(o.isMesh&&o.userData.fuera45){o.material=o.userData.fuera45;delete o.userData.fuera45}})},libera(){for(const m of copia.values())m.dispose()}}
}
export function ilumina(L,s,dia,noche){
 const a=L.U.i45A.value.copy(s.ad).multiply(dia).add(v1.copy(s.an).multiply(noche)),b=L.U.i45B.value.copy(s.bd).multiply(dia).add(v1.copy(s.bn).multiply(noche));L.U.i45C.value.copy(a).multiplyScalar(.75);a.multiplyScalar(.70).add(v1.copy(b).multiplyScalar(.25));b.multiplyScalar(.85).add(v1.set(.006,.006,.007))
}
const v1=new T.Vector3()
let mancha
export function sombra(){
 if(!mancha){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.5,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);mancha=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});mancha.name='Contacto45'}
 const m=new T.Mesh(new T.PlaneGeometry(.92,.92).rotateX(-Math.PI/2),mancha);m.renderOrder=.5;return m
}
export function gente45({scene,M,P,l,censo,u,p,sondea,nueva,sitios,casa,puntos}){
 const grupo=new T.Group();scene.add(grupo);const hab=new Map(),luzJ=luzPersona(),somJ=sombra();grupo.add(somJ);let vivo=true,poseJ=null,jug=null,ocupadoJ=null,t=0
 const frente=g=>[Math.sin(g*Math.PI/180),Math.cos(g*Math.PI/180)]
 const sitioDe=(tipo,pl,x,y)=>{let m=null,d=1e9;for(const s of sitios)if(s.tipo===tipo&&s.planta===pl){const q=Math.hypot(s.x-x,s.y-y);if(q<d){d=q;m=s}}return m}
 /** Dónde y cómo queda el cuerpo en un asiento o cama. */
 function postura(s){const g=s.giro*Math.PI/180,[fx,fz]=frente(s.giro);if(s.tipo==='cama')return {x:s.x,z:-s.y,y:s.planta*P.alto+s.alto,giro:g,planta:s.planta};const d=DELANTE[s.tipo]??.4;return {x:s.x+fx*d,z:-s.y+fz*d,y:s.planta*P.alto+Math.max(0,s.alto-.46),giro:g,planta:s.planta}}
 // Camas: cada una prepara su ropa la primera vez que alguien se acuesta en ella
 const ropas=new Map(),camaDe=s=>M.camas.find(c=>c.sitios.includes(s)),ropaDe=c=>{if(!ropas.has(c))ropas.set(c,new Ropa47(c,{M,scene,C:M.comunes}));return ropas.get(c)}
 const acuesta=(h,s,directo)=>{const c=camaDe(s);h.d47=new Durmiente47({cama:c,ropa:ropaDe(c),sitio:s,c:h.c,id:h.id,P,semilla:h.ficha?.par==='abuela'?1:h.ficha?.par==='hijo'?3:typeof h.id==='number'?h.id:5,directo})}
 let dJ=null
 const pie=s=>{if(s.tipo==='cama')return pie47(camaDe(s),s,P);const [fx,fz]=frente(s.giro);for(const [a,b] of [[1,0],[.8,.7],[.8,-.7],[.2,1],[.2,-1]]){const d=s.tipo==='cama'?1.35:.78,x=s.x+(fx*a+fz*b)*d,z=-s.y+(fz*a-fx*b)*d;if(P.libre(x,z,s.planta,.21))return {x,z,planta:s.planta}}return {x:s.x+fx*.8,z:-s.y+fz*.8,planta:s.planta}}
 // --- Habitantes ---
 function nuevo(id,datos,donde,ficha){
  const h={id,ficha,x:donde.x,z:donde.z,y:0,planta:donde.planta??0,giro:donde.giro??0,ruta:null,i:0,v:0,act:null,fase:'pie',luz:nueva(),L:luzPersona(),som:sombra(),listo:false,quieto:0,tc:0};P.situa(h);hab.set(id,h);grupo.add(h.som);h.som.visible=false
  persona45(datos,{semilla:typeof id==='number'?id*31:7}).then(c=>{if(!vivo||!hab.has(id)){c.destruye();return}h.c=c;h.L.poner(c.malla);grupo.add(c.grupo);h.listo=true;if(h.fase==='sitio'&&h.act?.tipo==='cama')acuesta(h,h.d.s,true);else if(h.fase==='sitio')poneClip(h,true)},e=>console.warn('Habitante:',e));return h
 }
 function clipDe(h){const c=h.act?.clip;if(!c)return 'espera';const L=Array.isArray(c)?c:[c],k=L[Math.floor(h.tc/14)%L.length];const R=h.c?.R.clips;return R?.[k]?k:h.act.tipo==='pie'?'espera':R?.sentado_mirando?'sentado_mirando':'espera'}
 function poneClip(h,ya){const k=clipDe(h);if(h.c.nombre!==k){h.c.prio=0;h.c.pon(k,{fundido:ya?0:.5,prioridad:'forzado'});h.c.prio=0}}
 const clave=a=>a&&[a.tipo,a.p,a.x,a.y].join()
 function destinoDe(a){if(a.tipo==='pie'){const m=a.m??[a.x,a.y-1];return {pie:{x:a.x,z:-a.y,planta:a.p},fin:{x:a.x,z:-a.y,y:a.p*P.alto,planta:a.p,giro:Math.atan2(m[0]-a.x,-(m[1]-a.y))}}}const s=sitioDe(a.tipo,a.p,a.x,a.y);return {s,pie:pie(s),fin:postura(s)}}
 function coloca(h,a){h.act=a;const d=destinoDe(a);h.d=d;h.fase='sitio';Object.assign(h,{x:d.fin.x,z:d.fin.z,y:d.fin.y,planta:d.fin.planta,giro:d.fin.giro,ruta:null,v:0});if(h.c){if(a.tipo==='cama')acuesta(h,d.s,true);else poneClip(h,true)}}
 function manda(h,a){
  if(clave(h.act)===clave(a)){h.act=a;return}
  // Quien está en la cama se incorpora antes de ir a otra cosa
  if(h.d47){if(!h.d47.fuera){h.d47.salir();if(!h.d47.fuera)return}h.antes={x:h.d47.pie.x,z:h.d47.pie.z,planta:h.d47.cama.planta};h.d47.corta();h.d47=null}
  h.act=a;h.d=destinoDe(a);const de=h.fase==='sitio'&&h.antes?h.antes:{x:h.x,z:h.z,planta:h.planta};if(h.fase==='sitio'&&h.antes)Object.assign(h,{x:h.antes.x,z:h.antes.z,planta:h.antes.planta});P.situa(h);const r=P.ruta(de,h.d.pie);if(!r){coloca(h,a);return}h.ruta=r;h.i=0;h.fase='anda';if(h.c){h.c.prio=0;h.c.pon('espera',{fundido:.35,prioridad:'forzado'});h.c.prio=0}
 }
 function anda(h,dt){
  if(h.fase!=='anda'){h.v+=(0-h.v)*suave(9,dt);return}
  let q=h.ruta[h.i];while(q&&Math.hypot(q.x-h.x,q.z-h.z)<.14){h.i++;q=h.ruta[h.i]}
  if(!q){const f=h.d.fin;h.v=0;h.antes={...h.d.pie};h.fase='sitio';h.entra=0;h.de={x:h.x,z:h.z,y:h.y,giro:h.giro};h.planta=f.planta;if(h.act.tipo==='cama'&&h.c){h.entra=null;acuesta(h,h.d.s,false);return}if(h.c)poneClip(h);return}
  const dx=q.x-h.x,dz=q.z-h.z,d=Math.hypot(dx,dz),g=Math.atan2(dx,dz),dg=corto(g-h.giro);h.giro=corto(h.giro+Math.max(-5*dt,Math.min(5*dt,dg)))
  const paso=(h.ficha?.par==='abuela'?.72:h.ficha?.par==='hijo'?1.0:.98)*(P.enEsc(h.x,h.z)?.62:1),estorba=Math.hypot(p.x-h.x,p.z-h.z)<.62&&Math.abs(p.y-h.y)<1&&Math.cos(Math.atan2(p.x-h.x,p.z-h.z)-g)>.3
  const meta=Math.abs(dg)>1.1?.15:estorba?0:paso;h.v+=(meta-h.v)*suave(6,dt);if(estorba&&(h.quieto+=dt)>2.2){h.quieto=0;const s=Math.sin(g+1.4),c=Math.cos(g+1.4);P.mueve(h,s*.35,c*.35)}
  const m=Math.min(d,h.v*dt);h.x+=dx/d*m;h.z+=dz/d*m;const a=h.planta;P.situa(h);if(!P.enEsc(h.x,h.z)&&q.planta!==a)h.planta=q.planta
 }
 function familia(j,dt){
  if(!casa)return
  const F=u?.familia45;if(!F)return
  const finde=j.festivo||[0,6].includes(j.fecha?.getUTCDay?.()),dia=Math.floor((j.fecha?.getTime?.()||0)/864e5)
  for(const m of F.miembros){
   const n=censo.find(n=>n.id===m.n),dentro=n?n.dentro==='casa':true;let h=hab.get(m.n)
   if(!dentro){if(h&&!h.sale){h.sale=true;manda(h,{tipo:'pie',p:0,x:5.8,y:.75,m:[5.8,0],clip:'espera',id:'salir',n:'Saliendo de casa'})}if(h?.sale&&h.fase==='sitio'){quita(m.n)}continue}
   const a=rutina(m.par,j.hora,dia,finde);if(ocupadoJ&&a.tipo!=='pie'){const s=sitioDe(a.tipo,a.p,a.x,a.y);if(s===ocupadoJ)continue}
   if(!h){h=nuevo(m.n,m,{x:5.8,z:-.9,planta:0},m);h.n=n;if(t<1.5||!n)coloca(h,a);else{h.act=null;manda(h,a)}}
   h.ficha=m;if(h.sale){h.sale=false}
   if(h.charla>0){h.charla-=dt;continue}
   manda(h,a)
  }
  // visitas invitadas: esperan en el salón
  for(const n of censo)if(n.dentro==='visita'&&'c'+n.acceso===l.id&&!hab.has(n.id)){const h=nuevo(n.id,{talla:n.edad>=65?'mayora':n.id%2?'hombre':'mujer',cara:n.edad>=65?'33':n.id%2?['04','09','01','05'][n.id%4]:['18','15','13','19'][n.id%4],ropa:n.edad>=65?'10':n.id%2?['01','02','03'][n.id%3]:['06','07','08'][n.id%3]},{x:5.8,z:-.9,planta:0},{nombre:n.nombre,par:'visita'});h.n=n;h.visita=true;manda(h,{tipo:'sofa',p:0,x:2.6,y:4.62,clip:'sentado_hablando',id:'visita',n:'De visita'})}
  for(const [id,h] of hab)if(h.visita&&!censo.some(n=>n.id===id&&n.dentro==='visita'))quita(id)
 }
 const RECO=[[[25.8,2.2],[22.3,5.9]],[[12.8,6.0],[12.8,3.75]],[[8.3,9.2],[12.8,9.2]],[[8.3,15.6],[12.8,15.6]],[[3.4,4.6],[.95,4.5]],[[3.0,11.6],[.95,11.7]],[[4.7,21.9],[3.3,20.6]],[[16.9,20.0],[12.8,22]],[[17.6,9.2],[19.1,9.2]]]
 function museo(j,dt,abierto){
  if(casa)return;const cuantos=abierto?j.hora<11?2:j.hora<13?4:j.hora<16?2:4:0
  for(let i=0;i<4;i++){const id='v'+i;let h=hab.get(id);if(i>=cuantos){if(h&&!h.sale){h.sale=true;manda(h,{tipo:'pie',p:0,x:25.76,y:.8,m:[25.76,0],clip:'espera',n:'Saliendo'})}if(h?.sale&&h.fase==='sitio')quita(id);continue}
   if(!h){const muj=i%2===0;h=nuevo(id,{talla:i===3?'mayora':muj?'mujer':'hombre',cara:i===3?'33':muj?['13','19'][i>>1]:'01',ropa:i===3?'10':muj?['06','08'][i>>1]:'02'},{x:25.5,z:-1.4,planta:0},{nombre:'Visitante',par:'visitante'});h.paso=i*2;h.resto=0;const [a,m]=RECO[(h.paso)%RECO.length];if(t<1.5)coloca(h,{tipo:'pie',p:0,x:a[0],y:a[1],m,clip:'escuchar_manos_atras',n:'Visitando el museo'})}
   if(h.fase!=='anda'&&(h.resto-=dt)<=0){h.resto=11+i*3.7+(h.paso%3)*4;h.paso++;const [a,m]=RECO[(h.paso+i*2)%RECO.length],o=(i-1.5)*.55;const q=P.libre(a[0]+o,-a[1],0,.24)?a[0]+o:a[0];manda(h,{tipo:'pie',p:0,x:q,y:a[1],m,clip:['escuchar_manos_atras','espera_cadera','movil_mirar','senalar'][h.paso%3],n:'Visitando el museo'})}}
 }
 function quita(id){const h=hab.get(id);if(!h)return;hab.delete(id);h.d47?.corta();h.som.removeFromParent();if(h.c)h.c.destruye();h.L.libera()}
 function avanza(dt,j,abierto,jugador){
  t+=dt;jug=jugador;familia(j,dt);museo(j,dt,abierto)
  for(const h of hab.values()){
   anda(h,dt);if(!h.listo)continue;const c=h.c,f=h.d?.fin
   if(h.d47){avanzaCama(h,dt);continue}
   if(h.fase==='sitio'&&f){h.tc+=dt;if(h.entra!=null&&h.entra<1){h.entra=Math.min(1,h.entra+dt/.7);const k=h.entra*h.entra*(3-2*h.entra),d=h.de;h.x=d.x+(f.x-d.x)*k;h.z=d.z+(f.z-d.z)*k;h.y=d.y+(f.y-d.y)*k;h.giro=corto(d.giro+corto(f.giro-d.giro)*k)}poneClip(h)}
   const cerca=Math.hypot(p.x-h.x,p.z-h.z);if(h.charla>0&&h.act?.tipo==='pie'){h.giro=corto(h.giro+corto(Math.atan2(p.x-h.x,p.z-h.z)-h.giro)*suave(5,dt))}
   c.grupo.position.set(h.x,h.y,h.z);c.grupo.rotation.y=h.giro;const ve=Math.abs(h.y-p.y)<2||P.enEsc(p.x,p.z);c.grupo.visible=ve;h.som.visible=ve&&h.act?.tipo!=='cama';h.som.position.set(h.x,(P.enEsc(h.x,h.z)?h.y:h.planta*P.alto)+.012,h.z);if(!ve)continue
   if(h.fase==='anda'||h.v>.05)c.marcha39({v:h.v,escalera:P.enEsc(h.x,h.z),rampa:P.enEsc(h.x,h.z)?.7*Math.sign(Math.cos(h.giro)*-1||1):0,dt});else c.marcha39quieto(dt)
   if(h.act?.id!=='dormir'&&cerca<2.4&&jugador?.huesos)c.mira(v1.set(p.x,p.y+1.55,p.z).clone());else c.mira(null)
   if(c.cara&&h.act?.id==='dormir')c.cara.siente('dormido');c.avanza(dt,false);if(h.fase==='anda')c.apoya((x,z)=>P.pisa(x,z,h.planta),dt);else c.olvidaPies()
   sondea(Math.min(P.ancho-.4,Math.max(.4,h.x)),Math.min(-.4,Math.max(-P.fondo+.4,h.z)),h.planta,h.luz);ilumina(h.L,h.luz,M.comunes.dia.value,M.comunes.noche.value)
  }
  for(const r of ropas.values()){const m=r.c.planta,cx=Math.hypot(p.x-r.c.x,p.z+r.c.y);r.avanza(dt,Math.abs(m-p.planta)<.5&&cx<9||P.enEsc(p.x,p.z),cx)}
  const q=poseJ??p;somJ.position.set(q.x,(P.enEsc(p.x,p.z)?p.y:p.planta*P.alto)+.013,q.z);somJ.visible=poseJ?.tipo!=='cama'
 }
 /** Persona acostada: de lejos o en otra planta no se anima ni se dibuja; cerca, respira y cambia de postura. */
 function avanzaCama(h,dt){
  const c=h.c,D=h.d47,q=D.p,cerca=Math.hypot(p.x-q.x,p.z-q.z),ve=(Math.abs(D.y0-p.y)<2||P.enEsc(p.x,p.z))&&cerca<11;h.som.visible=false;c.grupo.visible=ve
  if(D.durmiendo&&!D.quiere&&D.t>3&&(!ve||cerca>6&&(h.salto47=(h.salto47??0)+1)%4)){D.quieto+=dt;return}
  c.marcha39quieto(dt);c.mira(null);c.cara?.siente(['duerme','tumba'].includes(D.fase)?'dormido':'cansancio');c.avanza(dt,false);c.olvidaPies();const f=D.avanza(dt);c.grupo.position.set(f.x,f.y,f.z);c.grupo.rotation.y=f.giro;h.x=f.x;h.z=f.z;h.y=f.y;h.giro=f.giro;h.planta=D.cama.planta
  sondea(Math.min(P.ancho-.4,Math.max(.4,f.x)),Math.min(-.4,Math.max(-P.fondo+.4,f.z)),h.planta,h.luz);ilumina(h.L,h.luz,M.comunes.dia.value,M.comunes.noche.value)
 }
 let sit=null
 function elige(tipos,x,z,max){let m=null,d=max;for(const s of sitios)if(tipos.includes(s.tipo)&&s.planta===p.planta&&![...hab.values()].some(h=>h.fase==='sitio'&&h.d?.s===s)){const q=Math.hypot(s.x-x,-s.y-z);if(q<d){d=q;m=s}}return m}
 return {grupo,jugador:null,hab,avanza,get duermeJ(){return !!dJ?.durmiendo},get ropas47(){return [...ropas.values()]},
  todos:()=>[p,...[...hab.values()].filter(h=>h.fase==='anda')],obstaculos:()=>[...hab.values()].filter(h=>h.listo&&h.fase!=='anda'&&h.act?.tipo==='pie'),
  presentes:()=>[...hab.values()].map(h=>h.n).filter(Boolean),
  iluminaJugador(j,s,dia,noche){if(!j.malla.userData.i45){j.malla.userData.i45=true;luzJ.poner(j.malla)}ilumina(luzJ,s,dia,noche)},
  /** Asiento o cama que ocupa el jugador mientras dura la actividad. */
  poseJugador(a){const v=a&&(a.sitio!=null?sitios[a.sitio]:null);sit=v;ocupadoJ=v;
   if(v?.tipo==='cama'&&!dJ&&jug){const c=camaDe(v);p.antes47={x:p.x,z:p.z};dJ=new Durmiente47({cama:c,ropa:ropaDe(c),sitio:v,c:jug,id:'yo',P,semilla:2})}
   if(dJ){if(v?.tipo!=='cama')dJ.salir();if(dJ.fuera){Object.assign(p,{x:dJ.pie.x,z:dJ.pie.z,giro:dJ.pie.giro});dJ.corta();dJ=null}else{const q=dJ.p;return poseJ={x:q.x,y:q.y,z:q.z,giro:q.giro,planta:dJ.cama.planta,tipo:'cama',d47:true}}}
   poseJ=v?{...postura(v),tipo:v.tipo}:null;return poseJ},
  get enCama(){return !!dJ},avanzaJ(dt){return dJ.avanza(dt)},
  asientoLibre:(x=p.x,z=p.z)=>elige(['sofa','butaca','silla','oficina','taburete','banco'],x,z,1.15),asientoCerca:(tipos,x,y,max=2.2)=>elige(tipos,x,-y,max),refresca(id){quita(id)},camaLibre:()=>elige(['cama'],p.x,p.z,1.55),indice:s=>sitios.indexOf(s),
  /** Lo que se puede usar desde donde está el jugador, lo más próximo primero. */
  objeto(){
   const sx=Math.sin(p.giro),sz=Math.cos(p.giro),L=[];for(const h of hab.values())if(h.listo&&Math.abs(h.y-p.y)<1.6){const d=Math.hypot(h.x-p.x,h.z-p.z);if(d<1.75)L.push({tipo:'persona',h,d:d*.8})}
   for(const q of puntos)if(q.p===p.planta){const d=Math.hypot(q.x-p.x,-q.y-p.z);if(d<q.r)L.push({tipo:'punto',q,d:d+(q.id==='salir'?.25:0)})}
   const s=elige(['sofa','butaca','silla','oficina','taburete','banco'],p.x,p.z,1.1);if(s)L.push({tipo:'asiento',s,d:Math.hypot(s.x-p.x,-s.y-p.z)+.12});const c=elige(['cama'],p.x,p.z,1.5);if(c)L.push({tipo:'cama',s:c,d:Math.hypot(c.x-p.x,-c.y-p.z)*.72})
   void sx;void sz;return L.sort((a,b)=>a.d-b.d)[0]??null
  },
  charla(h,s=9){h.charla=s;if(h.act?.tipo==='pie'&&h.c){h.c.prio=0}},cuarto:h=>CUARTOS[h.ficha?.par],
  destruir(){vivo=false;dJ?.corta();dJ=null;for(const h of hab.values())h.d47?.corta();for(const r of ropas.values())r.destruir();ropas.clear();if(jug?.malla.userData.i45){luzJ.quitar(jug.malla);delete jug.malla.userData.i45}luzJ.libera();for(const id of [...hab.keys()])quita(id);grupo.removeFromParent()}}
}
