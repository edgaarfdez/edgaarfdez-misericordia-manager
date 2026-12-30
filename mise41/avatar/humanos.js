import {transicion} from '../../vida391/acciones.mjs'
// Cuerpos con esqueleto para la vista a pie: el jugador (Individuo) y los vecinos cercanos (Multitud).
// Solo dibuja. Dónde está cada vecino y qué hace lo decide la simulación. Origen: claude/assets/animaciones-humanas y claude/assets/viveiro-humano.
import * as T from 'three'
import {leer} from './humanos41.bin'
import {Biblioteca,Multitud,ARMARIO,FAMILIAS} from './mm-humano.js'
import {Caminante,medirPaso} from './paso39.js'
import {hornearPorPasos} from './hornear39.js'
import {porPasos,cede} from '../../pasos39.mjs'
import {aligerar} from './aligerar.js'
import {crearRetratos} from '../../rescate44/retratos44.js'
import {enlace41} from '../enlace.js'
const MUJERES=new Set('Aroa Mara Sabela Elba Carme Uxía Clara Alma Lara Olalla Alba Xiana Eva Cora Sara Antía Alicia Paula María Iria Berta Noa Carmen Rosalía Mariña Estela Luz Noelia Sofía Inés Carola Ana Lidia Xela Olga Pilar Amalia Amelia Nerea Celia Maruxa Helena Nuria Anaís Xoana Elena Isabel Rocío'.split(' '))
// Descompresión nativa, fuera del hilo principal; fflate solo si el navegador no la tiene
async function infla(b){
 if(typeof DecompressionStream==='undefined')return (await import('fflate')).inflateSync(b)
 return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
}
let promesa
function biblioteca(){
 return promesa??=(async()=>{
  const z=await infla(await leer()),n=new DataView(z.buffer,z.byteOffset).getUint32(0,true),ind=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),m=new Map();let k=4+n
  for(const [r,l] of ind){m.set(r,[k,l]);k+=l}
  return new Biblioteca(async r=>{const q=m.get(r);if(!q)throw Error('Falta '+r);return z.slice(q[0],q[0]+q[1]).buffer}).abre().then(B=>{B.hay=r=>m.has(r);return B})
 })()
}
export const TRAJES=[['#1b2540','#1b2333'],['#7d2338','#262a38'],['#b9822c','#3b3f49'],['#a8967c','#4a4238'],['#2b5547','#2a2f3a']]
const CABELLO=['#302423','#533529','#241e1b']
const familias=(B,t)=>FAMILIAS.filter(f=>B.hay(`animaciones/${t}/${f}.glb`))
/** Cambia el color de una prenda sin perder sus pliegues ni su tejido. */
function tenir(m,color){
 const i=m.map?.image;if(!i)return;const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data,k=new T.Color();let s=0
 for(let j=0;j<d.length;j+=4){k.setRGB(d[j]/255,d[j+1]/255,d[j+2]/255,T.SRGBColorSpace);s+=.2126*k.r+.7152*k.g+.0722*k.b}s/=d.length/4
 const u={uTinte:{value:new T.Color(color)},uMedia:{value:Math.max(.004,s)}};m.onBeforeCompile=h=>{Object.assign(h.uniforms,u);h.fragmentShader=h.fragmentShader.replace('void main() {','uniform vec3 uTinte;uniform float uMedia;\nvoid main() {').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=uTinte*clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))/uMedia,.15,2.6);')};m.customProgramCacheKey=()=>'tinte41'
}
export async function crearJugador({ropa=0,pelo=0}={}){
 const {B}=await prepararHumanos(),R=B.tallas.hombre
 const [s,i]=TRAJES[ropa%TRAJES.length],m=(await B.gltf.parseAsync(await B.lee('modelos/MM-PRO-01.glb'),'')).scene,p=new Caminante(R,{modelo:m,semilla:41})
 p.malla.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const n=o.material.name;if(n==='PRENDA_SUPERIOR'&&ropa%TRAJES.length)tenir(o.material,s);if(n==='PRENDA_INFERIOR'&&ropa%TRAJES.length)tenir(o.material,i);if(n==='PELO'&&pelo%3)tenir(o.material,CABELLO[pelo%3])}})
 aligerar(p.malla);if(p.cara){p.cara.mallas=[];p.malla.traverse(o=>{if(o.morphTargetDictionary)p.cara.mallas.push(o)})}   // la cara mueve las piezas ya unidas
 p.pon('espera',{fundido:0});return p
}
// --- Marchas de los vecinos -------------------------------------------------------------------
// Cada persona tiene su manera de andar, siempre la misma: sale de su edad, su complexión y su número. Entre las que le van,
// se elige la que cuadra con la velocidad a la que va de verdad, para que el paso no patine.
const ANDARES={
 adulto:['andar','andar_b','andar_c','andar_lento','andar_relajado','andar_seguro','andar_timido','andar_bolsillos','andar_presumido','andar_vivo','andar_alegre'],
 robusto:['andar_corpulento','andar','andar_b','andar_c','andar_lento','andar_relajado','andar_seguro','andar_bolsillos'],
 mayor:['andar_mayor','andar_lento','andar_c','andar_relajado','andar_rodilla_mala','andar'],muymayor:['andar_mayor','andar_anciano','andar_rodilla_mala','andar_lento','andar_c'],
 nino:['andar_nino','andar_alegre','andar','andar_c','andar_euforico'],prisa:['andar_deprisa','andar_con_prisa','trote','correr']}
