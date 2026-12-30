// node salto/prueba/foto.mjs juego.html carpeta tomas.json · capturas reales del juego a pie (SwiftShader: vale para mirar, no para medir FPS)
// toma: {n, x,z,yaw, pitch?, dist?, min?, clima?, antes?:"código en la página", cuadros?:n, ui?:true}
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,lista]=process.argv.slice(2),errores=[],tomas=JSON.parse(fs.readFileSync(lista,'utf8'));fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:+(process.env.ANCHO||1280),alto:+(process.env.ALTO||720),q:process.env.Q||'high',errores})
await p.evaluate("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.evaluate("__estado().week=1");await p.aPie()
for(const t of tomas){
 const t0=Date.now()
 await p.evaluate(({t})=>{const s=__estado(),c=__cap,k=c.tercera;s.ciudad.min=t.min??780;s.ciudad.clima=t.clima??0;s.ciudad.vel=1;c.grafico.estado.min=null
  __gl.mudo=true;if(t.x!=null)k.poner({x:t.x,z:t.z,yaw:t.yaw??0,pitch:t.pitch??.14,giro:(t.yaw??0)+Math.PI,dist:t.dist??3.4});let i=0;do{c.wake();pintar(1);i++}while((c.city.pendiente||i<40)&&i<500)},{t})
 if(t.antes)await p.evaluate(t.antes)
 for(let i=0;i<(t.espera??6);i++){await p.evaluate("__cap.wake();pintar(12)");await p.waitForTimeout(150)}
 await p.evaluate(n=>{__gl.mudo=false;for(let i=0;i<n;i++){__cap.wake();pintar(1)}},t.cuadros??10   /* el espejo de la ría se refresca cada 110 ms: con menos cuadros puede salir sin pintar */)
 if(!t.ui)await p.addStyleTag({content:'body>*:not(canvas):not(#app):not(main){}'})
 await p.screenshot({path:`${dir}/${t.n}.jpg`,type:'jpeg',quality:88});await p.evaluate("__gl.mudo=true")
 console.log(t.n,((Date.now()-t0)/1000).toFixed(1)+' s',t.log?JSON.stringify(await p.evaluate(t.log)):'')
}
if(errores.length)console.log('ERRORES',errores.slice(0,6));await b.close()
