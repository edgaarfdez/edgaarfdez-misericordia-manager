import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {inflateSync} from 'fflate'
import {R,libre,paso} from './galibo43.mjs'
import {vehiculo35} from '../figuras35.js'
import {enlace43} from '../vehiculos43/enlace.js'
test('La luz de la Porta coincide con la comprobación del juego',()=>{
 const f=/export function fits\(w, h\) \{\s*return (.+?);/s.exec(fs.readFileSync('urban.js','utf8'))[1],fits=new Function('w','h','return '+f)
 for(let w=.5;w<=2.8;w+=.1)for(let h=1;h<4;h+=.1)if(fits(w,h))assert(libre(w)>=h-.01,w+' × '+h)
 assert(paso(1.25,2.73)&&paso(2.34,3.19)&&!paso(.54,4.67)&&2*R<2.91)
})
const z=inflateSync(fs.readFileSync('vehiculos43/flota43.bin')),n=new DataView(z.buffer,z.byteOffset).getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n)))
test('La flota empaquetada cabe en las medidas declaradas y sus índices son válidos',()=>{
 let k=4+n
 for(const [id,nv,ni] of cab.indice){
  const d=new Int16Array(z.slice(k,k+nv*6).buffer),s=[0,0,0],lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<d.length;i++){const c=i%3;s[c]+=d[i];lo[c]=Math.min(lo[c],s[c]/4e3);hi[c]=Math.max(hi[c],s[c]/4e3)}
  const I=new Uint16Array(z.slice(k+nv*16,k+nv*16+ni*2).buffer);assert(Math.max(...I)<nv,id)
  const m=/^(T01|F01)._cuerpo/.exec(id);if(m){const M=cab.medidas[m[1]];assert(hi[2]-lo[2]<M[2]+.03,id);assert(hi[1]<M[1]+.03&&lo[1]>0,id)}
  k+=nv*16+ni*2
 }
 assert.equal(k,z.length)
})
test('El modelo respeta el ancho y largo que usa el tráfico; bomberos y ciclomotor conservan su dibujo',()=>{
 const via={en:s=>({x:0,y:0,z:s})},usa=(tipo,extra={})=>{const l=[];enlace43.flota={ruedas:cab.ruedas,medidas:cab.medidas,radios:cab.radios,hay:k=>cab.indice.some(q=>q[0]===k)};vehiculo35({situar(){},poner:(...a)=>l.push(a),unir(){}},{id:3,tipo,via,s:9,v:5,p:{x:0,y:0,z:9},...extra},{luz:1,lluvia:0},10,0,{});enlace43.flota=null;return l}
 const t=usa('turismo').find(a=>/_cuerpo/.test(a[0]));assert(Math.abs(t[5]*cab.medidas.T01[0]-1.64)<1e-9&&Math.abs(t[7]*cab.medidas.T01[2]-4.08)<1e-9)
 assert(usa('furgoneta').some(a=>a[0]==='v43F01b_cuerpo')&&usa('moto').some(a=>/M01/.test(a[0])))
 for(const c of ['bomberos','ciclomotor','bicicleta'])assert(!usa(c).some(a=>/^v43/.test(a[0])),c)
 // 0.46: la L1 lleva el B01 corto, dentro del hueco de 2,00 × 5,80 m con el que circula
 const b=usa('autobús',{puerta:0}).find(a=>/B02._cuerpo/.test(a[0]));assert(b[5]*cab.medidas.B02[0]<=2.001&&b[7]*cab.medidas.B02[2]<=5.8)
 assert(usa('turismo',{freno:true}).some(a=>/trasera/.test(a[0]))&&usa('turismo',{intermitente:1}).some(a=>/inter_I/.test(a[0])))
})
import {losa43,cubre43,asiento43} from '../fase2/estribo43.mjs'
import {asiento40} from '../real/calzada40.js'
test('El estribo este es continuo, sin escalones ni rampas de más del 25 %, y solo corrige a los peatones',()=>{
 for(let z=489.85;z<497;z+=.05){assert(Math.abs(losa43(z+.05)-losa43(z))/.05<.25,'pendiente en '+z);assert(cubre43(-70.9,z));assert.equal(asiento40({v:2,s:1},-70.9,z)===asiento43(-70.9,z)&&asiento43(-70.9,z)!==0,false)}
 assert.equal(asiento40({},-70.9,489),0);assert.equal(asiento40({},-60.9,493)===asiento43(-60.9,493),true)
})
