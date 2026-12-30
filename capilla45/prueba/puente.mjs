// node capilla45/prueba/puente.mjs juego.html ruta.json carpeta · capilla → puente → Carlos V y vuelta con el teclado real (ruta.json sale de ruta_puente.mjs)
import {readFileSync} from 'node:fs'
const [,,html,rutaJson,dir]=process.argv;process.argv=[process.argv[0],process.argv[1],html,dir,'780','480','270']
const {p,b,ir,cuadros,foto,errores}=await import('./entrar.mjs')
const pon=q=>p.evaluate(([x,z])=>{const t=__cap.tercera;t.poner({x,z});t.poner({x,z,y:t.col.suelo(x,z,4)??undefined})},q)
const R=JSON.parse(readFileSync(rutaJson)).map(a=>[a[1],a[2]]),K=R.filter((_,i)=>i%3===0||i===R.length-1);let mal=0,m=0
for(const [s,L] of [['ida',K],['vuelta',K.slice().reverse()]]){
 await pon(L[0]);await cuadros(20)
 for(let i=1;i<L.length;i++){const D=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);m+=D
  const r=await ir(L[i][0],L[i][1],Math.ceil(D/.03)+160,.8),y=await p.evaluate(()=>{const t=__cap.tercera;return +(t.col.suelo(t.pos.x,t.pos.z,t.pos.y+1.6)-t.pos.y).toFixed(2)})
  if(r.d>1.7||y>.3){mal++;console.log('✗',s,i,'hacia',L[i],'queda a',r.d,'en',r.pos,'suelo encima',y);await foto(s+i);await pon(L[i]);await cuadros(6)}}}
console.log(Math.round(m),'m;',mal?mal+' tramos con problema':'sin atascos');if(errores.length)console.log('ERRORES',errores.slice(0,3));await b.close();process.exit(mal?1:0)
