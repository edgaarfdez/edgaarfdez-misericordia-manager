// node humanidad48/prueba/tomas48.mjs juego.html carpeta [n de grupos] · mismas capturas en cualquier versión: busca los corrillos de vecinos y los retrata a pie y en isométrica
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,cuantas='4',solo]=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:1280,alto:720,q:process.env.Q||'high',errores});p.on('console',m=>/Gente|Cuerpos|Shader|ERROR/.test(m.text())&&console.log(m.text().slice(0,1500)))
await p.evaluate("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.evaluate("__estado().week=1")
const corre=async(n,ms=50)=>{for(let i=0;i<n;i+=20){await p.evaluate(ms=>{__cap.wake();pintar(20,ms)},ms);await p.waitForTimeout(40)}}
await p.aPie();await p.evaluate("pulsar(document.querySelector('[data-id=vista-iso]')?'vista-iso':'explorar41')").catch(()=>{});await p.evaluate("__estado().ciudad.min=780;__estado().ciudad.clima=0;__estado().ciudad.vel=1");await corre(1200)
const G=await p.evaluate(()=>{const L=__cap.vida.contexto.gente.gente.filter(n=>!n.dentro&&!n.interior).map(n=>({id:n.id,x:n.a.punto.x,y:n.a.punto.y,z:n.a.punto.z,g:n.giro,e:n.edad}));return L})
console.log('en la calle',G.length);const usados=[],C=G.map(a=>({a,n:G.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<9).length})).sort((a,b)=>b.n-a.n).filter(c=>{if(usados.some(u=>Math.hypot(u.x-c.a.x,u.z-c.a.z)<40))return false;usados.push(c.a);return true}).slice(0,+cuantas)
const dispara=async n=>{await p.evaluate("__gl.mudo=false;for(let i=0;i<4;i++){__cap.wake();pintar(1)}");await p.addStyleTag({content:'body>*:not(canvas):not(#app):not(main){visibility:hidden}'});await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:90});await p.evaluate("__gl.mudo=true")}
for(const [i,c] of C.entries()){if(solo==='pie')break;for(const v of [26,60]){await p.evaluate(({c,v})=>{__cap.modo('iso');__cap.pose({x:c.a.x,z:c.a.z,a:.7,elev:.7,v,y:c.a.y+1})},{c,v});await corre(60,16);await dispara(`iso${i+1}-${v}`);console.log('iso',i,v,c.n)}}
await p.aPie()
for(const [i,c] of C.entries()){const q=await p.evaluate(id=>{const n=__cap.vida.contexto.gente.gente.find(n=>n.id===id);return {x:n.a.punto.x,z:n.a.punto.z,g:n.giro}},c.a.id)
 await p.evaluate(({q})=>{const k=__cap.tercera,a=q.g;k.poner({x:q.x+Math.sin(a)*2.6,z:q.z+Math.cos(a)*2.6,yaw:a,pitch:.10,giro:a+Math.PI+.5,dist:3})},{q});await corre(60,16);await p.waitForTimeout(1500);await corre(20,16);console.log(await p.evaluate(()=>{const L=[];__cap.scene.traverse(o=>{if(o.userData.gente48&&o.visible)L.push(o.name.slice(8)+':'+o.geometry.instanceCount)});return L.join(' ').slice(0,400)}));await dispara(`pie${i+1}`);console.log('pie',i)}
console.log(errores.slice(0,5));await b.close()
