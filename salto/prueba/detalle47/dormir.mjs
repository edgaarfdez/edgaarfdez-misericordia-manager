// node dormir.mjs juego.html carpeta [min] · capturas de la familia y el protagonista durmiendo
import {abrir} from '../../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir,min='130']=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:840,alto:472,q:'high',errores}),js=(f,a)=>p.evaluate(f,a)
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await js("__estado().week=1");await p.aPie()
await js(()=>{__estado().ciudad.min=130;__estado().ciudad.vel=1;__cap.tercera.poner({x:-20.2,z:3.2,yaw:.4})});await js("for(let i=0;i<30;i++){__cap.wake();pintar(1,33)}")
await p.keyboard.press('KeyE');for(let i=0;i<300&&!await js("__cap.tercera.mundo.dentro?.M?.nom==='casa'");i++){await js("__cap.wake();pintar(2,33)");await p.waitForTimeout(40)}
const D="__cap.tercera.mundo.dentro"
const asienta=async n=>{for(let i=0;i<n;i++){await js("__cap.wake();pintar(6,33)");await p.waitForTimeout(60)}}
for(let i=0;i<60&&!await js("[...__cap.tercera.mundo.dentro.personas.hab.values()].filter(h=>h.listo).length>=4");i++)await asienta(2)
console.log(JSON.stringify(await js("[...__cap.tercera.mundo.dentro.personas.hab.values()].map(h=>({par:h.ficha.par,act:h.act?.id,clip:h.c?.nombre,x:h.x,y:h.y,z:h.z,g:h.giro,listo:h.listo}))")),JSON.stringify(await js(D+".M.d.sitios.filter(s=>s.tipo==='cama')")))
await js("__cap.tercera.mundo.dentro.poner({x:6.4,z:-6.5,planta:1})");await asienta(6)
// cámara libre: se sustituye la cámara del interior durante la toma
const toma=async(n,o,m,luz=1)=>{await js(({o,m,luz})=>{const D=__cap.tercera.mundo.dentro,c=D.cam;D.poner({x:o[3]??o[0],z:o[4]??o[2],planta:1});c.updateMatrixWorld=function(f){this.position.set(o[0],o[1],o[2]);this.up.set(0,1,0);this.lookAt(...m);this.fov=50;this.updateProjectionMatrix();c.constructor.prototype.updateMatrixWorld.call(this,f)};__luzprueba=luz},{o,m,luz});await asienta(5);await js(()=>{__gl.mudo=false;for(let i=0;i<3;i++){__cap.wake();pintar(1,16)}});await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:90});await js("__gl.mudo=true")}
const V=await js("[...__cap.tercera.mundo.dentro.personas.hab.values()].filter(h=>h.act?.id==='dormir').map(h=>({par:h.ficha.par,x:h.x,y:h.y,z:h.z,g:h.giro}))")
for(const h of V){const s=Math.sin(h.g),c=Math.cos(h.g);const P=(a,l,y)=>[h.x+s*a+c*l,h.y+y,h.z+c*a-s*l]
 // a: hacia el frente (pies), l: lado
 const lado=h.par==='pareja'?1:h.par==='hijo'?1:-1
 await toma(h.par+'_lado',[...P(1.2,1.15*lado,.85),h.x+s*1.5,h.z+c*1.5],P(-.35,0,.05));await toma(h.par+'_cabeza',[...P(.05,.55*lado,.75),h.x+s*1.5,h.z+c*1.5],P(-.75,0,.1))}
if(errores.length)console.log('ERRORES',errores.slice(0,5));await b.close()
