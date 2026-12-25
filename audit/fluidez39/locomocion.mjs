// Calidad del paso del protagonista. Pulsa las teclas de verdad y mide huesos en el mundo:
//  · deslizamiento: velocidad horizontal del pie mientras está apoyado (0 = clavado al suelo)
//  · respuesta: fotogramas entre la tecla y el primer desplazamiento, y tiempo hasta el 90 % de la velocidad
//  · saltos de postura: giro máximo de un hueso en un fotograma
//   node audit/fluidez39/locomocion.mjs juego.html salida.json
import {abrir} from '../fluido/arnes.mjs';import fs from 'node:fs'
const [html,sal]=process.argv.slice(2),{b,p,errores}=await abrir(html,{q:'low'}),R={html,casos:{}}
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.asentar();await p.aPie()
// Dos sitios: explanada llana de la estación y rampa de la Praza Maior
const SITIO=(process.argv[4]==="rampa")?[-58,560,2.8]:[60,480,1.96]
const FASES={
 'andar':[['KeyW',2.6]],'correr':[['KeyW+ShiftLeft',2.6]],
 'arrancar y parar':[['KeyW',1.2],['',1.2],['KeyW',1.2],['',1.2]],
 'correr y parar':[['KeyW+ShiftLeft',1.6],['',1.6]],
 'andar a correr':[['KeyW',1.2],['KeyW+ShiftLeft',1.4],['KeyW',1.4]],
 'media vuelta':[['KeyW',1.2],['KeyS',1.6]],'zigzag':[['KeyW',.7],['KeyA',.7],['KeyW',.7],['KeyD',.7],['KeyW',.7]]}
for(const [n,f] of Object.entries(FASES)){
 const r=await p.evaluate(({f,sitio})=>{
  const J=__cap.tercera,H=J.jugador.huesos,T=__cap.T,v=new T.Vector3(),dt=1/60,M=[],A=k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true})),S=k=>dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}))
  J.poner({x:sitio[0],z:sitio[1],yaw:sitio[2],giro:sitio[2]+Math.PI,pitch:.16,dist:3.6});pintar(60)
  let previas=[];const Q={},HB=['thigh_l','thigh_r','calf_l','calf_r','upperarm_l','upperarm_r','spine_02','pelvis','foot_l','foot_r'];for(const h of HB)Q[h]=H[h].quaternion.clone()
  for(const [teclas,s] of f){const L=teclas?teclas.split('+'):[];for(const k of previas)if(!L.includes(k))S(k);for(const k of L)if(!previas.includes(k))A(k);previas=L
   for(let i=0;i<s*60;i++){__cap.wake();pintar(1);J.jugador.grupo.updateMatrixWorld(true);let g=0,gh='';for(const h of HB){const a=Q[h].angleTo(H[h].quaternion);if(a>g){g=a;gh=h}Q[h].copy(H[h].quaternion)}
    const pie=l=>{H['ball_'+l]?H['ball_'+l].getWorldPosition(v):H['foot_'+l].getWorldPosition(v);return [v.x,v.y,v.z]},tob=l=>{H['foot_'+l].getWorldPosition(v);return [v.x,v.y,v.z]}
    H.pelvis.getWorldPosition(v);M.push({t:i,tecla:teclas,x:J.pos.x,y:J.pos.y,z:J.pos.z,l:pie('l'),r:pie('r'),tl:tob('l'),tr:tob('r'),pel:[v.x,v.y,v.z],g,gh,clip:J.jugador.nombre,giro:J.giro})}}
  for(const k of previas)S(k);pintar(30);return M},{f,sitio:SITIO})
 // Apoyo: punta o talón a menos de 3,5 cm de su cota baja (percentil 4) y yendo hacia atrás respecto al cuerpo. Así no cuenta el pie que pasa rozando.
 const dt=1/60,D=[],cota=(k,f)=>{const o=r.map(q=>q[k][1]-q.y).sort((a,b)=>a-b);return o[Math.floor(f*o.length)]};let des=0,apo=0
 for(const [l,ks] of [['l',['l','tl']],['r',['r','tr']]]){const base=ks.map(k=>cota(k,.04))
  for(let i=1;i<r.length;i++){const a=r[i-1],c=r[i],bx=c.x-a.x,bz=c.z-a.z,B=Math.hypot(bx,bz);let mejor=null
   ks.forEach((k,j)=>{if(a[k][1]-a.y-base[j]>.035||c[k][1]-c.y-base[j]>.035)return;const dx=c[k][0]-a[k][0],dz=c[k][2]-a[k][2];if(B>.003&&((dx-bx)*bx+(dz-bz)*bz)/B>-.2*B)return;const d=Math.hypot(dx,dz);if(mejor===null||d<mejor)mejor=d})
   if(mejor!==null){D.push(mejor/dt);des+=mejor;apo+=dt}}}
 D.sort((a,b)=>a-b);const vel=r.map((q,i)=>i?Math.hypot(q.x-r[i-1].x,q.z-r[i-1].z)/dt:0),total=vel.reduce((a,b)=>a+b*dt,0),vm=Math.max(...vel),q=f=>+(D[Math.floor(f*(D.length-1))]??0).toFixed(3)
 const G=r.map(q=>q.g).sort((a,b)=>a-b),peor=r.reduce((a,c)=>c.g>a.g?c:a)
 R.casos[n]={metros:+total.toFixed(2),velMax:+vm.toFixed(2),primerMovimiento:vel.findIndex(v=>v>.02),al90:vel.findIndex(v=>v>.9*vm),apoyo_s:+apo.toFixed(2),deslizMedio_ms:+(des/Math.max(.01,apo)).toFixed(3),deslizP50:q(.5),deslizP95:q(.95),desliz_cm_por_m:+(des*100/Math.max(.1,total)).toFixed(1),giroMaxGrados:+(peor.g*57.3).toFixed(1),giroP99:+(G[Math.floor(.99*G.length)]*57.3).toFixed(1),enClip:peor.clip+'/'+peor.gh,clips:[...new Set(r.map(q=>q.clip))].join(' ')}
 console.log(n,JSON.stringify(R.casos[n]))
 R.trazas??={};R.trazas[n]=r.map(q=>[+q.x.toFixed(3),+q.z.toFixed(3),...q.l.map(v=>+v.toFixed(3)),...q.r.map(v=>+v.toFixed(3)),+q.pel[1].toFixed(3),q.clip])
}
fs.writeFileSync(sal,JSON.stringify(R));console.log('errores',errores.slice(0,3));await b.close()
