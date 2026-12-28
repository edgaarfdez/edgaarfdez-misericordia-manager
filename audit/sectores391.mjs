// Coste de seleccionar tramos en CPU, sin WebGL. Ejecutar contra las dos carpetas de fuentes.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import * as T from 'three'
import assert from 'node:assert/strict'
const caso=async raiz=>{
 const {sectorizar}=await import(pathToFileURL(resolve(raiz,'fluido/sectores.js')))
 const m=new T.Mesh(new T.PlaneGeometry(640,640,128,128).rotateX(-Math.PI/2))
 sectorizar(m,16)
 const c=new T.OrthographicCamera(-80,80,60,-60,.1,900)
 c.position.set(0,200,100);c.lookAt(0,0,0);c.updateMatrixWorld()
 return {m,c}
}
const motores=await Promise.all(process.argv.slice(2).map(caso))
assert.equal(motores.length,2)
for(const movil of [false,true]){
 const medir=({m,c})=>{
  const inicio=performance.now()
  let suma=0
  for(let i=0;i<1000;i++){
   if(movil){c.position.x=(i%300)-150;c.updateMatrixWorld()}
   m.onBeforeRender(null,null,c)
   suma+=m.geometry.drawRange.count
  }
  return {ms:performance.now()-inicio,suma}
 }
 const tiempos=[[],[]]
 for(let j=0;j<7;j++){
  const a=medir(motores[j%2]),b=medir(motores[1-j%2])
  assert.equal(a.suma,b.suma)
  tiempos[j%2].push(a.ms);tiempos[1-j%2].push(b.ms)
 }
 console.log(JSON.stringify({movil,cajas:motores[0].m.userData.sectores.length,medianasMs:tiempos.map(t=>t.sort((a,b)=>a-b)[3]),series:tiempos}))
}
