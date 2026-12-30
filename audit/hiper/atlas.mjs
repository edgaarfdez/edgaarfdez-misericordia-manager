import {scene} from '../escena29.mjs'
import {crearColision as actual} from '../../mise41/colision.js'
import {celda} from '../../atlas31.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {writeFileSync,unlinkSync} from 'node:fs'
const tmp='mise41/temporal-'+process.pid+'.js'
writeFileSync(tmp,execFileSync('git',['show',(process.argv[2]||'dec79257b834aa34fa7f6f2919ca86a7281fd6b5')+':mise41/colision.js']),{flag:'wx'})
const {crearColision:base}=await import('../../'+tmp)
unlinkSync(tmp)
function medir(fn){
 global.gc();global.gc()
 const memoria=()=>{const m=process.memoryUsage();return m.heapUsed+m.arrayBuffers}
 const inicial=memoria(),col=fn(scene),datos=[],pruebas=[]
 for(let v=0;v<8;v++)for(let i=0;i<8;i++){
 const u=(v%2?7-i:i)+.5,x=169.40477983+41.65133042*u-94.31638318*(v+.5),z=-168.40233455+103.59567489*u+37.92052944*(v+.5)
 const t=performance.now();col.preparar(x,z,true)
 const frio=performance.now()-t,ms=[]
 for(let k=0;k<96;k++){
 const a=k*Math.PI/48,X=x+Math.sin(a)*3,Z=z+Math.cos(a)*3,h=performance.now()
 col.preparar(X,Z,false,Math.cos(a),-Math.sin(a))
 pruebas.push(col.rayo(X,3,Z,Math.cos(a),.12,Math.sin(a),6),col.suelo(X,Z,12))
 ms.push(performance.now()-h)
 }
 datos.push({id:celda(x,z),frio,ms})
 }
 const buffers=[...col.bloques.values()].flatMap(b=>[b.t,b.ny,b.fino,...b.celdas]).reduce((s,a)=>s+a.byteLength,0)
 const pico=memoria()-inicial
 global.gc();global.gc()
 return {datos,pruebas,buffers,pico,final:memoria()-inicial,n:col.datos()}
}
for(let j=0;j<7;j++){
 const [a,b]=j%2?[medir(actual),medir(base)].reverse():[medir(base),medir(actual)]
 assert.deepEqual(a.pruebas,b.pruebas)
 assert.equal(a.pruebas.length,12288)
 for(const [tipo,r] of [['base',a],['actual',b]]){
 assert.equal(new Set(r.datos.map(d=>d.id)).size,64)
 const resumen=x=>{x.sort((a,b)=>a-b);return [x.reduce((s,n)=>s+n,0),x[Math.floor(.95*x.length)],x.at(-1)]}
 console.log(JSON.stringify({j,tipo,carga:resumen(r.datos.map(d=>d.frio)),cpu:resumen(r.datos.flatMap(d=>d.ms)),porCelda:r.datos.map(d=>[d.id,d.frio,d.ms.reduce((a,b)=>a+b,0)]),buffers:r.buffers,sinGC:r.pico,conGC:r.final}))
 }
}
