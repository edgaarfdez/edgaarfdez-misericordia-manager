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
 '172224252':{max:9,alto:-.06,foto:'3454203PJ1335S',nota:'escalinata de granito a lo ancho de la calle, peldaños tendidos'},
 '267840322':{max:2.6,baranda:1,alto:.1,mesilla:.35},'183975374':{max:2.2,foto:'3456530PJ1335N',baranda:1,muro:-1,puerta:[119.63,589.49],nota:'escalera de piedra con barandilla junto a la medianera y muro de mampostería al otro lado'},
 '184004887':{max:5,foto:'3454206PJ1335S'},'454913922':{max:5,mesilla:-1.4,foto:'3454206PJ1335S'},'194787240':{max:5,foto:'3454102PJ1335S'},'184004889':{max:5,foto:'3454103PJ1335S'},
 '186218512':{max:3.2,foto:'3454103PJ1335S'},'454913923':{max:4,foto:'3354711PJ1335S'},'200628596':{max:3.2,foto:'3655117PJ1335N',baranda:1}
}
const out=[],omit=[]
// El trazado de OSM llega al eje de la calle que cruza; los peldaños arrancan en su borde.
const cruce=(q,id)=>Math.max(0,...mapa.roads.filter(r=>r[1]!=='steps'&&r[0]!==id&&r[3].some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.05)).map(r=>Math.min(r[2]/2,2)))
const largo=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
function recortar(p,m){
 let r=p.slice()
 while(r.length>2&&Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])<=m){m-=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);r=r.slice(1)}
 const l=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]),f=Math.min(.9,m/l)
 return [[r[0][0]+(r[1][0]-r[0][0])*f,r[0][1]+(r[1][1]-r[0][1])*f],...r.slice(1)]
}
function construir(id,p,v,nombre,fuente){
 const L0=largo(p),tope=L0>6?Math.max(0,(L0-Math.abs(suelo(...p[0])-suelo(...p.at(-1)))/.165*.3)/2):0
 p=recortar(p,Math.min(cruce(p[0],id),L0*.2,tope));p=recortar(p.slice().reverse(),Math.min(cruce(p.at(-1),id),L0*.2,tope)).reverse()
 // Mesilla de llegada: el último peldaño entra en una calle con mucha caída lateral.
 if(v.mesilla){const alta=suelo(...p[0])>suelo(...p.at(-1)),[a,b]=alta?[p[0],p[1]]:[p.at(-1),p.at(-2)],l=Math.hypot(a[0]-b[0],a[1]-b[1]),q=[a[0]+(a[0]-b[0])*v.mesilla/l,a[1]+(a[1]-b[1])*v.mesilla/l];p=alta?[q,...p.slice(1)]:[...p.slice(0,-1),q]}
 const seg=[];let L=0
 for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b);seg.push({a,b,u:(c-a)/l,v:(d-b)/l,l,s:L});L+=l}
 const P=s=>{const q=seg.findLast(e=>s>=e.s-1e-9)||seg[0];return [q.a+q.u*(s-q.s),q.b+q.v*(s-q.s),q.u,q.v]}
 const lado=(s,k)=>{const [x,z,u,w]=P(s);let d=0;while(d<v.max&&!ocupante(x-w*k*(d+.12),z+u*k*(d+.12)))d+=.1;return d}
 const izq=[],der=[];for(let i=0;i<=6;i++){izq.push(lado(L*(.05+.15*i),1));der.push(lado(L*(.05+.15*i),-1))}
 let a=Math.min(...izq),c=Math.min(...der);if(a+c>v.max){const s=v.max/(a+c);if(a<v.max/2)c=v.max-a;else if(c<v.max/2)a=v.max-c;else{a*=s;c*=s}}
 const g=s=>{const [x,z]=P(s);return suelo(x,z)}
 // Las cotas se toman también 30 cm más allá: el primer y el último peldaño enrasan con la calle a la que llegan.
 const pie=s=>dibujado(...P(s).slice(0,2)),dir=pie(L)>pie(0)?1:-1,junto=(s,f)=>{const w=[pie(s),pie(s+(s?.3:-.3))],q=dir>0===(s===0)?Math.min(...w):Math.max(...w);return Math.abs(q-w[0])<.16?q:w[0]}
 const y0=junto(0)+(dir<0?v.alto||0:0),y1=junto(L)+(dir>0?v.alto||0:0),D=Math.abs(y1-y0),n=Math.max(2,Math.ceil(D/(v.contra||.172)))
 // Contrahuella constante: cada huella empieza donde el terreno alcanza su cota, de modo que ninguna queda enterrada ni en el aire.
 const bajo=Math.min(y0,y1),e=[],M=Math.ceil(L/.05),G=[]
 for(let i=0,m=-1e9;i<=M;i++){
  const s=dir>0?L*i/M:L-L*i/M,[x,z,u,w]=P(s),c0=suelo(x,z)
  const lat=Math.max(...[-.92,-.5,0,.5,.92].map(k=>{const d=k>0?a*k:c*k;return dibujado(x-w*d,z+u*d)}))
  m=Math.max(m,Math.min(bajo+D,Math.max(c0,Math.min(lat,bajo+D*i/M+(v.holgura??.03)))));G.push(m)
 }
 const corte=i=>i<=0?0:i>=n?L:L*Math.max(0,G.findIndex(h=>h>bajo+D*i/n+.004))/M
 // Huella mínima: ninguna contrahuella se junta con la siguiente.
 const w=Math.min(.34,L/n*.9),S=Array.from({length:n+1},(_,i)=>corte(i))
 for(let i=1;i<=n;i++)S[i]=Math.max(S[i],S[i-1]+w)
 S[n]=L;for(let i=n-1;i>0;i--)S[i]=Math.min(S[i],S[i+1]-w)
 for(let i=0;i<n;i++)e.push([+S[i].toFixed(3),+S[i+1].toFixed(3),+(bajo+D*(i+1)/n).toFixed(3)])
 // En un arranque casi llano no hay peldaño: empieza medio metro antes de la primera contrahuella que pide el terreno.
 if(e[0][1]-e[0][0]>1.5)e[0][0]=+(e[0][1]-.55).toFixed(3)
 out.push({id,nombre,fuente,foto:v.foto,nota:v.nota,L:+L.toFixed(2),ancho:+(a+c).toFixed(2),izq:+a.toFixed(2),der:+c.toFixed(2),sube:dir,cotas:[+bajo.toFixed(3),+(bajo+D).toFixed(3)],contrahuella:+(D/n).toFixed(3),huella:+(L/n).toFixed(3),baranda:v.baranda,muro:v.muro,puerta:v.puerta,eje:p.map(q=>q.map(w=>+w.toFixed(3))),e})
}
for(const [id,t,w,p,n] of mapa.roads)if(t==='steps'){
 if(p.some(([x,z])=>protegido(x,z))){omit.push([id,'zona protegida']);continue}
 if(EXCLUIDAS[id]){omit.push([id,EXCLUIDAS[id]]);continue}
 construir(id,p,VISTAS[id]||{max:2.6,baranda:1},n||'','OSM')
}
writeFileSync('escaleras.json',JSON.stringify(out))
for(const q of out)console.log(q.id,q.nombre,'L',q.L,'ancho',q.ancho,'cotas',q.cotas.join('→'),'peldaños',q.e.length,'c',q.contrahuella,'h',q.huella)
console.log(omit)
