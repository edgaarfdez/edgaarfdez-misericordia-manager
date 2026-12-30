// node cero/prueba/recorrido.mjs juego.html [salida.json] · prueba jugable de Punto Cero en 3ª persona con el controlador real del juego:
//   · recorridos a pie por las zonas rehechas   · muros y vallas que no se pueden atravesar   · coche propio por el eje de cinco vías
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
import {vias35} from '../../trafico35.mjs'
const RUTAS={
 'muelle → avenida':[[64,454],[52,486],[56,505],[62,515.5],[58.5,527.5]],
 'Cervantes y pescadería':[[58.5,528],[58,540],[57.5,556],[61.2,560],[57,575],[57.5,590],[58.5,600]],
 'escalinatas de San Francisco':[[57.2,600],[60.9,602.6],[62.9,607.4],[63.4,609.6],[64.3,610.5],[66.8,610.2],[69.6,610.1],[73,605],[79.5,601],[81.6,598.2],[84.6,595.6]],
 'atrio → Cervantes por la bajada sur':[[69.6,610.1],[66.8,610.4],[64.3,610.6],[63.3,613],[63.3,616.4],[61,619],[63.5,640]],
 'Cervantes sur':[[63.5,640],[66,655],[72,675],[80,700],[86,714]],
 'Praza Maior y Porta de Carlos V':[[-32.6,610],[-32,592],[-31.4,575.5],[-45,565],[-51,575],[-60,561],[-70.5,553.5],[-71.5,545],[-70.9,530],[-68,516]],
 'puente entero por la acera':[[-61.8,488],[-61.6,470],[-61.6,440],[-61.4,400],[-61,360],[-60.6,320],[-60.6,306],[-59.5,299]],
 'casa del jugador → capilla':[[-68.5,11.5],[-62,14],[-50,15],[-30,14.5],[-6,14],[0.5,12.8]],
 'supermercado':[[200,543],[215,545.4],[230.7,543.4],[230.7,538.4],[231.5,530]],
 'colegio de Rúa Lodeiro':[[363,548],[370,545.4],[380,544],[388,547]],
 'Rúa do Chamorro y senda':[[-209.5,798],[-218,816],[-226.7,833],[-231,843.6],[-236.9,869.6],[-242.4,897.1],[-242.9,924.4]],
 'Constanza de Castro':[[-18.6,808],[-18.3,790],[-18,765],[-17.5,735]],
 'portal de Nicolás Cora':[[86.3,755.4],[79,758.4],[71.6,761.4]],
 'Benito Galcerán y paso':[[440,652.4],[451.6,653.4],[451.4,662.6],[438,662.6]]
}
const MUROS={ // desde, hacia: no se debe poder llegar
 'murete del supermercado':[[245,541.2],[245,535.5]],
 'valla escolar de Lodeiro':[[368,556],[377,553]],
 'casa del jugador (fachada)':[[-75,14.5],[-81,7]],
 'balaustrada de la escalinata':[[60.4,606.8],[64.2,604.8]],
 'pretil del muelle':[[64,448],[60,438]],
 'pretil del puente':[[-61.4,400],[-57,400]],
 'coche estacionado':[[75.3,457.5],[80.2,462.9]]
}
// 0.45: la conducción a mano ya no es la de serie; aquí se activa con su ajuste para seguir probándola. La automática se prueba en salto/prueba
const html=process.argv[2]??'Misericordia.html',{b,p,errores}=await abrir(html,{prefs:{t41_manual:1}}),R={rutas:{},muros:{},coche:{}};let mal=0
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.asentar();await p.aPie()
const anda=(puntos,tope)=>p.evaluate(({R,tope})=>{const t=__cap.tercera;t.poner({x:R[0][0],z:R[0][1]});let i=0;do{__cap.wake();pintar(1);i++}while((__cap.city.pendiente||i<25)&&i<600)
 const o=[];for(const [x,z] of R.slice(1)){let n=0,quieto=0,salto=0,lado=1,desv=0,L=0
  while(Math.hypot(x-t.pos.x,z-t.pos.z)>.9&&n<(tope??3000)){let dx=x-t.pos.x,dz=z-t.pos.z,l=Math.hypot(dx,dz);dx/=l;dz/=l
   if(desv>0&&!tope){desv--;const a=lado*1.2,c=Math.cos(a),s=Math.sin(a);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
   const y=t.pos.y,d=t.andar(dx*3,dz*3,.05);salto=Math.max(salto,Math.abs(t.pos.y-y));L+=d;n++;if(d<.03){quieto++;if(desv<=0){lado=-lado;desv=14+quieto}}if(quieto>200)break}
  o.push({a:[x,z],llega:Math.hypot(x-t.pos.x,z-t.pos.z)<.95,en:[t.pos.x,t.pos.y,t.pos.z].map(v=>+v.toFixed(2)),m:+L.toFixed(1),choques:quieto,salto:+salto.toFixed(2)})
  if(!o.at(-1).llega)break}
 return o},{R:puntos,tope})
for(const [n,r] of process.argv.includes("--coche")?[]:Object.entries(RUTAS)){const o=R.rutas[n]=await anda(r),ok=o.length===r.length-1&&o.every(q=>q.llega);if(!ok)mal++
 console.log(ok?'✓':'✗',n.padEnd(38),Math.round(o.reduce((s,q)=>s+q.m,0))+' m','choques',o.reduce((s,q)=>s+q.choques,0),'mayor escalón',Math.max(...o.map(q=>q.salto)),ok?'':JSON.stringify(o.at(-1)))}
for(const [n,r] of process.argv.includes("--coche")?[]:Object.entries(MUROS)){const o=R.muros[n]=(await anda(r,160))[0],ok=!o.llega;if(!ok)mal++;console.log(ok?'✓ no se atraviesa':'✗ SE ATRAVIESA',n,JSON.stringify(o.en))}
// Coche propio: sigue el eje de las vías del tráfico con dirección proporcional, 8 m/s; se anota si golpea algo que no sea otro coche
const vias=vias35.map(v=>Array.from({length:Math.floor(v.largo/2)},(_,i)=>{const q=v.en(i*2);return [q.x,q.z]}))
for(const [n,x,z,metros] of [['avenida → puente',-20,512,260],['puente',-64,470,240],['glorieta y supermercado',120,530,220],['orilla de la Misericordia',-52,240,260]]){
 let v=null,k=0,D=1e9;vias.forEach(w=>w.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-z);if(d<D&&i+metros/2<w.length)D=d,v=w,k=i}))
 const via=v.slice(k,k+metros/2)
 const o=R.coche[n]=await p.evaluate(({via})=>{const t=__cap.tercera,c=t.coche;t.poner({x:via[1][0]+1.5,z:via[1][1]+1.5});let i=0;do{__cap.wake();pintar(1);i++}while((__cap.city.pendiente||i<25)&&i<600)
  if(!c.aparcar({x:via[2][0],y:t.pos.y,z:via[2][1]}))return {aparca:false};const e=c.estado,V=__cap.vida;const antes=V.estorbo;V.estorbo=()=>false;/* sin tráfico: aquí solo cuenta el mapa */let golpes=0,L=0,vm=0,k=0,ux=e.x,uz=e.z,desvio=0,n=0,quieto=0;const donde=[]
  for(;n<20*90&&k<via.length-3;n++){if(n%10===0)t.col.preparar(e.x,e.z,true);while(k<via.length-2&&Math.hypot(via[k][0]-e.x,via[k][1]-e.z)<6)k++
   let a=Math.atan2(via[k][0]-e.x,via[k][1]-e.z)-e.rumbo;a=Math.atan2(Math.sin(a),Math.cos(a));const r=c.conducir({avance:Math.abs(e.v)<(Math.abs(a)>.35?4:8)?.8:-.1,giro:Math.max(-1,Math.min(1,-a*2)),mano:false},.05)
   if(r?.golpe||r?.choque){golpes++;if(donde.length<3){const s=Math.sin(e.rumbo),q=Math.cos(e.rumbo);donde.push({en:[+e.x.toFixed(1),+e.y.toFixed(2),+e.z.toFixed(1)],rumbo:+e.rumbo.toFixed(2),via:via[k].map(v=>+v.toFixed(1)),frente:[1.6,2.2,2.8].map(d=>[-.9,0,.9].map(l=>{const g=t.col.suelo(e.x+s*d+q*l,e.z+q*d-s*l,e.y+.4);return g===null?null:+(g-e.y).toFixed(2)})),muro:[1.6,2.2,2.8].map(d=>[-.9,0,.9].map(l=>{const X=e.x+s*d+q*l,Z=e.z+q*d-s*l,r=t.col.apartar(X,Z,e.y,.2,[.45,.8,1.2]);return +Math.hypot(r.x-X,r.z-Z).toFixed(2)}))})}}
   const d=Math.hypot(e.x-ux,e.z-uz);L+=d;quieto=d<.01?quieto+1:0;ux=e.x;uz=e.z;vm=Math.max(vm,Math.abs(e.v));let m=1e9;for(let j=Math.max(0,k-6);j<Math.min(via.length,k+4);j++)m=Math.min(m,Math.hypot(via[j][0]-e.x,via[j][1]-e.z));desvio=Math.max(desvio,m);if(quieto>60)break}
  V.estorbo=antes;return {aparca:true,llega:k>=via.length-3,m:Math.round(L),golpes,donde,vmax:+vm.toFixed(1),desvio:+desvio.toFixed(1),fin:[+e.x.toFixed(1),+e.z.toFixed(1)]}},{via})
 if(!o.llega)mal++;console.log(o.llega?'✓':'✗','coche',n,JSON.stringify(o))}
if(errores.length)console.log('ERRORES',errores.slice(0,4)),mal++
fs.writeFileSync(process.argv[3]??'/tmp/recorrido44.json',JSON.stringify(R,null,1));console.log(mal?mal+' fallos':'Sin fallos');await b.close();process.exit(mal?1:0)
