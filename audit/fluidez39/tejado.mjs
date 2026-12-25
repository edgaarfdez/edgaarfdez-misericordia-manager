// Quitar y poner el tejado de la capilla, cinco veces, con dibujo real por software. Mide el fotograma más largo de cada paso.
//   node audit/fluidez39/tejado.mjs juego.html salida.json
import {abrir} from '../fluido/arnes.mjs';import fs from 'node:fs'
const [html,sal]=process.argv.slice(2),R={html,entorno:'renderizado por software: solo comparativo'}
for(const dibujo of [false,true]){
 const {b,p,errores}=await abrir(html,{q:'high',dibujo,ancho:960,alto:540}),f=R[dibujo?'conDibujo':'soloCPU']=[]
 await p.pose({x:0,z:0,a:-.6,elev:.75,v:34});await p.asentar()
 await p.waitForFunction("document.documentElement.dataset.patrimonio==='completo'",null,{timeout:240000,polling:200}).catch(()=>console.log('interior sin completar'));await p.waitForTimeout(3000)
 await p.evaluate('__cap.wake();pintar(3)')
 for(let i=0;i<(dibujo?2:5);i++)for(const abre of [true,false]){
  const r=await p.evaluate(({abre,N})=>{const t=[];const a=performance.now();__juego.tejado('capilla',abre);const orden=performance.now()-a;let n=0;while(n<N){__cap.wake();const q=performance.now();pintar(1);__cap.renderer.getContext().finish();t.push(performance.now()-q);n++}
   const o=[...t].sort((x,y)=>x-y);return {orden:+orden.toFixed(1),primero:+t[0].toFixed(1),pico:+o.at(-1).toFixed(1),mediana:+o[N>>1].toFixed(1),llamadas:__cap.renderer.info.render.calls,tri:__cap.renderer.info.render.triangles,geo:__cap.renderer.info.memory.geometries,tex:__cap.renderer.info.memory.textures,prog:__cap.renderer.info.programs.length}},{abre,N:dibujo?32:90})
  f.push({abre,...r});console.log(dibujo?'dibujo':'cpu',abre?'quitar':'poner',JSON.stringify(r))}
 R.memoria=await p.evaluate(()=>{gc();return Math.round(performance.memory.usedJSHeapSize/1048576)});if(errores.length)console.log(errores.slice(0,3));await b.close()}
if(sal)fs.writeFileSync(sal,JSON.stringify(R,null,1))
