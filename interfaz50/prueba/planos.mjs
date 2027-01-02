// node interfaz50/prueba/planos.mjs juego.html carpeta [n] · fotografía los planos de la portada con el motor del juego
import {abrir} from '../../audit/fluido/arnes.mjs';import fs from 'node:fs'
const [html,dir,solo]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});const errores=[]
const {b,p}=await abrir(html,{dibujo:true,ancho:+(process.env.W??1280),alto:+(process.env.H??720),q:process.env.Q??'medium',errores,hash:'captura',prefs:{reduce:false}})
await p.evaluate("pulsar('home')");
const N=await p.evaluate('__cap.cine50.total')
for(let i=0;i<N;i++){if(solo&&+solo!==i)continue
 await p.evaluate(i=>{__gl.mudo=true;__cap.cine50.ir(i);for(let k=0;k<30;k++){__cap.wake();pintar(1,40)}},i)
 for(let k=0;k<120;k++){if(!await p.evaluate("(()=>{for(let i=0;i<6;i++){__cap.wake();pintar(1,40)}return __cap.city.pendiente})()"))break;await p.waitForTimeout(40)}
 await p.evaluate("__cap.cine50.ir("+i+");for(let k=0;k<60;k++){__cap.wake();pintar(1,40)};__gl.mudo=false;__cap.grafico.ensuciar();for(let i=0;i<5;i++){__cap.wake();pintar(1,400)}")
 if(process.env.LIMPIO)await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}body:before{display:none!important}'})
 await p.screenshot({path:`${dir}/plano${i}.jpg`,type:'jpeg',quality:92});console.log(i,await p.evaluate('__cap.cine50.plano.n'))}
console.log(errores.slice(0,4));await b.close()
