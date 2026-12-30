// node patrimonio45/prueba/museo.mjs juego.html carpeta tomas.json · capturas del museo: P=[x,y del plano, rumbo de la cámara, distancia, elevación]
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,lista]=process.argv.slice(2),errores=[],T=JSON.parse(fs.readFileSync(lista,'utf8'));fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:+(process.env.ANCHO||1120),alto:+(process.env.ALTO||630),q:'high',hash:'captura',errores}),js=(f,a)=>p.evaluate(f,a),corre=(n,ms=33)=>js(({n,ms})=>{for(let i=0;i<n;i++){__cap.wake();pintar(1,ms)}},{n,ms})
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:-33,z:14,a:0,elev:.8,v:60},{min:+(process.env.MIN??1080)});await p.aPie();await js("__estado().week=1;__cap.tercera.poner({x:-33.3,z:10,yaw:-.34,giro:-.34+Math.PI})");await corre(30);await p.keyboard.press('KeyE')
for(let i=0;i<400&&!await js("__cap.tercera.mundo.dentro?.M?.nom==='museo'");i++){await corre(2);await p.waitForTimeout(60)}
for(let i=0;i<200&&!await js("(L=>L&&L.length>=18)(__cap.tercera.mundo.dentro?.piezas?.lista)");i++){await corre(2);await p.waitForTimeout(60)}
console.log('piezas',await js("__cap.tercera.mundo.dentro?.piezas?.lista.map(q=>q.k).join(' ')"));await corre(60)
for(const t of T){if(!t.P)continue
 await js(({P,ver})=>{const D=__cap.tercera.mundo.dentro;D.poner({x:P[0],z:-P[1],planta:0,yaw:P[2],giro:P[2]+Math.PI,dist:P[3]??2.6,pitch:P[4]??.08});const j=__cap.tercera.jugador;if(j)j.malla.visible=!!ver;for(const h of D.personas.hab.values())if(h.c)h.c.malla.visible=!!ver},t);await corre(10)
 await js("__gl.mudo=false;__cap.wake();pintar(2);__cap.tercera.mundo.dentro.estable();__cap.tercera.mundo.dentro.estable();for(let i=0;i<3;i++){__cap.wake();pintar(1)}__cero();__cap.wake();pintar(1)");const c=await js("({l:__gl.llamadas,t:Math.round(__gl.tri/1000)})")
 await p.screenshot({path:`${dir}/${t.n}.jpg`,type:'jpeg',quality:88});await js("__gl.mudo=true");console.log(t.n,c.l+' dibujos',c.t+' mil triángulos')}
if(errores.length)console.log('ERRORES',errores.slice(0,6));await b.close()
