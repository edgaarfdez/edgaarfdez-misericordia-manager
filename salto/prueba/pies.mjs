// node salto/prueba/pies.mjs juego.html · dentro de casa y del museo los pies pisan el suelo, parado, andando y en la escalera
import {abrir} from '../../audit/fluido/arnes.mjs'
const {b,p}=await abrir(process.argv[2]),js=(f,a)=>p.evaluate(f,a);await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.aPie();let mal=0
const corre=async n=>{for(let i=0;i<n;i+=10){await js("for(let i=0;i<10;i++){__cap.wake();pintar(1)}")}}
// Altura del talón y de la puntera sobre el suelo del interior, con el cuerpo colocado como lo dibuja el interior
const mide=()=>js(()=>{const T=__cap.tercera,D=T.mundo.dentro,G=T.jugador.grupo,q=D.p,s=G.position.clone(),g=G.rotation.y;G.position.set(q.x,q.y,q.z);G.rotation.y=q.giro;G.updateMatrixWorld(true);const r=['l','r'].map(l=>{const v=s.clone();T.jugador.huesos['ball_'+l].getWorldPosition(v);return +(v.y-D.suelo(v.x,v.z)).toFixed(3)});G.position.copy(s);G.rotation.y=g;G.updateMatrixWorld(true);return r})
const ok=(n,si,d)=>{if(!si)mal++;console.log(si?'ok  ':'MAL ',n,JSON.stringify(d))}
for(const [nom,x,z,yaw,sitio,anda] of [['casa',-19.95,2.4,.38,{x:6.4,z:-1.75,planta:0,yaw:0,giro:Math.PI},26],['museo',-33.2,9.7,-.34,{x:17.2,z:-8,planta:0,yaw:0,giro:Math.PI},60]]){
 await js(({x,z,yaw})=>{__estado().ciudad.min=1080;__cap.tercera.poner({x,z,yaw})},{x,z,yaw});await corre(40);await js("__cap.tercera.actuar()");for(let i=0;i<300&&!await js("!!__cap.tercera.mundo.dentro?.M");i++){await corre(10);await p.waitForTimeout(50)}
 await js(o=>__cap.tercera.mundo.dentro.poner(o),sitio);await corre(60);let q=await mide();ok(nom+' parado',q.every(h=>h>-.03&&h<.06),q)
 await js("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}))");const m=[];for(let i=0;i<anda;i++){await js("__cap.wake();pintar(1)");m.push(await mide())}await js("dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}))")
 const bajo=m.slice(8).map(a=>Math.min(...a)),alto=Math.max(...m.slice(8).flat());ok(nom+' andando: siempre hay un pie en el suelo',bajo.filter(h=>Math.abs(h)<.07).length>bajo.length*.8&&alto<.4,{bajoMin:Math.min(...bajo),bajoMax:Math.max(...bajo),alto});await corre(50);q=await mide();ok(nom+' al parar',q.every(h=>h>-.03&&h<.06),q)
 if(nom==='casa'){await js("__cap.tercera.mundo.dentro.poner({x:5.44,z:-4.3,planta:0,yaw:0,giro:Math.PI})");await corre(70);q=await mide();ok('casa, quieto en la escalera',q.every(h=>h>-.06&&h<.12),q)}
 await js("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',key:'q',bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyQ',key:'q',bubbles:true}))");for(let i=0;i<60&&await js("!!__cap.tercera.mundo.dentro");i++)await corre(10)
}
console.log(mal?mal+' fallos':'Sin fallos');await b.close();process.exit(mal?1:0)
