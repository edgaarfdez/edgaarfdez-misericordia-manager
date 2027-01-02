// node puerta.mjs juego.html carpeta · entradas y salidas repetidas por el portón de la capilla, con teclado, desde varios ángulos. Anota saltos de cota, atascos y cuerpos solapados.
process.argv[4]??='780'
import {abrir} from '../../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,vueltas='6',fotos='']=process.argv.slice(2).filter(a=>a!=='780'),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:640,alto:360,q:'medium',errores,hash:'captura'}),js=(f,a)=>p.evaluate(f,a)
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:1.4,z:16,a:0,elev:.8,v:60},{min:780});await p.asentar();await js("__estado().week=1");await p.aPie()
for(let i=0;i<900&&await js("document.documentElement.dataset.patrimonio")!=='completo';i++){await p.waitForTimeout(80);await js('pintar(1,33)')}
await js(()=>{window.reg=[];window.tick=n=>{for(let i=0;i<n;i++){const t=__cap.tercera,c=__cap.fisica45,a=[t.pos.x,t.pos.y,t.pos.z];__cap.wake();pintar(1,33);const g=__cap.vida.contexto.gente.gente;let cerca=9,quien='';for(const n of g){const q=n.interior&&n.__int47||n.a.punto;if(n.dentro&&!n.interior)continue;const d=Math.hypot(q.x-t.pos.x,q.z-t.pos.z);if(d<cerca&&Math.abs(q.y-t.pos.y)<1.2){cerca=d;quien=n.id+(n.dentro?'d':'')}}
 reg.push({x:+t.pos.x.toFixed(3),y:+t.pos.y.toFixed(3),z:+t.pos.z.toFixed(3),dy:+(t.pos.y-a[1]).toFixed(3),d:+Math.hypot(t.pos.x-a[0],t.pos.z-a[2]).toFixed(3),ap:+c.apertura.toFixed(2),v:t.jugador?.grupo.visible,cam:+t.distancia.toFixed(2),cerca:+cerca.toFixed(2),quien})}return reg.at(-1)}})
let nf=0;const foto=async q=>{await js(()=>{__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(1,1);__gl.mudo=true});await p.screenshot({path:`${dir}/${String(nf++).padStart(3,'0')}_${q}.jpg`,type:'jpeg',quality:85})}
const ir=async(x,z,r=.25,max=260,cap='')=>{await p.keyboard.down('KeyW');let i=0,d=9,q;for(;i<max;i++){q=await js(([x,z])=>{const t=__cap.tercera,dx=x-t.pos.x,dz=z-t.pos.z,a=Math.atan2(dx,dz)+Math.PI,e=Math.atan2(Math.sin(a-t.yaw),Math.cos(a-t.yaw));t.poner({yaw:t.yaw+Math.max(-.09,Math.min(.09,e))});tick(1);return Math.hypot(x-t.pos.x,z-t.pos.z)},[x,z]);d=q;if(cap&&i%7===0)await foto(cap);if(d<r)break}await p.keyboard.up('KeyW');await js('tick(3)');return [i,+d.toFixed(2)]}
const abre=async()=>{const t=await js("document.querySelector('.accion41').textContent");if(/Abrir/.test(t)){await p.keyboard.press('KeyE');await js('tick(38)')}return t}
const res=[],A=[[1.41,12],[0,12],[3.2,12.3],[1.0,13],[2.2,11.5],[.3,11.2]]
for(let v=0;v<+vueltas;v++){
 const cap=fotos&&v===0?'v':'',[x,z]=A[v%A.length],i0=await js('reg.length');await js(([x,z])=>{__cap.tercera.poner({x,z,yaw:0,pitch:.12,giro:Math.PI,dist:2.8});tick(4)},[x,z])
 const L=[];L.push(['ante',...await ir(1.42,10.35)]);L.push(['abre',await abre()]);L.push(['umbral',...await ir(1.45,8.95,.25,120,cap)]);L.push(['zaguan',...await ir(.62,8.3,.25,120,cap)]);L.push(['cancel',...await ir(.35,7.45,.25,120,cap)]);L.push(['nave',...await ir(-.45,6.3,.25,120,cap)])
 L.push(['vuelta',...await ir(.35,7.35,.25,150,cap)]);L.push(['zaguan2',...await ir(.62,8.3,.25,120,cap)]);L.push(['umbral2',...await ir(1.45,9.0,.25,120,cap)]);L.push(['calle',...await ir(1.42+(v%3-1)*.8,11.6,.3,150,cap)]);if(v%2){await ir(1.42,10.6);await p.keyboard.press('KeyE');await js('tick(40)')}
 const m=await js(i0=>{const r=reg.slice(i0+5);return {cuadros:r.length,subidaMax:Math.max(...r.map(q=>q.dy)),bajadaMax:Math.min(...r.map(q=>q.dy)),saltoMax:Math.max(...r.map(q=>q.d)),invisible:r.filter(q=>q.v===false).length,camMin:Math.min(...r.map(q=>q.cam)),solape:r.filter(q=>q.cerca<.42).length,yMin:Math.min(...r.map(q=>q.y))}},i0)
 const mal=L.filter(q=>typeof q[2]==='number'&&q[2]>.35).map(q=>q.join(':'));res.push({v,mal,...m});console.log(JSON.stringify(res.at(-1)))}
// Cerrar con alguien en medio y cerrada de verdad
await js("__cap.tercera.poner({x:1.42,z:10.4,yaw:0,giro:Math.PI});tick(6)");await abre();await ir(1.45,9.45,.12);const a=await js("({...reg.at(-1)})");await p.keyboard.press('KeyE');await js('tick(60)');if(fotos)await foto('cierra_en_medio');const c=await js("({...reg.at(-1)})");console.log('cerrar estando en el umbral',JSON.stringify([a,c].map(q=>[q.x,q.y,q.z,q.ap])));const sale=await ir(1.42,11.4,.3,120);console.log('y salir',sale.join())
console.log('gente dentro',JSON.stringify(await js("__cap.vida.contexto.gente.gente.filter(n=>n.dentro==='cap').map(n=>({id:n.id,i:n.interior,p:n.a.punto,e:+n.espera.toFixed(0),f:n.fase}))")))
fs.writeFileSync(dir+'/res.json',JSON.stringify(res));if(errores.length)console.log('ERRORES',errores.slice(0,4));await b.close()
