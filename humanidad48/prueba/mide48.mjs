// node humanidad48/prueba/mide48.mjs juego.html · coste por fotograma con gente: CPU del hilo principal (dibujo anulado), llamadas y triángulos. Mismo guion para comparar versiones. No mide la tarjeta gráfica.
import {abrir,medir} from '../../audit/fluido/arnes.mjs'
const html=process.argv[2],errores=[];const {b,p,arranque}=await abrir(html,{dibujo:false,ancho:1280,alto:720,q:process.env.Q||'high',errores})
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.evaluate("__estado().week=1");await p.aPie();await p.evaluate("pulsar(document.querySelector('[data-id=vista-iso]')?'vista-iso':'explorar41')").catch(()=>{})
await p.evaluate("__estado().ciudad.min=780;__estado().ciudad.clima=0;__estado().ciudad.vel=1")
for(let i=0;i<40;i++){await p.evaluate("for(let i=0;i<20;i++){__cap.wake();pintar(1,50)}");await p.waitForTimeout(40)}
const s=(n,r)=>console.log(JSON.stringify({n,media:r.media,p50:r.p50,p95:r.p95,p99:r.p99,max:r.max,llamadas:r.llamadas,triMil:r.triMil,KB:r.KBsubidos,tex:r.tex,geo:r.geo}))
const calienta=()=>p.evaluate("for(let i=0;i<120;i++){__cap.wake();pintar(1)}")
await p.evaluate("__cap.modo('iso')");for(const [n,o] of [['iso plaza 26',{x:-60,z:575,a:.7,elev:.7,v:26}],['iso plaza 60',{x:-60,z:575,a:.7,elev:.7,v:60}],['iso casco 140',{x:-60,z:600,a:.7,elev:.8,v:140}]]){await p.evaluate(o=>__cap.pose(o),o);await p.asentar();await calienta();s(n,await medir(p,300))}
await p.aPie();for(const [n,o] of [['pie plaza',{x:-51,z:575,yaw:2.2}],['pie calle',{x:-74,z:606,yaw:.3}],['pie capilla',{x:3,z:28,yaw:.2}]]){await p.evaluate(o=>__cap.tercera.poner({...o,pitch:.14,giro:o.yaw+3.14,dist:3.4}),o);await p.asentar();await calienta();s(n,await medir(p,300))}
const m=await p.evaluate(()=>{globalThis.gc?.();return Math.round(performance.memory.usedJSHeapSize/1048576)});console.log(JSON.stringify({montonMB:m,arranque,errores:errores.slice(0,3)}));await b.close()
