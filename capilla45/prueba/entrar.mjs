// Recorre la entrada andando con el teclado real y graba fotogramas: node entrar.mjs juego.html carpeta [min] [ancho alto] [fps]
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [,,html,dir,min=780,W=960,H=540,graba=0]=process.argv;fs.mkdirSync(dir,{recursive:true})
const {b,p,errores}=await abrir(html,{dibujo:true,ancho:+W,alto:+H,hash:'captura'});await p.evaluate(()=>{__gl.mudo=true;__gl.mip=true})
await p.addStyleTag({content:'.ayuda41,.reloj393{display:none!important}'})
await p.pose({x:1.4,z:16,a:0,elev:.8,v:60},{min:+min});await p.asentar();await p.aPie()
for(let i=0;i<900&&await p.evaluate(()=>document.documentElement.dataset.patrimonio)!=='completo';i++){await p.waitForTimeout(100);await p.evaluate('pintar(1,33)')}
await p.evaluate(min=>{__estado().ciudad.min=min;__cap.tercera.poner({x:1.4,z:15.2,yaw:0,pitch:.1,giro:Math.PI,dist:3})},+min);await p.asentar()
let n=0;const R=[]
const foto=async q=>{await p.evaluate(()=>{__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(2,33);__gl.mudo=true});await p.screenshot({path:`${dir}/${q}.jpg`,type:'jpeg',quality:88})}
const cuadros=async k=>{for(let i=0;i<k;i++){if(+graba&&i%+graba===0)await foto('f'+String(n).padStart(4,'0'));else await p.evaluate(()=>{__cap.wake();pintar(1,33)});n++}}
const est=()=>p.evaluate(()=>{const t=__cap.tercera,c=__cap.fisica45;return {pos:[t.pos.x,t.pos.y,t.pos.z].map(v=>+v.toFixed(2)),ap:+c.apertura.toFixed(2),dentro:c.dentro(t.pos),boton:document.querySelector('.accion41').hidden?'':document.querySelector('.accion41').textContent,lugar:document.querySelector('.lugar41').textContent,cam:c.camaraDentro}})
// anda hacia un punto girando la cámara poco a poco, con la tecla W
const ir=async(x,z,tope=400,r=.22)=>{await p.keyboard.down('KeyW');let i=0,d=9
 let u=[1e9,1e9],q=0;for(;i<tope;i++){if(i%24===0){const [a,c]=await p.evaluate(()=>[__cap.tercera.pos.x,__cap.tercera.pos.z]);if(Math.hypot(a-u[0],c-u[1])<.15&&i){const l=++q%2?'KeyA':'KeyD';await p.keyboard.down(l);await cuadros(14);await p.keyboard.up(l)}u=[a,c]}d=await p.evaluate(([x,z])=>{const t=__cap.tercera,dx=x-t.pos.x,dz=z-t.pos.z,q=Math.atan2(dx,dz)+Math.PI,e=Math.atan2(Math.sin(q-t.yaw),Math.cos(q-t.yaw));t.poner({yaw:t.yaw+Math.max(-.075,Math.min(.075,e))});return Math.hypot(dx,dz)},[x,z]);if(d<r)break;await cuadros(1)}
 await p.keyboard.up('KeyW');await cuadros(4);return {i,d:+d.toFixed(2),...await est()}}
const di=async(t,r)=>{R.push([t,r]);console.log(t,JSON.stringify(r))}
export {p,b,ir,cuadros,est,foto,di,R,errores,dir}
if(process.argv[1].endsWith('entrar.mjs')){
 await cuadros(12);await di('calle',await est());console.log('guardado',await p.evaluate(()=>{try{localStorage.setItem('x','1');return Object.keys(localStorage).map(k=>k+':'+localStorage[k].length).join(' ')}catch(e){return String(e)}}));await foto('01_calle')
 await di('ante el portalón',await ir(1.41,11.3));await foto('02_ante')
 await di('choca con la hoja cerrada',await ir(1.41,8.6,70));await foto('03_cerrada')
 await p.keyboard.press('KeyE');await cuadros(45);await di('abre',await est());await foto('04_abierta')
 await di('umbral',await ir(1.4,9.0,120));await foto('05_umbral')
 await di('zaguán',await ir(.75,8.45,120));await foto('06_zaguan')
 await di('cancel',await ir(.3,7.6,120));await foto('07_cancel')
 await di('pasillo',await ir(-.45,6.6,120));await foto('08_pasillo')
 await di('nave',await ir(-.45,3.2,200));await p.evaluate(()=>__cap.tercera.poner({pitch:-.5}));await cuadros(20);await foto('09_techo')
 await di('reja',await ir(-.3,.3,200));await cuadros(10);await foto('10_cupula')
 await p.evaluate(()=>__cap.tercera.poner({pitch:.12}));await di('vuelta',await ir(-.45,6.6,300));await di('cancel vuelta',await ir(.3,7.6,150));await di('zaguán vuelta',await ir(.85,8.5,150));await di('umbral vuelta',await ir(1.41,9.0,150));await di('calle vuelta',await ir(1.41,11.6,200));await foto('11_fuera')
 await p.keyboard.press('KeyE');await cuadros(60);await di('cerrada',await est());await foto('12_cerrada')
 await di('no se atraviesa',await ir(1.41,8.6,90))
 if(errores.length)console.log('ERRORES',errores.slice(0,4));await b.close()}
