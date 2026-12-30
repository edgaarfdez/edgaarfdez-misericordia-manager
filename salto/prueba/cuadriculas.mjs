// node salto/prueba/cuadriculas.mjs juego.html carpeta · las 64 cuadrículas dentro del juego: carga, suelo pisable, marcha con teclado, vecinos y captura
import {abrir} from '../../audit/fluido/arnes.mjs'
import {celda} from '../../atlas31.mjs'
import fs from 'node:fs'
const [html,dir]=process.argv.slice(2),errores=[];fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo:true,ancho:640,alto:360,q:'medium',errores}),filas=[]
await p.evaluate("__gl.mudo=true;__gl.mip=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.aPie()
for(let j=0;j<8;j++)for(let i=0;i<8;i++){
 const u=(j%2?7-i:i)+.5,v=j+.5,x=169.40477983+41.65133042*u-94.31638318*v,z=-168.40233455+103.59567489*u+37.92052944*v,n0=errores.length
 const r=await p.evaluate(({x,z})=>{const c=__cap,k=c.tercera,s=__estado();s.ciudad.min=780;s.ciudad.clima=0;s.ciudad.vel=1;c.grafico.estado.min=null;__gl.mudo=true
  // Punto pisable más cercano al centro, en espiral
  let pto=null
  for(let d=0;d<=60&&!pto;d+=3)for(let a=0;a<(d?16:1)&&!pto;a++){const X=x+Math.sin(a*Math.PI/8)*d,Z=z+Math.cos(a*Math.PI/8)*d
   k.col.preparar(X,Z,true);const g=k.col.suelo(X,Z,60),h=g===null?null:k.col.suelo(X,Z,g+.6);if(g===null||g<-2.2||g>40)continue
   const calle=c.vida?.contexto?.red?.nodos;const q=k.col.apartar(X,Z,g,.3,[.45,.9,1.5]);if(Math.hypot(q.x-X,q.z-Z)<.02&&h!==null)pto=[X,g,Z]}
  if(!pto)return {pie:false}
  k.poner({x:pto[0],z:pto[2],yaw:0,pitch:.16,giro:Math.PI,dist:5});let t=0;do{c.wake();pintar(1);t++}while((c.city.pendiente||t<30)&&t<600)
  const y0=k.pos.y;let m=0,min=y0
  for(const tecla of ['KeyW','KeyA','KeyD','KeyS']){dispatchEvent(new KeyboardEvent('keydown',{code:tecla,key:tecla[3].toLowerCase(),bubbles:true}));let a=[k.pos.x,k.pos.z];for(let n=0;n<45;n++){c.wake();pintar(1);m+=Math.hypot(k.pos.x-a[0],k.pos.z-a[1]);a=[k.pos.x,k.pos.z];min=Math.min(min,k.pos.y)}dispatchEvent(new KeyboardEvent('keyup',{code:tecla,key:tecla[3].toLowerCase(),bubbles:true}))}
  return {pie:true,punto:pto.map(q=>+q.toFixed(1)),pendiente:c.city.pendiente,cuadros:t,m:+m.toFixed(1),caida:+(y0-min).toFixed(2),vacio:!!c.city.vacio}},{x,z})
 await p.evaluate(()=>{for(let i=0;i<30;i++){__cap.wake();pintar(1)}__gl.mudo=false;for(let i=0;i<2;i++){__cap.wake();pintar(1)}})
 const id=celda(x,z);await p.screenshot({path:`${dir}/${String(j*8+i+1).padStart(2,'0')}-${id}.jpg`,type:'jpeg',quality:82});await p.evaluate("__gl.mudo=true")
 filas.push({id,...r,errores:errores.length-n0});console.log(JSON.stringify(filas.at(-1)))
}
fs.writeFileSync(dir+'/resultado.json',JSON.stringify({fecha:new Date().toISOString(),errores,filas},null,1))
const mal=filas.filter(f=>!f.pie||f.pendiente||f.vacio||f.errores||f.m<1||f.caida>4);console.log(mal.length?'REVISAR '+mal.map(f=>f.id):'64 sin fallos',new Set(filas.map(f=>f.id)).size);await b.close()
