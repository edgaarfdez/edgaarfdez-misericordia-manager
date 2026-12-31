// entradas y salidas de casa seguidas, con teclado: tiempos, saltos y fotogramas
process.argv[4]??='780'
import {abrir} from '../../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,vueltas='5']=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:640,alto:360,q:'medium',errores,hash:'captura'}),js=(f,a)=>p.evaluate(f,a)
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:-20,z:8,a:0,elev:.8,v:60},{min:780});await p.asentar();await js("__estado().week=1");await p.aPie()
await js(()=>{window.reg=[];window.tick=n=>{for(let i=0;i<n;i++){const t=__cap.tercera,a=[t.pos.x,t.pos.y,t.pos.z];const t0=performance.now();__cap.wake();pintar(1,33);reg.push({x:+t.pos.x.toFixed(2),y:+t.pos.y.toFixed(3),z:+t.pos.z.toFixed(2),dy:+(t.pos.y-a[1]).toFixed(3),d:+Math.hypot(t.pos.x-a[0],t.pos.z-a[2]).toFixed(3),v:t.jugador?.grupo.visible,cam:+t.distancia.toFixed(2),ms:+(performance.now()-t0).toFixed(1),dentro:!!t.mundo.dentro})}return reg.at(-1)}})
let nf=0;const foto=async q=>{await js(()=>{__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(1,1);__gl.mudo=true});await p.screenshot({path:`${dir}/${String(nf++).padStart(3,'0')}_${q}.jpg`,type:'jpeg',quality:85})}
const ir=async(x,z,r=.25,max=260,cap='')=>{await p.keyboard.down('KeyW');let i=0,d=9;for(;i<max;i++){d=await js(([x,z])=>{const t=__cap.tercera,dx=x-t.pos.x,dz=z-t.pos.z,a=Math.atan2(dx,dz)+Math.PI,e=Math.atan2(Math.sin(a-t.yaw),Math.cos(a-t.yaw));t.poner({yaw:t.yaw+Math.max(-.09,Math.min(.09,e))});tick(1);return Math.hypot(x-t.pos.x,z-t.pos.z)},[x,z]);if(cap&&i%12===0)await foto(cap);if(d<r)break}await p.keyboard.up('KeyW');await js('tick(3)');return [i,+d.toFixed(2)]}
const A=[[-26.2,10],[-17,7.4],[-15.5,4.6],[-25.4,1.6],[-20.6,7]]
for(let v=0;v<+vueltas;v++){
 const cap=v===0?'v':'',[x,z]=A[v%5],i0=await js('reg.length');await js(([x,z])=>{__cap.tercera.poner({x,z,yaw:.38,pitch:.14,giro:.38+Math.PI,dist:3});tick(6)},[x,z])
 const L=[];if(v===0)L.push(['patio',...await ir(-20.6,5.4,.3,300,cap)]);L.push(['puerta',...await ir(-19.85,2.0,.25,260,cap)]);const alto=await js('reg.at(-1).y'),rot=await js("document.querySelector('.accion41')?.textContent")
 const t0=Date.now();await p.keyboard.press('KeyE');let k=0;for(;k<200&&!await js('tick(1).dentro');k++)await p.waitForTimeout(15);const ent=[k,Date.now()-t0,await js("Math.max(...reg.slice(-"+(k+1)+").map(q=>q.ms))")];await js('tick(20)');if(v===0)await foto('dentro')
 await p.keyboard.press('KeyQ');let s=0;for(;s<120&&await js('tick(1).dentro');s++)await p.waitForTimeout(10);await js('tick(14)');const f=await js("({...reg.at(-1),yaw:__cap.tercera.yaw})");if(v===0)await foto('sale')
 L.push(['calle',...await ir(-20.6,6.2,.3,200,cap)])
 const m=await js(i0=>{const r=reg.slice(i0+7).filter(q=>!q.dentro);return {cuadros:r.length,sube:Math.max(...r.map(q=>q.dy)),baja:Math.min(...r.map(q=>q.dy)),salto:Math.max(...r.map(q=>q.d)),invisible:r.filter(q=>q.v===false).length,camMin:Math.min(...r.map(q=>q.cam)),yMax:Math.max(...r.map(q=>q.y))}},i0)
 console.log(JSON.stringify({v,mal:L.filter(q=>q[2]>.35),alto,rot,entrada:ent,salida:s,fuera:[f.x,f.y,f.z,+f.yaw.toFixed(2)],...m}))}
if(errores.length)console.log('ERRORES',errores.slice(0,4));await b.close()
