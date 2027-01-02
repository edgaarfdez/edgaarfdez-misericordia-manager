// node humanidad48/prueba/sol48.mjs juego.html carpeta · sombras y contacto de la gente al sol y a la sombra
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir]=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:1280,alto:720,q:process.env.Q||'high',errores});p.on('console',m=>/Gente|Shader|ERROR/.test(m.text())&&console.log(m.text().slice(0,1500)))
await p.evaluate("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.evaluate("__estado().week=1")
const corre=async(n,ms=50)=>{for(let i=0;i<n;i+=20){await p.evaluate(ms=>{__cap.wake();pintar(20,ms)},ms);await p.waitForTimeout(40)}}
await p.aPie();await p.evaluate("pulsar(document.querySelector('[data-id=vista-iso]')?'vista-iso':'explorar41')").catch(()=>{});await p.evaluate("__estado().ciudad.min=780;__estado().ciudad.clima=0;__estado().ciudad.vel=1");await corre(1000)
await p.aPie();const P=await p.evaluate(()=>{const u=[],L=[];for(const n of __cap.vida.contexto.gente.gente){if(n.dentro||n.interior)continue;const q=n.a.punto;if(u.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<45))continue;u.push({x:q.x,z:q.z});L.push({id:n.id})}return {L:L.slice(0,8)}})
for(const [i,c] of P.L.entries()){const q=await p.evaluate(id=>{const n=__cap.vida.contexto.gente.gente.find(n=>n.id===id);return {x:n.a.punto.x,z:n.a.punto.z,y:n.a.punto.y,g:n.giro}},c.id)
 await p.evaluate(q=>{__cap.tercera.poner({x:q.x+Math.sin(q.g)*2.6,z:q.z+Math.cos(q.g)*2.6,yaw:q.g,pitch:.3,giro:q.g+Math.PI+.5,dist:4})},q);await corre(40,16);await p.waitForTimeout(1200);await p.evaluate("__gl.mudo=false;for(let i=0;i<4;i++){__cap.wake();pintar(1)}");await p.addStyleTag({content:'body>*:not(canvas):not(#app):not(main){visibility:hidden}'});await p.screenshot({path:`${dir}/sol${i}.jpg`,type:'jpeg',quality:90});await p.evaluate("__gl.mudo=true")}
console.log(errores.slice(0,5));await b.close()
