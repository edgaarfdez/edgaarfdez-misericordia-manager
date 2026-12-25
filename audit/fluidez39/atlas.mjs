// Atlas de rendimiento: recorre las 64 cuadrículas en isométrica y a pie, con giro completo de cámara.
//   node audit/fluidez39/atlas.mjs juego.html salida.json [--n=90] [--solo=A1,B2]
// CPU del hilo principal con las órdenes de dibujo anuladas: sirve para comparar versiones y cuadrículas, NO son FPS.
import {abrir,medir} from '../fluido/arnes.mjs';import fs from 'node:fs'
const [html,sal,...o]=process.argv.slice(2),op=k=>o.find(a=>a.startsWith('--'+k+'='))?.split('=')[1],n=+(op('n')??90),solo=op('solo')?.split(',')
const celdas=JSON.parse(fs.readFileSync(new URL('../../Atlas-0390.geojson',import.meta.url))).features.map(f=>f.properties).filter(c=>!solo||solo.includes(c.id))
// Centro de la celda: inversa de uv() en atlas31.mjs
const centro=id=>{const u=+id[1]-.5,v='ABCDEFGH'.indexOf(id[0])+.5;return [169.40477983+41.65133042*u-94.31638318*v,-168.40233455+103.59567489*u+37.92052944*v]}
const {b,p,arranque,errores}=await abrir(html,{q:'high'}),R={html,fecha:new Date().toISOString(),entorno:'CPU del hilo principal, dibujo WebGL anulado, 2 núcleos, sin GPU',arranque,celdas:{}}
// Llega a la zona y cuenta los fotogramas de carga: peor pico y cuántos pasan de 16,7 ms
const llegar=()=>p.evaluate(()=>{const t=[];let n=0;do{__cap.wake();const a=performance.now();pintar(1);t.push(performance.now()-a);n++}while((__cap.city.pendiente||n<20)&&n<1500);t.sort((a,b)=>b-a);return {cuadros:n,pico:+t[0].toFixed(1),largos:t.filter(v=>v>16.7).length,suma:Math.round(t.reduce((a,b)=>a+b,0))}})
const mem=()=>p.evaluate(()=>{gc();return Math.round(performance.memory.usedJSHeapSize/1048576)})
for(const c of celdas){const [x,z]=centro(c.id);await p.pose({x,z,a:-.6,elev:.75,v:95});const carga=await llegar()
 const iso=await medir(p,n,"c.goal.a=c.now.a=-.6+i/90*6.283");R.celdas[c.id]={x,z,edificios:c.edificios.length,agua:c.agua,carga,iso,memoria:await mem()};console.log(c.id,'iso',iso.media,iso.p95,iso.max,'carga',JSON.stringify(carga))}
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.asentar();await p.aPie()
for(const c of celdas){const [x,z]=centro(c.id),q=await p.evaluate(([x,z])=>{const t=__cap.tercera;for(let r=0;r<70;r+=4)for(let k=0;k<12;k++){const X=x+Math.cos(k*.5236)*r,Z=z+Math.sin(k*.5236)*r;const y=__cap.suelo(X,Z);if(y>-2.6){t.poner({x:X,z:Z,yaw:0,pitch:.16,dist:3.6});pintar(2);if(t.col.suelo(X,Z,y+1.5)!==null)return [X,Z]}}return null},[x,z])
 if(!q){R.celdas[c.id].pie=null;console.log(c.id,'sin suelo pisable');continue}
 const carga=await llegar(),pie=await medir(p,n,"c.tercera.poner({yaw:i/90*6.283})");Object.assign(R.celdas[c.id],{pie,cargaPie:carga,sitioPie:q});console.log(c.id,'pie',pie.media,pie.p95,pie.max)}
R.errores=errores;fs.writeFileSync(sal,JSON.stringify(R,null,1));console.log('errores',errores.length,errores.slice(0,3));await b.close()
