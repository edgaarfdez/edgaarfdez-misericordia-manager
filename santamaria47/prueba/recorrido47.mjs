// node santamaria47/prueba/recorrido47.mjs juego.html · recorre a pie, con el controlador real, el perímetro de Santa María y la calle inferior,
// y comprueba que el muro, los pretiles y las barreras no se atraviesan ni se escalan.
import {abrir} from '../../audit/fluido/arnes.mjs'
const RUTAS={
 'cuesta de Teodoro de Quirós, de abajo arriba':[[-66,666],[-66,676],[-65.8,690],[-65.8,704],[-65.8,714]],
 'cuesta, bajando pegado al muro':[[-67.6,712],[-67.6,700],[-67.6,686],[-67.6,676],[-66.5,668]],
 'escalinata del noroeste, subir':[[-66.5,669],[-70,669.3],[-74,669.8],[-78,670.3]],
 'escalinata del noroeste, bajar junto a las casas':[[-77,667.6],[-74,667],[-70.5,666.5],[-66.6,666.2]],
 'Felipe Prieto → atrio por los cuatro peldaños':[[-79,670.3],[-84,671],[-84,676.6],[-80.5,677]],
 'atrio: pretil, árboles y salida al este':[[-80.5,677],[-74,679],[-73,690],[-73,703],[-73,712],[-68,715.5]],
 'atrio norte y puerta norte':[[-74,679],[-76.3,687],[-78.5,686.8]],
 'portada: subir al templo':[[-84,676.4],[-87.6,677.5],[-87.9,680]],
 'trasera del ábside y plaza del este':[[-73,712],[-78,715.6],[-86,714.8],[-95,712],[-102,711]],
 'lado sur y escalera de Fernández Victorio, bajar':[[-102,711],[-102.5,700],[-104.5,690],[-105.5,685],[-105.6,678.5]],
 'Felipe Prieto sur, subir hacia la cuesta':[[-105.8,677.2],[-100,674],[-93,672],[-84,671],[-76.5,670]],
 'cuatro peldaños por el extremo sur':[[-95,673.2],[-94.5,678.2],[-99.5,680.5]],
 'encuentro con la escalera vieja de Fernández Victorio':[[-106.2,677.5],[-106.7,674.4],[-107.2,672.5],[-108.2,669]],
 'encuentro con Felipe Prieto sur':[[-106,677],[-108.6,676.9],[-111.5,677.2],[-116,678]]}
const MUROS={ // desde, hacia
 'muro desde la calle, abajo':[[-66.5,676],[-71,676]],'muro desde la calle, a media cuesta':[[-66.5,692],[-72,692]],'pretil desde la calle, arriba':[[-66.5,706],[-71,706]],
 'pretil desde el atrio (no se cae a la calle)':[[-72.5,686.5],[-66,686.5]],'pretil del oeste desde el atrio':[[-74.5,678],[-74,671]],'muro del oeste desde la escalinata':[[-72,671],[-72,678]],
 'pretil del suroeste desde el atrio':[[-100,681],[-100,674]],'pretil del suroeste desde la escalera':[[-105.2,681.5],[-100,681.5]],'fachada norte del templo':[[-75,694],[-82,694]]}
const html=process.argv[2]??'Misericordia.html',{b,p,errores}=await abrir(html);let mal=0
await p.pose({x:-88,z:694,a:2.7,elev:.79,v:64});await p.asentar();await p.aPie()
const anda=(puntos,tope)=>p.evaluate(({R,tope})=>{const t=__cap.tercera;t.poner({x:R[0][0],z:R[0][1]});let i=0;do{__cap.wake();pintar(1);i++}while((__cap.city.pendiente||i<25)&&i<600)
 const o=[];for(const [x,z] of R.slice(1)){let n=0,quieto=0,salto=0,lado=1,desv=0,L=0,flota=0
  while(Math.hypot(x-t.pos.x,z-t.pos.z)>.6&&n<(tope??2500)){let dx=x-t.pos.x,dz=z-t.pos.z,l=Math.hypot(dx,dz);dx/=l;dz/=l
   if(desv>0&&!tope){desv--;const a=lado*1.2,c=Math.cos(a),s=Math.sin(a);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
   const y=t.pos.y,d=t.andar(dx*2,dz*2,.05);salto=Math.max(salto,Math.abs(t.pos.y-y));L+=d;n++;flota=Math.max(flota,Math.abs(t.pos.y-__cap.suelo(t.pos.x,t.pos.z)-.052))
   if(d<.02){quieto++;if(desv<=0){lado=-lado;desv=14+quieto}}if(quieto>150)break}
  o.push({a:[x,z],llega:Math.hypot(x-t.pos.x,z-t.pos.z)<.65,en:[t.pos.x,t.pos.y,t.pos.z].map(v=>+v.toFixed(2)),m:+L.toFixed(1),choques:quieto,salto:+salto.toFixed(2),flota:+flota.toFixed(2)})
  if(!o.at(-1).llega)break}
 return o},{R:puntos,tope})
for(const [n,r] of Object.entries(RUTAS)){const o=await anda(r),ok=o.length===r.length-1&&o.every(q=>q.llega);if(!ok)mal++
 console.log(ok?'✓':'✗',n.padEnd(58),Math.round(o.reduce((s,q)=>s+q.m,0))+' m','· choques',o.reduce((s,q)=>s+q.choques,0),'· mayor escalón',Math.max(...o.map(q=>q.salto)),'· separación con la red',Math.max(...o.map(q=>q.flota)),ok?'':JSON.stringify(o.at(-1)))}
for(const [n,r] of Object.entries(MUROS)){const o=(await anda(r,200))[0],ok=!o.llega;if(!ok)mal++;console.log(ok?'✓ no se atraviesa':'✗ SE ATRAVIESA',n,JSON.stringify(o.en))}
{const d=await p.evaluate(()=>{const t=__cap.tercera;t.poner({x:-73.4,z:677.6});let m=9;for(let i=0;i<200;i++){t.andar(-1*(t.pos.x+69.3)*.6||0,(675.1-t.pos.z)*.6,.05);m=Math.min(m,Math.hypot(t.pos.x+70.6,t.pos.z-675.9))}return m});const ok=d>.3;if(!ok)mal++;console.log(ok?'✓ se rodea':'✗ SE ATRAVIESA','fuste del cruceiro, a',d.toFixed(2),'m del eje')}
if(errores.length)console.log('ERRORES',errores.slice(0,4)),mal++
console.log(mal?mal+' fallos':'Sin fallos');await b.close();process.exit(mal?1:0)
