import {enlace41} from '../enlace.js'
import {transicion} from '../../vida391/acciones.mjs'
// Cuerpos con esqueleto para la vista a pie: el jugador (Individuo) y los vecinos cercanos (Multitud).
// Solo dibuja. Dónde está cada vecino y qué hace lo decide la simulación. Origen: claude/assets/animaciones-humanas y claude/assets/viveiro-humano.
import * as T from 'three'
import {leer} from './humanos41.bin'
import {Biblioteca,FAMILIAS} from './mm-humano.js'
import {medirPaso} from './paso39.js'
import {hornearPorPasos} from './hornear39.js'
import {porPasos,cede} from '../../pasos39.mjs'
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
const familias=(B,t)=>FAMILIAS.filter(f=>B.hay(`animaciones/${t}/${f}.glb`))
/** Protagonista de siempre (cazadora azul). ropa y pelo: índices de las partidas antiguas. */
export async function crearJugador({ropa=0,pelo=0}={}){
 const {persona45,PROTAGONISTAS}=await import('../../salto/gente/persona45.js'),T0=[[],['#7d2338','#262a38'],['#b9822c','#3b3f49'],['#a8967c','#4a4238'],['#2b5547','#2a2f3a']][ropa%5]
 return persona45({...PROTAGONISTAS[0],...(T0.length?{arriba:T0[0],abajo:T0[1]}:{}),...(pelo%3?{pelo:['#302423','#533529','#241e1b'][pelo%3]}:{})})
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
const OFICIO=['cruz_andar','cruz_parado','tambor_andar','tambor_parado','trono_izq_andar','trono_izq_parado','trono_der_andar','trono_der_parado','moto_conducir','moto_parado','bici_pedalear','bici_parado']   // solo la talla hombre
const TALLAS=['hombre','mujer','robusto','mayor','mayora','adolescente','nino']
let listas
/** Lee los cuerpos, mide las marchas y hornea los movimientos de la multitud, cediendo el turno. Se puede adelantar en los ratos libres. */
export function prepararHumanos(){
 return listas??=(async()=>{
  const B=await biblioteca(),H={}
  const J=await B.talla('hombre',{lods:[1],familias:familias(B,'hombre')});await cede();await porPasos(medirPaso(J),6)
  for(const t of TALLAS){const R=await B.talla(t,{lods:[1],familias:familias(B,t)});await cede();H[t]=await porPasos(hornearPorPasos(R,[...VECINO,...(t==='hombre'?OFICIO:[])].filter(n=>R.clips[n]),20,1),6)}
  return {B,H}
 })().catch(e=>{listas=null;throw e})
}
// Todos los vecinos, a pie y en la vista de gestión. Devuelve un gestor: abrir(), emitir(n,p,giro,v,dt) durante el dibujo y cerrar(dt) al terminar.
// 0.48: cuerpos, rostros y ropa de humanidad48. Identidad, marcha y posturas de cada uno salen de los mismos números que antes.
export async function crearGente(grupo,{temperatura=()=>17,max=640}={}){
 const {B,H}=await prepararHumanos(),[{crearGentio},{persona48De,estacion48}]=await Promise.all([import('../../humanidad48/gentio48.js'),import('../../humanidad48/armario48.js')])
 const fichas=Object.fromEntries(TALLAS.map(t=>[t,B.tallas[t].fichas])),G=await crearGentio(grupo,{H,fichas,tallas:TALLAS,max,cede})
 const az=(n,k)=>Math.abs(Math.sin(n*12.9898+k*78.233)*43758.5453)%1
 let marca=0,hora=0;const por=new Map()
 function talla(n){const pila=(n.nombre||'').split(' ')[0],f=pila?MUJERES.has(pila):az(n.id,3)>.5
  if(n.edad<13)return 'nino';if(n.edad<18)return 'adolescente';if(n.edad>=65)return f?'mayora':'mayor';return f?'mujer':az(n.id,9)>.82?'robusto':'hombre'}
 /** La marcha propia de n a la velocidad v: gusto personal y ajuste a la velocidad, con apego a la que ya lleva. */
 function marchaDe(n,t,g,v,e){
  const anc=n.edad>=78,L=v>1.85?ANDARES.prisa:t==='nino'||t==='adolescente'&&az(n.id,12)>.6?ANDARES.nino:t.startsWith('mayor')?(anc?ANDARES.muymayor:ANDARES.mayor):t==='robusto'?ANDARES.robusto:ANDARES.adulto,extra=v>1.85?[]:n.animo==='Cansado'?['andar_cansado']:n.pareja&&n.grupo&&n.grupo!=='deporte'?[n.id%2?'andar_conversando':'andar_escuchando']:[]
  let mejor='andar',m=1e9;[...extra,...L].forEach((c,i)=>{const f=g.R.fichas[c];if(!g.h.clips[c]||!f?.velocidad_m_s)return;const d=Math.abs(Math.log(v/(f.velocidad_m_s*e.escala)))*2.6+az(n.id,20+i+L.length)*.42-(c===e.clipV?.16:0)-(i<extra.length?.45:0);if(d<m){m=d;mejor=c}})
  return mejor
 }
 const vistas={}
 const de=t=>vistas[t]??={R:B.tallas[t],h:H[t]}
 return {
  G,por,
  abrir(){marca++},
  emitir(n,p,giro,v,dt){
   const t=n.__t41??=n.ropa48?.talla??talla(n),g=de(t);let e=por.get(n)
   if(!e){
    const s=persona48De(n,t,G.A,estacion48(temperatura())),i=G.crea(n,s,{clip:'espera',fase:az(n.id,8)});if(i<0)return false
    e={i,escala:s.escala,giro,t:0,est:s.est};por.set(n,e)
   }else if(hora>=(e.mira48||0)){   // la ropa cambia con la estación, pero nunca a la vista de cerca
    e.mira48=hora+5+az(n.id,71)*3;const est=estacion48(temperatura());if(est!==e.est&&(G.E[e.i].px<90||n.dentro)){const s=persona48De(n,t,G.A,est);G.viste(e.i,s);e.est=est}}
   const E=G.E[e.i];E.ver=true
   const dg=Math.atan2(Math.sin(giro-e.giro),Math.cos(giro-e.giro)),sienta=!!(n.sentado||n.banco36);e.giro+=transicion(e,sienta?0:v,dt,dg)
   if(e.m!==marca-1){e.giro=giro}   // vuelve a la vista: no gira desde la postura vieja
   if(sienta){e.giro+=dg*Math.min(1,dt*8);e.marcha=false}e.sit=(e.sit??+sienta)+(+sienta-(e.sit??+sienta))*Math.min(1,dt*5)
   // en una charla se turnan: quien habla pasa a escuchar cada pocos segundos
   const ronda=Math.floor(hora/6),habla=n.habla??((n.id+ronda)%2===0)
   const clase=t==='nino'?'nino':t.startsWith('mayor')?'mayor':'adulto'
   let clip
   if(n.clip48)clip=v>.25?n.clip48[0]:n.clip48[1]
   else if(sienta){const L=n.social&&habla&&g.h.clips[SENTADO_HABLA]?[SENTADO_HABLA]:SENTADO.filter(c=>g.h.clips[c]);clip=L[(n.id+Math.floor(hora/23+az(n.id,13)))%L.length]??'espera'}
   else if(n.social){const L=(habla?HABLA:OYE).filter(c=>g.h.clips[c]);clip=L[(n.id*7+ronda)%L.length]??'espera'}
   else if(!e.marcha){const L=PARADOS[clase];clip=L[(Math.floor(az(n.id,11)*L.length)+Math.floor(hora/19+az(n.id,13)))%L.length];if(!g.h.clips[clip])clip='espera'}
   else if(e.clipV&&Math.abs(v-e.vEval)<.14&&e.anda)clip=e.clipV
   else{clip=e.clipV=marchaDe(n,t,g,v,e);e.vEval=v}
   e.anda=e.marcha&&!n.social
   const vel=n.clip48?.[2]?0:g.R.fichas[clip].velocidad_m_s,ritmo=vel?Math.min(1.45,Math.max(.3,v/(vel*e.escala))):1
   e.t-=dt
   if(clip!==E.clip||Math.abs(ritmo-(e.r||1))>.14&&e.t<=0){G.cambia(e.i,clip,{ritmo,fundido:.3});e.r=ritmo;e.t=.4}
   // Pies en el pavimento dibujado: la red peatonal va unos centímetros por debajo o por encima según la calle. Solo cerca y solo al andar.
   if(!sienta&&!n.clip48?.[2]&&E.px>60&&enlace41.pie){if(!(Math.hypot(p.x-e.px48,p.z-e.pz48)<.25)){e.px48=p.x;e.pz48=p.z;const g=enlace41.pie(p.x,p.z,p.y);e.qy=g==null?.015:Math.max(-.3,Math.min(.3,g-p.y))}}else if(!(E.px>60))e.qy=.015
   e.dy=(e.dy??e.qy??.015)+((e.qy??.015)-(e.dy??.015))*Math.min(1,dt*9)
   const ade=CADERA*e.sit*e.escala;G.lleva(e.i,p.x+Math.sin(e.giro)*ade,p.y+(sienta?0:e.dy),p.z+Math.cos(e.giro)*ade,e.giro);e.m=marca
   return true
  },
  /** tamano: alto en píxeles de una persona en un punto. Quien lleva un minuto sin salir en pantalla deja su plaza. */
  cerrar(dt,tamano=()=>200,ligero=1){
   hora+=dt;for(const [n,e] of por)if(e.m!==marca){G.E[e.i].ver=false;if(marca-e.m>3600||por.size>max-24){G.libera(e.i);por.delete(n)}}
   G.avanza(dt,tamano,ligero)
  },
  ocultar(){marca++;this.cerrar(0)},
  toca:r=>G.toca(r),destruye(){G.destruye()}
 }
}
