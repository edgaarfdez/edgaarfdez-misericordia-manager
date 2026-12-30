// node cero/prueba/puertas.mjs juego.html [salida.json] · ¿se llega andando a cada puerta abierta al jugador y se puede entrar y salir?
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
import {locales} from '../../mundo393/lugares.mjs'
const puntos=JSON.parse(fs.readFileSync(new URL('../../mise41/puntos.json',import.meta.url))),P=(Array.isArray(puntos)?puntos:puntos.puntos??Object.values(puntos).flat()).filter(p=>['capilla-puerta','cine-entrada','ceip-puerta','aulas-puerta','ies-porton','estacion-acceso','estacion-cafeteria','supermercado-acceso'].includes(p.id))
const L=[...P.map(p=>({id:p.id,uso:p.id,x:p.x??0,z:p.z,nx:p.nx??0,nz:p.nz??1,radio:p.radio||2.6})),...locales]
const {b,p,errores}=await abrir(process.argv[2]??'Misericordia.html'),R={llegar:{},entrar:{}};let mal=0
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.asentar();await p.aPie()
// 1. Llegar: se sale de la fachada de enfrente (5 m como mucho) y se anda hacia la puerta
for(const l of L)R.llegar[l.id]=await p.evaluate(l=>{const t=__cap.tercera;t.poner({x:l.x,z:l.z});let i=0;do{__cap.wake();pintar(1);i++}while((__cap.city.pendiente||i<4)&&i<300);let D=.4;while(D<5&&!t.col.apartar(l.x+l.nx*(D+.25),l.z+l.nz*(D+.25),t.pos.y,.24).choque)D+=.25;t.poner({x:l.x+l.nx*D,z:l.z+l.nz*D})
 let lado=1,desv=0,q=0;for(let n=0;n<500;n++){let dx=l.x-t.pos.x,dz=l.z-t.pos.z,h=Math.hypot(dx,dz);if(h<Math.min(1.2,l.radio-.3))break;dx/=h;dz/=h;if(desv-->0){const c=Math.cos(1.2*lado),s=Math.sin(1.2*lado);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}if(t.andar(dx*3,dz*3,.05)<.03&&desv<=0){lado=-lado;desv=10+ ++q*2}}
 return {uso:l.uso,desde:+D.toFixed(1),d:+Math.hypot(l.x-t.pos.x,l.z-t.pos.z).toFixed(2),ok:Math.hypot(l.x-t.pos.x,l.z-t.pos.z)<l.radio,en:[t.pos.x,t.pos.z].map(v=>+v.toFixed(1))}},l)
const no=Object.entries(R.llegar).filter(([,r])=>!r.ok);console.log('puertas',L.length,'alcanzables',L.length-no.length);for(const [k,r] of no)console.log('  no se llega',k,JSON.stringify(r))
// 2. Entrar y salir con el botón de acción real, una puerta de cada tipo. En el edificio, el botón pasa a ofrecer lo de dentro.
const estado=()=>p.evaluate(()=>{const b=document.querySelector('.accion41'),l=document.querySelector('.lugar41');return {boton:b.hidden?'':b.textContent,lugar:l.textContent}})
const pinta=(n=6)=>p.evaluate(n=>pintar(n,50),n)
const vistos=new Set
for(const l of L){if(vistos.has(l.uso)||!R.llegar[l.id].ok)continue;vistos.add(l.uso)
 const r=R.entrar[l.id]={uso:l.uso};await p.evaluate(({x,z})=>{__cap.tercera.poner({x,z})},{x:R.llegar[l.id].en[0],z:R.llegar[l.id].en[1]});await pinta(12);r.delante=await estado()
 if(/Entrar · /.test(r.delante.boton)){const nombre=r.delante.boton.split('Entrar · ')[1];await p.evaluate(()=>document.querySelector('.accion41').click())
  for(let i=0;i<120&&!r.dentro;i++){await p.waitForTimeout(100);await pinta();const e=await estado();r.dentro=e.lugar===nombre&&!/Entrar · /.test(e.boton)&&e}
  await pinta(20)                                       // fin del fundido: hasta entonces el juego no admite salir
  if(process.argv[4]){await p.screenshot({path:process.argv[4]+'/'+l.id+'.jpg',quality:80,type:'jpeg'})}
  await p.keyboard.press('KeyQ');for(let i=0;i<60&&!r.fuera;i++){await p.waitForTimeout(100);await pinta();const e=await estado();r.fuera=/Entrar · /.test(e.boton)&&e}}
 // 0.45: la capilla no se entra por panel, sino abriendo el portalón y andando (la travesía completa la prueba capilla45/prueba/entrar.mjs)
 if(/Abrir el portalón/.test(r.delante.boton)){await p.evaluate(()=>document.querySelector('.accion41').click());for(let i=0;i<200&&!r.dentro;i++){await p.waitForTimeout(100);await pinta();const e=await estado();r.dentro=/Cerrar el portalón/.test(e.boton)&&e}
  await p.evaluate(()=>document.querySelector('.accion41').click());for(let i=0;i<80&&!r.fuera;i++){await pinta();const e=await estado();r.fuera=/Abrir el portalón/.test(e.boton)&&e}}
 r.cerrada=/Cerrado|Falta|Sin /.test(r.delante.boton);r.ok=!!(r.dentro&&r.fuera);if(!r.ok&&!r.cerrada)mal++;console.log(r.ok?'✓ entra y sale':r.cerrada?'· cerrada por horario o permiso':'✗',l.uso,l.id,JSON.stringify(r))}
if(errores.length)console.log('ERRORES',errores.slice(0,4)),mal++
fs.writeFileSync(process.argv[3]??'/tmp/puertas44.json',JSON.stringify(R));console.log(mal?mal+' fallos':'Sin fallos');await b.close();process.exit(mal?1:0)
