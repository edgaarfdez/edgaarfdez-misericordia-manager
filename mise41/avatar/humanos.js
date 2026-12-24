// Cuerpos con esqueleto para la vista a pie: el jugador (Individuo) y los vecinos cercanos (Multitud).
// Solo dibuja. Dónde está cada vecino y qué hace lo decide la simulación. Origen: claude/assets/animaciones-humanas.
import * as T from 'three'
import {inflateSync} from 'fflate'
import datos from './humanos41.bin'
import {Biblioteca,Individuo,Multitud,ARMARIO} from './mm-animacion.js'
const MUJERES=new Set('Aroa Mara Sabela Elba Carme Uxía Clara Alma Lara Olalla Alba Xiana Eva Cora Sara Antía Alicia Paula María Iria Berta Noa Carmen Rosalía Mariña Estela Luz Noelia Sofía Inés Carola Ana Lidia Xela Olga Pilar Amalia Amelia Nerea Celia Maruxa Helena Nuria Anaís Xoana Elena Isabel Rocío'.split(' '))
let promesa
function biblioteca(){
 return promesa??=(async()=>{
  const z=inflateSync(datos),n=new DataView(z.buffer,z.byteOffset).getUint32(0,true),ind=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),m=new Map();let k=4+n
  for(const [r,l] of ind){m.set(r,[k,l]);k+=l}
  return new Biblioteca(async r=>{const q=m.get(r);if(!q)throw Error('Falta '+r);return z.slice(q[0],q[0]+q[1]).buffer}).abre()
 })()
}
export const TRAJES=[['#1b2540','#1b2333'],['#7d2338','#262a38'],['#b9822c','#3b3f49'],['#a8967c','#4a4238'],['#2b5547','#2a2f3a']]
const CABELLO=['#302423','#533529','#241e1b']
export async function crearJugador({ropa=0,pelo=0}={}){
 const B=await biblioteca(),R=await B.talla('hombre',{lods:[0,1],familias:['desplazamiento','vida','social']})
 const [s,i]=TRAJES[ropa%TRAJES.length],p=new Individuo(R,{lod:0,colores:B.colores,tintes:{piel:'#d9a487',pelo:CABELLO[pelo%3],superior:s,inferior:i,calzado:'#17120f'}})
 p.malla.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}})
 p.pon('espera');return p
}
// Velocidad real → clip y ritmo, para que los pies no patinen.
const MARCHAS=[['andar',.12],['andar_deprisa',1.82],['correr',2.62],['esprintar',3.52]]
export function marcha(p,v,rampa=0){
 if(v<.12){if(p.nombre!=='espera'&&!/^espera_/.test(p.nombre||''))p.pon('espera',{fundido:.22});p.ritmo=1;return}
 let c=MARCHAS[0][0];for(const [k,m] of MARCHAS)if(v>=m-(p.nombre===k?.18:0))c=k
 if(rampa>.38&&v<1.9)c='subir_escaleras';else if(rampa<-.38&&v<1.9)c='bajar_escaleras'
 if(p.nombre!==c)p.pon(c,{fundido:.2})
 p.ritmo=Math.min(1.7,Math.max(.6,v/(p.ficha.velocidad_m_s||1.3)))
}
// Vecinos próximos. Devuelve un gestor: emitir(n,p,giro,v,...) durante el dibujo y cerrar() al terminar.
export async function crearVecinos(grupo,max=26){
 const B=await biblioteca(),M={}
 for(const t of ['hombre','mujer','robusto','mayor','mayora','nino']){
  const R=await B.talla(t,{lods:[1],familias:['desplazamiento','vida','social']})
  const m=new Multitud(R,['andar','andar_b','andar_deprisa','correr','andar_mayor','andar_nino','espera','espera_b','conversar_a','escuchar_a'],{max,lod:1,fps:20,colores:B.colores})
  m.malla.name='Vecinos41_'+t;m.malla.userData.noColision=true;m.malla.userData.ids35=[];grupo.add(m.malla)
  M[t]={m,R,libres:[],por:new Map(),n:0}
 }
 const az=(n,k)=>Math.abs(Math.sin(n*12.9898+k*78.233)*43758.5453)%1,de=(a,r)=>a[Math.floor(r*a.length)%a.length]
 let marca=0
 function talla(n){const pila=(n.nombre||'').split(' ')[0],f=pila?MUJERES.has(pila):az(n.id,3)>.5
  if(n.edad<13)return 'nino';if(n.edad>=65)return f?'mayora':'mayor';return f?'mujer':az(n.id,9)>.82?'robusto':'hombre'}
 return {
  get lista(){return M},
  abrir(){marca++},
  emitir(n,p,giro,v,dt){
   const t=n.__t41??=talla(n),g=M[t];let e=g.por.get(n)
   if(!e){
    let i=g.libres.pop()
    const tintes={piel:de(ARMARIO.piel,az(n.id,1)),pelo:de(n.edad>=62?ARMARIO.canas:ARMARIO.pelo,az(n.id,2)),superior:de(ARMARIO.superior,az(n.id,4)),inferior:de(ARMARIO.inferior,az(n.id,5)),calzado:de(ARMARIO.calzado,az(n.id,6))}
    const escala=(.96+.08*az(n.id,7))*(t==='nino'?Math.min(1.12,.72+n.edad*.035):n.edad<18?.95:1)
    if(i===undefined){if(g.n>=max)return false;i=g.m.crea({x:p.x,y:p.y,z:p.z,giro,escala,clip:'espera',fase:az(n.id,8),tintes});g.n++}
    else{g.m.estado[i]={...g.m.estado[i],escala,clip:'espera'};tintar(g.m,i,tintes);g.m._pon(g.m.aA,i,'espera',1,az(n.id,8));g.m._pon(g.m.aB,i,'espera',1,az(n.id,8));g.m.aM.setXYZW(i,g.m.t,.001,g.m.t,0);g.m.aM.needsUpdate=true;g.m.estado[i].ini=g.m.t}
    e={i,escala,giro,t:0};g.por.set(n,e)
   }
   const dg=Math.atan2(Math.sin(giro-e.giro),Math.cos(giro-e.giro));e.giro+=dg*(1-Math.exp(-9*dt))
   const clip=n.social?(n.id%2?'conversar_a':'escuchar_a'):v<.12?(n.id%3?'espera':'espera_b'):v>2.5?'correr':v>1.8?'andar_deprisa':t==='nino'?'andar_nino':t.startsWith('mayor')?'andar_mayor':n.id%2?'andar':'andar_b'
   const vel=g.R.fichas[clip].velocidad_m_s,ritmo=vel?Math.min(1.5,Math.max(.6,v/(vel*e.escala))):1
   e.t-=dt
   if(clip!==g.m.estado[e.i].clip||Math.abs(ritmo-(e.r||1))>.14&&e.t<=0){g.m.cambia(e.i,clip,{ritmo,fundido:.3});e.r=ritmo;e.t=.4}
   g.m.lleva(e.i,p.x,p.y,p.z,e.giro,e.escala);e.m=marca;g.m.malla.userData.ids35[e.i]=n
   return true
  },
  cerrar(dt){
   for(const g of Object.values(M)){
    for(const [n,e] of g.por)if(e.m!==marca){g.m.lleva(e.i,0,-900,0,0,e.escala);g.libres.push(e.i);g.por.delete(n)}
    g.m.malla.visible=g.por.size>0;g.m.avanza(dt)
   }
  },
  ocultar(){marca++;this.cerrar(0)}
 }
}
const _c=new T.Color(),empaca=c=>c.r*255+.5|0|(c.g*255+.5|0)<<8|(c.b*255+.5|0)<<16
function tintar(m,i,t){const e=k=>empaca(_c.set(t[k]??0x888888));m.aT.setXYZ(i,e('piel'),e('pelo'),e('superior'));m.aU.setXYZ(i,e('inferior'),e('calzado'),0);m.aT.needsUpdate=m.aU.needsUpdate=true}
