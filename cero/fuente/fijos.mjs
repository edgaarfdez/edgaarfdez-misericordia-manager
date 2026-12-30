// Coches estacionados fijos del muelle: ocupa las plazas que no usa la simulación y descarta las que estorban a un recorrido
// de conductor o a una maniobra. node cero/fuente/fijos.mjs  → cero/fijos44.json
import fs from 'node:fs'
import {estacion} from '../../estacion36.mjs'
const D=JSON.parse(fs.readFileSync('cero/muelle44.json'))
const via={puntos:[{x:180,z:580,s:0},{x:146,z:555,s:40}],en:()=>({x:46,z:516})}
const e=estacion(via,()=>0,null,null),pie=[],rueda=[]
for(const p of e.plazas){for(let s=0;s<p.pie.largo;s+=.25)pie.push(p.pie.en(s));for(const t of [p.ruta,p.salida])for(let s=0;s<=t.largo;s+=.5){const q=t.en(s);if(q.z<531)rueda.push(q)}}
let semilla=4417;const azar=()=>(semilla=(semilla*48271)%2147483647)/2147483647
const TONOS=[0xdfe1e0,0xdfe1e0,0xc4c8ca,0x9ca2a6,0x6d747a,0x33383d,0x202428,0x202428,0x24406b,0x35618f,0x8c1f24,0x5a2226,0x3d5a49,0x8d8577]
const sal=[],baja={pie:0,rueda:0,vacia:0}
for(const [id,x,z,g] of D.libres){
 const ux=Math.sin(g),uz=Math.cos(g),dentro=(q,L,W)=>{const a=q.x-x,b=q.z-z;return Math.abs(a*ux+b*uz)<L&&Math.abs(a*uz-b*ux)<W}
 const s=(azar()-.5)*.5,l=(azar()-.5)*.22,k=azar(),f=azar(),t=TONOS[Math.floor(azar()*TONOS.length)],m=azar()<.1?1:0,esc=.94+azar()*.14
 if(pie.some(q=>dentro(q,2.35,1.15))){baja.pie++;continue}
 if(rueda.some(q=>dentro(q,3.1,1.95))){baja.rueda++;continue}
 if(k<.13){baja.vacia++;continue}
 sal.push([+(x+ux*s+uz*l).toFixed(2),+(z+uz*s-ux*l).toFixed(2),+(g+(f<.3?Math.PI:0)+(azar()-.5)*.05).toFixed(3),m,t,+esc.toFixed(3)])
}
const previo=fs.existsSync('cero/fijos44.json')?JSON.parse(fs.readFileSync('cero/fijos44.json')):{}
fs.writeFileSync('cero/fijos44.json',JSON.stringify({...previo,muelle:sal}));console.log(sal.length,'coches fijos;','descartadas',baja)
