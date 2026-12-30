// node museo46/prueba/fotos.mjs juego.html carpeta [filtro] · capturas del museo desde el juego: salas con el protagonista y cada pieza observada de cerca
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
import {PIEZAS46} from '../colocacion46.mjs'
const [html,dir,filtro]=process.argv.slice(2),errores=[],R=new RegExp(filtro??'.');fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:+(process.env.ANCHO||1120),alto:+(process.env.ALTO||630),q:process.env.Q||'high',errores}),js=(f,a)=>p.evaluate(f,a)
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await js("__estado().week=1");await p.aPie()
await js(m=>{__estado().ciudad.min=m;__cap.tercera.poner({x:-33.3,z:10,yaw:-.34})},+(process.env.MIN||720));await js("for(let i=0;i<30;i++){__cap.wake();pintar(1,33)}")
await p.keyboard.press('KeyE');for(let i=0;i<300&&!await js("__cap.tercera.mundo.dentro?.M?.nom==='museo'");i++){await js("__cap.wake();pintar(2,33)");await p.waitForTimeout(40)}
const D="__cap.tercera.mundo.dentro";console.log('dentro',await js(D+"?.M?.nom"))
// yaw: hacia dónde queda la cámara respecto al cuerpo
const mira=(x,y,a,b)=>({x,z:-y,yaw:Math.atan2(x-a,-(y-b)),giro:Math.atan2(a-x,-(b-y))})
const SALAS=[['s_entrada',mira(17.6,3.9,12.6,12)],['s_sala',mira(17.4,5.9,11.6,12.4)],['s_ecce',mira(12.8,18.6,12.8,22)],['s_clemencia',mira(4.6,5.3,1,4.4)],['s_habitos',mira(4.2,14.6,1,12.2)],['s_orfebreria',mira(4.9,18.6,3.2,20.9)]]
const toma=async n=>{await js(()=>{__gl.mudo=false;for(let i=0;i<3;i++){__cap.wake();pintar(1,16)}});await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:88});await js("__gl.mudo=true");console.log(n,JSON.stringify(await js(D+".luz")))}
const asienta=async n=>{for(let i=0;i<n;i++){await js("__cap.wake();pintar(6,33)");await p.waitForTimeout(60)}}
for(const [n,q] of SALAS){if(!R.test(n))continue;await js(({q})=>__cap.tercera.mundo.dentro.poner({...q,planta:0,dist:2.6,pitch:.1}),{q});await asienta(12);await js(D+".piezas.todas()");await js(()=>{__gl.mudo=false;__cap.wake();pintar(1,16);__gl.mudo=true});await asienta(8);await toma(n)}
for(const q of PIEZAS46){if(!R.test('p_'+q.id))continue;await js(({x,y})=>__cap.tercera.mundo.dentro.poner({x,z:-y,planta:0}),{x:q.punto[0],y:q.punto[1]});await asienta(4);await js(id=>__cap.tercera.mundo.dentro.obs.abrir(id),q.id);await js(D+".piezas.todas()");await js(()=>{__gl.mudo=false;__cap.wake();pintar(1,16);__gl.mudo=true});await asienta(16);await toma('p_'+q.id);if(process.env.GIRO){await js(D+".obs.mirar(1.9,0)");await asienta(10);await toma('p_'+q.id+'_b')}await js(D+".obs.cerrar()")}
if(errores.length)console.log('ERRORES',errores.slice(0,6));await b.close()
