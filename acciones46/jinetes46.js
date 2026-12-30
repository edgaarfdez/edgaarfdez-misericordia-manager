// Motos, ciclomotores y bicicletas próximos: conductor con esqueleto en vez de óvalos. Tres como mucho; el resto sigue con la forma ligera.
import * as T from 'three'
import {persona45} from '../salto/gente/persona45.js'
import {HACER} from '../personajes/02-viveiro-humano/juego/utiles.js'
import {ikDos} from '../mise41/avatar/mm-animacion.js'
import {equipar} from '../grafico/global.js'
import {suma46} from './clips46.js'
import {enlace46} from './enlace46.js'
import {enlace43} from '../vehiculos43/enlace.js'
const QUIEN=[{talla:'hombre',cara:'03',ropa:'01'},{talla:'mujer',cara:'19',ropa:'08'},{talla:'hombre',cara:'01',ropa:'03'}],CERCA=20,SUELTA=25,Y=new T.Vector3(0,1,0)
const brillo=(c,r,m=0)=>equipar(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}))
function casco(color){const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.142,28,20,0,Math.PI*2,0,Math.PI*.70),brillo(color,.28)),v=new T.Mesh(new T.SphereGeometry(.1445,24,10,Math.PI*.18,Math.PI*.64,Math.PI*.36,Math.PI*.24),brillo(0x10151a,.08,.1)),b=new T.Mesh(new T.CylinderGeometry(.036,.036,.01,6),brillo(0x222222,.7));a.scale.set(.93,1.04,1.08);v.scale.copy(a.scale);b.visible=false;g.add(a,v,b);g.traverse(o=>{o.castShadow=true});return g}
const p1=new T.Vector3(),q1=new T.Quaternion(),E=new T.Euler()
export function crearJinetes(grupo,aviso=()=>{}){
 const S=[];let sello=0,cargando=0,vivo=true
 async function carga(i){cargando++;try{const j=await persona45(QUIEN[i],{semilla:90+i});await suma46(j.R);if(!vivo){j.destruye();return}
  const g=new T.Group(),s={i,j,g,id:null,sello:-1,bici:null,moto:null,casco:casco([0x2b3a4a,0xd8d6cf,0x7a2028][i]),s:0};g.visible=false;g.name='Jinete46';g.add(j.grupo);j.malla.traverse(o=>{for(const m of [].concat(o.material??[]))equipar(m)})
  const h=j.huesos.head;h?.add(s.casco);s.casco.position.set(0,.095,.012);j.huesos.head&&(s.casco.userData.h=h);grupo.add(g);S.push(s)}catch(e){aviso(e)}finally{cargando--}}
 function vehiculo(s,tipo,color){const k=tipo==='bicicleta'?'bici':'moto';if(!s[k]){const f=s.j.R.fichas[k==='bici'?'bici_pedalear':'moto_conducir'];s[k]=HACER[k](f.bici);s.pint=[];s[k].traverse(o=>{if(!o.isMesh)return;const c=o.material.color.getHex();o.material=equipar(o.material.clone());if(c===0x9c2b30||c===0x3b5c7c)o.userData.pinta46=1});s.g.add(s[k])}
  if(s.color!==color+k){s.color=color+k;s[k].traverse(o=>{if(o.userData.pinta46)o.material.color.setHex(color)})}return s[k]}
 /** Lo llama el dibujo del tráfico al colocar cada vehículo de dos ruedas. Devuelve 0 (sin jinete), 1 (solo jinete) o 2 (jinete y vehículo). */
 function jinete(a,x,y,z,giro,pend,incl,tipo,color,reloj){
  const d=Math.hypot(x-enlace43.x,z-enlace43.z);let s=S.find(s=>s.id===a.id);if(!s){if(d>CERCA)return 0;s=S.find(s=>s.id===null||s.sello<sello-4);if(!s){if(S.length+cargando<QUIEN.length)carga(S.length+cargando);return 0}s.id=a.id;s.clip=null;s.antes=reloj}else if(d>SUELTA){s.id=null;s.g.visible=false;return 0}
  const J=s.j,bici=tipo==='bicicleta',propio=tipo!=='moto',v=Math.abs(a.v||0),dt=Math.min(.1,Math.max(0,reloj-(s.antes??reloj)));s.antes=reloj;s.sello=sello;s.g.visible=true
  s.g.position.set(x,y,z);s.g.rotation.set(pend,giro,incl,'YXZ');if(s.bici)s.bici.visible=bici;if(s.moto)s.moto.visible=propio&&!bici;s.casco.visible=!bici
  s.pel??=(()=>{const L=[];J.malla.traverse(o=>{if(o.isMesh&&o.material.name==='PELO')L.push(o)});return L})();for(const o of s.pel)o.visible=bici
  // pedalea a ratos y deja rodar al frenar; parado apoya el pie
  s.reposa=bici&&v>.4&&(a.freno||(s.reposa?(s.pausa-=dt)>0:(s.pausa=(s.pausa??3)-dt)<-9&&((s.pausa=2.2),true)));const clip=bici?v<.35?'bici_parado':s.reposa?'bici_rodar':'bici_pedalear':v<.35?'moto_parado':'moto_conducir'
  if(clip!==s.clip){J.pon(clip,{prioridad:'forzado',fundido:s.clip?.35:0});s.clip=clip}J.ritmo=clip==='bici_pedalear'?Math.min(1.5,Math.max(.55,v/4.2)):1
  J.grupo.position.set(0,propio?0:.10,propio?0:-.08);J.avanza(dt,false)
  if(propio){const V=vehiculo(s,tipo,color),K=V.getObjectByName('bielas');s.s+=v*dt;V.traverse(o=>{if(o.name==='rueda')o.rotation.x=s.s/(bici?.335:.29)});if(K){const f=J.fichaDe?.(clip)??J.R.fichas[clip];K.rotation.x=f.bici.gira?J.accion.time/f.duracion_s*Math.PI*2:f.bici.fase??0}}
  else{s.g.updateMatrixWorld(true);const H=J.huesos;for(const l of ['l','r']){const k=l==='l'?1:-1;for(const [A,B,C,o] of [['thigh_','calf_','foot_',v<.35&&l==='l'?[.34,.09,.02]:[.21*k,.40,-.24]],['upperarm_','lowerarm_','hand_',[.345*k,.985,.335]]]){p1.set(...o);s.g.localToWorld(p1);const F=H[C+l];if(!F||!H[A+l])continue;F.getWorldQuaternion(q1);const w=q1.clone();ikDos(H[A+l],H[B+l],F,p1);F.parent.getWorldQuaternion(q1);F.quaternion.copy(q1.invert().multiply(w));F.updateMatrixWorld(true)}}}
  return propio?2:1
 }
 enlace46.jinete=jinete
 return {S,/** Se llama una vez por fotograma: apaga los que ya no se han dibujado. */ cuadro(){for(const s of S)if(s.sello<sello-3&&s.g.visible){s.g.visible=false;s.id=null}sello++},
  ocultar(){for(const s of S){s.g.visible=false;s.id=null}},destruir(){vivo=false;enlace46.jinete=null;for(const s of S){s.g.removeFromParent();s.j.destruye()}}}
}
void Y;void E