const PARADOS={adulto:['espera','espera_b','espera_bolsillos','espera_brazos_cruzados','espera_un_bolsillo','espera_cadera','mirar_reloj'],mayor:['espera','espera_mayor','espera_bolsillos','escuchar_manos_atras','espera_cadera'],nino:['espera','espera_c','espera_impaciente','espera_b']}
const SENTADO=['sentado_mirando','sentado_relajado','sentado'],SENTADO_HABLA='sentado_hablando',CADERA=.385   // la pelvis de los clips sentados queda 38 cm detrás del origen
const HABLA=['conversar_a','conversar_b','conversar_d','conversar_e'],OYE=['escuchar_a','escuchar_b','escuchar_c','escuchar_manos_atras']
const VECINO=[...new Set([...Object.values(ANDARES).flat(),...Object.values(PARADOS).flat(),...HABLA,...OYE,...SENTADO,SENTADO_HABLA,'andar_cansado','andar_conversando','andar_escuchando','andar_frio'])]
const TALLAS=['hombre','mujer','robusto','mayor','mayora','nino']
let listas
/** Lee los cuerpos, mide las marchas y hornea los movimientos de la multitud, cediendo el turno. Se puede adelantar en los ratos libres. */
export function prepararHumanos(){
 return listas??=(async()=>{
  const B=await biblioteca(),H={}
  const J=await B.talla('hombre',{lods:[1],familias:familias(B,'hombre')});await cede();await porPasos(medirPaso(J),6)
  for(const t of TALLAS){const R=await B.talla(t,{lods:[1],familias:familias(B,t)});await cede();H[t]=await porPasos(hornearPorPasos(R,VECINO.filter(n=>R.clips[n]),20,1),6)}
  return {B,H}
 })().catch(e=>{listas=null;throw e})
}
// Vecinos próximos. Devuelve un gestor: emitir(n,p,giro,v,...) durante el dibujo y cerrar() al terminar.
export async function crearVecinos(grupo,max=26){
 const {B,H}=await prepararHumanos(),M={}
 for(const t of TALLAS){
  const R=B.tallas[t],m=new Multitud(R,VECINO.filter(n=>R.clips[n]),{max,lod:1,fps:20,colores:B.colores,horneado:H[t]})
  m.malla.name='Vecinos41_'+t;m.malla.userData.noColision=true;m.malla.userData.ids35=[];grupo.add(m.malla)
  M[t]={m,R,libres:[],por:new Map(),n:0};await cede()
 }
 const az=(n,k)=>Math.abs(Math.sin(n*12.9898+k*78.233)*43758.5453)%1,de=(a,r)=>a[Math.floor(r*a.length)%a.length]
 let marca=0,hora=0,retratos=null
 crearRetratos(grupo,B,H,VECINO).then(r=>{retratos=r},e=>console.warn('Retratos:',e))   // hasta que llegan se dibuja el cuerpo ligero
 const todos=()=>retratos?[...Object.values(M),...retratos.grupos]:Object.values(M)
 function talla(n){const pila=(n.nombre||'').split(' ')[0],f=pila?MUJERES.has(pila):az(n.id,3)>.5
  if(n.edad<13)return 'nino';if(n.edad>=65)return f?'mayora':'mayor';return f?'mujer':az(n.id,9)>.82?'robusto':'hombre'}
 /** La marcha propia de n a la velocidad v: gusto personal y ajuste a la velocidad, con apego a la que ya lleva. */
 function marchaDe(n,t,g,v,e){
  const anc=n.edad>=78,L=v>1.85?ANDARES.prisa:t==='nino'?ANDARES.nino:t.startsWith('mayor')?(anc?ANDARES.muymayor:ANDARES.mayor):t==='robusto'?ANDARES.robusto:ANDARES.adulto,extra=v>1.85?[]:n.animo==='Cansado'?['andar_cansado']:n.pareja&&n.grupo&&n.grupo!=='deporte'?[n.id%2?'andar_conversando':'andar_escuchando']:[]
  let mejor='andar',m=1e9;[...extra,...L].forEach((c,i)=>{const f=g.R.fichas[c];if(!g.m.h.clips[c]||!f?.velocidad_m_s)return;const d=Math.abs(Math.log(v/(f.velocidad_m_s*e.escala)))*2.6+az(n.id,20+i+L.length)*.42-(c===e.clipV?.16:0)-(i<extra.length?.45:0);if(d<m){m=d;mejor=c}})
  return mejor
 }
 return {
  get lista(){return M},get retratos(){return retratos},
  abrir(){marca++},
  emitir(n,p,giro,v,dt){
   const t=n.__t41??=talla(n),suerte=az(n.id,31),g=retratos?.para(n,t,suerte,Math.hypot(p.x-enlace41.x,p.z-enlace41.z))||M[t];let e=g.por.get(n)
   if(!e){
    const otro=g.fino?M[t]:n.__c44?.g,antes=otro?.por.get(n)   // cambio de detalle: conserva clip, fase y giro
    let i=g.libres.pop()
    const tintes={piel:de(ARMARIO.piel,az(n.id,1)),pelo:de(n.edad>=62?ARMARIO.canas:ARMARIO.pelo,az(n.id,2)),superior:de(ARMARIO.superior,az(n.id,4)),inferior:de(ARMARIO.inferior,az(n.id,5)),calzado:de(ARMARIO.calzado,az(n.id,6)),...retratos?.tintes(n,t,suerte)}
    const escala=(.96+.08*az(n.id,7))*(t==='nino'?Math.min(1.12,.72+n.edad*.035):n.edad<18?.95:1)
    if(i===undefined){if(g.n>=(g.max||max))return false;i=g.m.crea({x:p.x,y:p.y,z:p.z,giro,escala,clip:'espera',fase:az(n.id,8),tintes});g.n++}
    else{g.m.estado[i]={...g.m.estado[i],escala,clip:'espera'};tintar(g.m,i,tintes);g.m._pon(g.m.aA,i,'espera',1,az(n.id,8));g.m._pon(g.m.aB,i,'espera',1,az(n.id,8));g.m.aM.setXYZW(i,g.m.t,.001,g.m.t,0);g.m.aM.needsUpdate=true;g.m.estado[i].ini=g.m.t}
    e={i,escala,giro,t:0};g.por.set(n,e)
    if(antes){
     const v=otro.m,q=v.estado[antes.i],f=(((v.t-q.ini)*v.aA.getZ(antes.i)+v.aA.getW(antes.i))%1+1)%1
     g.m._pon(g.m.aA,i,q.clip,q.ritmo||1,f);g.m._pon(g.m.aB,i,q.clip,q.ritmo||1,f);Object.assign(g.m.estado[i],{clip:q.clip,ritmo:q.ritmo,ini:g.m.t});g.m.aM.setXYZW(i,g.m.t,.001,g.m.t,0);g.m.aM.needsUpdate=true
     e={...antes,i};g.por.set(n,e)
    }
   }
   const dg=Math.atan2(Math.sin(giro-e.giro),Math.cos(giro-e.giro)),sienta=!!(n.sentado||n.banco36);e.giro+=transicion(e,sienta?0:v,dt,dg)
   if(sienta){e.giro+=dg*Math.min(1,dt*8);e.marcha=false}e.sit=(e.sit??+sienta)+(+sienta-(e.sit??+sienta))*Math.min(1,dt*5)
   // en una charla se turnan: quien habla pasa a escuchar cada pocos segundos
   const ronda=Math.floor(hora/6),habla=n.habla??((n.id+ronda)%2===0)
   const clase=t==='nino'?'nino':t.startsWith('mayor')?'mayor':'adulto'
   let clip
   if(sienta){const L=n.social&&habla&&g.m.h.clips[SENTADO_HABLA]?[SENTADO_HABLA]:SENTADO.filter(c=>g.m.h.clips[c]);clip=L[(n.id+Math.floor(hora/23+az(n.id,13)))%L.length]??'espera'}
   else if(n.social){const L=(habla?HABLA:OYE).filter(c=>g.m.h.clips[c]);clip=L[(n.id*7+ronda)%L.length]??'espera'}
   else if(!e.marcha){const L=PARADOS[clase];clip=L[(Math.floor(az(n.id,11)*L.length)+Math.floor(hora/19+az(n.id,13)))%L.length];if(!g.m.h.clips[clip])clip='espera'}
   else if(e.clipV&&Math.abs(v-e.vEval)<.14&&e.anda)clip=e.clipV
   else{clip=e.clipV=marchaDe(n,t,g,v,e);e.vEval=v}
   e.anda=e.marcha&&!n.social
   const vel=g.R.fichas[clip].velocidad_m_s,ritmo=vel?Math.min(1.45,Math.max(.3,v/(vel*e.escala))):1
   e.t-=dt
   if(clip!==g.m.estado[e.i].clip||Math.abs(ritmo-(e.r||1))>.14&&e.t<=0){g.m.cambia(e.i,clip,{ritmo,fundido:.3});e.r=ritmo;e.t=.4}
   const ade=CADERA*e.sit*e.escala;g.m.lleva(e.i,p.x+Math.sin(e.giro)*ade,p.y,p.z+Math.cos(e.giro)*ade,e.giro,e.escala);e.m=marca;g.m.malla.userData.ids35[e.i]=n
   return true
  },
  cerrar(dt){
   hora+=dt;retratos?.poda(dt)
   for(const g of todos()){
    for(const [n,e] of g.por)if(e.m!==marca){g.m.lleva(e.i,0,-900,0,0,e.escala);g.libres.push(e.i);g.por.delete(n)}
    g.m.malla.visible=g.por.size>0;g.m.avanza(dt)
   }
  },
  ocultar(){marca++;this.cerrar(0)}
 }
}
const _c=new T.Color(),empaca=c=>c.r*255+.5|0|(c.g*255+.5|0)<<8|(c.b*255+.5|0)<<16
function tintar(m,i,t){const e=k=>empaca(_c.set(t[k]??0x888888));m.aT.setXYZ(i,e('piel'),e('pelo'),e('superior'));m.aU.setXYZ(i,e('inferior'),e('calzado'),0);m.aT.needsUpdate=m.aU.needsUpdate=true}
