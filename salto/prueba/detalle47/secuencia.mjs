// node secuencia.mjs juego.html carpeta · la pareja se acuesta y se levanta: tiras de fotogramas y medida de penetraciones
import {abrir} from '../../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,par='pareja',m0='1421',m1='522']=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:640,alto:400,q:'medium',errores}),js=(f,a)=>p.evaluate(f,a)
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await js("__estado().week=1");await p.aPie()
await js(m=>{__estado().ciudad.min=m-12;__estado().ciudad.vel=1;__cap.tercera.poner({x:-20.2,z:3.2,yaw:.4})},+m0);await js("for(let i=0;i<20;i++){__cap.wake();pintar(1,33)}")
await p.keyboard.press('KeyE');for(let i=0;i<300&&!await js("__cap.tercera.mundo.dentro?.M?.nom==='casa'");i++){await js("__cap.wake();pintar(2,33)");await p.waitForTimeout(40)}
const paso=n=>js(n=>{for(let i=0;i<n;i++){__cap.wake();pintar(1,33)}},n)
for(let i=0;i<60&&!await js("[...__cap.tercera.mundo.dentro.personas.hab.values()].filter(h=>h.listo).length>=4");i++){await paso(4);await p.waitForTimeout(60)}
const H=`[...__cap.tercera.mundo.dentro.personas.hab.values()].find(h=>h.ficha.par==='${par}')`
const cam=async()=>js(par=>{const D=__cap.tercera.mundo.dentro,c=D.cam,b=D.M.camas.find(b=>par==='pareja'?b.y<4&&b.x<4:par==='hijo'?b.y>7&&b.x<4:par==='hija'?b.y<4&&b.x>7:b.y>8&&b.x>7),s=par==='hija'?-1:1;D.poner({x:6.4,z:-6.2,planta:1});const o=[b.x+s*1.62,3.05+1.9,-b.y+.55],m=[b.x+.1*s,3.05+.65,-b.y-.1];c.updateMatrixWorld=function(f){this.position.set(...o);this.lookAt(...m);this.fov=70;this.updateProjectionMatrix();c.constructor.prototype.updateMatrixWorld.call(this,f)}},par)
await cam()
const foto=async n=>{await js(()=>{__gl.mudo=false;__cap.wake();pintar(1,1);__gl.mudo=true});await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:86})}
const est=()=>js(`(h=>h&&({act:h.act?.id,f:h.fase,d:h.d47?.fase,t:+(h.d47?.t??0).toFixed(1),y:+h.y.toFixed(2)}))(${H})`)
let k=0;const tira=async(tag,fin,max=900)=>{let u='',n=0,ini=false;for(let i=0;i<max;i++){const e=await est();if(e?.d){ini=true;if(n%9===0&&!(tag==='b'&&e.d==='duerme')){await foto(tag+String(k++).padStart(3,'0')+'_'+e.d);}n++}else if(ini&&fin==='sale')break;const c=e?.d+'';if(c!==u){console.log(tag,i,JSON.stringify(e));u=c}if(fin==='duerme'&&e?.d==='duerme'&&e.t>2.6){await foto(tag+String(k++).padStart(3,'0')+'_fin');break}await paso(e?.d?1:3)}}
await tira('a','duerme');await js(m=>{__estado().ciudad.min=1440+m},+m1);await tira('b','sale')
if(errores.length)console.log('ERRORES',errores.slice(0,5));await b.close()
