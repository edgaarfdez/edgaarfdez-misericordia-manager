// Sesión efímera. Posiciones iniciales de laboratorio, mandos reales, tiempo controlado sin rasterización.
import {abrir} from '../fluido/arnes.mjs'
import {LUGARES} from '../../fluido/escenarios.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const [, ,html,salida]=process.argv
const {b,p,errores}=await abrir(html)
const informe={errores}
const ticks=n=>p.evaluate(n=>{__cap.wake();pintar(n,33)},n)
const tecla=async(k,n=45)=>{await p.keyboard.press(k);await ticks(n)}
const pos=()=>p.evaluate(()=>__cap.tercera.pos.toArray())
try{
 await p.aPie()
 await p.asentar()
 assert(await p.evaluate(()=>__cap.tercera.listo))
 await p.keyboard.down('w');const a=await pos();await ticks(28);await p.keyboard.up('w')
 const z=await pos()
 informe.marcha=Math.hypot(a[0]-z[0],a[2]-z[2])
 console.log('marcha',informe.marcha)
 await tecla('v')
 assert.equal(await p.evaluate(()=>__cap.tercera.modo),'no')
 await tecla('v',65)
 assert.equal(await p.evaluate(()=>__cap.tercera.modo),'si')
 informe.camara=true
 const coche=await p.evaluate(()=>{
  const t=__cap.tercera,c=t.coche
  if(!c.estado)return null
  const p=c.punto(-1.25,.25)
  t.poner({...p,y:c.estado.y})
  return [c.estado.x,c.estado.z]
 })
 console.log('coche',coche)
 if(coche){
  await ticks(5);await tecla('e',60)
  informe.subir=await p.evaluate(()=>__cap.tercera.conduce)
  if(informe.subir){
   await p.keyboard.down('w');await ticks(32);await p.keyboard.up('w')
   informe.avance=await p.evaluate(([x,z])=>{const c=__cap.tercera.coche.estado;return Math.hypot(c.x-x,c.z-z)},coche)
   await p.keyboard.down('Space');await ticks(48);await p.keyboard.up('Space')
   informe.freno=await p.evaluate(()=>__cap.tercera.coche.estado.v)
   await tecla('e',60)
   informe.bajar=await p.evaluate(()=>!__cap.tercera.conduce)
  }
 }
 console.log('conducción',informe)
 const tomar=async l=>{await p.evaluate(l=>__cap.tercera.poner({x:l.pie[0],z:l.pie[1]}),l);await p.asentar()}
 await tomar(LUGARES.plaza)
 for(let i=0;i<30;i++){
  await p.waitForTimeout(100);await ticks(3)
  if(await p.evaluate(()=>__cap.tercera.vecinos.retratos?.grupos.some(g=>g.por.size)))break
 }
 informe.retratos=await p.evaluate(()=>__cap.tercera.vecinos.retratos?.grupos.reduce((s,g)=>s+g.por.size,0))
 informe.guardado=await p.evaluate(()=>{
  const {gente,persistir}=__cap.vida.contexto,mediciones=[]
  for(let i=0;i<8;i++){
   const t=performance.now()
   if(!persistir())return {error:gente.caja.leer().at(-1).detalle}
   mediciones.push(performance.now()-t)
  }
  return {mediciones,censo:gente.gente.length,t:gente.reloj,bytes:localStorage.getItem('mm.v02.career').length}
 })
 console.log('guardado',informe.guardado)
 await p.reload()
 await p.waitForFunction(()=>document.documentElement.dataset.mundo==='listo',null,{polling:100,timeout:60000})
 informe.recuperado=await p.evaluate(()=>{
  const s=__estado(),c=s?.ciudad?.vecinos
  if(!c)return null
  pulsar('continue');pintar(3,30)
  return {n:c.gente.length,t:c.tiempo,activos:__cap.vida.contexto.gente.gente.length}
 })
 assert(informe.marcha>.05&&informe.subir&&informe.avance>.2&&Math.abs(informe.freno)<.1&&informe.bajar)
 assert(informe.retratos>0&&!informe.guardado.error)
 assert.equal(informe.recuperado?.n,informe.guardado.censo)
 assert.equal(informe.recuperado?.activos,informe.guardado.censo)
 assert(informe.recuperado.t>=informe.guardado.t)
 assert.deepEqual(errores,[])
}finally{writeFileSync(salida,JSON.stringify(informe));await b.close()}
