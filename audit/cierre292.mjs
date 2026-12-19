import {A} from './altimetria/cargar.mjs'
import {construir} from '../rasantes292.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const B=construir(A)
for(const [x,z] of [[-64,345],[30,40],[300,80],[-200,100]])assert.equal(A.suelo(x,z),B.suelo(x,z))
for(const [nombre,n,f] of [['acceso',146,t=>[-39.5-(t-135)*.135,t]],['bifurcación',65,t=>[t,5.59+(t+60.09)*32.06/81.18+4]]]){
 const inicio=nombre==='acceso'?147:-132
 const rugosidad=M=>{
  const y=Array.from({length:n},(_,i)=>M.suelo(...f(inicio+i)))
  return y.slice(2).reduce((s,v,i)=>s+Math.abs(v-2*y[i+1]+y[i]),0)/(n-2)
 }
 console.log(nombre,'segunda diferencia media a 1 m',rugosidad(A),rugosidad(B))
 assert(rugosidad(B)<rugosidad(A))
}
const casa=JSON.parse(readFileSync('manzanas.json')).find(h=>h.name==='villa').p
const coords=JSON.parse(readFileSync('jardin.js','utf8').match(/const finca=path\((\[[^\]]+\])\)/)[1])
const muro=Array.from({length:coords.length/2},(_,i)=>coords.slice(2*i,2*i+2))
function distancia([x,z],[a,b],[u,v]){
 const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(x-a-t*dx,z-b-t*dz)/3.44
}
for(const [i,p] of muro.slice(1).entries()){
 let min=Infinity
 for(let k=0;k<=1000;k++){
  const q=p.map((v,j)=>v+(muro[i][j]-v)*k/1000)
  casa.forEach((v,j)=>min=Math.min(min,distancia(q,v,casa[(j+1)%4])))
 }
 console.log('Tramo',i+1,'holgura respecto a huella descontando albardilla (m)',min-.155)
 assert(min>.155)
}
