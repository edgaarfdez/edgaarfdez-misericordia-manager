import {abrir,medir} from './fluido/arnes.mjs'
import {writeFileSync} from 'node:fs'
const [html,prefijo,modo]=process.argv.slice(2)
const {b,p,arranque,errores}=await abrir(html,{ancho:800,alto:480,dibujo:modo==='--vistas',prefs:{reduce:modo==='--vistas'}})
try {
 const r={html,arranque,errores,entorno:'CPU sin dibujo, 800x480, alto, semilla 351993',ciclos:[]}
 console.log(arranque)
 if(modo==='--vistas')await p.evaluate(()=>{__gl.mudo=true;__gl.mip=true})
 else for(let i=0;i<3;i++){
  await p.pose({x:0,z:0,a:-.6,elev:.56,v:40})
  await p.asentar()
  const paso=await medir(p,300,'const f=i/299,x=-70.76*f,z=519.36*f;c.pose({x,z,y:c.suelo(x,z)+1.5})')
  const memoria=await p.evaluate(()=>{gc();return performance.memory.usedJSHeapSize})
  r.ciclos.push({paso,memoria});console.log(paso.media,memoria)
 }
 if(modo==='--vistas')for(const [x,z,id] of [[0,0,'capilla'],[-64,399,'puente'],[-70.76,519.36,'porta']]){
  await p.pose({x,z,a:-.6,elev:.56,v:40},{vel:0});await p.asentar()
  const data=await p.evaluate(()=>{__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(1,700);__cap.wake();pintar(1);__gl.mudo=true;return __cap.renderer.domElement.toDataURL()})
  console.log(id);writeFileSync(prefijo+'-'+id+'.png',Buffer.from(data.split(',')[1],'base64'))
 }
 if(modo==='--vistas'){if(errores.length)throw Error(errores.join(' | '));process.exitCode=0}
 else{
 await p.pose({x:0,z:0,a:-.6,elev:.56,v:40},{modo:'persp'});await p.asentar()
 await p.aPie();r.pie=await p.evaluate(()=>!!__cap.tercera?.listo)
 writeFileSync(prefijo+'.json',JSON.stringify(r,null,2))
 console.log(r.pie,errores)
 }
}finally{await b.close()}
