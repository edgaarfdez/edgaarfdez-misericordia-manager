// Escalinatas documentadas: trazado de OSM (highway=steps), ancho libre entre edificios y cotas reales de arranque y llegada.
// node audit/urbano/escaleras.mjs → escaleras.json
import {ocupante} from './auditar.mjs'
import {protegido,mapaBase as mapa} from './ambito.mjs'
import {ALT} from './red.mjs'
import {scene,T} from '../escena29.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const suelo=ALT.suelo
// Superficie dibujada (calzada, aceras y enlosados) bajo cada escalinata, sin contar las propias escaleras ni los edificios.
const pavimento=[],vias=mapa.roads.filter(r=>r[1]==='steps').map(r=>[Math.min(...r[3].map(p=>p[0]))-6,Math.max(...r[3].map(p=>p[0]))+6,Math.min(...r[3].map(p=>p[1]))-6,Math.max(...r[3].map(p=>p[1]))+6])
scene.updateMatrixWorld(true)
scene.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||!/base|atrio/.test(o.userData.suelo||o.parent?.userData.suelo||''))return
 const p=o.geometry.attributes.position,v=new T.Vector3()
 for(let i=0;i<p.count;i+=3){
  const t=[0,1,2].map(k=>v.fromBufferAttribute(p,i+k).applyMatrix4(o.matrixWorld).toArray()),x=t.map(q=>q[0]),z=t.map(q=>q[2])
  if(vias.some(c=>Math.max(...x)>c[0]&&Math.min(...x)<c[1]&&Math.max(...z)>c[2]&&Math.min(...z)<c[3]))pavimento.push(t)
 }
})
function dibujado(x,z){
 const s=suelo(x,z);let m=s
 for(const [a,b,c] of pavimento){
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],d=dx*ez-ex*dz;if(Math.abs(d)<1e-9)continue
  const f=((x-a[0])*ez-(z-a[2])*ex)/d,h=(dx*(z-a[2])-dz*(x-a[0]))/d;if(f<0||h<0||f+h>1)continue
  const y=a[1]+f*(b[1]-a[1])+h*(c[1]-a[1]);if(Math.abs(y-s)<.4)m=Math.max(m,y)
 }
 return m
}
// Con modelo propio (San Francisco) o sin desnivel medible (Calexón do Muro: 23 cm en 12 m).
const EXCLUIDAS={'183122002':'atrio de San Francisco, modelo propio','183975371':'atrio de San Francisco, modelo propio','186210796':'solo 23 cm de desnivel en 12 m: falta la posición real de los peldaños'}
// Ancho y remates vistos en foto (DGC) cuando los hay.
const VISTAS={
 '172224252':{max:9,foto:'3454203PJ1335S',nota:'escalinata de granito a lo ancho de la calle, peldaños tendidos'},
 '183975374':{max:2.2,foto:'3456530PJ1335N',baranda:1,muro:-1,nota:'escalera de piedra con barandilla junto a la medianera y muro de mampostería al otro lado'},
 '184004887':{max:5,foto:'3454206PJ1335S'},'454913922':{max:5,foto:'3454206PJ1335S'},'194787240':{max:5,foto:'3454102PJ1335S'},'184004889':{max:5,foto:'3454103PJ1335S'},
 '186218512':{max:6,foto:'3454103PJ1335S'},'454913923':{max:4,foto:'3354711PJ1335S'},'200628596':{max:3.2,foto:'3655117PJ1335N',baranda:1}
}
const out=[],omit=[]
function construir(id,p,v,nombre,fuente){
 const seg=[];let L=0
 for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b);seg.push({a,b,u:(c-a)/l,v:(d-b)/l,l,s:L});L+=l}
 const P=s=>{const q=seg.findLast(e=>s>=e.s-1e-9)||seg[0];return [q.a+q.u*(s-q.s),q.b+q.v*(s-q.s),q.u,q.v]}
 const lado=(s,k)=>{const [x,z,u,w]=P(s);let d=0;while(d<v.max&&!ocupante(x-w*k*(d+.12),z+u*k*(d+.12)))d+=.1;return d}
 const izq=[],der=[];for(let i=0;i<=6;i++){izq.push(lado(L*(.05+.15*i),1));der.push(lado(L*(.05+.15*i),-1))}
 let a=Math.min(...izq),c=Math.min(...der);if(a+c>v.max){const s=v.max/(a+c);if(a<v.max/2)c=v.max-a;else if(c<v.max/2)a=v.max-c;else{a*=s;c*=s}}
 const g=s=>{const [x,z]=P(s);return suelo(x,z)}
 const y0=g(0)+.03,y1=g(L)+.03,dir=y1>y0?1:-1,D=Math.abs(y1-y0),n=Math.max(2,Math.round(D/.165))
 // Contrahuella constante: cada huella empieza donde el terreno alcanza su cota, de modo que ninguna queda enterrada ni en el aire.
 const bajo=Math.min(y0,y1),e=[],M=Math.ceil(L/.05),G=[]
 for(let i=0,m=-1e9;i<=M;i++){
  const s=dir>0?L*i/M:L-L*i/M,[x,z,u,w]=P(s),c0=suelo(x,z)
  const lat=Math.max(...[-.92,-.5,0,.5,.92].map(k=>{const d=k>0?a*k:c*k;return dibujado(x-w*d,z+u*d)}))
  m=Math.max(m,Math.min(bajo+D,Math.max(c0,Math.min(lat,bajo+D*i/M+.12))));G.push(m)
 }
 const corte=i=>i<=0?0:i>=n?L:L*Math.max(0,G.findIndex(h=>h>bajo+D*i/n+.004))/M
 for(let i=0;i<n;i++){const s=corte(i),t=corte(i+1);if(t-s>.02)e.push([+s.toFixed(3),+t.toFixed(3),+(bajo+D*(i+1)/n).toFixed(3)])}
 out.push({id,nombre,fuente,foto:v.foto,nota:v.nota,L:+L.toFixed(2),ancho:+(a+c).toFixed(2),izq:+a.toFixed(2),der:+c.toFixed(2),sube:dir,cotas:[+bajo.toFixed(3),+(bajo+D).toFixed(3)],contrahuella:+(D/n).toFixed(3),huella:+(L/n).toFixed(3),baranda:v.baranda,muro:v.muro,eje:p.map(q=>q.map(w=>+w.toFixed(3))),e})
}
for(const [id,t,w,p,n] of mapa.roads)if(t==='steps'){
 if(p.some(([x,z])=>protegido(x,z))){omit.push([id,'zona protegida']);continue}
 if(EXCLUIDAS[id]){omit.push([id,EXCLUIDAS[id]]);continue}
 construir(id,p,VISTAS[id]||{max:2.6,baranda:1},n||'','OSM')
}
writeFileSync('escaleras.json',JSON.stringify(out))
for(const q of out)console.log(q.id,q.nombre,'L',q.L,'ancho',q.ancho,'cotas',q.cotas.join('→'),'peldaños',q.e.length,'c',q.contrahuella,'h',q.huella)
console.log(omit)
