// node audit/hiper/ciudad.mjs Base-dec79257.html Misericordia-Astra1.html datos
import {abrir} from '../fluido/arnes.mjs'
import {celda} from '../../atlas31.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const centros=[]
for(let j=0;j<8;j++)for(let i=0;i<8;i++){
 const u=(j%2?7-i:i)+.5,v=j+.5
 const x=169.40477983+41.65133042*u-94.31638318*v,z=-168.40233455+103.59567489*u+37.92052944*v
 centros.push({id:celda(x,z),x,z,a:-.6,elev:.62,v:48})
}
assert.equal(new Set(centros.map(c=>c.id)).size,64)
mkdirSync(process.argv[4],{recursive:true})
const versiones=[]
for(const [nombre,html] of [['base',process.argv[2]],['hiper',process.argv[3]]]){
 const {b,p,errores}=await abrir(html)
 const r={nombre,errores,celdas:[]}
 try{
  for(const [i,pose] of centros.entries()){
   await p.pose(pose,{min:960,vel:0,clima:0})
   const carga=await p.evaluate(()=>{
    const c=__cap,tiempos=[],t=performance.now()
    let sinCobertura=0
    do{
     const u=performance.now()
     c.wake();pintar(1);tiempos.push(+(performance.now()-u).toFixed(2))
     if(c.city.vacio)sinCobertura++
    }while((c.city.pendiente||tiempos.length<2)&&tiempos.length<1600)
    return {ms:performance.now()-t,tiempos,sinCobertura,pendiente:c.city.pendiente,
     activas:Array.from(c.city.active,([k,v])=>k+':'+v.userData.fine).sort(),
     foco:[c.now.x,c.now.z],recursos:{...c.renderer.info.memory}}
   })
   r.celdas.push({pose,...carga})
   if(i%8===7){
    const memoria=await p.evaluate(()=>{globalThis.gc?.();return performance.memory.usedJSHeapSize})
    r.celdas[i].memoria=memoria
    console.log(nombre,pose.id,carga.ms,carga.pendiente,memoria)
    writeFileSync(process.argv[4]+'/'+nombre+'-ciudad.json',JSON.stringify(r))
   }
  }
  assert(!r.celdas.some(c=>c.pendiente))
  assert.deepEqual(errores,[])
  versiones.push(r.celdas.map(c=>[c.pose.id,c.foco,c.activas]))
 }finally{await b.close()}
}
assert.deepEqual(...versiones)
