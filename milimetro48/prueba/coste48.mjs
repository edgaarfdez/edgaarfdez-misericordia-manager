// Coste relativo entre dos compilaciones: node milimetro48/prueba/coste48.mjs antes.html ahora.html
// cpu = hilo principal con el dibujo anulado · raster = fotograma completo por software (SwiftShader). No son FPS: sirven para comparar entre sí.
import {abrir,medir} from '../../audit/fluido/arnes.mjs'
import {LUGARES} from '../../fluido/escenarios.mjs'
const L={capilla:LUGARES.capilla,puente:LUGARES.puente,plaza:LUGARES.plaza,casco:LUGARES.casco,marina:{pie:[-200,514,-1.5]},pastor:{pie:[-100,558,-1.6]}},R={}
for(let vuelta=0;vuelta<3;vuelta++)for(const [v,html] of [['antes',process.argv[2]],['ahora',process.argv[3]]]){
 const {b,p}=await abrir(html,{dibujo:true,ancho:960,alto:540});await p.evaluate('__gl.mudo=true;__gl.mip=true');await p.evaluate('__estado().week=1');await p.pose(LUGARES.plaza);await p.aPie()
 for(const [k,l] of Object.entries(L)){await p.pose(l,{modo:'pie'});await p.asentar();await p.evaluate("for(let i=0;i<60;i++){__cap.wake();pintar(1)}")
  const c=await medir(p,120),t=await p.evaluate(()=>{const g=__cap.renderer.getContext(),x=new Uint8Array(4),T=[];__gl.mudo=false;for(let i=0;i<7;i++){const a=performance.now();__cap.wake();pintar(1);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,x);T.push(performance.now()-a)}__gl.mudo=true;return T.sort((a,b)=>a-b)[3]})
  ;((R[k]??={})[v]??=[]).push([c.p50,t,c.llamadas,c.triMil])}
 await b.close()}
const med=(l,i)=>l.map(q=>q[i]).sort((a,b)=>a-b)[l.length>>1]
for(const k in R){const a=R[k].antes,b=R[k].ahora;console.log(k.padEnd(9),`cpu ${med(a,0)} → ${med(b,0)} ms · raster ${med(a,1).toFixed(0)} → ${med(b,1).toFixed(0)} ms (${((med(b,1)/med(a,1)-1)*100).toFixed(0)} %) · llamadas ${med(a,2)} → ${med(b,2)} · miles de triángulos ${med(a,3)} → ${med(b,3)}`)}
