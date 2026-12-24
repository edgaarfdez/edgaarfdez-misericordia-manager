// node audit/fluido/larga.mjs juego.html minutos → sesión larga: el personaje recorre la villa sin parar y se vigila memoria, objetos y ritmo.
// Cada minuto son 3.600 fotogramas de 16,7 ms de juego, sin rasterizar. No equivale a horas de reloj.
import {abrir} from './arnes.mjs'
const min=+(process.argv[3]??15),{b,p,errores}=await abrir(process.argv[2],{prefs:{densidad:300}}),c=await p.context().newCDPSession(p)
await p.pose({x:0,z:0,a:-.6,elev:.56,v:40});await p.asentar();await p.aPie()
await p.evaluate(()=>{const s=__estado();s.ciudad.vel=1;s.ciudad.clima=-1;window.__k=0})
const filas=[]
for(let m=0;m<=min;m++){
 const r=m?await p.evaluate(()=>{const V=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620],[44,492],[-51,575],[-88,640],[-170,505],[-205,497],[-64,490],[-64,310],[36,44],[112,48]],c=__cap,t=[];for(let i=0;i<3600;i++,__k++){const f=(__k/7200%1)*V.length,k=Math.floor(f),u=f-k,a=V[k],q=V[(k+1)%V.length],x=a[0]+(q[0]-a[0])*u,z=a[1]+(q[1]-a[1])*u;c.tercera.pos.set(x,c.suelo(x,z),z);c.wake();const s=performance.now();pintar(1);t.push(performance.now()-s)}t.sort((a,b)=>a-b);const d=c.vida.datos35();return {media:+(t.reduce((a,b)=>a+b)/3600).toFixed(2),p99:+t[3564].toFixed(1),vecinos:d.personas.length,coches:d.vehiculos.length,bloqueados:d.vecinos.bloqueados,hora:Math.round(__estado().ciudad.min)}}):{}
 await c.send('HeapProfiler.collectGarbage');const o=await p.evaluate(()=>{let n=0;__cap.scene.traverse(()=>n++);return {heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),geo:__cap.renderer.info.memory.geometries,tex:__cap.renderer.info.memory.textures,prog:__cap.renderer.info.programs.length,objetos:n,dom:document.querySelectorAll('*').length}})
 filas.push({m,...r,...o});if(m%5===0||m<3)console.log(JSON.stringify(filas.at(-1)))
}
console.log('errores',errores);await b.close()
