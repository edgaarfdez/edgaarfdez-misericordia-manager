// Orilla de la Misericordia, reconstrucción 0.41. Reúne suelo, bordillos, edificios, cierres, paseo, mobiliario,
// malla de los cercados, señales y rótulos. Cada lote se sectoriza para no enviar lo que no se ve.
import * as T from 'three'
import {agotar} from '../pasos39.mjs'
import {suelo} from '../altimetria'
import {pavimento41,bordillos41,parterres41,giro41} from './suelo41'
import {cierres41,paseo41,barreras41,mobiliario41,arboles41,postes41,poniente41,arbolesPoniente41,SENALES} from './entorno41'
import {edificios41,ROTULOS} from './edificios41'
import {U} from '../grafico/comun.js'
export function* orilla41PorPasos(batch,porCajas){
 const g=new T.Group();g.name='Orilla_Misericordia';const red=[]
 const lote=function*(nombre,f,celda,{sombra=true,...o}={}){const b=batch({modelo:true,contexto:'mise',...o});f(b);yield;const m=yield* b.meshPorPasos();yield;m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo|bordillos/.test(nombre)?'mise41':'mise41-alzado';if(!m.geometry.attributes.position.count)return;{g.add(yield* porCajas(m,celda));yield};return m}
 yield* lote('Orilla_suelo',pavimento41,24,{sombra:false,giro:giro41});yield* lote('Orilla_bordillos',b=>{bordillos41(b);parterres41(b)},30,{sombra:false})
 yield* lote('Orilla_edificios',edificios41,20);yield* lote('Orilla_cierres',b=>cierres41(b,red),20);yield* lote('Orilla_paseo',b=>{paseo41(b);poniente41(b)},24);yield* lote('Orilla_mobiliario',b=>{mobiliario41(b);postes41(b)},20)
 // Barrera sin dibujo: solo la usa la colisión a pie
 {const b=batch({modelo:true,contexto:'mise'});barreras41(b);const m=b.mesh();m.name='Orilla_barreras';m.castShadow=m.receiveShadow=false;m.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});g.add(m)}
 arboles41();arbolesPoniente41()
 if(typeof document!=='undefined'){g.add(entramado(red));g.add(placas())}
 // Nivel lejano: por encima de 300 m de encuadre estas piezas miden menos de un píxel; al acercarse ya están cargadas
 const menudo=g.children.filter(m=>/mobiliario|bordillos|malla|barreras/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<300}
 return g
}
// Entramado electrosoldado: textura con alfa y mipmaps, así de lejos se atenúa en vez de desaparecer
function entramado(red){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.clearRect(0,0,128,128)
 for(let i=0;i<4;i++){x.fillStyle='#aeb4b6';x.fillRect(i*32+14,0,3.4,128);x.fillStyle='#c3c8c9';x.fillRect(0,i*32+14,128,3.4);x.fillStyle='#7f8587';x.fillRect(i*32+17,0,1,128);x.fillRect(0,i*32+17,128,1)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const p=[],uv=[],n=[];for(const [a,d,h,L] of red){const nx=(d[2]-a[2])/L,nz=-(d[0]-a[0])/L,A=[a[0],a[1]+h,a[2]],D=[d[0],d[1]+h,d[2]];p.push(...a,...d,...D,...a,...D,...A);uv.push(0,0,L/.24,0,L/.24,h/.24,0,0,L/.24,h/.24,0,h/.24);for(let i=0;i<6;i++)n.push(nx,0,nz)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=new T.Mesh(G,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.5,metalness:.35}));m.name='Orilla_malla';m.userData.altimetria=true;m.userData.noColision=true;m.renderOrder=2;return m
}
// Atlas de señales de tráfico y rótulos. Sin marcas comerciales ni emblemas protegidos.
const CEL=128,COLS=16
export function placas(senales=SENALES,rotulos=ROTULOS,nombre='Orilla_senales_rotulos'){
 const W=CEL*COLS,c=document.createElement('canvas');c.width=W;c.height=2048;const x=c.getContext('2d');x.clearRect(0,0,W,2048);x.textAlign='center';x.textBaseline='middle'
 const tipos=['40','50','30','stop','prohibida','ceda','rotonda','paso','giro','cebra','dorso'],P=Math.PI,poli=(q,k)=>{x.fillStyle=k;x.beginPath();q.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()}
 const circ=(X,Y,r,k)=>{x.fillStyle=k;x.beginPath();x.arc(X,Y,r,0,7);x.fill()},ROJO='#b81f26',AZ='#1c5aa6'
 tipos.forEach((t,i)=>{const X=i*CEL+64,Y=64
  if(/^\d/.test(t)){circ(X,Y,62,'#f2f2ee');circ(X,Y,60,ROJO);circ(X,Y,46,'#f4f4f0');x.fillStyle='#15171a';x.font='700 54px Arial';x.fillText(t,X,Y+3)}
  else if(t==='stop'){const q=r=>Array.from({length:8},(_,j)=>[X+r*Math.cos(P/8+j*P/4),Y+r*Math.sin(P/8+j*P/4)]);poli(q(63),'#f4f4f0');poli(q(58),ROJO);x.fillStyle='#fff';x.font='700 40px Arial';x.fillText('STOP',X,Y+2)}
  else if(t==='prohibida'){circ(X,Y,62,'#f2f2ee');circ(X,Y,60,ROJO);x.fillStyle='#f6f6f2';x.fillRect(X-44,Y-11,88,22)}
  else if(t==='ceda'){poli([[X-62,10],[X+62,10],[X,118]],ROJO);poli([[X-42,22],[X+42,22],[X,95]],'#f4f4f0')}
  else if(t==='rotonda'){poli([[X-62,118],[X+62,118],[X,10]],ROJO);poli([[X-42,106],[X+42,106],[X,33]],'#f4f4f0');x.strokeStyle='#15171a';x.lineWidth=5;for(let j=0;j<3;j++){const a=j*P*2/3-P/2;x.beginPath();x.arc(X,80,17,a,a+1.5);x.stroke();const e=a+1.55;poli([[X+17*Math.cos(e)-6,80+17*Math.sin(e)-6],[X+17*Math.cos(e)+6,80+17*Math.sin(e)-3],[X+17*Math.cos(e+.35),80+17*Math.sin(e+.35)]],'#15171a')}}
  else if(t==='paso'||t==='giro'){circ(X,Y,62,'#f2f2ee');circ(X,Y,59,AZ);x.save();x.translate(X,Y);if(t==='paso'){x.rotate(P/4);x.fillStyle='#fff';x.fillRect(-34,-7,46,14);poli([[8,-24],[42,0],[8,24]],'#fff')}else{x.strokeStyle='#fff';x.lineWidth=9;for(let j=0;j<3;j++){const a=j*P*2/3;x.beginPath();x.arc(0,0,33,a,a+1.45);x.stroke();const e=a+1.5;poli([[21*Math.cos(e),21*Math.sin(e)],[45*Math.cos(e),45*Math.sin(e)],[33*Math.cos(e+.42),33*Math.sin(e+.42)]],'#fff')}}x.restore()}
  else if(t==='cebra'){x.fillStyle='#f2f2ee';x.fillRect(X-61,3,122,122);x.fillStyle=AZ;x.fillRect(X-58,6,116,116);poli([[X-44,108],[X+44,108],[X,26]],'#f4f4f0');x.fillStyle='#15171a';circ(X+3,50,6,'#15171a');x.fillRect(X-3,57,11,24);for(let j=-2;j<=2;j++)x.fillRect(X+j*13-4,95,8,9)}
  else circ(X,Y,60,'#a9adae')})
 const p=[],uv=[],n=[],cara=(o,r,w,h,u0,v0,u1,v1,av=.04)=>{const nx=Math.cos(r),nz=Math.sin(r),tx=nz,tz=-nx,Q=(a,y)=>[o[0]+tx*a+nx*av,o[1]+y,o[2]+tz*a+nz*av],A=Q(-w/2,0),B=Q(w/2,0),C=Q(w/2,h),D=Q(-w/2,h);p.push(...A,...B,...C,...A,...C,...D);uv.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);for(let i=0;i<6;i++)n.push(nx,0,nz)}
 for(const [X,Z,t,r] of senales){const i=tipos.indexOf(t),y=suelo(X,Z)+(t==='giro'?.75:2.12),d=t==='ceda'||t==='rotonda'?.8:.62,e=.5/W;cara([X,y,Z],r,d,d,i*CEL/W+e,1-CEL/2048+e,(i+1)*CEL/W-e,1-e);const D=tipos.length-1;cara([X,y,Z],r+Math.PI,d*.92,d*.92,D*CEL/W+e,1-CEL/2048+e,(D+1)*CEL/W-e,1-e,-.035)}
 // Rótulos: una fila de 160 px por texto
 let fila=CEL+8
 for(const [texto,o,r,w,h,{fondo,tinta='#fff',fuente='700 104px Arial',dibujo,av=.03}] of rotulos){
  const H=Math.min(190,Math.max(90,Math.round(1024*h/w))),ancho=Math.min(W,Math.round(H*w/h));if(fila+H>2040)break
  if(fondo){x.fillStyle=fondo;x.fillRect(0,fila,ancho,H)}
  x.save();x.translate(ancho/2,fila+H/2);if(dibujo)dibujo(x,ancho,H);else{x.font=fuente.replace(/\d+px/,Math.round(H*.72)+'px');x.fillStyle=tinta;const m=x.measureText(texto)?.width||1,s=Math.min(1.6,(ancho*.94)/m);x.scale(s,1);x.fillText(texto,0,H*.04)}x.restore()
  cara(o,r,w,h,.5/W,1-(fila+H-.5)/2048,(ancho-.5)/W,1-(fila+.5)/2048,av);fila+=H+8
 }
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const mat=new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0}),m=new T.Mesh(G,mat);m.name=nombre;m.userData.altimetria=true;m.userData.noColision=true
 m.onBeforeRender=()=>{mat.emissiveIntensity=U.luz38.value.x>.05?.12*U.luz38.value.x:0}
 return m
}
export const orilla41=(batch,sectorizar)=>agotar(orilla41PorPasos(batch,function*(m,c){return sectorizar(m,c)}))
